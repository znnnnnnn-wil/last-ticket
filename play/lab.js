import {arrivals,orders} from '../src/engine.js'

// Order is a sequence of incoming signals, two from each guest. Signal 1
// starts the request. Signal 2 permits finalizing it. Each booth checks at
// start, then holds its own queue for four seconds, including for waitlists.
// End events precede new reads at the same instant.
export const seats=['C07','D12','C07']
export function simulate(routes,order,wishes=seats){
 const jobs=[]
 for(let i=0;i<3;i++){
  const id='ABC'[i],lane=routes[i]
  const arrive=order.indexOf(id),confirm=order.lastIndexOf(id)
  if(![0,1].includes(lane)||arrive<0||confirm<=arrive)throw Error('无效的请求或通道')
  jobs.push({i,lane,arrive,confirm,seat:wishes[i]})
 }
 return runQueue(jobs,[4,4],10,order)
}
export function runQueue(jobs,speeds,deadline,order){
 const free=speeds.map(()=>0),sold=new Set()
 jobs.sort((a,b)=>a.arrive-b.arrive)
 for(const job of jobs){
  job.start=Math.max(job.arrive,free[job.lane])
  job.baseEnd=job.start+speeds[job.lane]
  job.end=Math.max(job.confirm,job.baseEnd)
  free[job.lane]=job.end
 }
 const events=jobs.flatMap(job=>[{at:job.start,end:false,job},{at:job.end,end:true,job}])
 events.sort((a,b)=>a.at-b.at||Number(b.end)-Number(a.end))
 for(const {end,job} of events){
  if(!end)job.ticket=!sold.has(job.seat)
  else if(job.ticket){
   job.duplicate=sold.has(job.seat)
   sold.add(job.seat)
  }
 }
 const seconds=Math.max(...free),conflict=jobs.find(j=>j.duplicate)?.seat
 const safe=!conflict&&sold.size===new Set(jobs.map(j=>j.seat)).size&&seconds<=deadline
 return {order,jobs:jobs.sort((a,b)=>a.i-b.i),seconds,conflict,safe}
}
export function inspect(routes,wishes=seats){
 const trials=arrivals.map(order=>simulate(routes,order,wishes))
 const passed=trials.filter(t=>t.safe).length
 const worst=trials.reduce((a,b)=>a.seconds>=b.seconds?a:b)
 const replay=trials.find(t=>t.conflict&&t.order==='ABCABC')||trials.find(t=>t.conflict)||worst
 return {trials,passed,replay,worst,ok:passed===trials.length}
}
// A test schedule gives each group two turns. If a group must wait,
// it can continue after the other releases. Two opposing waits are terminal.
// The letters are requests to acquire, not a promise that the worker can run.
// Blocked requests stay queued, including later requests of the same worker.
export function rigTrials(plan){
 return orders.map(order=>{
  const owners=[-1,-1],steps=[0,0],queue=[],events=[]
  function record(i,verb,r){
   events.push({i,verb,r,owners:[...owners],steps:[...steps]})
  }
  for(const id of order){
   const side=Number(id==='B')
   queue.push(side)
   record(side,'申请',plan[side]^(steps[side]+queue.filter(x=>x===side).length-1))
   while(queue.length){
    const next=queue.findIndex(i=>owners[plan[i]^steps[i]]===-1)
    if(next<0)break
    const [i]=queue.splice(next,1), r=plan[i]^steps[i]
    owners[r]=i
    steps[i]++
    record(i,'拿到',r)
    if(steps[i]===2){
     owners.fill(-1)
     record(i,'完工归还',-1)
    }
   }
   if(queue.includes(side))record(side,'等待',plan[side]^steps[side])
  }
  const complete=steps.every(x=>x===2)&&owners.every(v=>v===-1)
  const blocked=!complete&&[0,1].every(i=>steps[i]===1&&owners[plan[i]^1]===1-i)
  if(!complete&&!blocked)throw Error('未处理的工具申请')
  return {order,blocked,complete,events}
 })
}
export function crossScan(shared,sequence=['蓝','蓝','橙','蓝']){
 return sequence.map((gate,index,list)=>({
  gate,count:3+new Set(list.slice(0,index+1).map(g=>shared?'A07':g+'A07')).size
 }))
}
export function deliver(backup){
 const events=[]
 for(const failure of ['回信','原单']){
  const original=failure!=='原单'
  const reissue=backup
  events.push({failure,original,reissue,paid:Number(original)+Number(reissue)})
 }
 return events
}

export function gateTrials(shared){
 return ['蓝蓝','蓝橙','橙蓝','橙橙'].map(route=>({route,ok:crossScan(shared,[...route])[1].count===4}))
}
export function payTrials(place,backup=true){
 // A stamp before the copier never sees its reissues. The original
 // can also disappear downstream of the copy even after that stamp.
 return ['正常','回信丢失','原单丢失','重复十次'].map((loss,i)=>{
  const requests=i===2?[]:['原单']
  if(i&&backup)requests.push(...Array(i===3?10:1).fill('补发'))
  const seen=new Set()
  let paid=0
  for(const source of requests){
   const checked=place===2||place===1&&source==='原单'
   if(!checked||!seen.has('037'))paid++
   if(checked)seen.add('037')
  }
  return {loss,paid,ok:paid===1}
 })
}
export function doorTrials(left,right){
 return [left,right].flatMap((record,index)=>[1,2].map(version=>({
  index,version,allowed:record===version,ok:(record===version)===(version===2)
 })))
}
