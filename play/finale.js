import {T,pi,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,colors,mix,hash,vec,group,lit,box,cyl,ball,ring,rod,tube,text,badge,robot,glow} from '../src/world.js'
import {plate,pier,view,tween,carry,tap,fire} from './scenery.js'
import {stageShow} from './concert.js'
import {inspect,seats} from './lab.js'

// Each terminal can be used by click, by keyboard, or by dragging its pass.
// Keep a failed setup intact so its owner can change just one track.
export function routeState(pattern=0){
 return {pattern,routes:[0,0,0],wishes:seats.map((_,i)=>seats[(i+pattern)%3]),attempts:0}
}
export function routeAction(s,id,dest){
 if(id==='dispatch'){
  s.report=inspect(s.routes,s.wishes)
  s.attempts++
  return 1
 }
 if(id.startsWith('route')){
  const i=Number(id.at(-1))
  s.routes[i]=dest?Number(dest.at(-1)):1-s.routes[i]
  s.changed=i
  return 0
 }
}
function booth(root,lane){
 const x=lane?3.87:-3.87,c=colors[lane],p=group(root,x,0,-1.92)
 cyl(p,0,.18,0,1.61,.32,ink,32)
 ring(p,0,.35,0,1.49,.045,lit(c),true)
 for(const side of [-1,1]){
  box(p,side*1.18,1.31,0,.35,2.31,.71,metal,.12)
  box(p,side*1.18,1.45,.38,.18,1.57,.061,lit(c))
  ball(p,side*1.17,2.99,.11,.137,.19,.137,lit(gold))
 }
 box(p,0,2.5,0,3.27,.97,.96,c,.23)
 plate(p,0,2.53,.52,lane?'② 橙站':'① 蓝站',2.51,.65)
 box(p,0,1.26,-.13,2.21,1.64,.57,ink,.11)
 const read=badge(p,['待命','C07','D12','就绪'],0,1.42,.18,1.71,.72,'#0b1930','#fff3c9')
 const bars=Array.from({length:4},(_,i)=>box(p,(i-1.5)*.47,.76,.27,.37,.14,.13,lit(blue)))
 return (jobs,time)=>{
  const job=jobs?.find(j=>j.lane===lane&&j.start<=time&&time<j.end)
  read(job?job.seat:jobs?.some(j=>j.lane===lane&&j.end<=time)?'就绪':'待命')
  bars.forEach((m,i)=>m.material=lit(job&&time-job.start>=i?mint:0x344758))
 }
}
function switchyard(root,i){
 const x=(i-1)*3.86,z=2.51
 const p=group(root,x,0,z)
 cyl(p,0,.16,0,1.42,.32,ink,40)
 const band=ring(p,0,.34,0,1.29,.074,lit(blue),true)
 const bot=robot(p,0,.35,0,i===1?1:0,.82)
 const hat=[0x42caff,orange,violet][i]
 box(bot.head,0,.62,0,1.5,.37,1.21,hat,.15)
 box(bot.head,0,.51,.66,1.46,.11,.57,hat)
 const pass=group(p,0,1.11,.96)
 box(pass,0,0,0,1.92,.86,.13,cream,.11)
 const seat=badge(pass,['C07','D12'],0,0,.086,1.76,.7,'#fff0c2','#12233d')
 const labels=['◀ ① 蓝站','② 橙站 ▶','排队','查到余票','已售完','已出票','候补','重复出票','来不及','等确认']
 const status=badge(p,labels,0,.49,1.41,2.2,.55,'#13233c','#fff3cd')
 const tracks=[0,1].map(l=>{
  const g=group(root),dest=l?3.87:-3.87
  const nodes=[vec(x,.16,2),vec(x,.18,1.12),vec(dest+(i-1)*.42,.19,-.32),vec(dest,.36,-1.42)]
  const curve=new T.CatmullRomCurve3(nodes)
  tube(g,nodes.map(v=>v.toArray()),.116,ink)
  tube(g,nodes.map(v=>[v.x,v.y+.109,v.z]),.066,lit(colors[l]))
  const pulses=Array.from({length:3},()=>ball(g,0,0,0,.108,.079,.108,lit(cream)))
  return (on,age,job,time)=>{
   g.visible=on
   if(!on)return
   pulses.forEach((m,k)=>{
    const a=(age*.68+k/3)%1
    m.visible=!job||time>=job.arrive&&time<job.end
    m.position.copy(curve.getPoint(a));m.position.y+=.2
   })
  }
 })
 return (s,job,time,edit,failed)=>{
  const lane=s.routes[i]
  const drag=s.drag?.id==='route'+i,waiting=job&&time>=job.arrive&&time<job.start
  const working=job&&time>=job.start&&time<job.end
  const done=job&&time>=job.end
  const late=job&&time>10&&job.end>10
  const duplicate=job&&job.seat===s.report.replay.conflict&&time>=s.report.replay.jobs.find(j=>j.duplicate)?.end
  const error=late||duplicate
  seat(s.wishes[i])
  status(error?late?'来不及':'重复出票':done?job.ticket?'已出票':'候补':working?time>=job.start+4&&time<job.confirm?'等确认':job.ticket?'查到余票':'已售完':waiting?'排队':labels[lane])
  const col=error?red:done?mint:colors[lane]
  band.material=lit(col)
  band.scale.setScalar(1+(error?.053:working?.028:0)*sin(s.age*9))
  tracks.forEach((draw,l)=>draw(l===lane,s.age,job,time))
  bot.tick(s.age,done&&!error?.66:0,waiting?.42:.06)
  bot.head.rotation.z+=error?.22*sin(s.age*10):0
  bot.body.rotation.y=(lane?1:-1)*.31
  pass.rotation.z=drag?-.09:edit&&s.changed===i?.3*sin(pi*tween(s.t,0,.4)):0
  pass.position.set(0,1.11+(working?.09*sin(s.age*10):0),.96)
  if(drag)pass.position.copy(s.drag.pos).sub(p.position)
  const source=carry('route'+i,'切换第'+(i+1)+'张 '+s.wishes[i]+' 的售票站',vec(x,1.26,z+.85),2.26,
   [0,1].map(l=>tap('booth'+l,l?'橙站':'蓝站',vec(l?3.87:-3.87,1.82,-1.64),2.57)))
  source.bounds=[vec(x-1.27,2.56,z+.13),vec(x+1.27,.22,z+1.48)]
  source.quiet=true
  return source
 }
}
export function finale(parent,winner){
 const root=group(parent),stage=group(parent)
 const concert=stageShow(stage,winner),water=pier(root,3),burst=fire(root)
 const deck=group(root)
 box(deck,0,.035,.38,12.6,.16,8.63,0x20335a,.32)
 for(const side of [-1,1]){
  const c=side<0?blue:orange
  box(deck,side*6.07,.14,.43,.065,.05,7.74,lit(c))
  for(let i=0;i<14;i++)box(deck,side*5.79,.15,i*.53-3,.18,.065,.09,lit(i%3?c:gold))
 }
 const booths=[booth(root,0),booth(root,1)]
 const switches=[0,1,2].map(i=>switchyard(root,i))
 const chart=group(root,0,2.31,-3.35)
 box(chart,0,0,0,4.73,2.95,.41,dark,.2)
 box(chart,0,1.34,.22,4.18,.042,.09,lit(gold))
 const words=['开场前 10 秒','90 次试跑',...Array.from({length:14},(_,i)=>'用时 '+i+' 秒')]
 const clock=badge(chart,words,0,.82,.24,4,.75,'#142641','#ffefa9')
 const stars=Array.from({length:90},(_,i)=>{
  const m=ball(chart,(i%15-7)*.276,.19-Math.floor(i/15)*.262,.27,.087,.087,.061,lit(mint))
  return {m,start:m.position.clone()}
 })
 const ribbon=group(root,0,3.89,1.28)
 box(ribbon,0,0,0,6.19,2.25,.25,gold,.21)
 text(ribbon,'SEA  LIVE',0,.42,.14,5.91,1.06,'#ffcd4e','#152b49')
 text(ribbon,'90 / 90　全 部 通 过',0,-.57,.141,5.76,.65,'#152b49','#e6ffad')
 const prize=group(root)
 const crown=robot(prize,0,.17,-1.16,0,.61)
 box(crown.head,0,.63,0,1.52,.35,1.16,mint,.15)
 const cue='点观众换站。每站一次办一人，至少 4 秒。同一座位不能卖两次。'
 return (s,cam,aspect)=>{
  const {k,t,age,report}=s
  root.visible=k!==3;stage.visible=!root.visible
  if(k===3)return {...concert(s,cam,aspect),title:'最后一张票，终于找到了主人',line:'90 种顺序都安全。小蓝和阿橙，赶上了第一首歌！'}
  const edit=k===0,trial=k===1,pack=k===2
  const example=edit?null:report.replay
  const time=edit?0:pack?example.seconds:Math.min(example.seconds,Math.max(-1,(t-2.15)*1.86))
  const limit=edit?.4:pack?3.88:2.15+example.seconds/1.86+1.83
  const failed=trial&&!report.ok&&t>=limit
  view(cam,aspect,1.35,.55,10.96,14.46,17,12.61)
  water(age);burst(age,pack)
  crown.tick(age,pack?.74:0,.18)
  prize.visible=!pack
  clock(edit?words[0]:t<2.15&&trial?words[1]:words[2+Math.max(0,Math.floor(time))])
  if(pack&&t>1.65)clock('')
  const tested=edit?0:pack?90:Math.min(90,Math.floor(t*58))
  const fold=pack?tween(t,.15,2.49):0
  stars.forEach(({m,start},i)=>{
   const passed=i<tested&&report.trials[i].safe
   m.material=lit(i>=tested?0x395075:passed?mint:red)
   m.position.copy(start)
   if(pack){
    const a=i*pi/45
    m.position.lerp(vec(3.33*cos(a),1.58+1.54*sin(a),4.91),fold)
    m.position.y+=1.8*sin(fold*pi)*hash(i)
   }
   m.scale.setScalar(.087*(1+(pack?.24:.05)*sin(age*6+i)))
  })
  ribbon.visible=pack&&t>1.61
  ribbon.scale.setScalar(pack?tween(t,1.61,2.53):0)
  ribbon.rotation.z=pack?(1-fold)*1.7:0
  booths.forEach(f=>f(example?.jobs,time))
  const items=switches.map((fn,i)=>fn(s,example?.jobs[i],time,edit,failed))
  const ready=edit||failed
  let title='三位观众，两个座位，十秒开场',line=cue
  if(s.pick)line='把票交给蓝站或橙站。'
  else if(!edit){
   const count=report.passed
   const clash=example.conflict
   const badAt=example.jobs.find(j=>j.duplicate)?.end
   title=pack?'90 颗星，点亮音乐节！':tested<90?'打乱三人的购票顺序…':count+' / 90 次安全准时'
   line=pack?'两个座位，各发一张。第三位进入候补。':t<2.15?'每颗灯代表一次试跑，红灯代表出事了。':
    time<=0?'每人先申请，再确认。售票站等到确认才办完。':clash&&time>=badAt?'两站都查到了 '+clash+'，同一个座位出了两张票！':
    example.jobs.some(j=>time>=j.start+4&&time<j.confirm)?'四格满了，确认消息还没到。后面的人得等一等。':
    time>10?'开场了，还有人没办完。两台机器能一起工作吗？':
    report.ok?'回看最慢的一次。两站同时工作，同座的申请依次处理。':
    clash?'事故回放 · 留意两台机器读到的座号。':'最慢的一次 · 一台机器忙不过来。'
   if(failed)line=clash?clash+' 卖重了。点观众改道，再试一次。':'全部排一个站要 '+example.seconds+' 秒。点观众换站。'
  }
  return {title,line,items:ready?items:[],limit,still:edit||pack,ready,
   pickLine:'拖到想去的售票站，或松手直接换站。',
   hint:'两位都想坐 C07，怎样让他们排同一队，又让 D12 不用等？',auto:pack?3:trial&&report.ok?2:undefined,
   sounds:pack?{1.75:'win'}:trial?{1.61:report.ok?'win':'error',...Object.fromEntries(example.jobs.map(j=>[2.15+j.end/1.86,j.duplicate||j.end>10?'error':'clip']))}:{},
   cues:pack?[1.75]:trial?[1.61,...example.jobs.map(j=>2.15+j.end/1.86)]:[]}
 }
}
