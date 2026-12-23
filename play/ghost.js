import {doorTrials} from './lab.js'
import {pi,sin,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,mix,vec,group,lit,box,cyl,ball,ring,rod,text,badge,robot,glow} from '../src/world.js'
import {plate,pier,view,tween,carry,tap,toolPos,fire} from './scenery.js'
import {trace} from './rules.js'

import {seatStory} from './cutaways.js'
function pass(parent,fresh){
 const p=group(parent)
 box(p,0,0,0,1.74,1.13,.14,cream,.08)
 text(p,fresh?'新票 V2':'旧票 V1',0,.265,.08,1.65,.49,fresh?'#83eaff':'#ffb577','#12223e',86)
 text(p,'B12',0,-.22,.08,1.61,.49,'#fff2cd','#182538',92)
 p.rotation.x=-.23
 return p
}
function entrance(root,x){
 const g=group(root,x,0,-.68),left=x<0
 for(const s of [-1,1]){
  box(g,s*1.25,1.66,0,.31,3.28,.64,ink,.085)
  box(g,s*1.25,1.29,0,.46,1.68,.84,metal,.09)
  box(g,s*1.25,2.03,0,.48,.31,.87,left?blue:orange,.07)
 }
 box(g,0,3.28,0,3.15,.9,.77,left?blue:orange,.14)
 const status=badge(g,['① 认旧票','① 认新票','② 认旧票','② 暂停','② 认新票','旧票通过','新票被拒','旧票被拒','新票通过'],0,3.3,.406,2.68,.61,'#13233c','#fff7d7')
 const bar=group(g,-1.15,1.26,.21)
 box(bar,1.12,0,0,2.24,.19,.24,cream)
 for(let j=0;j<5;j++)box(bar,.2+.45*j,0,0,.21,.207,.26,left?blue:orange)
 const light=box(g,0,2.81,.28,2.17,.12,.16,lit(mint))
 return (local,open,message,bad)=>{
  status(message||(left?(local===2?'① 认新票':'① 认旧票'):local===2?'② 认新票':local?'② 认旧票':'② 暂停'))
  bar.rotation.z=1.47*open
  light.material=lit(bad?red:local===2?mint:gold)
 }
}
export function ghost(parent,winner){
 const root=group(parent),lobby=group(parent)
 const conflict=seatStory(lobby,winner,true)
 const water=pier(root,4),burst=fire(root)
 const left=entrance(root,-3.65),right=entrance(root,3.65)
 // Two visible records are on the gate pedestals, below the physical barriers.
 const records=[-4.94,4.94].map((x,i)=>{
  box(root,x,.55,2.06,2.31,1.08,1.02,ink,.14)
  plate(root,x,.44,2.62,'本地记录',1.96,.46)
  box(root,x,1.55,2.06,2.05,1.41,.38,dark,.1)
  const card=pass(root,!i)
  card.position.set(x,1.59,2.36)
  return card
 })
 const empty=plate(root,4.94,1.57,2.32,'空',1.53,.61)
 const updated=pass(root,true)
 // Show which local copy has the update, independently of cable power.
 const relays=[-1,1].map(dir=>{
  const g=group(root,dir*5.86,0,-2.64)
  g.rotation.y=-dir*.28
  box(g,0,1.99,0,1.33,4,.97,ink,.13)
  const bays=Array.from({length:7},(_,j)=>{
   box(g,0,.45+j*.51,.5,1.21,.41,.14,metal)
   box(g,-.15,.45+j*.51,.58,.65,.09,.04,dark)
   return ball(g,.37,.45+j*.51,.6,.084,.084,.05,lit(mint))
  })
  const edge=box(g,0,3.99,0,1.23,.06,.94,lit(mint))
  const led=box(root,dir*4.94,.024,2.91,2.45,.044,.128,lit(mint))
  return (online,updated,age)=>{
   const color=!online?red:updated?mint:gold
   led.material=edge.material=lit(color)
   bays.forEach((b,i)=>b.material=lit(!online?red:(Math.floor(age*7)+i)%7<3?color:0x25485d))
  }
 })
 const rack=group(root,0,0,-1.16)
 box(rack,0,1.94,0,2.82,3.9,1.72,ink,.24)
 box(rack,0,2.18,.82,2.49,1.65,.25,metal,.09)
 plate(rack,0,3.53,.91,'票务中心',2.4,.56)
 const master=pass(rack,true);master.position.set(0,2.29,1.12);master.scale.setScalar(1.18)
 for(let j=0;j<3;j++){
  box(rack,0,.41+j*.32,.87,2.36,.23,.18,metal)
  for(let a=0;a<4;a++)ball(rack,-.91+a*.19,.41+j*.32,.99,.052,.052,.048,lit(j===1?blue:mint))
 }
 const bin=group(root,0,0,2.55)
 box(bin,0,.53,0,2.43,1,1.25,0x99483a,.15)
 box(bin,0,1,0,2.56,.17,1.34,orange,.08)
 box(bin,0,1.1,0,2.14,.07,.63,dark)
 plate(bin,0,.53,.65,'作废口',1.83,.47)
 const socket=vec(1.68,2.7,.25),home=vec(1.96,1.36,1.54)
 const cordEnd=vec(2.4,2.07,-.24)
 for(const side of [-1,1]){
  const port=group(root,side*1.68,2.7,.25)
  box(port,0,0,0,.55,.81,.54,ink,.08)
  ring(port,0,0,.28,.231,.055,lit(side<0?mint:gold))
 }
 rod(root,[-2.4,2.07,-.24],[-1.68,2.7,.25],.072,lit(mint))
 const plug=group(root)
 box(plug,0,0,0,.69,.49,.58,gold,.1)
 for(let i of [-1,1])box(plug,-.41,.11*i,0,.27,.087,.12,cream)
 const wire=cyl(root,0,0,0,.076,1,ink,12)
 const link=badge(root,['断线','已连接','漏接更新'],1.88,.48,2.63,1.15,.41,'#15253a','#ffedab')
 const packets=Array.from({length:2},()=>ball(root,0,0,0,.083,.083,.083,lit(cream)))
 const rejected=pass(root,false),visitor=robot(root,5.45,0,.52,1-winner,.82)
 const ticket=pass(visitor.p,true)
 ticket.position.set(-.17,1.05,.88)
 ticket.scale.setScalar(.83)
 ticket.rotation.z=.08
 const stamp=plate(rejected,0,.28,.133,'已退票',1.56,.42,'#ae2737','#fff7d7')
 stamp.rotation.z=-.09
 const copy=pass(root,true),name=winner?'小蓝':'阿橙'
 const positions=[home,vec(4.94,1.59,2.36),vec(0,2.29,-.04)]
 const tools=[
  carry('plug','接回断线的插头',home,1.13,[tap('socket','接到黄色插座',socket,1.15)],'接线'),
  carry('stale','拖走右闸的旧记录',positions[1],1.99,[tap('bin','投入作废口',vec(0,1.06,2.55),2.04)],'清掉旧记录'),
  carry('master','从票务中心复制新记录',positions[2],2.07,[
   tap('reader','送入右闸',positions[1],2.03),tap('otherReader','送入左闸',records[0].position,2.03)],'送新票')
 ]
 const oldMaster=pass(rack,false);oldMaster.position.copy(master.position);oldMaster.scale.copy(master.scale)
 const oldLeft=pass(root,false);oldLeft.position.copy(records[0].position)
 const departing=robot(root,3.49,0,2,winner,.76)
 box(departing.head,0,.64,0,1.4,.35,1.19,red,.16)
 box(departing.head,0,.55,.64,1.24,.12,.47,red,.05)
 const stub=pass(departing.p,false)
 stub.position.set(.12,1.06,.89);stub.scale.setScalar(.86)
 plate(stub,0,.28,.15,'已退票',1.58,.44,'#b52d45','#ffefc4')
 const transfer=[-1,1].map(dir=>{
  const msg=group(root)
  box(msg,0,0,0,.86,.62,.12,lit(cream),.06)
  text(msg,'新',0,0,.074,.79,.58,'#54d8ff','#0b2840')
  glow(msg,0,0,-.11,2.02,blue,.68)
  return msg
 })
 const testing=pass(root,false),sample=pass(root,true)
 plate(testing,0,.28,.145,'已退票',1.54,.42,'#ad293b','#fff5ca')
 const guest=carry('guest','带新票走左闸',vec(3.13,1.11,3.14),1.68,
  [{...tap('leftDoor','从左闸入场',vec(-3.65,1.58,-.42),2.12,'走左闸'),quick:true}])
 guest.bounds=[vec(2.41,2.24,2.63),vec(3.86,.15,3.01)]
 const start=3.94
 return (s,cam,aspect)=>{
  const reversing=s.k===6
  const emptyProbe=s.k===7
  const k=emptyProbe?2:reversing?4:s.k,t=reversing?5.58*(1-s.t/1.94):s.t,drag=s.drag
  const rewindText={title:'◀◀　回到检票前',line:'把右闸修好，退掉的票就进不来了。',rewinding:true}
  lobby.visible=k===5;root.visible=!lobby.visible
  if(k===5){
   const back=t>3.52
   const scene=conflict(s,cam,aspect,back?1.89*(1-tween(t,3.52,4.55)):t)
   return {...scene,...(back?rewindText:{}),limit:4.55,auto:6,cues:[1.39,3.52],sounds:{1.39:'error',3.52:'back'}}
  }
  const final=k===3,detour=k===4,swap=final&&s.overwrite
  const syncAt=swap?1.72:.98
  const limit=[start+5.4,3.15,1.16,syncAt+5.34,5.58][k]
  const ready=t>=limit
  const intro=k===0&&t<start
  const connected=intro&&t<.73
  const record=trace('cache')[detour?0:final&&t<syncAt?(swap&&t<.65?1:2):k]
  const scans=doorTrials(2,record.local)
  const won=final&&ready&&scans.every(x=>x.ok)
  view(cam,aspect,1.83,.47,6.36,14.21,17,10.59)
  water(s.age);burst(s.age,won||detour&&!reversing&&t>1.94&&t<3.18)
  const localOld=intro&&t<2.92,centerOld=intro&&t<1.52
  oldMaster.visible=centerOld;master.visible=!centerOld
  oldLeft.visible=localOld;records[0].visible=!localOld
  transfer.forEach((m,i)=>{
   const u=tween(t,1.64,2.95),drop=tween(t,2.16,3.54)
   m.visible=intro&&t>1.63&&t<(i?3.54:2.95)
   m.position.set(i?1.31+1.14*tween(t,1.64,2.16):-(1.31+3.63*u),i?2.91-4.6*drop:2.71+.89*sin(pi*u)-1.13*u,.83+1.57*u)
   m.rotation.z=i?drop*4:0
   m.scale.setScalar(i?1-drop*.7:1)
  })
  // Re-check the old pass on reconnection, before any record is replaced.
  const probe=k===1&&t<2.48
  const cycle=emptyProbe?t+2.33:final?t-syncAt:probe?t-.12:k===0?t-start:5.4
  const oldScan=(k===0||final||probe)&&cycle>=0&&cycle<2.33
  const newScan=(k===0||final||emptyProbe)&&cycle>=2.33
  const first=tween(cycle,0,.92),second=tween(cycle,1.17,2.23)
  rejected.visible=oldScan
  rejected.position.set(3.49+(record.old?0:.48*second),2.14+.29*sin(pi*first),2.43-1.65*first-(record.old?4.56*second:-1.24*second))
  rejected.rotation.z=record.old?0:-.4*second
  rejected.scale.setScalar(1-.96*tween(cycle,1.84,2.32))
  testing.visible=final&&oldScan
  testing.position.copy(rejected.position);testing.position.x*=-1
  testing.scale.copy(rejected.scale);testing.rotation.z=-rejected.rotation.z
  const approach=tween(cycle,2.33,3.11),walk=tween(cycle,3.39,4.53)
  const inGate=newScan?approach*(record.fresh?1:1-walk):0
  visitor.p.visible=!intro&&(k!==0||cycle>=2.05)
  visitor.p.position.set(mix(3.13,3.77,inGate),.085*Math.abs(sin(inGate*pi*3)),2.54-1.89*inGate-(record.fresh?3.47*walk:0))
  visitor.p.scale.setScalar(.85*(k===0?tween(cycle,2.05,2.38):final?1-tween(t,.04,.6)+tween(cycle,2.05,2.38):probe?.7:1))
  visitor.body.rotation.y=-.26
  visitor.tick(s.age,record.fresh&&walk>.25||detour&&t>1.4?.76:0,.12)
  visitor.head.rotation.z+=newScan&&!record.fresh&&cycle>3.1?-.25:0
  if(final&&cycle>4.15)visitor.p.scale.multiplyScalar(1-tween(cycle,4.15,4.92))
  if(drag?.id==='guest')visitor.p.position.copy(drag.pos).sub(vec(0,1.11,.59))
  const scanOld=oldScan&&cycle>.86,scanNew=newScan&&cycle>3.06
  const bad=scanOld?!record.old:scanNew?!record.fresh:false
  const open=record.old&&oldScan?tween(cycle,.83,1.17)*(1-tween(cycle,2,2.32)):
   record.fresh&&newScan?tween(cycle,3.04,3.36)*(1-tween(cycle,4.21,4.58)):0
  sample.visible=final&&newScan&&cycle<4.58
  sample.position.set(-3.63,1.9,2.54-1.89*approach-3.47*walk)
  sample.scale.setScalar(tween(cycle,2.33,2.56)*(1-tween(cycle,4.11,4.58)))
  departing.p.visible=detour&&t>=2.69
  if(detour){
   const cross=tween(t,0,1.14),go=tween(t,1.38,2.57),sneak=tween(t,2.76,3.86),slip=tween(t,4.04,5.45)
   visitor.p.position.set(3.13-6.78*cross,.11*Math.abs(sin(t*11)),2.57+1.92*sin(pi*cross)-1.46*cross-4.12*go)
   departing.p.position.set(3.67,.09*Math.abs(sin(t*10)),3.68-2.68*sneak-4.23*slip)
   departing.p.scale.setScalar(.8*tween(t,2.72,3.19))
   departing.tick(s.age,.1,.28)
   left(2,tween(t,1,1.39)*(1-tween(t,2.34,2.68)),t>1.14?'新票通过':'',false)
   right(1,tween(t,3.71,4.05)*(1-tween(t,5.11,5.48)),t>3.84?'旧票通过':'',t>3.84)
  }else{
   left(localOld?1:2,final?open:0,final&&scanOld?'旧票被拒':final&&scanNew?'新票通过':'',final&&scanOld)
   right(record.local,open,scanOld?(bad?'旧票被拒':'旧票通过'):scanNew?(bad?'新票被拒':'新票通过'):'',bad)
  }
  const online=record.online||connected
  relays[0](true,!intro||t>=2.16,s.age)
  relays[1](online,record.local===2||connected,s.age)
  link(online?'已连接':intro&&t>2.18?'漏接更新':'断线')
  const drop=intro?tween(t,.73,1.34):online?0:1
  toolPos(plug,drag?.id==='plug'?drag:null,socket.clone().lerp(home,drop))
  plug.rotation.z=-.27-.41*drop
  const end=plug.position.clone().add(vec(.27,-.13,0))
  wire.position.lerpVectors(end,cordEnd,.5)
  wire.scale.y=end.distanceTo(cordEnd)
  wire.quaternion.setFromUnitVectors(vec(0,1,0),cordEnd.clone().sub(end).normalize())
  wire.material=lit(online?mint:red)
  packets.forEach((m,i)=>{
   m.visible=online
   m.position.lerpVectors(end,cordEnd,(s.age*1.08+i/2)%1)
  })
  const stale=records[1],dispose=emptyProbe?1:k===2||swap?tween(t,0,.76):0
  stale.visible=record.local===1||(k===2||swap)&&dispose<1
  stale.position.copy(positions[1]).lerp(vec(0,.81,2.55),dispose)
  stale.position.y+=1.37*sin(pi*dispose)
  stale.rotation.z=dispose*1.9;stale.scale.setScalar(1-dispose*.92)
  if(drag?.id==='stale')stale.position.copy(drag.pos)
  empty.visible=record.local===0
  updated.visible=record.local===2
  updated.position.copy(positions[1])
  copy.visible=drag?.id==='master'||final&&t<syncAt
  const fly=tween(t,syncAt-.98,syncAt)
  copy.position.copy(positions[2]).lerp(positions[1],fly)
  copy.position.y+=.86*sin(pi*fly)
  copy.scale.setScalar(1.16-.16*fly)
  if(drag?.id==='master')copy.position.copy(drag.pos)
  records[0].position.set(-4.94,1.59,2.36)
  if(drag?.id==='valid')records[0].position.copy(drag.pos)
  if(reversing)return {...rewindText,items:[],still:true,limit:1.94,auto:0,returnTime:start+5.4}
  let title='B12 换了主人，右闸还认旧票',line,hint,pickLine,items=[]
  if(intro){
   title=t<1.52?'回看换票那一刻':'两台闸机都收到新票了吗？'
   line=t<.73?'换票前，两边记着同一张票。':t<2.16?'右闸掉线了！这时中心发出新记录。':'左闸收到了，右闸错过了这次更新。'
  }else if(detour){
   title=t<1.42?'去左闸试试':t<3.83?name+'进场了！':'右边怎么也开门了？'
   line=t<2.76?'左闸收到了新记录。':'退掉的旧票，竟然还能打开右闸！'
  }else if(k===0){
   line=oldScan?(scanOld?'退掉的旧票，右闸竟然放行了！':'试刷已经退掉的旧票。'):scanNew?name+'的新票却被拦住了。':name+'拿着新票来了。'
   if(ready){
    title=s.detoured?'回到入场前，别让旧票再开门':'新票进不去，旧票却能开门'
    line=s.detoured?'换个入口帮了一个人，右闸还得修。':'可以带'+name+'走左闸，也可以先修断线。'
    items=[tools[0],{...tools[2],quiet:true,caption:''},...(s.detoured?[]:[guest])]
    pickLine=s.pick==='guest'?'带着新票，拖到左边的检票口。':'把黄色插头接到中心右侧的圆环。'
   }
   hint='右闸漏掉了更新，把插头接回票务中心。'
  }else if(k===1){
   title=t<1?'网络接通！再刷旧票试试':'接上线了，旧票竟然还能过'
   line=t<1?'连上网络，闸机里的卡换了吗？':ready?'对比票务中心和两个闸口，它们记住的票一样吗？':'右闸还在读自己存的旧卡。'
   if(ready)items=[tools[1],{...tools[2],caption:'替换'}, {...carry('valid','查看左闸记录',vec(-4.94,1.59,2.36),1.99,tools[1].to),quiet:true}]
   hint='把中心的新记录拖到右边的旧卡上，或先把旧卡投入作废口。'
   pickLine=s.pick==='valid'?'左闸记录是新的。':'把过期的记录拖进中间的作废口。'
  }else if(emptyProbe){
   return {title:t<.77?'拿新票试试空闸机':'旧票进不去，新票也进不去',
    line:'右闸没有记录，认不出任何一张 B12。',limit:3.31,items:[],still:true,auto:2,resume:1.16,cues:[.76],sounds:{.76:'error'}}
  }else if(k===2){
   title='右闸空了，等一份新记录'
   line=s.probed?'右闸需要最新的记录。':'旧记录清掉了。点观众试刷，或给右闸送新记录。'
   if(ready)items=[tools[2],{...tap('probeDoor','试刷新票',vec(3.13,1.27,2.61),1.66,'试刷'),quiet:true}]
  }else{
   title=won?'四次试刷，两边都只认新票了！':cycle<0?'更新右闸的记录':cycle<2.33?'两边都能拦住旧票吗？':'再用新票测试两个入口'
   line=won?name+'进场了！可舞台怎么还没亮？':cycle<0?(swap&&t<.74?'取出旧卡。':'从中心复制新记录。'):
    cycle<2.33?'旧票试刷，两边都应该关门。':scanNew?'新票放行！':'左闸试刷，'+name+'走右闸。'
  }
  const sounds=k===0?{.73:'back',2.16:'error',2.92:'clip',4.82:'lever',7.08:'error'}:detour?{1.36:'win',3.87:'error'}:
   final?{[syncAt]:'clip',[syncAt+.87]:'error',[syncAt+3.1]:'lever'}:k===1?{.16:'clip',1.06:'error'}:{.46:'clip'}
  return {title,line,hint:hint||line,pickLine,items,limit,won,still:k===1||k===2,auto:detour?5:undefined,
   sounds,cues:Object.keys(sounds).map(Number)}
 }
}
