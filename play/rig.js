import {rigTrials} from './lab.js'
import {pi,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,colors,vec,group,lit,box,cyl,ball,rod,text,badge,robot,glow,lamp} from '../src/world.js'
import {plate,pier,view,tween,carry,tap} from './scenery.js'
import {trace} from './rules.js'

const names=['电源','芯片'],tints=[gold,0x55edce]
// The hand-off starts on frame 1. Hold the final frame for a short soundcheck
// before rerunning the original orders without any human intervention.
const countdownAt=7.8,beat=.75,restartAt=countdownAt+3*beat
const rescueSounds={.74:'lever',1.74:'clip',4.74:'clip',5:'win',
 [countdownAt]:'tick',[countdownAt+beat]:'tick',[countdownAt+2*beat]:'tick',
 [restartAt]:'lever',[restartAt+.7]:'error'}
const rescueCues=Object.keys(rescueSounds).map(Number)
function moduleBox(root,id){
 const g=group(root)
 box(g,0,0,0,1.33,1.32,.59,ink,.14)
 box(g,0,0,.23,1.22,1.19,.26,tints[id],.1)
 if(!id){
  for(const i of [-1,1])box(g,.29*i,.69,0,.29,.13,.28,metal)
  const a=[[.11,.5],[-.24,.18],[.21,.18],[-.09,-.12]]
  a.slice(1).forEach(([x,y],j)=>rod(g,[...a[j],.39],[x,y,.39],.069,ink))
 }else{
  box(g,0,.19,.38,.51,.49,.08,ink,.05)
  box(g,0,.19,.43,.25,.24,.03,lit(mint))
  for(let j=-1;j<=1;j++)for(const side of [-1,1]){
   box(g,.33*side,.19+j*.16,.38,.13,.065,.06,ink)
   box(g,.16*j,.19+.32*side,.38,.07,.15,.06,ink)
  }
 }
 text(g,names[id],0,-.36,.38,1.06,.39,id?'#55edce':'#ffb43c','#101c35',94)
 g.rotation.x=-.24
 return g
}
function board(root,x,side){
 const g=group(root,x,.61,2.54)
 g.rotation.x=-.3
 box(g,0,0,0,3.92,1.04,.42,ink,.15)
 box(g,0,.46,.2,3.58,.075,.03,lit(colors[side]))
 const chips=names.map((n,i)=>plate(g,0,0,.29,n,1.31,.58,i?'#55edce':'#ffb43c','#102239'))
 text(g,'→',0,0,.25,.63,.59,'#14263c','#fff4bc',102)
 const first=group(g,-1.06,0,.4)
 for(const x of [-1,1])for(const y of [-1,1]){
  box(first,x*.72,y*.28,0,.052,.21,.04,lit(cream))
  box(first,x*.62,y*.36,0,.24,.052,.04,lit(cream))
 }
 return (order,t,highlight)=>{
  first.visible=highlight
  first.scale.setScalar(1+.04*sin(t*9))
  for(let id=0;id<2;id++){
   const dir=order===id?-1:1
   const v=tween(t,0,.38)
   chips[id].position.set(dir*1.06*(2*v-1),dir*.45*sin(pi*v),.29+id*.2*sin(pi*v))
  }
 }
}
function loop(root,y,dir){
 const g=group(root,0,y,1.71)
 for(let k=0;k<8;k++)box(g,k*.32-1.12,0,0,.19,.06,.05,lit(red))
 for(let i=0;i<5;i++){
  const a=(i+.5)*pi/5
  box(g,dir*(1.26+.455*sin(a)),dir*.455*(cos(a)-1),0,.17,.06,.05,lit(red)).rotation.z=-a
 }
 const arrow=group(g)
 for(const s of [-1,1])box(arrow,0,.106*s,0,.38,.092,.06,lit(cream)).rotation.z=-dir*s*.74
 return (on,t)=>{g.visible=on;arrow.position.x=dir*((t*1.32)%1-.5)*2.4}
}
export function rig(root,winner){
 const bay=group(root)
 const water=pier(bay,2)
 box(bay,0,2.52,-3.4,9.8,4.6,.51,ink,.27)
 box(bay,0,2.56,-3.12,9.49,4.26,.13,dark,.21)
 const sign=badge(bay,['等待开场','互相等待','暖场演出','开场倒计时 3','开场倒计时 2','开场倒计时 1','调整顺序','启动中','准备就绪'],0,3.73,-3,3.66,.81,'#11203a','#fff5bc')
 const leds=Array.from({length:17},(_,i)=>box(bay,(i-8)*.26,2.93,-2.99,.16,.06,.05,lit(i%2?orange:blue)))
 const checks=Array.from({length:6},(_,i)=>box(bay,(i-2.5)*.66,2.93,-2.97,.54,.17,.1,lit(gold)))
 const spots=[-1,1].map((dir,i)=>{
  const pivot=group(bay,dir*4.32,4.38,-2.92)
  lamp(pivot,0,-5,0,5,1.45,colors[i])
  glow(pivot,0,0,0,3.2,colors[i],.95)
  ball(pivot,0,0,0,.15,.15,.15,lit(cream))
  return pivot
 })
 const controls=[],crew=[],panels=[],lights=[],lamps=[],speakers=[]
 for(let j=0;j<3;j++){
  const x=-1.64+j*.58
  const h=group(bay,x,2.27,-2.84)
  cyl(h,0,0,0,.25,.31,metal).rotation.x=pi/2
  const lens=cyl(h,0,0,.17,.195,.05,ink)
  lens.rotation.x=pi/2
  const bloom=glow(h,0,0,.23,1.5,blue,.9)
  lamps.push({lens,bloom})
 }
 for(let j=0;j<9;j++)speakers.push(box(bay,.36+.185*j,2.24,-2.82,.106,.86,.09,metal))
 for(let i=0;i<2;i++){
  const dir=i?1:-1,x=dir*3.64
  box(bay,x,.24,.1,3.05,.47,2.49,ink,.17)
  box(bay,x,.48,.1,2.95,.1,2.39,colors[i])
  const b=robot(bay,x,.54,.02,i,1.07)
  // A hard hat distinguishes the technicians from the guests in the audience.
  cyl(b.head,0,.66,0,.84,.31,gold,24,.64)
  cyl(b.head,0,.53,.08,.93,.095,gold)
  crew.push(b)
  const info=group(bay,x,4.13,.15)
  box(info,0,0,0,3.19,.76,.23,ink,.1)
  panels.push(badge(info,['灯光组','音响组','等电源','等芯片','工作中','灯光就绪','音响就绪'],0,0,.13,2.71,.6,'#13243c','#fff2be'))
  lights.push(ball(info,-1.45,0,.16,.099,.099,.08,lit(cream)))
  controls.push(board(bay,dir*3.02,i))
 }
 const units=[moduleBox(bay,0),moduleBox(bay,1)]
 const waits=[loop(bay,2.63,1),loop(bay,1.72,-1)]
 const press=group(bay,0,.54,2.52)
 box(press,0,0,0,1.65,.87,1.03,ink,.15)
 cyl(press,0,.48,0,.63,.21,red)
 plate(press,0,.09,.54,'启动',1.36,.57,'#be2f43','#fff6d8')
 const bench=group(bay,0,.59,-.1)
 box(bench,0,0,0,3.63,1.09,1.51,metal,.14)
 const benchLabel=plate(bench,0,0,.81,'共用工具台',2.94,.52)
 const home=id=>vec((id?1:-1)*.86,1.97,.24)
 // Each resource has exactly one physical location at any instant.
 const held=(owner,id,pair)=>vec((owner?1:-1)*(pair?2.17+id*1.43:2.39),1.93,1.05)
 const point=(frame,id)=>{
  const owner=frame.owners[id]
  return owner<0?home(id):held(owner,id,frame.owners[0]===frame.owners[1])
 }
 return (s,cam,aspect)=>{
  const {k,t,orders,drag}=s
  const verified=k===4
  water(s.age);view(cam,aspect,2.25,.51,6.2,13.12)
  const demo=k===0,rescue=k===1,edit=k===2,running=k===3
  const plan=trace('rig'+orders.join(''))
  const run=rescue?trace('yield'+s.give):plan
  const reset=rescue&&t>=restartAt,countdown=rescue&&t>=countdownAt&&!reset
  const frames=reset?plan.frames:run.frames
  const limit=verified?2.52:demo?3.35:rescue?restartAt+4.5:edit?.4:plan.blocked?5.05:6.7
  // Rewind the stalled grab back onto the bench before inviting an edit.
  const returning=(reset||running&&plan.blocked)&&t>=limit-1
  const time=verified?frames.length:returning?limit-t:edit?0:reset?t-restartAt:rescue?t+1:t
  const index=Math.min(frames.length-1,Math.floor(time))
  const a=frames[index],b=frames[Math.min(index+1,frames.length-1)]
  const move=tween(time-index,.15,.82)
  const frame=move<.8?a:b
  const blocked=frame.owners[0]>=0&&frame.owners[1]>=0&&frame.owners[0]!==frame.owners[1]
  const complete=frame.done.every(Boolean)
  const cheering=rescue&&complete&&t>=5&&!countdown
  const relaunch=reset&&!blocked&&!returning
  const litUp=cheering||countdown||relaunch||verified
  const stuck=(reset||running)&&blocked&&!returning
  const phase=cheering?'success':countdown||relaunch?'countdown':stuck?'stalled':edit?'edit':''
  const frozen=demo&&t>=limit
  press.visible=edit
  benchLabel.visible=!edit
  spots.forEach((pivot,i)=>{
   pivot.visible=litUp
   pivot.rotation.z=(i?-1:1)*(.5+.45*sin(t*3.6+i))
   pivot.rotation.x=-.42
  })
  const trials=verified||running?rigTrials(orders):[]
  const checking=verified||running&&plan.blocked&&t>=1.1&&!returning
  const tested=checking?Math.min(6,Math.floor((verified?t:t-1.1)*4)):0
  checks.forEach((m,i)=>{
   m.visible=checking
   if(checking)m.material=lit(i>=tested?0x34435d:trials[i].blocked?red:mint)
  })
  leds.forEach((m,i)=>{
   m.visible=!checking
   m.material=lit(blocked?red:litUp?mint:i%2?orange:blue)
   m.scale.y=litUp?2.8+1.8*sin(t*10+i):1
  })
  lamps.forEach(({lens,bloom},i)=>{
   lens.material=lit(frame.done[0]||litUp?cream:0x344362)
   bloom.visible=frame.done[0]||litUp
   bloom.scale.setScalar(litUp?2.8+.7*sin(t*8+i):1.5)
  })
  speakers.forEach((m,j)=>{
   m.scale.y=(frame.done[1]||litUp) ? .64+.39*sin(s.age*8+j) : .14
   m.material=lit(frame.done[1]||litUp?orange:0x526585)
  })
  sign(edit||returning?'调整顺序':blocked?'互相等待':countdown?'开场倒计时 '+Math.ceil((restartAt-t)/beat):
   complete?(rescue?'暖场演出':'准备就绪'):reset||running?'启动中':'等待开场')
  for(let i=0;i<2;i++){
   const hasBoth=frame.owners.every(owner=>owner===i),worker=crew[i]
   const missing=frame.owners[0]===i?1:0
   panels[i](frame.done[i]?(i?'音响就绪':'灯光就绪'):hasBoth?'工作中':blocked?'等'+names[missing]:i?'音响组':'灯光组')
   lights[i].material=lit(frame.done[i]||hasBoth?mint:blocked?red:gold)
   worker.tick(s.age,cheering?1:frame.done[i]?.62:0,.1)
   worker.body.rotation.y=i?-.41:.41
   worker.head.rotation.z+=blocked?.12*sin(4*s.age):0
   if(!cheering)worker.arms[1-i].rotation.z=(i?-1:1)*(frame.owners.includes(i)?1.42+.18*sin(5*s.age):.56)
   const m=units[i]
   const from=point(a,i),to=point(b,i)
   if(s.viaBench&&rescue&&index===1&&i===s.give&&!reset){
    const middle=vec(0,1.62,-.11)
    if(move<.5)m.position.lerpVectors(from,middle,move*2)
    else m.position.lerpVectors(middle,to,2*move-1)
   }else m.position.lerpVectors(from,to,move)
   if(from.distanceTo(to)>.1)m.position.y+=.53*sin(pi*move)
   m.rotation.z=blocked?.04*sin(4*s.age+i):0
   if(drag?.id==='give'+i){m.position.copy(drag.pos);m.rotation.z=-.17}
   waits[i](blocked&&!drag,s.age)
   controls[i](orders[i],edit&&s.flipped===i?t:1+s.age,countdown||relaunch||stuck)
  }
  let title='灯光和音响，怎么都停了？',line='两台机器人都要拿齐电源和芯片才能开工。',items=[]
  if(blocked)line='左边等'+names[orders[1]]+'，右边等'+names[orders[0]]+'。谁都不肯松手。'
  if(frozen){
   title='让一台机器人先拿齐两件工具'
   line='拖动电源或芯片，放回工具台，或交给对方。'
   items=units.map((u,i)=>carry('give'+i,'让出'+names[i],u.position.clone(),1.55,[
    tap('bench','放回共用工具台',vec(0,1.59,.12),2),tap('robot'+(1-i),'交给'+(i?'灯光组':'音响组'),vec((i?-1:1)*3.64,2.19,.12),2.61)],'让出'))
  }
  if(rescue){
   title='先用完，再交给另一组'
   line=frame.done.some(Boolean)?(s.give?'灯光调好了，轮到音响组了。':'音响调好了，轮到灯光组了。'):'拿齐两件就能工作，用完放回工具台。'
   if(cheering){
    title='抢修成功！'
    line='你让两组轮流用工具，暖场音乐响了！'
   }else if(countdown||relaunch){
    title='正式演出，两组重新开机'
    line='这次让它们自己来。看两边先拿什么。'
   }else if(stuck){
    title='怎么又卡住了？'
    line='左边先拿电源，右边先拿芯片，谁也拿不齐！'
   }
  }
  if(edit){
   const matched=orders[0]===orders[1]
   title=matched?'两组都先拿'+names[orders[0]]+'，试试看！':'刚才靠你解围，重启又卡住了'
   line=matched?'按启动，看看这次谁能先拿齐两件。':s.idle<7?'每组都照着面前的箭头拿工具。点工具条可以换顺序。':'各拿一件就会互相等。点一边的工具条换顺序，再按启动。'
   items=[0,1].map(i=>({...tap('order'+i,'交换'+(i?'音响':'灯光')+'组的取用顺序',vec(i?3.02:-3.02,.61,2.54),2,matched?'':'换顺序'),quiet:matched,
    bounds:[vec((i?3.02:-3.02)-2,1.22,2.5),vec((i?3.02:-3.02)+2,.12,2.8)]}))
   items.push({...tap('startRig','启动两台机器',vec(0,.7,2.55),1.65),quiet:!matched})
  }
  if(running){
   title=blocked?'又各拿了一件！':complete?'舞台准备就绪！':'开机测试'
   line=blocked?'两边都在等对方，试试让它们先拿同一种。':complete?'灯光、音响都好了。再换几种顺序试试。':
    plan.blocked?'两边正在拿不同的工具。':'都先拿'+names[orders[0]]+'，另一组会等它用完。'
  }
  if(running&&checking&&tested===6){
   title=trials.filter(v=>v.blocked).length+' / 6 种顺序卡住了'
   line='一组抢先拿齐就能开机。各拿一件，两边都得等。'
  }
  if(returning){
   title='先把工具放回去'
   line='得改改拿工具的顺序，才不用每次都来帮忙。'
  }
  if(verified){
   const solved=trials.slice(0,tested).filter(v=>v.complete).length
   title=solved<6?'换个开机顺序 · '+solved+' / 6 通过':'舞台就绪 · 6 / 6 种顺序都能开机'
   line=tested<6?'这次换灯光组和音响组轮流抢先。':'临时加开两个座位，三位观众正在等票！'
  }
  return {title,line,items,limit,won:verified&&t>=limit&&trials.every(v=>v.complete),still:!demo,auto:rescue?2:running?(trials.some(v=>v.blocked)?2:4):undefined,
   pickLine:'放回工具台时，已在等的另一组先取。也能直接交给它。',
   hint:edit?'让两条工具栏从同一种工具开始，再按启动。':demo?'等两边停下，把一件工具拖到对面。':line,
   phase,cues:rescue?rescueCues:edit?[]:demo?[.78,1.53]:plan.blocked?[.74]:[.74,2.74,4.74],
   sounds:rescue?rescueSounds:{.78:'lever',1.53:'error',.74:plan.blocked?'error':'lever',2.74:'clip',4.74:'clip'}}
 }
}
