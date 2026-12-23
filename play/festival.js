import {encore} from './encore.js'
import {tideState,tideAction} from './tide.js'
import {note} from './study.js'
import {finale,routeAction,routeState} from './finale.js'
import {T,vec,group} from '../src/world.js'
import {fx,music} from '../src/music.js'
import {bridge} from './bridge.js'
import {refund} from './counter.js'
import {ghost} from './ghost.js'
import {rig} from './rig.js'
import {souvenir} from './concert.js'
import {connect,freezeRules} from './rules.js'
const $=id=>document.getElementById(id)
const chapters=['','','检票码头','退票柜台','幽灵门票','沉默的舞台','开场前最后十秒']
const levels=[null,null,bridge,refund,ghost,rig,finale,encore]
const links=['','','pier','refund','swap','show','finale','challenge']
export function festival(scene,cam,renderer,point,put,reveal,onEnter){
 const base=group(scene),cache=new Map(),region=$('props'),els=new Map()
 base.visible=false
 let s=null,ui,pick=null,held=null,help=false,msg='',until=0,save=false,speed=1
 $('fast').onclick=()=>{
  speed=speed===1?2:1
  $('fast').textContent=speed+'×'
  $('fast').setAttribute('aria-pressed',String(speed===2))
  fx('tick')
 }
 connect()
 function clear(){
  pick=null;held=null;help=false;msg=''
  if(s)s.drag=null
 }
 function set(k=0){
  clear();Object.assign(s,{k,t:0,age:0,paused:false,idle:0,hinted:false})
  delete document.body.dataset.result
  document.body.dataset.beat=k
  note(s.level,'stage',{k})
  if(s.level===6&&k>=2)music(6,true)
  else music(s.level===2?2:s.level===3?3:4,true)
 }
 function enter(level,winner=1,pattern=0,seed){
  if(!levels[level])return
  freezeRules();reveal.clear();onEnter()
  const key=level+'-'+winner
  if(!cache.has(key)){
   const p=group(base)
   cache.set(key,{p,draw:levels[level](p,winner)})
  }
  cache.forEach((v,id)=>v.p.visible=key===id)
  s={level,winner,...(level===6?routeState(pattern):level===7?tideState(pattern,seed):{}),draw:cache.get(key).draw,orders:[0,1],give:0,flipped:-1}
  if(level===7)note(7,'map',{seed:s.map.seed,round:pattern,wishes:s.wishes,speeds:s.map.speeds,deadline:s.map.deadline})
  base.visible=true;region.hidden=false;ui=null;set()
  document.body.dataset.level=level;document.body.dataset.phase='festival'
  $('challenge').hidden=$('intro').hidden=$('enter').hidden=$('actions').hidden=true
  $('restart').hidden=false;$('cut').style.opacity=0
  fx('lever')
 }
 function message(m){note(s.level,'miss',{reason:m});msg=m;until=s.age+2.53;fx('error')}
 function apply(id,dest){
  note(s.level,'move',{k:s.k,id,dest})
  clear()
  if(s.level>=6){
   if(id==='dispatch'){s.previousReport=s.report;s.lastRoutes=[...s.routes]}
   const next=(s.level===7?tideAction:routeAction)(s,id,dest)
   if(id==='dispatch')note(s.level,'trial',{routes:[...s.routes],wishes:s.wishes,passed:s.report.passed,late:s.report.late,conflicts:s.report.conflicts})
   if(next!=null){set(next);fx(next?'lever':'clip')}
   return
  }
  if(id==='rope')set(1)
  if(id==='punch')set(3)
  if(id==='wire')set(5)
  if(id==='copyPass')set(6)
  if(id==='copier'){s.prevSeal=s.k===3?s.fanStamp:s.k;set(5)}
  if(id==='fan'){s.fanStamp=s.k;s.fanOff=true;set(3)}
  if(id==='seal')set(+dest.slice(-1))
  if(s.level===4){
   if(id==='probeDoor'){set(7);fx('tick');return}
   if(id==='valid')return message('左闸已经认新票了，保留这份记录。')
   if(dest==='otherReader')return message('左闸已有新票，看看右闸的记录。')
   if(id==='guest'&&dest==='leftDoor')set(4)
   else if(id==='master'&&s.k===0)return message('新记录发不出去。右边的线断了！')
   else if(id==='master'&&dest==='reader'){s.overwrite=s.k===1;set(3)}
   else if(id==='plug'&&dest==='socket')set(1)
   else if(id==='stale'&&dest==='bin')set(2)
   else return message('看看两台闸机各自存的记录。')
  }
  if(s.level===5){
   if(id.startsWith('give')&&s.k===0){
    s.viaBench=dest==='bench';s.give=Number(id.slice(-1));set(1)
   }else if(id.startsWith('order')&&s.k===2){
    s.flipped=Number(id.slice(-1))
    s.orders[s.flipped]=1-s.orders[s.flipped]
    s.t=0
   }else if(id==='startRig'&&s.k===2){s.flipped=-1;set(3)}
   else return
  }
  fx('lever')
 }
 function take(e,item,el){
  if(!s||held||e.button!==0)return
  if(!item.to)return
  el.setPointerCapture(e.pointerId)
  held={item,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,deselect:pick===item.id}
  pick=item.id;help=false;msg='';fx('tick')
 }
 function click(e,item){
  if(!s||held)return
  if(item.drop){if(pick||item.quick)apply(pick||item.owner,item.id);return}
  if(!item.to){apply(item.id);return}
  if(!e.detail&&item.id.startsWith('route')){apply(item.id);return}
  if(!e.detail){pick=pick===item.id?null:item.id;help=false}
 }
 function move(e){
  if(!s||!held||e.pointerId!==held.id)return
  const {item,x,y}=held,delta=Math.hypot(e.clientX-x,e.clientY-y)
  if(!held.moved&&delta<5)return
  held.moved=true
  let dist=Infinity,best
  for(let a of item.to){
   const p=point(a.pos),d=Math.hypot(p.x-e.clientX,p.y-e.clientY)
   const area=els.get(a.id)?.getBoundingClientRect()
   const hit=area&&area.width>0&&e.clientX>=area.left&&e.clientX<=area.right&&e.clientY>=area.top&&e.clientY<=area.bottom
   // Keep nearby sockets distinct. A tiny drag beside the source must not drop it.
   const radius=Math.max(36,Math.min(innerWidth/12.8,innerHeight/10)*1.28)
   if(d<dist&&(hit||d<radius&&delta>Math.min(24,radius*.4))){dist=d;best=a}
  }
  if(held.dest!==best?.id&&best)fx('tick')
  held.dest=best?.id
  const q=item.pos.clone().project(cam)
  const pos=vec(e.clientX*2/innerWidth-1,1-2*e.clientY/innerHeight,q.z).unproject(cam)
  pos.sub(ui.offset||vec());pos.y-=item.id==='seal'?1.37:item.id==='punch'?.68:0
  const target=point(item.to[0].pos)
  if(best&&item.id==='seal')pos.copy(best.pos).sub(vec(0,.13,0))
  s.drag={id:item.id,pos,progress:Math.min(1,delta/Math.max(1,Math.hypot(x-target.x,y-target.y)))}
 }
 function release(e){
  if(!held||e.pointerId!==held.id)return
  const {moved,dest,item,deselect}=held
  held=null;s.drag=null
  if(!moved){
   if(item.id.startsWith('route'))apply(item.id)
   else if(deselect)pick=null
   return
  }
  if(dest)apply(item.id,dest)
  else {clear();message(({rope:'拉住围栏的红球，往右侧黄圈挪。',seal:'对准传送带上亮起的底座。',punch:'对准票面或出闸口。',guest:'带着朋友走到左闸。',plug:'把插头接到黄色圆环里。',stale:'把旧记录拖到作废口。',master:'把新记录送到需要更新的闸机。'})[item.id]||'没放稳，再拿起来试试。')}
 }
 function cancel(){clear();if(s)s.drag=null}
 window.addEventListener('pointermove',move)
 window.addEventListener('pointerup',release)
 window.addEventListener('pointercancel',cancel)
 window.addEventListener('blur',cancel)
 window.addEventListener('resize',cancel)
 document.addEventListener('visibilitychange',cancel)
 window.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()})
 function layout(items){
  const shown=new Set(),size=Math.min(innerWidth/12.8,innerHeight/10)
  const current=items.find(i=>i.id===pick)
  const all=current?[current,...current.to.map(a=>({...a,drop:true}))]:
   items.flatMap(i=>[i,...(i.to||[]).filter(a=>a.quick).map(a=>({...a,drop:true,owner:i.id}))])
  for(let item of all){
   const key=item.id
   shown.add(key)
   let el=els.get(key)
   if(!el){
    el=document.createElement('button');el.id='obj-'+key
    el.append(document.createElement('span'));region.appendChild(el);els.set(key,el)
    el.onpointerdown=e=>take(e,el.data,el)
    el.onclick=e=>click(e,el.data)
   }
   el.hidden=false;el.data=item
   el.setAttribute('aria-label',item.label)
   el.className=item.drop?'target'+(held?.dest===key?' over':''):'hot'+((pick===key||!item.quiet&&(help||s.idle>4.5))&&!held?' cue':'')
   const a=point(item.pos),radius=Math.max(44,item.size*size)
   if(item.bounds){
    const [nw,se]=item.bounds.map(point)
    put(el,{x:(nw.x+se.x)/2,y:(nw.y+se.y)/2},Math.max(44,se.x-nw.x),Math.max(44,se.y-nw.y))
   }else put(el,a,radius,radius)
   el.firstChild.hidden=!item.caption||!!pick
   if(item.caption)el.firstChild.textContent=item.caption
  }
  els.forEach((e,key)=>{if(!shown.has(key))e.hidden=true})
 }
 function toggle(){
  if(!ui||ui.won||ui.still)return
  cancel()
  if(s.t>=ui.limit){s.t=0;s.paused=false}
  else s.paused=!s.paused
  music(3,!s.paused);fx('tick')
 }
 function seek(a){
  if(!ui||ui.won||ui.still)return
  cancel();s.paused=a<1;s.t=ui.limit*a
 }
 function render(dt){
  s.age+=dt
  let was=s.t
  if(ui&&s.t>=ui.limit&&!s.paused&&!pick)s.idle=(s.idle||0)+dt
  else s.idle=0
  if(ui&&!pick&&!s.paused)s.t=Math.min(s.t+dt*(s.level===5||s.level===6&&s.k===2?1:speed),ui.limit)
  if(ui?.auto!=null&&s.t>=ui.limit&&!s.paused){
   const rewind=s.level===4&&ui.auto===0
   const resume=ui.resume
   set(ui.auto)
   if(rewind){s.detoured=true;s.t=ui.returnTime}
   if(resume){s.t=resume;s.probed=true}
   was=s.t
   if(s.k!==6)fx(s.level===3&&s.k===4?'win':'back')
  }
  s.pick=pick
  const last=ui
  ui=s.draw(s,cam,cam.aspect)
  if(ui.phase!==last?.phase && s.level===5){
   if(ui.phase==='success')music(6,true)
   if(ui.phase==='stalled')music(3,false)
  }
  if(!last?.won&&ui.won){
   note(s.level,'win')
   fx('win');music(s.level>=6?6:5,true)
   if(s.level!==7)reveal.begin(s.level,s,frame=>s.draw(frame,cam,cam.aspect))
  }
  for(const a of ui.cues||[])if(was<a&&s.t>=a){
   if(ui.sounds)fx(ui.sounds[a])
   else fx('tick')
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  layout(ui.won?[]:ui.items)
  const l=s.level,done=!!ui.won,show=l>=6,challenge=l===7,ended=s.t>=ui.limit
  s.done=done;s.ready=ui.ready
  $('chapter').textContent=challenge?'加演　·　潮汐调度台　'+String(s.pattern+1).padStart(2,'0'):show?'终章　·　开场前最后十秒':'第'+'〇一二三四五'[l]+'关　·　'+chapters[l]
  $('story').textContent=ui.title
  $('story').dataset.rig=l===5?ui.phase||'':''
  document.body.toggleAttribute('data-rewind',!!ui.rewinding)
  const picking=pick==='master'?'把新记录送到需要更新的检票口。':pick==='rope'?'把红球拉到右边的黄圈，空出一条路。':ui.pickLine
  const guide=help&&ui.items.length>0
  $('tip').textContent=s.age<until&&msg?msg:pick?picking||'拖到发光处松手，或轻点放下。':guide?(help===1?'看发光的物件，比较它前后的变化。':ui.hint||ui.line):ui.line
  if(ended&&!help&&!pick&&ui.items.length&&s.idle>14&&s.age>=until)$('tip').textContent='点发光的物件，再点落点。需要线索可以点右上角「?」。'
  $('dispatch').hidden=!show||!ui.ready
  $('another').hidden=!(challenge&&ui.ready&&s.k===1&&s.report.passed<89)
  $('revisit').hidden=!(challenge&&done)
  $('explain').hidden=challenge
  $('dispatch').textContent=challenge&&s.k===1?'重看本次事故':s.k===1?'再试一次　↻':'试跑 90 次　▶'
  $('help').hidden=done||!!ui.rewinding
  $('end').hidden=!done
  $('track').hidden=done||!!ui.still||!!ui.ready
  $('fast').hidden=l===5
  $('next').hidden=show
  $('again').hidden=!show
  $('retry').textContent=challenge?'下一局　→':show?'随机挑战　→':'重玩本关'
  $('next').textContent=['','','跟去退票　→','去检票　→','去救场　→','加座售票　→'][l]||''
  $('gift').hidden=!done||l!==6
  const awaiting=ended&&!done&&!ui.still
  $('toggle').textContent=awaiting?'↻ 重看':ended?'↻':s.paused?'▶':'Ⅱ'
  $('toggle').setAttribute('aria-label',ended?'重放':s.paused?'继续':'暂停')
  $('time').value=Math.round(s.t/ui.limit*1000)
  $('rail').style.setProperty('--pct',($('time').value/10)+'%')
  $('stamp').textContent='0:'+s.t.toFixed(1).padStart(4,'0')
  document.body.dataset.result=done?'won':ended?'rest':'play'
  renderer.render(scene,cam)
  if(save){
   save=false
   const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio()
   const photo=cam.clone()
   photo.aspect=1400/680
   renderer.setPixelRatio(1);renderer.setSize(1400,680,false)
   try{
    s.draw(s,photo,photo.aspect)
    photo.updateProjectionMatrix()
    renderer.render(scene,photo)
    souvenir(renderer.domElement,s.winner,s.report)
   }finally{
    renderer.setSize(size.x,size.y,false);renderer.setPixelRatio(ratio)
    renderer.render(scene,cam)
   }
  }
 }
 $('dispatch').onclick=()=>{if(s?.level>=6&&ui?.ready){
  if(s.level===7&&s.k===1)set(1)
  else apply('dispatch')
 }}
 $('another').onclick=()=>{if(s?.level===7&&ui?.ready&&s.k===1)apply('replay')}
 $('revisit').onclick=()=>{if(s?.level===7&&ui?.won)set(1)}
 $('gift').onclick=()=>{save=true}
 return {get state(){return s},render,enter,seek,toggle,get active(){return !!s},direct:links.indexOf(location.hash.slice(1)),
  hint(){
   help=Number(help)%3+1;msg='';fx('tick')
   note(s.level,'hintStep',{step:help,k:s.k})
   if(help===3){
    const item=ui.items.find(v=>v.to&&!v.quiet)
    if(item){pick=item.id;note(s.level,'demo',{id:pick,k:s.k})}
   }
  },again(){if(s.level>=6)enter(7,s.winner,s.level===6?0:s.pattern+1);else enter(s.level,s.winner)},next(){if(ui?.won)enter(s.level+1,s.winner)},
  exit(){cancel();$('another').hidden=$('revisit').hidden=true;$('explain').hidden=false;$('dispatch').hidden=true;document.body.removeAttribute('data-rewind');$('fast').hidden=true;base.visible=false;s=null;region.hidden=true;$('gift').hidden=true;$('again').hidden=false;$('next').hidden=false;delete document.body.dataset.level;delete document.body.dataset.result}
 }
}
