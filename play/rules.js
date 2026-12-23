// Same event contracts as StageController. Used offline and checked in tests.
export function model(){
 const timeline={}
 for(const open of [false,true]){
  const line=[0,1,2,3],frames=[]
  for(let beat=0;beat<2;beat++)frames.push(line.splice(0,open?2:1))
  timeline['queue'+Number(open)]={frames,remaining:line}
 }
 for(const punched of [false,true]){
  let hole=false
  timeline['ticket'+Number(punched)]=Array.from({length:punched?4:2},()=>{const admit=!hole;hole=punched;return {admit,hole}})
 }
 for(let place=0;place<3;place++){
  const ledger=new Set()
  let balance=0
  // A reprint starts at the copier, downstream of the first socket.
  const ids=place===2?[...Array(11).fill('037'),'038']:['037','037']
  timeline['refund'+place]=ids.map((bill,i)=>{
   const origin=i>0?'copier':'counter'
   const checked=place===2||(place===1&&origin==='counter')
   const pay=!checked||!ledger.has(bill)
   if(checked)ledger.add(bill)
   if(pay)balance++
   return {bill,origin,checked,pay,balance,seat:bill==='037'?'B12':'D05'}
  })
 }
 // 0 = invalidated, 1 = returned ticket, 2 = reissued ticket.
 let local=1
 timeline.cache=['offline','connected','evict','sync'].map(step=>{
  if(step==='evict')local=0
  if(step==='sync')local=2
  return {online:step!=='offline',local,old:local===1,fresh:local===2}
 })
 for(const a of [0,1])for(const b of [0,1])timeline['rig'+a+b]=runRig([a,b])
 for(const side of [0,1])timeline['yield'+side]=runRig([0,1],side)
 return timeline
}
// Two exclusive resources. One acquisition per worker per tick. A worker
// runs only when holding both and returns both on the following tick.
export function runRig(order,give=-1){
 const owners=[-1,-1],done=[false,false],frames=[]
 function save(){frames.push({owners:[...owners],done:[...done]})}
 save()
 while(!done.every(Boolean)){
  let moved=false
  for(const side of [0,1]){
   if(done[side])continue
   if(owners.every(owner=>owner===side)){
    owners.fill(-1);done[side]=true;moved=true
    break
   }
   const first=order[side],want=owners[first]===side?1-first:first
   if(owners[want]===-1){owners[want]=side;moved=true}
  }
  if(!moved){
   if(give<0)return {frames,blocked:true}
   owners[owners.indexOf(give)]=1-give
   give=-1
  }
  save()
 }
 return {frames,blocked:false}
}
let table=model(),frozen=false
export function freezeRules(){frozen=true}
export function identical(a,b){
 if(a===b)return true
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false
 return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>identical(a[k],b[k]))
}
export function trace(key){return table[key]}
export async function connect(){
 if(location.protocol==='file:'||new URLSearchParams(location.search).has('offline'))return
 try{
  const r=await fetch('/stage/festival',{signal:AbortSignal.timeout(4200)})
  if(!r.ok)return
  const data=await r.json()
  if(!frozen&&identical(table,data)){
   table=data;document.body.dataset.festival='java'
  }
 }catch{/* keep offline model */}
}
