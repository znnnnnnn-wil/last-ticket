import {ticket,orders} from '../src/engine.js'
import {makeMap,judge,evaluate} from './tide.js'
import {inspect} from './lab.js'

export function locks(mode){
 return orders.map(order=>{
  const shots=ticket(order,mode===3?1:mode,mode===3)
  return {order,shots,ok:shots.at(-1).sold===1}
 })
}

export function scan(atomic,separate=false){
 return orders.map(order=>{
  const checked={},used=new Set(),events=[]
  let passed=0
  for(const id of order){
   const key=separate?id:'SEA/A07/v1'
   if(!Object.hasOwn(checked,id)){
    checked[id]=!used.has(key)
    events.push([id,atomic?'送检':checked[id]?'未检':'已检'])
   }else{
    const admit=atomic?!used.has(key):checked[id]
    if(admit){passed++;used.add(key)}
    events.push([id,admit?'登记 · 放行':'已检 · 拒绝'])
   }
  }
  return {order,events,passed,ok:passed===(separate?2:1)}
 })
}

export function payments(key,rows){
 const seen=new Set()
 let sum=0
 return rows.map(row=>{
  const pay=row.delivered!==false&&!seen.has(row[key])
  if(pay){seen.add(row[key]);sum+=row.amount}
  return {...row,pay,sum}
 })
}
export function refundCase(index,key,retry=true){
 const a='037',b='038'
 const sequence=[[a],[a,a],[b,b],Array(11).fill(a),[a,a,b],[a,b,a]][index]
 const rows=sequence.map((bill,i)=>({
  bill,amount:1,msg:'M'+(i+1),origin:sequence.indexOf(bill)===i?'原单':'补单',
  delivered:index!==2||i>0,ack:!(i===0&&[1,2,3,4,5].includes(index))
 })).filter(r=>retry||r.origin==='原单')
 const log=payments(key,rows)
 return {log,ok:[...new Set(sequence)].every(bill=>log.filter(x=>x.bill===bill&&x.pay).length===1)}
}
export function invoices(bill='037',next='038',amount=1){
 return [bill,bill,next].map((bill,i)=>({bill,amount,msg:'M'+(i+1)}))
}
export function versionTrace(monotonic,sequence=[2,1,2,3,1]){
 let high=1,local=1
 return sequence.map(message=>{
  const {seat='B12',v,show='SEA'}=typeof message==='number'?{v:message}:message
  if(seat!=='B12'||show!=='SEA')return {before:local,v,local,high,ignored:true}
  const before=local
  if(v===0)local=0
  else if(!monotonic||v>=high){local=v;high=Math.max(high,v)}
  return {before,v,local,high,stale:local>0&&local<high}
 })
}
export function finalReport(routes,wishes){
 const report=inspect(routes,wishes)
 return {...report,conflicts:report.trials.filter(t=>t.conflict).length,late:report.trials.filter(t=>t.seconds>10).length}
}
export const fixed=()=>makeMap(0,0)
export const routeNames=['蓝','橙','紫']
export const routeText=r=>r.map(i=>routeNames[i]).join('')
export function compare(a,b){
 if(!a||a.order!==b.order)return ''
 if(a.conflict&&!b.conflict){
  const pair=b.jobs.filter(j=>j.seat===a.conflict).sort((x,y)=>x.start-y.start)
  return pair.length===2&&pair[1].start>=pair[0].end?a.conflict+' 的第二次查票不早于前一次提交，卖重消失。':a.conflict+' 从卖重变为只出一张。'
 }
 if(!a.conflict&&b.conflict)return b.conflict+' 出现卖重，两站在第一张提交前都读到了空座。'
 const j=b.jobs.find(v=>v.end===b.seconds),old=a.jobs.find(v=>v.i===j.i)
 if(!old||old.seat!==j.seat)return ''
 const name=j.seat
 if(!a.jobs.some(x=>x.i===j.i&&x.end===a.seconds))return '本次最后完成的是 '+name+'。总用时 '+a.seconds+' → '+b.seconds+' 秒。'
 if(old.start===j.start&&old.end>j.end&&j.baseEnd===j.end&&old.baseEnd===old.end)
  return name+' 同样在第 '+j.start+' 秒开工，办理从 '+(old.end-old.start)+' 秒缩到 '+(j.end-j.start)+' 秒。'
 if(old.start>j.start&&old.end>j.end&&old.baseEnd-old.start===j.baseEnd-j.start)
  return name+' 提前 '+(old.start-j.start)+' 秒开工，第 '+j.end+' 秒完成。'
 if(old.baseEnd>j.baseEnd&&old.end===j.end&&j.end===j.confirm)return name+' 提前办完，仍要等到第 '+j.confirm+' 秒确认。'
 return '同一组请求，原方案 '+a.seconds+' 秒，本次 '+b.seconds+' 秒。'
}
export function focusCase(previous,current){
 const i=current.trials.findIndex((t,i)=>!previous?.trials[i]?.safe&&t.safe&&previous)
 if(current.ok&&i>=0)return i
 return current.trials.indexOf(current.replay)
}
export function summary(s){
 const r=s.report
 const diff=s.previousReport&&compare(s.previousReport.trials[focusCase(s.previousReport,r)],r.trials[focusCase(s.previousReport,r)])
 return diff||('本局 '+s.attempts+' 次试跑，守住 '+new Set(s.wishes).size+' 个座位。')
}

// Independent of the generator's optimizer. Never re-fit a deadline after a change.
export function stress(map,arrive,delay,change='none'){
 const speeds=[...map.speeds]
 if(change==='faster')speeds[0]--
 if(change==='add')speeds.push(3)
 const deadline=map.deadline+Number(change==='later')
 const extra=map.wishes.map((_,id)=>({id,arrive,confirm:arrive+delay}))
 const config={...map,speeds,deadline}
 const all=Array.from({length:speeds.length**extra.length},(_,i)=>{
  const routes=extra.map(({id})=>Math.floor(i/speeds.length**id)%speeds.length)
  const trial=evaluate(config,routes,extra,91)
  const base=trial.safe?judge(config,routes):null
  return {routes,trial,ok:!!base?.ok,base}
 })
 const capacity=speeds.map(speed=>{
  const first=arrive+Math.max(delay,speed)
  return first>deadline?0:1+Math.floor((deadline-first)/speed)
 })
 return {all,speeds,deadline,capacity,feasible:all.filter(x=>x.trial.safe),passed:all.filter(x=>x.ok)}
}
