import {note} from './study.js'
import {audit,testBay} from './bench.js'
import {T,vec,smooth} from '../src/world.js'
import {audio,music,fx} from '../src/music.js'
import {concert} from './shore.js'
import {factory,slots} from './works.js'
import {freezeBox,preload,schedule,passes,hold} from './timing.js'
import {festival} from './festival.js'
import {createReveal} from './reveal.js'

import {createStudio} from './studio.js'
const $=s=>document.getElementById(s)
const canvas=document.createElement('canvas')
const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
if(!gl||new URLSearchParams(location.search).has('2d'))createStudio(null)
else launch()
function launch(){
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
$('stage').append(canvas)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,120)
const outside=new T.Group(),inside=new T.Group()
scene.add(outside,inside)
const sun=new T.DirectionalLight(0xffecd4,2.23),rim=new T.DirectionalLight(0xffb890,2.41)
sun.position.set(-5,9,5);rim.position.set(2,4,-6)
scene.add(new T.HemisphereLight(0xe5f1ff,0xd8c2fa,1.77),sun,rim)
const show=concert(outside),work=factory(inside)
const bay=new T.Group()
scene.add(bay)
bay.visible=false
const verify=testBay(bay)
let report
const reveal=createReveal()
const tour=festival(scene,cam,renderer,point,put,reveal,()=>{
 outside.visible=inside.visible=false
 $('cut').style.opacity=0;drag=null;selected=false;scrub=false
 audio(!muted)
})
preload()
let w,h,ratio,slow=0,lite=new URLSearchParams(location.search).has('lite'),manualQuality=false
function resize(){
 w=innerWidth;h=innerHeight;ratio=w/h
 renderer.setPixelRatio(Math.min(devicePixelRatio,lite?.8:1.7,Math.sqrt((lite?520000:2600000)/(w*h))))
 renderer.setSize(w,h);cam.aspect=ratio
}
resize();window.addEventListener('resize',resize)
const arms=[$('left'),$('right')],turn=$('turn'),sockets=slots.map((_,i)=>$('slot'+i))
const end=5.54
let phase='welcome',t=0,age=0,run=schedule(0,0),paused=false,drag=null,selected=false,help=0,proof=false,reverse=false,scrub=false,muted=false,coords,load=0,fade=0,feedback='',feedbackUntil=0
function stage(p){
 reveal.clear()
 phase=p;age=0;note(1,p,p==='test'?{gate:run.gate,passed:report.count}:{});document.body.dataset.phase=p
 paused=false;selected=false;drag=null;help=0;reverse=false;scrub=false;feedback=''
}
const studio=createStudio({start,lite:()=>lite,toggleLite:()=>{manualQuality=true;lite=!lite;resize()},enter:tour.enter,rewind:()=>{if(phase==='intro'){t=end;stage('freeze')}rewind()}})
function start(n=0,quick=false){
 fade=0;$('cut').style.opacity=0
 $('pair').classList.remove('checked')
 $('pair').innerHTML='<span>小蓝　A07</span><span>阿橙　A07</span>'
 if(tour.active)tour.exit()
 if(n===1){audio(!muted);begin();return}
 stage('intro');t=quick?4.2:3.55
 audio(!muted);music(4,true);fx('tick')
}
function begin(gate=0,first=0,delay=false,again=false){
 freezeBox()
 $('cut').style.opacity=0
 run=schedule(gate,first,delay?[{id:1-first,at:0,duration:235}]:[])
 stage('run');proof=again;t=0
 document.body.dataset.gate=gate
 music(2,true)
}
function rewind(){
 if(phase!=='freeze')return
 reverse=true;paused=false;music(1,false);fx('back')
}
for(const [i,id] of ['readA','readB'].entries())$(id).onclick=()=>{
 t=run.jobs[i].scan+.04
 if(phase!=='run')stage('run')
 paused=true;notice((i?'阿橙':'小蓝')+'在 '+run.jobs[i].scan.toFixed(1)+' 秒读到余票 '+Number(run.jobs[i].free)+'。按 ▶ 看它如何使用这张凭条。',6)
 note(1,'readSlip',{id:i,gate:run.gate})
}
function notice(s,duration=2.2){feedback=s;feedbackUntil=age+duration}
function prompt(){
 if(phase==='freeze')return ['',reverse?'正在回到售票前…':$('pair').classList.contains('checked')?'都是真的。回去看看机器做了什么。':'点票根对一对，或向左拖动时间。']
 if(phase==='intro'||phase==='welcome')return ['','']
 if(phase==='win')return ['第一关通过！',age<4.8?(run.first?'阿橙拿到了 A07，小蓝排在候补第一位。':'小蓝拿到了 A07，阿橙排在候补第一位。'):'有人要退 B12 了，先去看看检票口怎么堵住了。']
 const goal='只剩一个座位，让机器只卖一张票'
 if(selected&&help===3)return ['演示一步 · 已拿起闸机','让后一辆在查票前等待。选一个落点试试。']
 if(selected||drag?.kind==='gate')return ['让小车排队过闸','闸机一次只放一辆车。在哪一步让它们排队？']
 if(drag)return ['你拉住了'+(drag.kind?'阿橙':'小蓝')+'的机械臂','松手让它继续走']
 if(help)return [goal,[
  '试着把左边的黄色闸机拖进机器里。',
  '小车一旦领到 A07 凭条，就会去出票。',
  '让后一辆在查票前等一等，直到前一辆出票。'
 ][help-1]]
 if(feedback&&age<feedbackUntil)return [goal,feedback]
 if(phase==='test')return [age<3.1?'六座工厂，换六种抢票顺序':report.count+' / 6 次只卖出一张票',age<3.1?'每辆车先查余票，再出票。绿灯通过，红灯超卖。':report.fail<0?'不管谁先来，另一个人都拿到候补号。':'发现超卖！回到红灯亮起的那一次。']
 if(phase==='proof')return ['这次只卖了一张！',run.first?'如果小蓝先到呢？':'如果阿橙先到呢？']
 if(phase==='manual')return ['这一次只卖了一张','松开手，换六种顺序试试。']
 if(phase==='broken'){
  let s=run.gate?'出票才排队，两人已经都查到了余票。':proof?'换个速度，又多卖了一张。':'两辆车都查到了同一张余票。'
  let cue=run.gate?'两人都看到了余票 1。能让他们错开查票的时间吗？':age<7?'两辆车同时看到了余票 1。':'拖动黄色闸机，让它们排队。'
  return [age<2.45?s:goal,age<2.45?'一张余票，印出了两张 A07。':cue]
 }
 if(paused)return [goal,'可以回拨时间，也可以直接挪动闸机。']
 const {jobs,first,gate,delay}=run
 const j=jobs[first],other=jobs[1-first]
 let line=gate===2?'闸门只放一辆车进去。':gate===1?'现在，出票要排队。':delay?'一辆小车落后了。':'两辆车都来取 A07。'
 if(t>=j.scan)line=gate===2?'后一辆停在闸门外。':'还有一张，领到 A07 凭条！'
 if(t>=j.print)line='最后一张票已经卖出。'
 if(t>=other.scan&&other.free)line='两辆车都领到了 A07 凭条。'
 if(t>=other.scan&&!other.free)line='没票了，另一位进入候补。'
 if(t>=Math.max(j.print,other.print)&&other.free)line='同一个座位，出了两张票！'
 return [proof&&!delay&&gate===2?(first?'这次阿橙先到':'这次小蓝先到'):goal,line]
}
function point(v){
 let a=v.clone().project(cam);return {x:(a.x+1)*w/2,y:(1-a.y)*h/2}
}
function put(el,p,ww,hh){
 el.style.left=p.x+'px';el.style.top=p.y+'px'
 if(ww){el.style.width=ww+'px';el.style.height=hh+'px'}
}
function screen(){
 const welcome=phase==='welcome',story=phase==='intro'||phase==='freeze',active=!welcome&&!story,win=phase==='win',stop=phase!=='run'||paused
 $('intro').hidden=$('enter').hidden=!welcome
 $('challenge').hidden=!welcome
 $('quick').hidden=location.hash==='#quick'||tour.direct>=2
 $('restart').hidden=welcome
 $('chapter').textContent=win?'第一关　·　海风音乐节':active?'第一关　·　售票工厂':'序章　·　海风音乐节'
 if(win){$('next').hidden=false;$('next').textContent='去检票　→';$('retry').textContent='再玩第一关';$('again').hidden=false}
 $('help').hidden=!active||win||phase==='test'
 $('end').hidden=!win
 $('track').hidden=welcome||win||phase==='intro'||phase==='test'
 $('toggle').textContent=(story?reverse:!stop)?'Ⅱ':story?'◀◀':phase==='broken'?'↻':'▶'
 $('toggle').setAttribute('aria-label',story?(reverse?'暂停':'倒带'):stop?(phase==='broken'?'重放':'继续'):'暂停')
 const pct=100*t/(story?end:run.length)
 $('time').value=Math.round(pct*10)
 $('rail').style.setProperty('--pct',pct+'%')
 $('stamp').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+'.'+(Math.floor(t*10)%10)
 const [title,line]=prompt()
 $('story').textContent=phase==='freeze'?'明明只剩一个座位，为什么卖出了两张票？':title
 $('tip').textContent=line
 const can=active&&!win&&!['manual','proof','test'].includes(phase)
 $('actions').hidden=!can
 $('slips').hidden=!can||!!drag||selected||run.gate===2||t<Math.max(...run.jobs.map(j=>j.scan))
 if(!$('slips').hidden){
  for(const [i,id] of ['readA','readB'].entries())$(id).textContent=(i?'阿橙':'小蓝')+' · 读到 '+Number(run.jobs[i].free)+'　↶'
 }
 if(!can||!coords)return
 const size=Math.min(h/12,w/13)
 arms.forEach((el,i)=>{
  el.hidden=selected||drag?.kind==='gate'
  put(el,point(coords.heads[i]),Math.max(44,1.96*size),Math.max(44,1.94*size))
 })
 const moving=selected||drag?.kind==='gate'
 const a=point(coords.gate.clone().add(vec(0,.7,0)))
 put(turn,a,Math.max(size*2.24,52),Math.max(size*1.82,48))
 turn.firstChild.hidden=moving||run.gate!==0
 turn.classList.toggle('cue',!moving&&(help>0||phase==='broken'&&age>4.5))
 sockets.forEach((el,i)=>{
  el.hidden=!moving||i===run.gate
  let q=point(coords.points[i]);put(el,q,Math.max(56,size*2.32),Math.max(44,size*1.32))
  el.classList.toggle('over',drag?.hover===i)
 })
}

