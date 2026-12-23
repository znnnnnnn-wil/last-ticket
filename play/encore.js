import {summary} from './experiments.js'
import {T,pi,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,vec,group,lit,box,cyl,ball,ring,tube,text,badge,robot,glow} from '../src/world.js'
import {plate,pier,view,tween,carry,tap,fire} from './scenery.js'
import {signs,laneNames,count} from './tide.js'

const colors=[blue,orange,0xb68aff],nums=['①','②','③']
const laneX=(n,i)=>(i-(n-1)/2)*(n===2?6.8:4.35)
const guestX=(n,i)=>(i-(n-1)/2)*12/n
function booth(root,i){
 const p=group(root),tint=colors[i]
 cyl(p,0,.15,0,1.57,.3,ink,36)
 ring(p,0,.32,0,1.5,.064,lit(tint),true)
 box(p,0,1.54,0,3.04,2.64,1.36,ink,.24)
 box(p,0,2.64,0,3.26,1.02,1.58,tint,.17)
 const label=badge(p,[2,3,4,5,6].map(d=>nums[i]+laneNames[i]+' '+d+'秒'),0,2.67,.82,2.89,.65,'#10203a','#fff0c7')
 const sign=badge(p,[...signs,'空闲','完成','等确认',...Array.from({length:7},(_,j)=>j+' 人')],0,1.51,.731,2.17,.84,'#07182a','#f2fcff')
 const bars=Array.from({length:6},()=>box(p,0,.88,.73,.29,.12,.08,lit(mint)))
 for(const dir of [-1,1]){
  box(p,dir*1.34,1.29,.69,.09,1.47,.05,lit(tint))
  ball(p,dir*1.23,3.16,0,.12,.12,.12,lit(cream))
 }
 return (s,jobs,time)=>{
  const {speeds}=s.map,d=speeds[i]
  p.visible=!!d
  if(!d)return
  p.position.set(laneX(speeds.length,i),0,-2.61)
  const active=jobs?.find(j=>j.lane===i&&time>=j.start&&time<j.end)
  const qty=s.routes.filter(l=>l===i).length
  label(nums[i]+laneNames[i]+' '+d+'秒')
  sign(!jobs?qty+' 人':active?time>=active.start+d?'等确认':active.seat:jobs.some(j=>j.lane===i&&j.end>time)||!qty?'空闲':'完成')
  bars.forEach((m,k)=>{
   m.visible=k<d;m.position.x=(k-(d-1)/2)*.36
   m.material=lit(active&&time>=active.start+k?mint:jobs?0x34405d:tint)
  })
 }
}
function guest(root,i,n,m,portrait){
 const back=i<3
 const x=portrait?guestX(back?3:n-3,back?i:i-3):guestX(n,i),z=portrait?(back?1.14:6.67):2.06
 const p=group(root,x,0,z),scale=portrait?1.04:Math.min(1,4.4/n)
 p.scale.setScalar(scale)
 cyl(p,0,.17,0,1.21,.31,ink,40)
 const rail=ring(p,0,.33,0,1.15,.073,lit(mint),true)
 const bot=robot(p,0,.37,0,i%2,.83)
 const shade=[blue,orange,violet,0x54debb,0xff7281,gold][i]
 box(bot.head,0,.62,0,1.61,.35,1.22,shade,.14)
 box(bot.head,0,.54,.66,1.52,.09,.53,shade)
 const pass=group(p,0,1.12,1.05)
 box(pass,0,0,0,2.01,.92,.16,cream,.1)
 const seat=badge(pass,signs,0,0,.096,1.93,.86,'#fff1c8','#0e2341')
 const labels=laneNames.map((a,j)=>nums[j]+a)
 const state=badge(p,[...labels,'已出票','候补','超时','卖重了','有票','排队','等确认','已售完','重试 ×'],0,.37,1.36,2.35,.64,'#071833','#fff6c9')
 const paths=Array.from({length:m},(_,j)=>{
  const r=group(root)
  const end=laneX(m,j)
  const nodes=[[x,.25,z-.58],[x,.27,z-1.25],[end+(i-(n-1)/2)*.34,.24,-.71],[end,.4,-2.25]]
  const curve=new T.CatmullRomCurve3(nodes.map(v=>vec(...v)))
  tube(r,nodes,.114,ink)
  tube(r,nodes.map(([a,b,c])=>[a,b+.102,c]),.067,lit(colors[j]))
  const dot=ball(r,0,0,0,.126,.095,.126,lit(cream))
  return (on,a)=>{
   r.visible=on
   if(on){dot.position.copy(curve.getPoint(a));dot.position.y+=.18}
  }
 })
 return (s,example,time)=>{
  const lane=s.routes[i],j=example?.jobs[i],drag=s.drag?.id==='route'+i
  const clash=j&&j.ticket&&j.seat===example.conflict&&time>=example.jobs.find(a=>a.duplicate)?.end
  const late=j&&j.end>s.map.deadline&&time>s.map.deadline
  const done=j&&time>=j.end,working=j&&time>=j.start&&!done
  const retry=example?.retries.some(a=>a.id===i&&time>=a.at&&time<a.at+.85)
  const bad=clash||late
  const tint=bad?red:done?mint:colors[lane]
  rail.material=lit(tint)
  rail.scale.setScalar(1+(bad?.075:working?.04:0)*sin(s.age*9))
  bot.tick(s.age,done&&!bad?.63:0,working?.42:.05)
  bot.head.rotation.z+=bad?.18*sin(s.age*9):0
  seat(s.wishes[i])
  state(clash?'卖重了':late?'超时':retry?'重试 ×':done?j.ticket?'已出票':'候补':working?time>=j.start+s.map.speeds[lane]?'等确认':j.ticket?'有票':'已售完':j&&time>=j.arrive?'排队':labels[lane])
  pass.position.set(0,1.12,1.05)
  if(drag)pass.position.copy(s.drag.pos).sub(p.position).divideScalar(scale)
  pass.rotation.z=drag?-.16:s.k===0&&s.changed===i?.26*sin(pi*tween(s.t,0,.4)):0
  paths.forEach((f,k)=>f(k===lane,(s.age*.85+i*.19)%1))
  const source=carry('route'+i,'第'+(i+1)+'位 '+s.wishes[i]+'，当前'+laneNames[lane]+'，点按换站',vec(x,scale*1.39,z+scale*.77),1.95,
   s.map.speeds.map((d,k)=>tap('booth'+k,laneNames[k]+' 每人 '+d+' 秒',vec(laneX(m,k),1.78,-2.04),2.74)))
  source.bounds=[vec(x-1.12*scale,2.71*scale,z),vec(x+1.12*scale,.07,z+1.55*scale)]
  source.quiet=true
  return source
 }
}
export function encore(root){
 const water=pier(root,5),burst=fire(root)
 const deck=group(root)
 box(deck,0,.061,0,13.23,.19,9.04,0x0c2239,.35)
 for(const dir of [-1,1]){
  box(deck,dir*6.42,.18,.05,.061,.08,8.51,lit(0x4bfbce))
  for(let n=0;n<22;n++)box(deck,dir*6.17,.18,n*.37-3.89,.23,.047,.074,lit(n%4===0?gold:0x367296))
 }
 const mast=group(root,0,0,-4.46)
 const lamps=Array.from({length:count},(_,i)=>{
  const j=i%45
  return box(mast,(j-22)*.266,3.53-Math.floor(i/45)*.26,.19,.186,.18,.09,lit(blue))
 })
 box(mast,0,3.4,0,12.4,.79,.33,dark,.15)
 for(const d of [-1,1])box(mast,6.02*d,1.66,0,.16,3.24,.15,metal)
 const booths=[0,1,2].map(i=>booth(root,i))
 const extra=group(root)
 box(extra,0,.061,6.24,13.23,.19,4.02,0x0c2239,.28)
 for(const dir of [-1,1])box(extra,dir*6.42,.18,6.24,.061,.08,3.97,lit(0x4bfbce))
 const layouts=new Map()
 return (s,cam,aspect)=>{
  const {t,age,map,report}=s
  const n=s.wishes.length,m=map.speeds.length
  const portrait=aspect<.86&&n>=5
  extra.visible=portrait
  const mode=n+(portrait?10:0)
  if(!layouts.has(mode)){
   const p=group(root)
   layouts.set(mode,{p,players:s.wishes.map((_,i)=>guest(p,i,n,m,portrait))})
  }
  layouts.forEach(({p},key)=>p.visible=key===mode)
  const edit=s.k===0,example=edit?null:report.replay
  const limit=edit?.42:9.8,rest=t>=limit&&!edit
  const won=rest&&report.ok,failed=rest&&!won
  const time=edit?-1:Math.min(example.seconds,Math.max(-1,(t-1.42)*example.seconds/6.8))
  const tested=edit?0:Math.min(count,Math.floor(t*70))
  if(portrait)view(cam,aspect,1.47,1.95,20,15.58,20,14.54)
  else view(cam,aspect,1.32,.12,12,14.84,17,13.46)
  water(age);burst(age,won)
  lamps.forEach((lamp,i)=>lamp.material=lit(i>=tested?0x304460:report.trials[i].safe?mint:red))
  booths.forEach(f=>f(s,example?.jobs,time))
  const items=layouts.get(mode).players.map(f=>f(s,example,time))
  const label=n+' 位观众 · '+m+' 座售票站 · 限时 '+map.deadline+' 秒'
  let title=label,line='点观众换站，或把票拖到站台。招牌标着每人用时，同座只能卖一次。'
  if(edit&&report)line='上次通过 '+report.passed+' / 90。再试同一批请求，看看能否赶在开场前。'
  if(!edit){
   const r=example
   const last=r.jobs.find(j=>j.end===r.seconds)
   const bad=r.jobs.find(j=>j.duplicate)
   const busy=r.jobs.find(j=>time>=j.start+map.speeds[j.lane]&&time<j.confirm)
   title=tested<count?'打乱到达顺序，加入延迟和重试':report.passed+' / 90 通过 · '+Math.max(0,Math.floor(time))+' / '+map.deadline+' 秒'
   line=t<1.42?'一盏灯代表一组测试，红灯表示超时或卖重。':bad&&time>=bad.end?bad.seat+' 被卖了两次！两站都查到了余票。':
    time>map.deadline?laneNames[last.lane]+' 来不及办完了。':busy?laneNames[busy.lane]+' 还在等确认，后面的人得等。':
    r.retries.some(a=>a.at<=time&&time<a.at+.85)?'收到重复请求，认出同一单，不重复排队。':
    report.ok?'回看最慢的一组。留意同座的两次查票。':'事故回放 #'+r.order+(bad?'　看看哪两站同时查到了余票。':'　看看哪个站最后办完。')
   if(failed){
    const who=laneNames[last.lane]
    title=report.passed+' / 90 通过 · '+(bad?bad.seat+' 卖重了':who+' 超时 '+(r.seconds-map.deadline)+' 秒')
    line=bad?'红圈里的观众抢到了同一个座位。点观众重新分流。':who+' 要 '+r.seconds+' 秒，限时 '+map.deadline+' 秒。调整排队人数再试。'
   }
   if(won){
    title='90 / 90 通过！最慢 '+r.seconds+' 秒'
    line=summary(s)
   }
  }
  const repeated=report?.replay.conflict||s.wishes.find((v,i)=>s.wishes.indexOf(v)!==i)
  return {title,line,limit,won,ready:edit||failed,still:edit,items:edit||failed?items:[],
   hint:'看看 '+repeated+' 在哪几队。人多的队，交给每人用时更短的站。',
   pickLine:'松手交给站台。点击观众也能轮换站台。',cues:[1.39],sounds:{1.39:report?.ok?'clip':'error'}}
 }
}
