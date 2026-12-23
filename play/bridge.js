import {crossScan,gateTrials} from './lab.js'
import {T,pi,tau,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,colors,mix,smooth,hash,vec,group,lit,alpha,shape,box,cyl,ball,ring,rod,tube,text,badge,shadow,gear,robot,seat,ticketCard,lamp,iconLight,glow,harbor} from '../src/world.js'
import {plate,pier,view,dock,tween,carry,tap,toolPos,fire,coin} from './scenery.js'
import {trace} from './rules.js'

export function bridge(root,winner){
 const water=pier(root),burst=fire(root)
 const gates=[],crew=[]
 const banner=group(root,0,3.31,-3.39)
 box(banner,0,0,0,5.92,1.27,.24,ink,.19)
 const clock=badge(banner,['6 秒','5 秒','4 秒','3 秒','2 秒','1 秒','停检','完成'], -1.56,.128,.14,2.16,.74,'#14223a','#ffdb86')
 const count=badge(banner,[0,1,2,3,4].map(n=>'入场 '+n+'/4'),1.11,.128,.14,3.03,.74,'#14223a','#eeffdc')
 const bars=Array.from({length:12},(_,i)=>box(banner,i*.434-2.39,-.375,.139,.372,.114,.03,lit(mint)))
 for(let i=0;i<2;i++){
  const x=i?1.78:-1.78,c=colors[i]
  const g=group(root,x,0,-.88)
  for(const d of [-1,1]){
   box(g,d*1.11,.86,0,.54,1.72,1.06,ink,.115)
   box(g,d*1.11,1.61,0,.56,.53,1.11,c,.13)
   box(g,d*1.11,1.91,-.15,.34,.12,.44,lit(cream))
   for(let j=0;j<3;j++)box(g,d*1.11,.49+j*.19,.544,.33,.07,.042,metal)
   cyl(g,d*1.11,1.7,-.38,.089,3.4,metal)
  }
  box(g,0,2.93,-.39,2.87,.62,.52,c,.11)
  const status=badge(g,[i?'② 检票口':'① 检票口','围栏挡路','停止检票','已完成','A07 重扫'],0,2.93,-.083,2.42,.47,'#14263c','#fff2bd')
  const door=group(g,-.93,.93,.22)
  box(door,.94,0,0,1.86,.225,.18,cream,.045)
  for(let k=0;k<5;k++)box(door,.21+k*.36,0,0,.159,.236,.194,c,.021).rotation.z=-.18
  
  const timer=[-1,0,1].map(i=>box(g,i*.65,2.49,-.115,.56,.14,.12,lit(ink)))
  const arrows=group(g)
  for(let j=0;j<3;j++)for(const d of [-1,1])box(arrows,d*.18,.011,1.25+j*.66,.102,.019,.52,lit(c),0).rotation.y=d*.86
  const stopSign=group(g,0,1.59,.27)
  for(const d of [-1,1])box(stopSign,0,0,0,.136,.79,.089,lit(red)).rotation.z=d*pi/4
  gates.push({timer,door,status,arrows,stopSign})
 }
 const rail=group(root,3.2,0,1.23)
 cyl(rail,0,.76,0,.098,1.53,metal)
 cyl(rail,0,.11,0,.35,.17,ink)
 const swing=group(rail)
 for(let j=0;j<2;j++){
  box(swing,-1.37,.56+.58*j,0,2.75,.29,.21,gold,.05)
  for(let k=0;k<6;k++)box(swing,-.24-k*.45,.56+.58*j,0,.192,.293,.219,ink,.015).rotation.z=-.36
 }
 cyl(swing,-2.71,.72,0,.116,1.45,gold)
 ball(swing,-2.71,1.54,0,.268,.268,.268,red)
 ring(swing,-2.71,1.54,.02,.34,.038,lit(cream))
 const spare=group(root,4.28,.02,-1.23)
 ring(spare,0,0,0,.39,.056,lit(gold),true)
 for(let i=0;i<4;i++){
  const b=robot(root,0,0,0,i===3?winner:(i+winner+1)%2,.64)
  const hat=group(b.head,0,.56,0)
  if(i!==3){
   box(hat,0,.136,0,1.31,.34,1.09,[violet,red,mint][i],.14)
   box(hat,0,.029,.66,1.29,.1,.59,[violet,red,mint][i])
  }
  const t=ticketCard(b.p,-.81,1.13,.72,['C01','C02','C03','A07'][i],i===3?winner:(i+winner+1)%2,-.18)
  t.scale.setScalar(.56)
  crew.push(b)
 }
 const panel=group(root,0,0,2.2)
 const board=group(panel)
 box(board,0,.71,0,8.9,1.36,3.55,ink,.37)
 box(board,0,1.31,0,8.88,.21,3.52,metal,.1)
 for(let i=0;i<19;i++)cyl(board,i*.37-3.33,1.49,.11,.172,1.44,steel(),16).rotation.x=pi/2
 function steel(){return 0x304866}
 for(const d of [-1,1])box(board,0,1.54,d*.87+.11,7.36,.13,.11,lit(blue))
 const reader=group(board,0,1.51,.11)
 for(let d of [-1,1])box(reader,d*.94,.82,-.58,.29,1.65,.37,0x1c3d55,.105)
 box(reader,0,1.77,-.59,2.24,.57,.56,orange,.11)
 const read=badge(reader,['检票','又扫一次','已放行','已打孔','重复 +1','有孔不计'],0,1.81,-.286,2.04,.517,'#142438','#fff6d7')
 const beam=box(reader,0,.88,-.21,1.7,1.16,.05,alpha(blue,.24))
 const scanTicket=ticketCard(board,0,2.17,.28,'A07',winner);scanTicket.rotation.x=-.42
 const hole=ball(scanTicket,.455,.536,.088,.124,.124,.038,ink)
 ring(hole,0,0,0,1,.09,lit(cream))
 const tool=group(panel)
 box(tool,0,.11,0,1.54,.22,1.07,ink,.1)
 box(tool,0,.59,-.33,1.47,1.06,.42,red,.09)
 const handle=group(tool,0,1.06,0)
 box(handle,0,0,.11,1.65,.34,1.12,red,.15)
 cyl(handle,0,-.32,.48,.168,.43,metal)
 box(handle,0,.29,.12,1.22,.31,.69,cream,.125)
 const exit=plate(board,2.16,1.67,1.02,'出闸口',1.51,.37)
 const tag=plate(tool,0,.68,.681,'打孔钳',1.36,.46)
 const home=vec(-3.07,1.58,.39),mount=vec(2.16,1.59,.11)
 dock(board,2.16,1.54,.11,.89)
 const meter=badge(panel,['等候扫码','首次放行','重复计数！','拦下 1 次','拦下 2 次','拦下 3 次'],0,.77,1.82,3.59,.72,'#10253e','#fce8ad')
 const after=robot(root,4.93,0,.23,winner,.71)
 box(after.head,0,.64,0,1.4,.35,1.19,red,.16)
 box(after.head,0,.55,.64,1.24,.12,.47,red,.05)
 const refund=ticketCard(after.p,-.92,1.15,.93,'B12',winner,.19);refund.scale.setScalar(.82)
 // Keep the count of people and the scan log in view across the cut-in.
 const audit=group(root)
 box(audit,0,0,0,7.9,1.91,.26,ink,.15)
 plate(audit,-1.95,.4,.15,'观众 4 人',3.48,.6,'#104554','#bbffdf')
 const total=badge(audit,['记录 3 人','记录 4 人','记录 5 人'],1.94,.4,.24,3.48,.6,'#263c57','#fff6da')
 const extra=plate(audit,1.94,.4,.3,'记录 5 人',3.48,.6,'#ad2b42','#fff4dd')
 const slips=['C01','C02','C03','A07','A07'].map((n,i)=>plate(audit,(i-2)*1.5,-.43,.24,n,1.31,.53,
  i===4?'#bd293c':i===3?'#ffca57':'#315071',i===3?'#172238':'#fff5dd'))
 const correction=plate(audit,3,-.43,.24,'已拦下',1.31,.53,'#236151','#dbff71')
 const loose=ticketCard(root,0,0,0,'A07',winner)
 const link=group(root)
 const readerStatus=[-1,1].map((dir,i)=>{
  const g=group(link,dir*2.81,0,1.48)
  box(g,0,1.35,0,2.96,2.7,1.86,colors[i],.19)
  box(g,0,2.81,0,3.13,.38,2.01,ink,.13)
  plate(g,0,2.28,.98,i?'② 橙闸':'① 蓝闸',2.42,.53)
  const stamp=badge(g,['无记录','A07 已检','A07 又计入','拒绝重扫'],0,1.37,.99,2.53,.67,'#11273e','#fff2b8')
  const light=box(g,0,.63,.96,1.78,.15,.11,lit(mint))
  const ticket=ticketCard(g,0,3.72,.08,'A07',winner)
  const band=plate(ticket,0,.53,.14,i?'副本':'原票',1.27,.39,i?'#f7a647':'#70dafa','#182635')
  return (t,shared,repeat,backScan,drag)=>{
   const a=tween(t,i?1.79:.03,i?3:.84)
   ticket.visible=a>0
   ticket.position.set(0,3.62+1.16*(1-a),.78)
   ticket.rotation.z=(i?-1:1)*(.13+.33*(1-a))
   if(backScan){
    if(i){
     ticket.position.x=-5.62*backScan
     ticket.position.y+=1.02*sin(pi*backScan)
    }else ticket.visible=backScan<.65
   }
   if(i&&drag?.id==='copyPass')ticket.position.copy(drag.pos).sub(g.position)
   stamp(backScan===1?(i?'无记录':'拒绝重扫'):i?repeat?shared?'拒绝重扫':'A07 又计入':shared&&t>1.48?'A07 已检':'无记录':t>.81?'A07 已检':'无记录')
   light.material=lit(i&&repeat&&!shared&&backScan!==1?red:a===1?mint:gold)
  }
 })
 const origin=vec(-.62,1.17,2.64),socket=vec(1.25,1.17,2.64)
 const cable=group(link)
 box(cable,0,0,0,.67,.56,.58,gold,.11)
 for(const i of [-1,1])box(cable,.43,i*.11,0,.29,.085,.11,cream)
 const cord=cyl(link,0,0,0,.074,1,ink)
 const end=vec(-1.42,1.17,2.64)
 ring(link,...socket.toArray(),.37,.056,lit(gold))
 const pulses=Array.from({length:4},()=>ball(link,0,0,0,.084,.084,.084,lit(mint)))
 const matrix=plate(link,0,.52,3.41,'',2.62,.45)
 const result=badge(matrix,['重扫 2 / 4','重扫 4 / 4'],0,0,.082,2.61,.46,'#132543','#fff9b2')
 const checks=[gateTrials(false),gateTrials(true)]
 const punchTimes=[1.52,3.88,5.08,6.28]
 return (s,cam,aspect)=>{
  const {k,t,drag}=s,detail=k>=2,opened=k>0,fixed=k===3,done=k===5&&t>=5.45&&checks[1].every(x=>x.ok)
  const queue=trace('queue'+Number(opened)),event=trace('ticket'+Number(fixed))
  const stop=queue.frames.length*3
  const rewinding=opened&&!detail&&t<.7
  const drawn=detail?stop:opened?Math.max(0,t-.7):t
  const admitted=queue.frames.reduce((n,w,j)=>n+(drawn>=3*(j+1)?w.length:0),0)
  const shut=drawn>=stop,complete=admitted===4
  const party=k===1&&complete,elapsed=drawn-stop,incident=party&&elapsed>=2.1
  const scans=punchTimes.filter((v,i)=>i<event.length&&t>=v).length
  const counted=3+event.slice(0,scans).filter(e=>e.admit).length
  const shared=k===5,network=k>=4
  const backScan=k===6?tween(t,0,1.1)*(1-tween(t,2.95,4.08)):0
  const repeatScan=k===6?t>4.02:t>=3
  const recorded=network?crossScan(shared)[backScan===1?1:repeatScan?2:0].count:detail?counted:incident?5:4
  audit.visible=detail||party
  audit.position.set(0,detail?4.47:3.58,detail?-1.55:-2.78)
  total('记录 '+recorded+' 人');extra.visible=recorded===5
  slips.forEach((m,i)=>{
   m.visible=i<recorded
   m.scale.setScalar(i>=3&&recorded===5?1+.07*sin(s.age*7):1)
  })
  correction.visible=network?backScan===1||shared&&repeatScan:fixed&&scans>1
  loose.visible=party&&elapsed>=1
  loose.position.set(1.78,1.51+.37*sin(elapsed*7),.95+1.12*sin(elapsed*5))
  loose.rotation.z=.14*sin(elapsed*7)
  clock(shut?complete?'完成':'停检':Math.ceil(stop-drawn)+' 秒')
  count('入场 '+admitted+'/4')
  bars.forEach((bar,i)=>bar.material=lit(shut&&!complete?red:complete?mint:i>=Math.ceil((stop-drawn)*2)?0x35435b:drawn>=3?gold:mint))
  view(cam,aspect,detail?2.08:1.91,detail?1.08:.49,detail?6.82:9.46,detail?12.42:12,17,detail?11.62:11.25)
  water(s.age);burst(s.age,done||party&&elapsed<1)
  banner.visible=!detail&&!party
  for(let gate of gates)gate.door.parent.visible=!detail
  rail.visible=!detail
  panel.visible=detail&&!network;link.visible=network;after.p.visible=done;after.tick(t,.18,.45)
  after.p.position.set(5.18,.74,3.26)
  const rot=opened?1:drag?.id==='rope'?drag.progress:0
  swing.rotation.y=-1.97*rot
  spare.visible=!opened
  crew.forEach((b,i)=>{
   const wave=queue.frames.findIndex(v=>v.includes(i)),lane=wave<0?0:queue.frames[wave].indexOf(i)
   const start=1.54+wave*3,u=wave<0?0:tween(drawn,start,3+wave*3)
   const x0=[-1.86,-3.58,-2.08,-4.04][i],z0=[1.19,1.46,3.48,3.89][i]
   const move=wave===0?tween(drawn,0,.94):wave===1?tween(drawn,1.6,3.89):tween(drawn,4.66,6)
   const x=mix(x0,wave<0&&i===3?-3.38:lane?1.78:-1.78,move)
   const z=mix(mix(z0,wave<0?(i===2?.61:2.11):1.25,move),-4.15,u)
   b.p.visible=(u<1||party)&&!detail
   b.p.position.set(x,0,z);b.p.scale.setScalar(.64*(1-tween(u,.8,1)))
   if(party){
    const v=tween(elapsed,0,.56)
    b.p.position.set((i-1.5)*1.72,0,mix(-2.28,2.13,v))
    b.p.scale.setScalar(.65*v)
   }
   b.tick(shut?s.age:drawn,party&&!incident?.72:.04,.18)
   b.body.position.y+=.116*Math.abs(sin(drawn*9+i))*Number(u>0||move>0&&move<1)
   b.body.rotation.y=shut?.45+.25*sin(s.age*2+i):-.18+sin(drawn*2+i)*.11
   if(shut&&wave<0){b.arms[1].rotation.z=1.53+.24*sin(s.age*4);b.head.rotation.z=-.24}
  })
  gates.forEach(({timer,door,status,arrows,stopSign},i)=>{
   const open=Math.max(...queue.frames.map((wave,j)=>wave.length>i?tween(drawn,1.42+3*j,1.81+3*j)*(1-tween(drawn,2.66+3*j,3+3*j)):0))
   const obstructed=!opened&&i===1
   const progress=shut?3:drawn%3
   timer.forEach((m,j)=>{
    m.material=lit(obstructed?0x374057:progress>=j+.8?mint:progress>=j?gold:0x374057)
    m.scale.y=!shut&&!obstructed&&Math.floor(progress)===j?1.15+.24*sin(s.age*9):1
   })
   stopSign.visible=shut&&!complete
   arrows.visible=!shut&&!obstructed
   status(incident&&i===1?'A07 重扫':shut?complete?'已完成':'停止检票':obstructed?'围栏挡路':i?'② 检票口':'① 检票口')
   door.rotation.z=1.46*open
  })
  if(network){
   view(cam,aspect,2.19,.5,6.28,12.45,17,11.8)
   audit.position.set(0,4.73,-2.21)
   readerStatus.forEach(draw=>draw(k===6?4.36:t,shared,repeatScan,backScan,drag))
   matrix.visible=repeatScan||backScan===1
   result('重扫 '+checks[+shared].filter(x=>x.ok).length+' / 4')
   const plug=drag?.id==='wire'?drag.pos:shared?socket:origin
   cable.position.copy(plug)
   cord.position.lerpVectors(end,plug,.5)
   cord.scale.y=plug.distanceTo(end)
   cord.quaternion.setFromUnitVectors(vec(0,1,0),plug.clone().sub(end).normalize())
   pulses.forEach((m,i)=>{m.visible=shared&&t>.86;m.position.lerpVectors(end,socket,(t*1.31+i/4)%1)})
   const ready=k===4&&t>=4.36
   const items=ready?[carry('wire','连接检票记录',origin,1.35,[tap('sync','接入橙闸',socket,1.29)],'数据线')]:[]
   if(ready)items.push({...carry('copyPass','把副本拖到蓝闸',vec(2.81,3.7,2.26),1.65,[tap('blueGate','在蓝闸重扫',vec(-2.81,3.4,2.26),2.43)],'换闸试刷'),quiet:true})
   if(k===6)return {title:t<1.1?'副本换到蓝闸试试':t<3?'蓝闸记得 A07，拦住了！':'换回橙闸，又多算一人',
    line:t<3?'同一台机器记得自己刚验过的票。':'两边的记录还没连通。',items:[],limit:5.85,auto:4,resume:4.36,cues:[1.1,4.06],sounds:{1.1:'clip',4.06:'error'}}
   return {title:done?'四位观众，四条记录！':shared?'换个闸口再试一次':repeatScan?'同一张票，换个入口又算了一人':'如果另一边拿到没打孔的副本呢？',
    line:done?'有人退 B12 了！去帮候补的朋友看看。':ready?s.probed?'同闸重扫能拦住，换个闸口就漏了。':'四种重扫只拦住两种。把副本拖回蓝闸试试。':shared?t<1.54?'蓝闸发出已检记录。':repeatScan?'先刷蓝闸或橙闸，再任选一闸重扫，四种都只记一次。':'两边都记住了 A07。':'原票上的孔，副本上没有。',
    items,limit:shared?5.45:4.36,won:done,pickLine:s.pick==='copyPass'?'把副本拖回左边的蓝闸。':'把线接到橙闸的圆环。',hint:'把蓝闸的数据线拖到橙闸，两边共用记录。',cues:[.84,3],sounds:{.84:'clip',3:shared?'clip':'error'}}
  }
  if(!detail){
   const pos=vec(3.2-2.71*cos(1.97*rot),1.54,1.23-2.71*sin(1.97*rot))
   if(party)return {title:incident?'只有四个人，怎么记了五个？':'赶上了！四位观众都进场了',
    line:incident?'没有人再过闸，A07 却多记了一次。':'数一数，四个人，四次放行。',items:[],limit:11.55,auto:2,
    cues:[6.7,8.8],sounds:{6.7:'win',8.8:'error'}}
   const title=shut&&!complete?'检票结束，还有 '+queue.remaining.length+' 人没进场':complete?'四位观众都进场了！':'停检前，让四位观众进场'
   const line=rewinding?'回到停检前 6 秒，重新检票。':complete?'等等，A07 怎么扫了两遍？':opened?'两边同时检票，每 3 秒就能进两人。':shut?s.idle<7?'左闸 6 秒只够过两人。右闸一直空着。':'一个口每 3 秒过一人。挪开围栏，两边一起检。':drawn<3?'每个口亮满三格过一人，6 秒后停检。':'右边被围栏挡住，左边只来得及再放一人。'
   return {title,line,
    hint:'拖住红球，把围栏拉到右边的黄圈。',items:opened?[]:[carry('rope','挪开围栏',pos,1.39,[tap('post','停放围栏',vec(4.26,.27,-1.23),1.62)],'挪围栏')],
    cues:opened?[3.7,6.7]:[3,6],sounds:{3:'tick',6:'error',3.7:'tick',6.7:'win'},limit:opened?11.55:stop,auto:queue.remaining.length===0?2:null}
  }
  // The ticket crosses the reader first, then gets punched at the exit.
  const stamped=fixed&&t>=2.57
  const returning=t>=2.96,repeat=scans>1
  const last=punchTimes[Math.max(1,scans-1)]
  let x=-1.69+1.69*tween(t,.26,1.52)+2.16*tween(t,1.69,2.38)-2.16*tween(t,2.96,3.88)
  if(repeat&&fixed)x=1.32*Math.abs(sin(pi*Math.min(1.2,t-last)/1.2))
  scanTicket.position.set(x,2.38+.084*sin(t*6),.41)
  scanTicket.rotation.z=returning?.081*sin(t*6):0
  hole.visible=stamped&&event[0].hole
  beam.visible=punchTimes.some((v,i)=>i<event.length&&Math.abs(t-v)<.23)
  beam.material=alpha(repeat?red:blue,.29)
  read(repeat?fixed?'有孔不计':'重复 +1':returning?'又扫一次':stamped?'已打孔':scans?'已放行':'检票')
  meter(repeat?fixed?'拦下 '+(scans-1)+' 次':'重复计数！':scans?'首次放行':'等候扫码')
  toolPos(tool,drag,fixed?mount:home)
  tag.visible=!fixed;exit.visible=!fixed&&t>=5.82
  if(fixed)tool.position.z=-.15
  handle.position.y=1.06-(fixed?.42*sin(pi*tween(t,2.36,2.8)):0)
  const belt=tap('belt','安装打孔钳',mount.clone().add(vec(0,.54,2.2)),1.84)
  const ticket=tap('scan','给 A07 安装打孔钳',vec(0,2.52,2.59),1.92)
  ticket.bounds=[vec(-1.06,3.25,2.61),vec(1.04,1.51,2.77)]
  const ready=!fixed&&t>=5.82
  const punch=carry('punch','移动打孔钳',home.clone().add(vec(0,.68,2.2)),1.87,[belt,ticket],'打孔钳')
  const title=done?'四位观众，四条记录！':fixed?'再扫三次，还会多记人吗？':ready?'给检过的票留下记号':'回放 · A07 是怎么多算的？'
  const line=done?'有人退 B12 了！去帮候补的朋友看看。':ready?'A07 退回来时，看起来和新票一模一样。':
   repeat?fixed?'第 '+(scans-1)+' 次重扫。看到孔了，记录还是 4 人。':'同一张 A07 又被当成了一个人。':
   returning?'滚轮反转，刚才那张票又回来了！':stamped?'出闸打孔，留个已检的记号。':
   scans?'第一次扫码，第四位观众入场。':'前三位已经进场，跟着最后一张 A07 看。'
  const sounds=fixed?{1.52:'tick',2.57:'clip',3.88:'clip',5.08:'clip',6.28:'clip'}:{1.52:'tick',3.88:'error'}
  return {title,line,hint:'检过的票要留下记号。把红色打孔钳装到出闸口。',pickLine:'对准票面或右边的底座，松手安装。',
   items:ready?[punch]:[],offset:vec(0,0,2.2),limit:fixed?8:5.82,auto:fixed?4:undefined,sounds,cues:Object.keys(sounds).map(Number),won:done}
 }
}
