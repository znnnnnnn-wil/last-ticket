import {ticket,orders} from '../src/engine.js'
import {identical} from './rules.js'
let runs={},frozen=false
export function freezeBox(){frozen=true}
export function history(gate,order){return runs[gate+order]||ticket(order,gate)}
export async function preload(){
 if(location.protocol==='file:'||new URLSearchParams(location.search).has('offline'))return
 try{
  const res=await fetch('/stage/runs',{signal:AbortSignal.timeout(4800)})
  if(!res.ok)return
  const table=await res.json()
  if(!frozen&&[0,1,2].every(g=>orders.every(o=>identical(table[g+o]?.map(({worker,...data})=>data),ticket(o,g))))){
   runs=table;document.body.dataset.engine='java'
  }
 }catch{/* standalone playback uses the shared local simulator */}
}
export function passes(gate){
 return orders.every(order=>{
  const last=history(gate,order).at(-1)
  return last.sold===1&&last.seat===0&&last.out.A!==last.out.B&&last.out[order[0]]===true
 })
}
// A fixed physics tick keeps the path reversible, including a hand-held delay.
// Each cart has its own playhead. They may only overtake before the merge or after the fork.
const hz=60,merge=66,scan=144,exit=185,fork=250,print=285,finish=352
export function schedule(gate,starter=0,holds=[]){
 const jobs=[{},{}],steps=[],events=[],p=[0,0],firstDelay=starter?14:18
 let lead=-1
 for(let k=0;k<finish*3+holds.reduce((a,h)=>a+h.duration,0);k++){
  steps.push([...p])
  if(Math.min(...p)>=finish)break
  const order=lead<0?[starter,1-starter]:[lead,1-lead]
  for(const i of order){
   if(k<firstDelay&&i!==starter||holds.some(h=>h.id===i&&k>=h.at&&k<h.at+h.duration))continue
   if(p[i]>=finish)continue
   if(p[i]===merge&&lead<0)lead=i
   if(lead>=0&&i!==lead){
    const head=p[lead]
    if(head<fork&&p[i]>=Math.max(merge,head-79))continue
    if(head<print+12&&((gate===2&&p[i]===merge)||(gate===1&&p[i]===exit)))continue
   }
   p[i]++
   if(p[i]===scan||p[i]===print)events.push({id:i,when:(k+1)/hz})
  }
 }
 // The second arrival is sent while the first transaction still owns the gate.
 // The engine queues that event and emits its read after the owner's print.
 const order=gate===2&&!holds.length?(starter?'BABA':'ABAB'):events.map(e=>'AB'[e.id]).join('')
 const trace=history(gate,order)
 const acts=trace.filter(e=>['查票','出票','候补'].includes(e.action))
 events.forEach(({id,when},k)=>{
  const shot=acts[k],j=jobs[id]
  if(shot.who!=='AB'[id])throw Error('售票事件与轨道顺序不符')
  if(shot.action==='查票'){j.scan=when;j.free=!!shot.read[shot.who]}
  else {j.print=when;j.ok=shot.out[shot.who]}
 })
 const first=events[0].id,success=trace.at(-1).sold===1
 return {jobs,first,starter,gate,holds,order,delay:holds.length>0,success,length:(steps.length-1)/hz,
  at(t){return steps[Math.min(steps.length-1,Math.max(0,Math.floor(t*hz)))].map(x=>x/hz)}}
}
export function hold(run,id,t,elapsed){
 const n=Math.round(hz*elapsed)
 if(!n||run.at(t)[id]>=print/hz)return run
 const at=Math.floor(hz*t)
 const holds=run.holds.filter(h=>h.at<at).map(h=>({...h,duration:Math.min(h.duration,at-h.at)}))
 return schedule(run.gate,run.starter,[...holds,{id,at,duration:n}])
}
