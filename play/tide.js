import {runQueue} from './lab.js'

export const signs=['A07','B12','C03','D16','E25','F08','G11','H06']
export const laneNames=['蓝站','橙站','紫站']
export const count=90

// Each seed fixes both the map and its test traffic. Editing a route
// replays those same inputs, so an improvement cannot come from a lucky draw.
function generator(seed){
 let x=seed>>>0
 return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor((x/4294967296)*n)}
}
function shuffle(a,rand){
 const b=[...a]
 for(let i=b.length-1;i>0;i--){
  const j=rand(i+1)
  ;[b[i],b[j]]=[b[j],b[i]]
 }
 return b
}
function traffic(n,rand){
 const ids=Array.from({length:n},(_,i)=>i)
 return Array.from({length:count},(_,k)=>{
  // All customers arrive together in the first case. The other tests
  // include staggered arrivals, delayed confirmation and transport retries.
  const messages=[]
  for(const [pos,id] of shuffle(ids,rand).entries()){
   const arrive=k===0?0:k===1?pos:rand(4)
   const confirm=arrive+(k===0?1:k===1?5:rand(6)+1)
   messages.push({id,arrive,confirm})
   if(k>0&&(k===1||rand(4)===0))messages.push({id,arrive:arrive+1,confirm})
  }
  return messages.sort((a,b)=>a.arrive-b.arrive)
 })
}
export function evaluate(map,routes,messages,number=0){
 const jobs=[],seen=new Set(),retries=[]
 for(const {id,arrive,confirm} of messages){
  if(seen.has(id)){retries.push({id,at:arrive});continue}
  seen.add(id)
  jobs.push({i:id,lane:routes[id],seat:map.wishes[id],arrive,confirm})
 }
 const result=runQueue(jobs,map.speeds,map.deadline,number)
 return {...result,retries}
}
export function judge(map,routes){
 const trials=map.inputs.map((events,i)=>evaluate(map,routes,events,i+1))
 const passed=trials.filter(r=>r.safe).length
 const worst=trials.reduce((a,b)=>a.seconds>b.seconds?a:b)
 const conflicts=trials.filter(r=>r.conflict)
 const late=trials.filter(r=>r.seconds>map.deadline)
 const replay=conflicts[0]||worst
 return {trials,passed,ok:passed===trials.length,worst,replay,conflicts:conflicts.length,late:late.length}
}
export function makeMap(seed,round=0){
 const rand=generator(seed),size=4+round%3
 const speeds=shuffle(size===4?[3,4+rand(2)]:[2+rand(2),4,5+rand(2)],rand)
 const counts=size===4?[2,1,1]:size===5?(rand(2)?[3,1,1]:[2,2,1]):(rand(2)?[3,2,1]:[2,2,1,1])
 const pool=shuffle(signs,rand)
 const wishes=shuffle(counts.flatMap((n,i)=>Array(n).fill(pool[i])),rand)
 const map={seed,round,wishes,speeds,inputs:traffic(size,rand),deadline:Infinity}
 // Assign whole seat groups and minimize the slowest replay. This both
 // proves feasibility and avoids a brute force search over all guest routes.
 const sets=pool.slice(0,counts.length)
 let deadline=Infinity
 for(let code=0;code<speeds.length**sets.length;code++){
  const routes=wishes.map(seat=>Math.floor(code/speeds.length**sets.indexOf(seat))%speeds.length)
  if(new Set(routes).size!==speeds.length)continue
  let worst=0
  for(const messages of map.inputs){
   worst=Math.max(worst,evaluate(map,routes,messages).seconds)
   if(worst>=deadline)break
  }
  deadline=Math.min(deadline,worst)
 }
 map.deadline=deadline
 return map
}
export function tideState(round=0,seed=Math.floor(Math.random()*0x100000000)){
 const map=makeMap(seed,round)
 return {map,wishes:map.wishes,pattern:round,routes:map.wishes.map(()=>0),attempts:0,best:0}
}
export function tideAction(s,id,dest){
 if(id==='dispatch'){
  s.report=judge(s.map,s.routes)
  s.attempts++
  s.previous=s.best
  s.best=Math.max(s.best,s.report.passed)
  return 1
 }
 if(id==='replay'){
  const {trials,replay}=s.report
  const rest=trials.slice(replay.order).concat(trials.slice(0,replay.order))
  s.report.replay=rest.find(r=>!r.safe&&!!r.conflict!==!!replay.conflict)||rest.find(r=>!r.safe)||replay
  return 1
 }
 if(id.startsWith('route')){
  const i=Number(id.at(-1))
  s.routes[i]=dest?Number(dest.at(-1)):(s.routes[i]+1)%s.map.speeds.length
  s.changed=i
  return 0
 }
}
