import {sin,pi,blue,orange,cream,gold,ink,metal,dark,mint,red,colors,mix,vec,group,lit,box,cyl,ball,ring,rod,text,badge,robot,glow} from '../src/world.js'
import {plate,pier,view,tween} from './scenery.js'
import {orders} from '../src/engine.js'
import {history} from './timing.js'

export function audit(gate){
 const trials=orders.map(order=>{
  const frames=history(gate,order)
  return {order,frames,ok:frames.at(-1).sold===1}
 })
 const count=trials.filter(x=>x.ok).length
 return {trials,count,fail:trials.findIndex(x=>!x.ok)}
}
export function testBay(root){
 const sea=pier(root,3)
 const models=[]
 const cells=orders.map((_,i)=>{
  const p=group(root);models.push(p)
  box(p,0,0,0,3.95,.52,3.68,ink,.21)
  box(p,0,.27,0,3.81,.094,3.56,0x40577c)
  const rail=box(p,0,.27,1.77,3.59,.091,.085,lit(mint))
  box(p,0,1.24,-.91,1.31,1.94,1.08,metal,.14)
  box(p,0,1.98,-.92,1.61,.51,1.25,gold,.12)
  const sequence=[...orders[i]].map((who,n)=>box(p,(n-1.5)*.33,1.99,-.267,.282,.24,.058,lit(who==='A'?blue:orange)))
  const light=ball(p,0,2.42,-.92,.16,.2,.16,lit(cream))
  const carts=[0,1].map(id=>{
   const q=group(p,(id?1:-1)*1.14,0,.63)
   box(q,0,.67,0,1,.65,1.24,colors[id],.13)
   box(q,0,.69,.62,.83,.42,.09,dark)
   for(const j of [-1,1])box(q,j*.19,.7,.682,.073,.19,.033,lit(cream))
   const stub=plate(q,0,1.27,.37,'A07',1.05,.56,'#ffeda9','#122039')
   return {q,stub}
  })
  const status=badge(p,['检验中','1 张 ✓','2 张 ×'],0,1.39,-.34,1.25,.51,'#0e213f','#fff9ca')
  return (trial,a,portrait,near)=>{
   const col=i%(portrait?2:3),row=Math.floor(i/(portrait?2:3))
   const x=(col-(portrait?.5:1))*4.49,z=(row-(portrait?1:.5))*4.61
   p.position.set(x*(1-near),(.09+(portrait?2-row:1-row)*.61)*(1-near),z*(1-near))
   const phase=Math.min(1,Math.max(0,(a-.11*i)/2.48))
   const color=phase<1?gold:trial.ok?mint:red
   sequence.forEach((bar,n)=>bar.scale.y=phase*4>=n&&phase*4<n+1?1.7:1)
   rail.material=light.material=lit(color)
   status(phase<1?'检验中':trial.ok?'1 张 ✓':'2 张 ×')
   const frames=trial.frames.filter(f=>['查票','出票','候补'].includes(f.action))
   carts.forEach(({q,stub},id)=>{
    const who='AB'[id]
    const check=frames.findIndex(f=>f.who===who),end=frames.findLastIndex(f=>f.who===who)
    const v=tween(phase,check*.23,check*.23+.23),u=tween(phase,end*.23,end*.23+.23)
    q.position.z=1.01-.94*v+1.02*u
    q.position.y=.14*sin(v*pi)
    stub.visible=u>.4&&!!frames[end]?.out[who]
   })
  }
 })
 return (report,age,cam,aspect)=>{
  const zoom=report.fail<0?0:tween(age,3.52,4.43)
  sea(age)
  view(cam,aspect,1.47,.1,12,aspect<.9?10.7:14.84,19,13.58)
  cells.forEach((draw,i)=>draw(report.trials[i],age,aspect<.9,i===report.fail?zoom:0))
  for(let i=0;i<cells.length;i++){
   const cell=models[i]
   cell.scale.setScalar(i===report.fail?1+zoom*1.28:1-zoom*.99)
  }
 }
}
