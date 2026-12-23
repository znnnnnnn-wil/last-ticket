import {deliver,payTrials} from './lab.js'
import {T,pi,tau,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,colors,mix,smooth,hash,vec,group,lit,alpha,shape,box,cyl,ball,ring,rod,tube,text,badge,shadow,gear,robot,seat,ticketCard,lamp,iconLight,glow,harbor} from '../src/world.js'
import {plate,pier,view,dock,tween,carry,tap,toolPos,fire,coin} from './scenery.js'
import {trace} from './rules.js'

import {seatStory,gull} from './cutaways.js'
export function refund(parent,winner){
 const root=group(parent),lobby=group(parent)
 const gift=seatStory(lobby,winner)
 const bird=gull(root)
 const water=pier(root,1),burst=fire(root)
 const p=group(root)
 box(p,0,.59,.19,10.46,1.19,4.94,0x653834,.23)
 box(p,0,1.21,.19,10.67,.26,5.09,0xd38850,.13)
 for(let j=-4;j<=4;j++)box(p,j*1.11,.56,2.66,.96,.95,.09,j%2?0xb45842:0x8c4137)
 for(let s of [-1,1]){
  let x=s*4.09
  box(p,x,2.31,0,1.93,2.13,2.22,s>0?orange:blue,.18)
  box(p,x,3.53,0,2.15,.47,2.32,ink,.15)
  plate(p,x,3.52,1.2,s>0?'退款机':'退票处',1.78,.5)
  box(p,x,2.62,1.12,1.38,.46,.22,dark,.08)
  for(let k=-2;k<3;k++)box(p,x+k*.2,1.79,1.13,.09,.46,.051,ink)
  tube(p,[[x,3.22,-.42],[x,4.27,-.42],[x*.77,4.51,-.42],[s*.64,4.51,-.42]],.25,alpha(blue,.33))
  for(let k=0;k<3;k++)cyl(p,s*(.61+k*1.16),4.51,-.42,.316,.14,metal).rotation.z=pi/2
 }
 const fan=group(root,0,4.36,-1.46)
 ring(fan,0,0,0,.75,.073,ink)
 for(let i=0;i<5;i++){
  let wing=group(fan);wing.rotation.z=i*tau/5
  ball(wing,.343,0,0,.317,.18,.079,blue).rotation.z=.44
 }
 ball(fan,0,0,.08,.18,.18,.15,gold)
 const reply=group(root)
 box(reply,0,0,0,1.42,.91,.063,cream)
 for(let s of [-1,1])rod(reply,[s*.67,.41,.049],[0,-.09,.049],.031,gold)
 text(reply,'已退款',0,-.153,.086,1.25,.45,'#fff0cf','#144946')
 box(root,0,1.45,.59,6.38,.26,1.48,ink)
 for(let j=0;j<26;j++)cyl(root,j*.239-3,1.62,.59,.112,1.26,metal,14).rotation.x=pi/2
 const makeBill=(i,id='037',seat='B12')=>{let b=group(root)
  box(b,0,0,0,1.42,1.41,.067,cream)
  text(b,i?'补发 · '+seat:'原单 · '+seat,0,.408,.041,1.38,.51,i?'#ffad58':'#85eaff','#192135')
  text(b,'#'+id,0,-.206,.041,1.32,.69,'#ffedc1','#172436',95)
  b.rotation.x=-.28;return b}
 const bills=[makeBill(0),makeBill(1)],nextBill=makeBill(0,'038','D05')
 const press=group(root)
 box(press,0,.15,0,1.62,.29,1.26,ink,.096)
 for(let s of [-1,1])box(press,.73*s,.79,-.34,.16,1.39,.39,gold)
 box(press,0,1.53,0,1.73,.3,.79,red,.08)
 const handle=group(press)
 cyl(handle,0,1.95,0,.193,.64,metal)
 ball(handle,0,2.32,0,.56,.27,.47,red)
 box(handle,0,1.27,0,1.19,.23,.71,red)
 plate(press,0,1.52,.419,'查重章',1.61,.45)
 const log=group(press,0,.11,1.05)
 log.rotation.x=-.32
 box(log,0,0,0,1.89,.57,.12,ink,.07)
 const record=badge(log,['暂无记录','已记 037','已记 038'],0,0,.07,1.81,.5,'#123c40','#c4ff87')
 const gate=group(press,-.67,.19,.91)
 box(gate,0,.44,0,.135,1.26,.14,red)
 for(let i=0;i<3;i++)box(gate,0,.11+.32*i,.075,.14,.14,.024,lit(cream))
 ball(gate,0,1.12,0,.108,.108,.1,lit(red))
 const refused=plate(press,0,1.52,.6,'已拦截',1.61,.46,'#ab273a','#fff9de')
 const origin=vec(-3.52,.15,3.6),spots=[origin,vec(-1.82,1.72,.53),vec(1.86,1.72,.53)]
 const pads=spots.map(q=>dock(root,...q.toArray(),.94))
 const edges=pads.map(a=>{
  const g=group(a,0,.109,0)
  for(const side of [-1,1]){
   box(g,0,0,side*.67,1.8,.038,.065,lit(mint))
   box(g,side*.884,0,0,.065,.038,1.38,lit(mint))
  }
  return g
 })
 const path=group(root)
 for(let i=0;i<3;i++)for(const sign of [-1,1])
  box(path,.39*i,.13*sign,0,.09,.37,.062,lit(mint)).rotation.z=sign*.8
 // This is the sole source of retries. The stored copy remains in the slot
 // until the acknowledgement is blown away.
 const copier=group(root,0,0,.12)
 box(copier,0,2.37,0,1.63,1.69,1.03,0x426278,.15)
 plate(copier,0,3.28,.53,'复印机',1.54,.46)
 box(copier,0,2.38,.54,1.47,1.03,.12,dark,.06)
 const stored=plate(copier,0,2.42,.63,'备份 037',1.31,.41,'#ffedc1','#192135')
 const tray=group(root,3.03,.18,3.26)
 box(tray,0,.05,0,3.24,.36,1.42,ink,.18)
 box(tray,0,.23,0,3.05,.08,1.21,metal,.09)
 const money=[coin(root),coin(root)]
 const proof=badge(p,['尚未退款','037 退 1 枚','037 退 2 枚','038 退 1 枚'],0,.78,2.75,3.28,.75,'#192941','#fff1ad')
 // Two distinct trails remain at the decision point. Retries start at the
 // copier, so a stamp on the left can never check their request number.
 const routes=[blue,orange].map((color,i)=>{
  const lane=group(root),start=i?0:-3.9,z=1.96+i*.43
  rod(lane,[start,1.56,z],[3.92,1.56,z],.038,lit(color))
  ball(lane,start,1.56,z,.095,.095,.095,lit(color))
  const arrows=[]
  for(let j=0;j<(i?4:8);j++){
   const a=group(lane,start+j*.97,1.576,z)
   for(const d of [-1,1])box(a,0,0,.064*d,.26,.055,.057,lit(cream)).rotation.y=d*.65
   arrows.push(a)
  }
  return (visible,age)=>{
   lane.visible=visible
   arrows.forEach((a,j)=>a.position.x=start+j*.97+.14+(age*1.19)%1*.72)
  }
 })
 const preview=['复印前','复印后'].map((label,i)=>plate(root,i?1.86:-1.82,2.54,1.27,label,1.81,.46,i?'#304965':'#21415c','#fff9db'))
 const copies=Array.from({length:9},()=>makeBill(1))
 const tally=badge(root,Array.from({length:11},(_,n)=>'拦下 '+n+' 次'),0,3.34,.81,1.82,.58,'#8c2940','#fff1b5')
 const receipt=plate(root,4.08,2.68,1.38,'037 已退',1.63,.48,'#155843','#deff97')
 const paid=plate(root,4.08,2.68,1.38,'038 已退',1.63,.48,'#155843','#deff97')
 const receipt037=plate(root,2.35,.51,4.01,'037',1.01,.38,'#263754','#ffde89')
 const receipt038=plate(root,3.72,.51,4.01,'038',1.01,.38,'#263754','#ffde89')
 const duplicate037=plate(root,3.72,.51,4.01,'037',1.01,.38,'#ac2b42','#fff3cb')
 const stopFan=plate(root,.02,3.92,.29,'已关闭',1.18,.36,'#124e43','#bcff91')
 const broken=plate(copier,0,2.34,.75,'补发已停',1.49,.51,'#842439','#fff7b7')
 const noMoney=plate(root,4.08,2.68,1.38,'未收到',1.61,.49,'#912c37','#ffefac')
 const replacement=makeBill(1,'038','D05')
 const backup038=plate(copier,0,2.42,.63,'备份 038',1.31,.41,'#ffedc1','#192135')
 const trials=[0,1,2].map(i=>payTrials(i))
 const firstPay=3.8,lost=4.92,reissue=5.95,stop=7.13,lastPay=8.25
 return (s,cam,aspect)=>{
  const {k,drag}=s
  const award=k===4
  lobby.visible=award;root.visible=!award
  if(award)return {...gift(s,cam,aspect,s.t),limit:4.55,won:s.t>=4.55,cues:[.72,2.31],sounds:{.72:'coin',2.31:'win'}}
  const disabled=k===5,trial=k===3,off=trial||!!s.fanOff,stamp=disabled?s.prevSeal:trial?s.fanStamp:k
  const missing=disabled&&s.t>=4.36
  const scenario=disabled&&deliver(false)[Number(missing)]
  const ledger=trace('refund'+stamp),[original,copy]=ledger
  const ok=!copy.pay&&trials[stamp].every(v=>v.ok)
  // A successful delivery is followed by a replay of the same request
  // with a different loss. Never charge the replay to the first run.
  const delivered=trial&&s.t<4.8
  const t=disabled?(missing?s.t-4.36:2.15+s.t):trial?(delivered?Math.min(6.4,3.69+s.t):s.t-4.8+3.42):s.t
  const limit=disabled?8.15:ok?17.65:trial?10.82:9.44
  const rest=s.t>=limit&&!ok,retry=rest&&stamp===1
  const stress=ok&&t>=8.21,next=stress&&t>=11.57
  view(cam,aspect,1.89,.47,6.97,12.91,17,11.92)
  water(s.age);burst(s.age,delivered&&t>6.12)
  edges.forEach((a,j)=>{
   a.visible=j!==stamp&&(!!drag||rest&&j>0)
   a.scale.setScalar(1+.042*sin(s.age*6))
  })
  routes[0](rest||!!drag||t<firstPay||next,s.age)
  routes[1](rest||!!drag||!delivered&&t>=reissue&&(!next||t>=13.86),s.age)
  preview.forEach((m,i)=>m.visible=rest&&!drag&&stamp!==i+1)
  path.visible=!delivered&&!ok&&t>=reissue&&t<stop&&!drag
  path.position.set(.2+.69*tween(t,reissue,stop)+.16*sin(s.age*5),1.76,1.51)
  const other=ledger.at(-1),otherPaid=next&&other.pay&&t>=15.88
  money.forEach((m,i)=>{
   const start=i?(ok?15.88:lastPay):firstPay,v=tween(t,start,start+.83)
   m.visible=v>0&&(i?ok?otherPaid:copy.pay:original.pay)
   m.position.set(mix(4.1,2.33+i*1.37,v),2.59+sin(pi*v)*.64-1.52*v*v,1.52+1.78*v)
   m.rotation.set(-.22,pi*2*v,0)
  })
  receipt.visible=t>=firstPay&&!otherPaid;paid.visible=otherPaid
  duplicate037.visible=!ok&&!delivered&&t>=lastPay+.81
  receipt037.visible=t>=firstPay+.81;receipt038.visible=otherPaid&&t>=16.71
  fan.rotation.z=off?-.4:-t*7-(rest?Math.max(0,s.age-limit)*2:0)
  stopFan.visible=off
  const f=tween(t,firstPay+.1,lost),wind=tween(t,lost,lost+.94)
  const steal=off&&!delivered
  bird.g.visible=steal&&t>3.86&&t<6.48
  bird.g.position.set(.81+5.34*(1-tween(t,3.86,lost))-6.5*tween(t,lost,6.48),5.08+.7*(1-f)+1.23*wind,.61)
  bird.flap(t)
  reply.visible=f>0&&(delivered?t<6.19:steal?t<6.48:wind<1)
  reply.position.set(3.99-4.1*f,3.77+.81*f,.62)
  if(t>=lost){
   if(delivered){reply.position.x-=3.94*wind;reply.position.y-=.71*wind}
   else if(steal){reply.position.x=bird.g.position.x-.9;reply.position.y=bird.g.position.y-.51}
   else{reply.position.x-=1.92*wind;reply.position.y+=3.49*wind}
  }
  reply.rotation.z=delivered?0:steal?-.21*wind:7*wind
  proof(otherPaid?'038 退 1 枚':t>=lastPay?'037 退 '+copy.balance+' 枚':t>=firstPay?'037 退 1 枚':'尚未退款')
  const checkAt=stamp===1?.91:2.86
  const logged=original.checked&&t>=checkAt
  toolPos(press,drag,spots[stamp])
  record(next&&t>=15.26?'已记 038':logged?'已记 037':'暂无记录')
  log.visible=stamp!==0&&!drag
  const blocked=copy.checked&&!copy.pay&&t>=stop&&!next
  refused.visible=blocked&&!drag
  gate.visible=blocked&&!drag
  gate.scale.y=tween(t,stop,stop+.19)
  handle.position.y=original.checked?-.36*sin(pi*tween(t,checkAt-.25,checkAt+.25))-.36*sin(pi*tween(t,15.02,15.48)):0
  const [bill,duplicate]=bills
  const left=spots[1].x,right=spots[2].x
  const x=-3.82+(left+3.82)*tween(t,.05,.72)-left*tween(t,1.1,1.77)
   +right*tween(t,2.05,2.68)+(3.94-right)*tween(t,3.06,firstPay)
  bill.visible=t<firstPay
  bill.position.set(x,2.43,1.32)
  stored.visible=t>=1.76&&t<reissue
  stored.scale.setScalar(.78+.22*tween(t,1.76,2.24))
  duplicate.visible=!delivered&&t>=reissue&&t<lastPay
  const emerge=tween(t,reissue,reissue+.37)
  const travel=tween(t,reissue+.38,stop)
  const bounce=tween(t,stop,stop+.37)
  const copyX=copy.pay?right*travel+(3.94-right)*tween(t,stop,lastPay):(right-1.28)*travel-.23*bounce
  duplicate.position.set(copyX,2.43+.09*sin(pi*bounce),.91+.46*emerge)
  duplicate.scale.setScalar(.37+.63*emerge)
  duplicate.rotation.z=blocked?.13*bounce:0
  let rejected=blocked?1:0
  copies.forEach((m,i)=>{
   const dt=t-8.23-i*.29,b=tween(dt,.28,.8)
   m.visible=stress&&dt>=0&&dt<.8
   m.position.set(.71*tween(dt,0,.28)-1.89*b,2.48+1.13*sin(pi*b)-.83*b,1.29+b)
   m.rotation.z=1.12*b;m.scale.setScalar(.75*(1-b))
   if(dt>=.28&&!ledger[i+2]?.pay)rejected++
  })
  tally(stress&&!next?'拦下 '+rejected+' 次':'')
  const fall=tween(t,12.52,13.2)
  nextBill.visible=next&&t<13.2
  nextBill.position.set(-3.73+4.57*tween(t,11.58,12.73),2.44-3.66*fall,1.32+2.79*fall)
  nextBill.rotation.z=-3.72*fall
  backup038.visible=next&&t>12.41&&t<14.21
  replacement.visible=next&&t>=14.21&&!otherPaid
  replacement.position.set(1.86*tween(t,14.21,15.09)+2.19*tween(t,15.42,15.88),2.44,1.32)
  const targets=spots.map((q,j)=>({...tap('pad'+j,['收起','复印前的底座','退款机旁的底座'][j],q.clone().add(vec(0,.13,0)),1.97),
   bounds:[q.clone().add(vec(-1.06,j?.96:.24,-.87)),q.clone().add(vec(1.06,-.05,.92))],quick:rest&&j>0})).filter((_,j)=>j!==stamp)
  const seal=carry('seal','移动查重章',spots[stamp].clone().add(vec(0,1.37,0)),2.18,targets,'拖动查重章')
  seal.bounds=[spots[stamp].clone().add(vec(-1.03,2.87,-.42)),spots[stamp].clone().add(vec(1.03,-.19,1.23))]
  let title='同一笔退票，只退一枚金币',line
  if(t<1.76)line=stamp===1&&logged?'章记下了 037。':'B12 退票，退款单号是 037。'
  else if(t<firstPay)line=stamp===2&&logged?'查重章记下了 037。':'复印机备份了 037，没收到回信就会补发。'
  else if(t<lost)line='钱已退，回信正在路上。'
  else if(t<reissue)line=off?'海鸥叼走了回信！':'风把回信吹走了！'
  else if(t<stop)line='没收到回信，复印机从中间补发 037。'
  else if(blocked)line='账本里已有 037，重复的单子被拦下了。'
  else if(stamp===1)line='补发单从复印机出发，没经过左边的章。'
  else line=t<lastPay?'补发单正送往退款机。':'钱又退了一次！'
  if(delivered){
   title=t<5.86?'关掉风扇，重试这笔退款':'回信送到了！只退了一次'
   line=t<5.86?'这回信封能平安到达吗？':'风停了，回信就一定能送到吗？再试一次。'
  }else if(trial&&t<reissue)title=t<lost?'再试一次 · 风扇已关':'这回是海鸥！'
  if(stress){
   title=next?otherPaid?'两笔退款，各退一枚！':t<12.86?'换一笔新单试试':t<14.21?'这次丢的是原单！':'补发单能拿到钱吗？':'连发十次，037 仍只退一枚'
   line=next?otherPaid?'038 是新单，只退一次。四种情况都通过了。':t<12.86?'038 来了，复印机先留一份备份。':t<14.21?'原单没到查重章，账本还没记过 038。':'备份第一次经过查重章，可以退款！':'每份补发单都带着相同的单号。'
  }
  if(rest){
   title=retry?'补发单从中间出发，绕过了左边的章':off?'风扇关了，037 还是退了两次':'同一笔 037，退了两次'
   line=retry?s.idle<7?'补发单走橙线，没有经过查重章。':'补发单走橙线。把章挪到两条路都经过的地方。':off?'回信还是会丢。让查重章拦住重复的 037。':'没收到回信，橙线又送了一张 037。让查重章拦住它。'
  }
  const sounds=trial?{2.24:'win',4.8:'back',5.18:'coin',6.3:'error',9.63:'coin'}:{[firstPay]:'coin',[lost]:'back',[ok?stop:lastPay]:ok?'clip':'coin'}
  if(disabled){for(const key of Object.keys(sounds))delete sounds[key];Object.assign(sounds,{1.65:'coin',4.36:'back',6.36:'error'})}
  if(original.checked&&!trial&&!disabled)sounds[checkAt]='clip'
  if(ok)Object.assign(sounds,{8.51:'clip',9.38:'clip',10.25:'clip',11.12:'clip',12.83:'back',15.26:'clip',15.88:'coin'})
  broken.visible=disabled&&!rest
  noMoney.visible=missing&&t>=2.1
  if(disabled){
   stored.visible=false;duplicate.visible=false;path.visible=false
   if(!scenario.original){
    bill.position.x=-3.7+4.31*tween(t,0,1.74)
    bill.position.y=2.47-2.5*tween(t,1.5,2.09)
    bill.rotation.z=3.25*tween(t,1.52,2.09)
    bill.visible=t<2.09
    money.forEach(c=>c.visible=false)
    receipt.visible=false
    proof('尚未退款')
   }
   title=missing?t<1.55?'再试一次，换原单丢失':'这次一枚也没退！':'暂停补发，试试只送一张'
   line=missing?rest?'不补发，丢单就没法退款。已恢复补发，换个办法。':'原单没送到，复印机也停了。':t>4.8?'回信丢了，没人补发。只退了一枚。':'原单还在正常送达。'
  }
  if(!missing)bill.rotation.z=0
  const items=rest?[seal]:[]
  if(rest&&!disabled)items.push({...tap('copier','暂停补发',vec(0,2.75,.73),1.55,'停补发'),quiet:true})
  if(!off&&!ok&&!disabled&&t>=lost)items.push({...tap('fan','关闭风扇',vec(0,4.36,-1.46),1.62,rest?'关风扇':''),quiet:true})
  return {title,line,hint:'把章放在复印机右边，两张 037 都会经过这里。',items,
   pickLine:'查重章会记下单号。再遇到同一单就拦下。',sounds,cues:Object.keys(sounds).map(Number),limit,auto:ok?4:undefined}
 }
}