$('enter').onclick=()=>tour.direct>=2?tour.enter(tour.direct,1,...directOptions()):studio.begin(location.hash==='#quick')
function directOptions(){
 const p=new URLSearchParams(location.search)
 if(tour.direct!==7)return []
 const round=Number(p.get('round')||1)
 const seed=p.get('seed')
 return [Number.isInteger(round)&&round>=1&&round<=999?round-1:0,seed!==null&&/^\d{1,10}$/.test(seed)?Number(seed)>>>0:undefined]
}
if(tour.direct>=2)$('enter').textContent=tour.direct===7?'开始随机挑战　▶':tour.direct===6?'进入终章　▶':'进入第'+'〇一二三四五'[tour.direct]+'关　▶'
$('sound').onclick=()=>{
 muted=!muted
 $('wave').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')
 $('sound').setAttribute('aria-label',muted?'打开声音':'静音')
 audio(!muted)
 if(!tour.active)music(3,!['welcome','freeze'].includes(phase))
}

$('retry').onclick=()=>tour.active?tour.again():begin()
$('next').onclick=()=>tour.active?tour.next():tour.enter(2,run.first)
$('help').onclick=()=>{
 if(tour.active)return tour.hint()
 selected=false;help=help%3+1;fx('tick')
 note(1,'hintStep',{step:help})
 if(help===3){selected=true;note(1,'demo',{action:'selectGate'})}
}
function toggle(){
 if(reveal.playing)return
 if(tour.active)return tour.toggle()
 if(phase==='test')return
 if(drag)return
 selected=false
 if(phase==='freeze'){if(reverse)reverse=false;else rewind();return}
 if(phase==='broken'||phase==='manual'||phase==='proof'){stage('run');t=0;music(2,true);return}
 if(phase==='run'){paused=!paused;help=0;fx('tick');music(2,!paused)}
}
$('toggle').onclick=toggle
function seek(a){
 if(tour.active)return tour.seek(a)
 selected=false
 if(phase==='freeze'){
  fade=0;$('cut').style.opacity=0
  reverse=false;t=end*a
 }else if(!['intro','welcome','win'].includes(phase)){
  if(phase!=='run')stage('run')
  paused=true;t=run.length*a
 }
}
const time=$('time')
let origin=0
time.onpointerdown=e=>{scrub=true;origin=e.clientX}
time.oninput=()=>{seek(+time.value/1000);scrub=true}
function release(e){
 if(tour.active){scrub=false;return}
 if(!scrub)return
 scrub=false
 if(phase==='freeze'&&(t<=.02))rewind()
 else if(phase==='run'&&t>=run.length-.01)paused=false
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
time.onchange=()=>{scrub=false;if(phase==='freeze'&&t<=.01)rewind()}

function drop(i){
 if(i===run.gate){selected=false;return}
 studio.record(i);note(1,'move',{gate:i});fx('lever');begin(i)
}
sockets.forEach((el,i)=>el.onclick=()=>drop(i))
function grab(el,kind,e){
 if(!coords||drag||e.button!==0)return
 if(kind!=='gate'){
  if(phase==='broken'||run.at(t)[kind]>=4.75)begin(run.gate,run.starter)
  paused=false
 }
 el.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,kind,x:e.clientX,y:e.clientY,pos:coords.gate.clone(),delta:vec(),hover:-1,moved:false,base:run,at:t,elapsed:0}
 help=0;fx('tick')
}
turn.onpointerdown=e=>grab(turn,'gate',e)
turn.onclick=e=>{if(!e.detail)selected=!selected}
arms.forEach((el,i)=>{
 el.onpointerdown=e=>grab(el,i,e)
 el.onclick=e=>{if(!e.detail)begin(run.gate,1-i,true)}
})
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y,scale=Math.min(h/9,w/13)
 drag.moved||=Math.hypot(dx,dy)>5
 if(drag.kind!=='gate'){
  drag.delta.set(T.MathUtils.clamp(dx/scale,-1,1),T.MathUtils.clamp(-dy/scale,-.51,1),0);return
 }
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX*2/w-1,y:1-e.clientY*2/h},cam)
 ray.ray.intersectPlane(new T.Plane(vec(0,0,1),-2.91),drag.pos)
 drag.pos.y-=.65
 let min=Infinity,hover=-1
 coords.points.forEach((v,i)=>{
  const p=point(v),d=Math.hypot((e.clientX-p.x)*.77,e.clientY-p.y)
  if(d<min&&d<Math.max(40,scale*1.18)){min=d;hover=i}
 })
 if(drag.hover!==hover&&hover>=0)fx('tick')
 drag.hover=hover
})
window.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 let {kind,moved,hover,elapsed,at,base}=drag;drag=null
 if(kind!=='gate'){
  note(1,'hold',{cart:kind})
  if(elapsed<.2)run=hold(base,kind,at,3.86)
  fx('lever');return
 }
 if(!moved){selected=!selected;return}
 if(hover>=0)drop(hover)
 else{selected=false;notice('没放稳，闸机回到了原位。')}
})
window.addEventListener('pointercancel',()=>{drag=null;selected=false})
window.addEventListener('keydown',e=>{
 if(studio.open)return
 if(e.key==='Escape'){drag=null;selected=false;help=0}
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();phase==='welcome'&&!tour.active?$('enter').click():toggle()}
})
function finish(){
 if(!run.success){
  if(run.gate&&!proof){report=audit(run.gate);stage('test');return}
  stage('broken');music(1,false);return
 }
 if(!passes(run.gate)){stage('manual');return}
 if(run.delay){begin(run.gate,run.first);return}
 if(!proof){report=audit(run.gate);stage('test');fx('tick');return}
 stage('win');music(5,true);fx('win')
 reveal.begin(1,run,(frame,job)=>{
  outside.visible=false;inside.visible=true
  work(Math.min(job.length,frame.t),job,cam,ratio,null,0,false)
 })
}
function step(dt){
 age+=dt
 if(drag?.kind==='gate'||selected)return
 if(drag){
  if(drag.elapsed>=7)return
  drag.elapsed+=dt
  run=hold(drag.base,drag.kind,drag.at,drag.elapsed)
 }
 if(phase==='intro'){
  let was=t;t=Math.min(end,t+dt)
  if(was<4.78&&t>=4.78)fx('error')
  if(t>=end){stage('freeze');music(1,false)}
 }else if(phase==='freeze'&&reverse){
  const was=t
  t=Math.max(0,t-dt*3.8)
  if(Math.floor(was*3)!==Math.floor(t*3))fx('back')
  if(t===0){
   fade+=dt
   $('cut').style.opacity=fade>1.08?1:0
   if(fade>.61){begin();t=Math.max(...run.jobs.map(j=>j.scan))+.18;paused=true;notice('两张凭条都写着 1。点凭条回看，或挪动黄闸机再试。',12);fade=0;$('cut').style.opacity=0}
  }
 }else if(phase==='run'&&!paused){
  const was=t;t=Math.min(run.length,t+dt)
  for(let j of run.jobs){
   if(was<j.scan&&t>=j.scan)fx('tick')
   if(was<j.print&&t>=j.print)fx(!run.success&&j.print===Math.max(...run.jobs.map(e=>e.print))?'error':'lever')
  }
  if(t>=run.length)finish()
 }else if(phase==='manual'&&age>1.55){
  report=audit(run.gate);stage('test')
 }else if(phase==='test'){
  if(age>=3.12&&age-dt<3.12)fx(report.fail<0?'win':'error')
  if(age>=4.82){
   if(report.fail<0){proof=true;finish()}
   else{fx('back');begin(run.gate,Number(report.trials[report.fail].order[0]==='B'),false,true)}
  }
 }
}
let last=0
function frame(now){
 const raw=last?(now-last)/1000:0;last=now
 const dt=Math.min(.25,raw)
 if(document.hidden||studio.open)return
 if(!manualQuality&&!lite){
  slow=raw>.095?slow+1:Math.max(0,slow-1)
  if(slow>=12){lite=true;resize()}
 }
 if(reveal.frame(dt)){
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  renderer.render(scene,cam)
  return
 }
 if(tour.active){tour.render(dt);studio.sync(phase,run,tour.state);return}
 step(dt*(studio.quick?1.6:1))
 const ending=phase==='win'&&age>1.38
 const shore=['welcome','intro','freeze'].includes(phase)||ending
 if(phase==='win')$('cut').style.opacity=age>1.06&&age<1.4?1:0
 bay.visible=phase==='test'
 outside.visible=shore;inside.visible=!shore&&!bay.visible
 if(bay.visible)verify(report,age,cam,ratio)
 else if(shore){
  cam.fov=36
  show(ending?age-1.38:phase==='welcome'?2.42+.036*Math.sin(now*.002):t,cam,ratio,fade/1.22,ending?run.first:-1)
  if(phase==='welcome')cam.rotateX(.078)
 }else{
  coords=work(t,run,cam,ratio,drag,phase==='win'?age:0,selected||drag?.kind==='gate')
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 screen()
 studio.sync(phase,run,null)
 renderer.render(scene,cam)
 if(!load++){$('loading').hidden=true;document.body.dataset.phase=phase}
}
window.addEventListener('blur',()=>{drag=null;selected=false;scrub=false})
window.addEventListener('resize',()=>{drag=null;selected=false;scrub=false})
document.addEventListener('visibilitychange',()=>{last=0;drag=null;selected=false;scrub=false})
renderer.setAnimationLoop(frame)
studio.init()
}
