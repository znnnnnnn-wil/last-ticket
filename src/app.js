import {initial,simulate,orders,ids,names,requests,arrivals} from './engine.js'
import {createWorld} from './world.js'
import {audio,music,fx} from './music.js'
import {connected,loadProgress,send,failed} from './client.js'
import {drawTrail,guideLine,goals,scenario} from './replay.js'

const $=s=>document.getElementById(s)
const clamp=(v,min,max)=>Math.min(max,Math.max(v,min))
const icons={
 play:'M6 4L20 12L6 20Z',pause:'M8 4V20M16 4V20',again:'M3 10A9 9 0 1 1 5 18M3 4V10H9',
 back:'M11 6L4 12L11 18ZM21 6L14 12L21 18Z',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q26 12 19 19',
 guide:'M4 3H18A2 2 0 0 1 20 5V21H6A3 3 0 0 1 3 18V5Q3 3 4 3M3 18Q3 15 6 15H20M8 7H15M8 11H12',
 expand:'M4 9V4H9M15 4H20V9M4 15V20H9M15 20H20V15',
 cam:'M3 7H8L10 4H14L16 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
 bot:'M7 5H17A5 5 0 0 1 22 10V14A5 5 0 0 1 17 19H7A5 5 0 0 1 2 14V10A5 5 0 0 1 7 5M8 10V14M16 10V14',
 fwd:'M4 12H20M13 5L20 12L13 19',hint:'M8 16H16M9 21H15M8 16C8 13 5 13 5 9A7 7 0 0 1 19 9C19 13 16 13 16 16'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
for(const [el,k] of [['guide','guide'],['sound','mute'],['expand','expand'],['resetCam','cam']])$(el).innerHTML=icon(k)
const titles=['最后一张票','一把椅子，两台出票机','卡住的检票桥','回不来的回执','B12 的旧影子','和过去的自己合奏','今晚，月亮圆了']
const manual=[
 '拖动底部磁带倒带，或者点任一张门票。进入售票机，找出两台机器为什么都能给同一个座位出票。',
 '蓝色和橙色代表两位买家。左右拖动磁带上的动作来换序，点一下可停在那一拍。右边的共享锁可以伸缩。一次只放行一个请求，另一台会等到钥匙归还。试着找到一种永远不会重卖的装法。',
 '拔掉横跨两个滚筒的连杆，让它们同时旋转。点道岔切换方向，也能向左或向右拖动手柄。双份票片来自同一张票重复扫码。每筒一拍只能处理一片，左右要分担得一样多。',
 '看蓝管里寄出的 R42。左边收到橙管送回的回执，才知道右边退了钱。风扇能吹走回执，这时再寄一次，可能重复退款。左右拖动红钢印，观察两次送达的编号。把绿账本拖到退款机上，让它认出退过的编号。点下方信件记录可倒回现场。',
 '老观众退了 B12，朋友才补上来。让读头同时对准座位号和票的版本。把传动轴接上，换票时底片才能同步更新。拖磁带看每张凭证怎样过闸。',
 '先拉动一边的彩色手柄，再向后倒带。第一次拉杆的动作会留下一个分身。拉另一边，点节拍格移动它，最后播放两条音轨。随时可以停下来对齐。','把两张纪念票带回家，或从左上角重游已经修好的机关。'
]
const chapter=['序场','出票台','检票桥','气送管','验票镜','主舞台','谢幕']
const next=['钻进售票机','追上朋友','追踪退票单','接住新门票','前往舞台','拉开大幕','']
const key='sealive.ticket.v1'
titles.push('深夜的显微镜预约')
chapter.push('加演')
manual.push('每台预约终端下方有一个拨片，左蓝右橙。同色共用钥匙，从查询到登记必须排队。M1 和 M2 是仪器编号，后面的数字是整点。只有仪器和时间都相同才会撞单。点击复验计数可以重看出错的顺序。')
let cuePart=''
next[7]='回到演出'
let slow=false
function leaveFilm(){
 if(!slow)return
 slow=false;$('number').textContent='重新试跑　/　'+chapter[stage]
}
let memory={unlocked:0,winner:'A',resume:0,solutions:{},saved:null}
if(!connected)try{const s=JSON.parse(localStorage.getItem(key));if(s&&s.unlocked>=0&&s.unlocked<=6&&s.solutions)memory=s}catch{}
let stage=0,c={},sim,phase=0,last=1,playing=false,done=false,variant=0,speed=1,clock=0,tick=-1,world,drag=null,muted=true,toastHandle,whileModal=false,failures=0,paused=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function save(){
 if(stage&&!slow){memory.resume=stage;memory.saved={stage,c,variant}}
 if(!connected)try{localStorage.setItem(key,JSON.stringify(memory))}catch{}
}
let loading=false
function sync(){
 if(!connected)return
 const target=sim,play=structuredClone({stage,c,variant}),film=slow?memory.films?.[stage]:null
 const trial=stage!==0&&stage!==6
 if(trial){
   target.pending=true
   paint()
 }
 send(play,film).then(({id,result})=>{
   if(!trial)return
   if(result.ok&&!film){
     const n=play.stage
     memory.unlocked=Math.min(6,Math.max(memory.unlocked,n+1))
     memory.solutions[n]=play.c;memory.takes[n]=play.variant;memory.films[n]=id
     if(n===1)memory.winner=result.winner
   }
   if(target!==sim)return
   Object.assign(target,result,{pending:false,id})
   last=target.frames.length-1
   phase=Math.min(phase,last)
   $('scrub').max=last*100
   paint()
 }).catch(()=>{
   if(target!==sim)return
   playing=false
   ticker('无法确认进度，请点连接状态重新载入服务器存档。','warn')
 })
}
function serverRecord(){
 if(sim?.id&&!sim.pending){inspect();return}
 if(sim?.pending){toast('服务器正在执行本轮操作');return}
 dialog('剧场存档','<p>本机 Java 服务已连接。每次试跑都会由服务器执行并保存进度。使用同一个浏览器再次打开此地址就能继续。</p><p>通关后可从纪念票读取保存在数据库中的逐拍记录。</p>')
}
function toast(t){
 clearTimeout(toastHandle);$('toast').textContent=t
 toastHandle=setTimeout(()=>$('toast').textContent='',2900)
}
function setAudio(enable){
 muted=!audio(enable)
 $('sound').innerHTML=icon(muted?'mute':'sound')
 $('sound').setAttribute('aria-label',muted?'打开音乐':'关闭音乐')
 $('sound').classList.toggle('on',!muted)
}
function activate(){if(muted&&!sessionActive){setAudio(true);sessionActive=true}}
let sessionActive=false
function dialog(t,content){
 if(!$('modal').open){whileModal=playing;playing=false}
 $('paper').innerHTML='<div class="line"><h2>'+t+'</h2><button data-act="close" class="close" aria-label="关闭">×</button></div>'+content
 if(!$('modal').open)$('modal').showModal()
}
function hide(){if($('modal').open){$('modal').close();playing=whileModal;whileModal=false}}
$('modal').oncancel=e=>{e.preventDefault();hide()}
$('modal').onclick=e=>{if(e.target===$('modal'))hide()}
const button=(act,t,cls='',more='')=>'<button type="button" data-act="'+act+'" class="'+cls+'" '+more+'>'+t+'</button>'
function menu(){
 dialog('海风音乐节','<p>拖动空白处环视，滚轮缩放，双击归位。</p>'+titles.map((s,i)=>button('go'+i,chapter[i]+'　'+s+(i===stage?'　◉':''),'wide',Math.min(i,6)>memory.unlocked?'disabled':'')).join('')+button('new','从撞座重新玩 · 保留已解锁场景','wide')+'<p><small>独立本地版　·　进度保存在当前浏览器</small></p>')
 if(connected)$('paper').querySelector('small').textContent='Java 服务已连接 · 进度保存在本机数据库'
}
function help(){
 dialog('维修手册 · '+chapter[stage],'<p>'+manual[stage]+'</p>'+(stage>0&&stage!==6?button('tip','让机器人指路　'+icon('hint'),'wide')+button('inspect','翻看机器里的执行记录','wide')+button('reset','还原这一关的装置','wide'):'')+'<p>空格暂停或继续，左右键逐拍查看。操作机关后会从头试跑。点左上角的票根可以重游。</p>')
}
function inspect(){
 if(sim.pending){toast('本轮操作正在执行，请稍候');return}
 const source=sim.method?'<p class="source">'+sim.method+'　#'+sim.id.slice(0,8)+'</p>':''
 if(stage===7){
  dialog('复验 · '+arrivals[variant],'<p>A、B、C 分别是左、中、右三台终端，每人先查后登记。</p>'+sim.frames.map((f,i)=>button('frame'+i,(f.id===-1?'开始':'ABC'[f.id]+'　'+requests[c.pattern][f.id])+'　'+f.action+'　登记 '+f.count,'wide')).join(''))
  $('paper').insertAdjacentHTML('beforeend',source)
  return
 }
 const rows=sim.frames.map((f,i)=>{
  let t=stage===1?(f.who?names[f.who]+' '+f.action:'开售')+'　余 '+f.seat+' · 出 '+f.sold+'　读数 '+(f.read.A??'–')+' / '+(f.read.B??'–'):
  stage===2?'左右余量 '+f.queues.map(q=>q.length).join(' / ')+'　盖章 '+f.stamps+(f.duplicate?'　重复':''):
  stage===3?(f.key||'')+' '+f.action+'　已退款 '+f.paid:
  stage===4?(f.seat?f.seat+' V'+f.v+' · 当前 B12 V'+f.current+'　'+(f.pass?'通行':'拦截'):f.tag):
  [f.L?'左手':'',f.R?'右手':''].join(' ')||'休止'
  return button('frame'+i,(i+1)+'　'+t+(f.worker?'　'+f.worker:''),'wide')
 }).join('')
 dialog('机器记录','<p>'+['','在这组双请求模型里，六种输入只保证每个人先查后交。共享锁会把它们合并为两种实际的先后次序。','每拍两台各可处理一个请求，重复扫描仍要占用一拍。','投递有时失败，之前退过的业务号只应补回执。','查验座位号和当前有效的版本。','两条音轨的同一拍要各有一个动作。'][stage]+'</p>'+rows+'<p><small>教学模型 · 点任一条回到当时的现场</small></p>')
 if(source)$('paper').insertAdjacentHTML('beforeend',source)
}
function enter(n,restore=false){
 $('trail').replaceChildren();$('shell').dataset.level=n;cuePart=''
 hide();stage=n;speed=1;failures=0;done=false;drag=null;paused=false;variant=0;slow=restore==='film'
 c=restore&&memory.saved?.stage===n?structuredClone(memory.saved.c):initial(n)
 if(slow)c=structuredClone(memory.solutions[n])
 if(n===2&&c.joined===undefined)c=initial(n)
 $('number').textContent=(n===0?'19:42　/　海风音乐节':n===6?'20:00　/　海风音乐节':'0'+n+'　/　05　　'+chapter[n])
 $('title').textContent=titles[n];$('goal').textContent=goals[n]
 if(n===7)$('number').textContent='加演　/　预约实验室'
 if(slow)$('number').textContent='我的维修录像　/　半速回放'
 $('lights').innerHTML=[1,2,3,4,5].map(i=>(i>1?'<b></b>':'')+'<i class="'+(n===i?'here':i<=memory.unlocked-1?'on':'')+'"></i>').join('')
 $('dock').className=n===0?'intro':n===6?'end':''
 $('toast').textContent=''
 if(n===0||n===6){
   phase=n===0?(reduced?1:0):0;last=1;playing=n===0&&!reduced
   sim={frames:[{},{}]};$('transport').innerHTML=''
   $('parts').innerHTML=n===0?'<div class="keys">'+button('intro',icon('back')+' 倒带，回到开售','primary')+(memory.resume?button('resume','继续游戏'):'')+'</div><div class="rewind"><small>19:00</small><input id="prologue" aria-label="拉回开售时刻" type="range" value="100" min="0" max="100" style="--position:100%"><small>19:42</small></div>':'<div class="keys">'+button('souvenir','领取纪念票','primary')+button('menu','重游剧场')+'</div><small>'+names[memory.winner]+' · A07　　　'+names[memory.winner==='A'?'B':'A']+' · B12</small>'
   ticker('',false)
   if(n===6){$('parts').querySelector('.keys').insertAdjacentHTML('beforeend',button('go7','预约实验室'));save();sync();fx('win')}
 }else{
   const take=slow?memory.takes?.[n]:restore&&memory.saved?.stage===n?memory.saved.variant:undefined
   refresh(take??(n===7?arrivals.indexOf('ABCABC'):0))
   if(n===5&&!sim.ok){playing=false;phase=2;paint()}
 }
}
function refresh(v=0){
 variant=v
 sim=simulate(stage,c,v);last=sim.frames.length-1
 tick=-1;phase=0;playing=true;done=false;paused=false
 drawParts();transport();save();paint();sync()
}
function drawParts(){
 const focus=$('parts').querySelector('button:focus-visible')?.dataset.act
 let html=''
 if(stage===7){
   html='<div class="cap">钥匙分配<small>左蓝右橙 · '+arrivals[variant]+'</small></div><div class="rowlist">'+c.locks.map((v,i)=>button('key'+i,'ABC'[i]+' · '+(v?'橙':'蓝'),v?'ri':'le')).join('')+button('pattern','换一批')+'</div>'
 }else if(stage===1){
   const counts={A:0,B:0}
   html='<div class="parts"><div><div class="cap">请求时间轴<small>拖动换序 · 点按定格</small></div><div class="track">'+Array.from(c.order,(id,i)=>{
     let label=counts[id]++?'出票':'查票'
     return button('node'+i,icon('bot')+label,id,'aria-label="'+names[id]+label+'，左右方向键换序"')
   }).join('')+'</div></div><div><div class="cap">共享锁<small id="lockLabel">'+['未上锁','只锁出票','已锁住两步'][c.cover]+'</small></div><div class="slot"><span>查票</span><span>出票</span><div id="cover"><b>'+icon('lock')+'</b></div><input id="lock" type="range" min="0" max="100" value="'+c.cover*50+'" aria-label="往左拉长共享锁"></div></div></div>'
 }else if(stage===2){
   const counts=sim.frames[0].queues.map(q=>q.length)
   html='<div class="cap"><span>左机 '+counts[0]+' 次　右机 '+counts[1]+' 次</span><small></small></div><div class="rowlist">'+button('bar',c.joined?'↑ 拔连杆':'↓ 装连杆',c.joined?'':'on')+ids.map((id,i)=>button('lane'+i,id+' ×'+(i%2?1:2)+' '+['←','→','分流'][c.lanes[i]],['le','ri','split'][c.lanes[i]])).join('')+'</div>'
 }else if(stage===3){
   html='<div class="cap"><span>点记录回看 · 拖钢印换位</span><small>'+scenario(variant,c)+'</small></div><div class="rowlist">'+button('stamp','钢印 · '+(c.stamp?'复印后':'复印前'),c.stamp?'':'on')+button('ledger','账本 · '+(c.ledger?'已接入':'未接入'),c.ledger?'on':'')+button('fan','风扇 · '+(c.fan?'转动':'停止'))+button('retry','超时重试 · '+(c.retry?'开':'关'))+'</div>'
 }else if(stage===4){
   html='<div class="cap">点记录查验门票<small id="filmVersion"></small></div><div class="rowlist">'+[['seat','座号镜'],['seal','票印镜'],['live','实时轴']].map(([a,t])=>button(a,t+' · '+(c[a]?'开':'关'),c[a]?'on':'')).join('')+'</div>'
 }else{
   html='<div class="cap">时间分身<small>'+(c.ghost?'光影保留 · 点格子移动另一只手':'先拉一边，再倒带')+'</small></div><div class="knobs">'+button('L','左手柄','le')+'<div class="bars">'+Array.from({length:8},(_,i)=>button('beat'+i,c.L===i&&c.R===i?'双':c.L===i?'左':c.R===i?'右':String(i+1),c.L===i&&c.R===i?'both':c.L===i?'l':c.R===i?'r':'')).join('')+'</div>'+button('R','右手柄','ri')+'</div>'
 }
 $('parts').innerHTML=html
 if(stage===2||stage===3){
   const cap=$('parts').querySelector('.cap small')
   cap.innerHTML=button('cycle',stage===2?'换顺序 '+(variant+1)+' / 3　↻':cap.textContent+'　↻','probe')
 }
 if(stage===1){
  place(c.cover*50)
  $('lockLabel').insertAdjacentHTML('beforebegin',button('recheck',c.recheck?'复核探针 ●':'复核探针 ○','probe','title="在出票锁内重新读取余票"'))
  $('lock').step='50'
 }
 if(focus)$('parts').querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true})
}
function place(v){$('cover').style.left='calc('+(100-v)+'% + '+((v-50)*.4)+'px)'}
function transport(){
 $('transport').innerHTML=button('run','','primary play')+button('rew',icon('back'),'icon','aria-label="倒退一拍" title="倒退一拍"')+'<div class="time"><input id="scrub" type="range" min="0" max="'+last*100+'" value="0" aria-label="时间磁带"><output></output></div><div class="meters">'+button('verify','','','id="verify" title="查看复验，跳到失败现场"')+'</div>'+button('more','','','id="more"')
}
function ticker(text,mode){$('ticker').textContent=text;$('ticker').className=mode===true?'ok':mode==='warn'?'warn':''}
function nextPart(){
 if(stage===1)return c.cover===0&&c.recheck?'lock':c.order==='ABAB'&&failures<=1?'node1':'lock'
 if(stage===2){
   if(c.joined)return 'bar'
   const split=sim.frames.find(f=>f.duplicate)?.hit[0]??c.lanes.indexOf(2)
   if(split!==-1)return 'lane'+split
   const heavy=sim.frames[0].queues[0].length>3?0:1
   return 'lane'+c.lanes.findIndex((v,i)=>v===heavy&&((i%2===1)===(c.lanes[1]===c.lanes[3])))
 }
 if(stage===3)return !c.retry?'retry':c.stamp?'stamp':'ledger'
 if(stage===4)return !c.seat?'seat':!c.seal?'seal':'live'
 if(stage===5)return !c.ghost?c.L<0&&c.R<0?'L':'rew':c.L<0?'L':c.R<0?'R':'beat'+c[c.ghost]
}
function paint(){
 if(!stage||stage===6)return
 const i=Math.ceil(phase),f=sim.frames[i]
 const run=$('transport').querySelector('.play')
 run.innerHTML=playing?icon('pause')+'暂停':phase>=last?icon('again')+'重放':icon('play')+'运行'
 $('scrub').value=phase*100;$('scrub').style.setProperty('--position',100*phase/last+'%')
 $('transport').querySelector('output').textContent=stage===5?(i+1)+' / 8':i+' / '+last
 if(stage!==7)$('verify').innerHTML='<span>'+sim.tests.filter(Boolean).length+'/'+sim.tests.length+' '+(stage===1?'顺序':stage===5?'同步':'复验')+'</span>'+sim.tests.map(ok=>'<i class="'+(ok?'ok':'bad')+'"></i>').join('')
 const more=$('more')
 if(stage===7)$('verify').textContent=sim.tests.filter(Boolean).length+'/90 复验'
 more.innerHTML=done?next[stage]+' →':stage===1?'换序试跑':stage===5?'重录':'提示'
 more.className=done?'primary':''
 if(slow){more.textContent='回到票根';more.className='primary'}
 if(stage===1)document.querySelectorAll('.track button').forEach((e,j)=>e.classList.toggle('active',phase<last&&f.i===j))
 if(stage===5)document.querySelectorAll('.bars button').forEach((e,j)=>e.classList.toggle('beat',i===j))
 const frame=stage===3?Math.floor(phase+.00001):i
 drawTrail($('trail'),stage,sim,frame,c,variant)
 if(stage===4)$('filmVersion').textContent='当前 V'+f.current+'　闸机 V'+(c.live?f.current:2)
 if(stage===5){
   const back=$('transport').querySelector('[data-act=rew]')
   back.innerHTML=icon('back')+'倒带';back.classList.add('long')
 }
 const cue=!sim.pending&&!sim.ok&&(stage===5||phase>=last)?nextPart():null
 cuePart=cue
 $('dock').querySelectorAll('[data-act]').forEach(el=>el.classList.toggle('cue',el.dataset.act===cue))
 document.querySelector('.slot')?.classList.toggle('cue',cue==='lock')
 $('verify').classList.toggle('issue',!sim.pending&&!sim.ok&&stage!==5&&sim.tests.includes(false))
 if($('verify').classList.contains('issue'))$('verify').innerHTML='<span>'+sim.tests.filter(Boolean).length+'/'+sim.tests.length+'</span>看故障 ↗'
 ticker(sim.pending?'正在执行本轮操作…':guideLine(stage,sim,frame,c,variant,done),done&&phase>=last||((phase>=last&&!sim.ok||stage===4&&f.ok===false)?'warn':false))
 if(sim.pending)$('verify').textContent='复验中'
 if(sim.ok&&!done&&!slow&&phase===last&&!playing){
   more.textContent='确认修复 →';more.className='accept'
 }
}
function rewind(value){
 value=clamp(value,0,last);playing=false;paused=true
 if(stage===5&&value<phase&&!c.ghost&&(c.L>=0||c.R>=0)){
   c.ghost=c.L>=0?'L':'R';sim=simulate(stage,c);drawParts();save();sync();toast('分身已留下。去拉另一边。')
 }
 phase=value;paint()
}
function finish(){
 playing=false
 if(sim.ok&&slow){done=true;paint();return}
 if(sim.ok&&!done){
   done=true;memory.unlocked=Math.min(6,Math.max(memory.unlocked,stage+1))
   if(stage===1)memory.winner=sim.frames.at(-1).winner
   memory.solutions[stage]=structuredClone(c)
   memory.takes??={}
   memory.takes[stage]=variant
   save();fx('win')
 }else if(!sim.ok){fx('error');failures++
   if(failures===2)toast(sim.hint)
 }
 paint()
}
function toggle(){
 if(stage===0){action('intro');return}
 if(stage===6)return
 if(playing){playing=false;paused=true}
 else{if(phase>=last||stage===5&&sim.ok)phase=0;playing=true;paused=false}
 paint()
}
function action(a,dx=0,dy=0){
 if(!a)return
 if(a==='close'){hide();return}
 if(loading||failed()){toast('请先连接剧场服务');return}
 if(a==='menu'){menu();return}
 if(a==='inspect'){inspect();return}
 activate();fx(a==='rew'?'back':'lever')
 if(a==='new'){memory.saved=null;memory.resume=0;enter(0);save();sync();return}
 if(a==='resume'){enter(memory.resume,true);return}
 if(a.startsWith('film')){enter(+a.at(-1),'film');return}
 if(a.startsWith('go')){enter(+a.slice(2));return}
 if(a==='souvenir'){souvenir();return}
 if(a==='intro'){if(stage===0){playing=true;phase=Math.max(.98,phase);speed=-1;fx('back')}return}
 if(stage===0||stage===6)return
 if(a==='more'&&slow){enter(6);souvenir();return}
 if(a==='more'&&sim.ok&&!sim.pending&&!done&&phase===last&&!playing){finish();return}
 if(slow&&!['run','rew','verify','inspect','tip','download'].includes(a)&&!a.startsWith('frame')){
   leaveFilm()
 }
 if(a==='cycle'){refresh((variant+1)%sim.variants.length);return}
 const n=Number(a.at(-1))
 if(a==='run'){toggle();return}
 if(a==='rew'){rewind(Math.ceil(phase)-1);return}
 if(a==='reset'){enter(stage);return}
 if(a==='tip'||a==='more'&&!done&&![1,5].includes(stage)){
   hide();if(playing)toggle();toast(sim.hint)
   const target=nextPart()
   cuePart=target
   if(target)document.querySelector(target==='lock'?'.slot':'#dock [data-act="'+target+'"]')?.classList.add('cue')
   return
 }
 if(a.startsWith('frame')){hide();rewind(+a.slice(5));return}
 if(a==='more'&&done){enter(stage===7?6:stage+1);return}
 if(a==='verify'){
   if(sim.ok||stage===5){inspect();return}
   const fail=stage===3&&!sim.tests[2]&&sim.tests[variant]?2:sim.tests.indexOf(false)
   if(fail<0){inspect();return}
   if(stage===1)c.order=orders[fail]
   if(stage===2&&fail===variant){
     const collision=sim.frames.findIndex(f=>f.duplicate)
     rewind(collision>0?collision:Math.min(last,4));return
   }
   if(stage===3&&fail===variant){
     const failure=sim.frames.findIndex(f=>f.paid===2||(!c.retry&&['回执吹走','去信丢失'].includes(f.action)))
     if(failure>0){rewind(failure);return}
   }
   if(stage===4){rewind(fail+1);return}
   refresh(stage===1?0:fail);return
 }
 if(stage===1){
   if(a.startsWith('node')||a.startsWith('step')){
     let k=a.startsWith('step')?c.order.indexOf(n?'B':'A'):n
     rewind(sim.frames.findIndex(f=>f.i===k));return
   }
   if(a==='recheck')c.recheck=!c.recheck
   else if(a==='lock')c.cover=Math.abs(dx)>14?(dx<0?2:0):(c.cover+1)%3
   else if(a==='more'){
     const i=orders.indexOf(c.order)
     c.order=orders.find((w,j)=>j!==i&&sim.tests[j]!==sim.tests[i])||orders[(i+1)%6]
   }else return
 }else if(stage===7){
   if(a==='pattern'){c.pattern=(c.pattern+1)%requests.length;c.locks=[0,0,0]}
   else if(a.startsWith('key'))c.locks[n]=Math.abs(dx)>12?Number(dx>0):1-c.locks[n]
   else return
   refresh(arrivals.indexOf('ABCABC'));return
 }else if(stage===2){
   if(a==='bar')c.joined=Math.abs(dy)>12?dy>0:!c.joined
   else if(a.startsWith('lane'))c.lanes[n]=Math.abs(dx)>12?Number(dx>0):(c.lanes[n]+1)%(n%2?2:3)
   else return
 }else if(stage===3||stage===4){
   if(!Object.hasOwn(c,a))return
   if(a==='stamp')c.stamp=Math.abs(dx)>15?Number(dx>0):1-c.stamp
   else if(a==='ledger'&&Math.abs(dx)>12)c.ledger=dx>0
   else if(a==='live'&&Math.abs(dy)>12)c.live=dy<0
   else c[a]=!c[a]
 }else{
   if(a==='more'){enter(5);return}
   playing=false
   if(a.startsWith('beat')){
     phase=n
     if(c.ghost&&c.L>=0&&c.R>=0)c[c.ghost==='L'?'R':'L']=n
   }else if(a==='L'||a==='R'){
     if(c.ghost===a){toast('这只手由分身控制。');return}
     if(!c.ghost)c[a==='L'?'R':'L']=-1
     c[a]=Math.max(c.ghost?0:1,Math.round(phase));phase=c[a]
   }else return
   sim=simulate(stage,c);done=false;drawParts();paint();save();sync()
   if(sim.ok){phase=0;playing=true}
   return
 }
 refresh(stage===2||stage===3?variant:0)
}
function move(from,to){
 if(to<0||to>3||from===to)return
 const arr=Array.from(c.order),id=arr[from],other=arr.indexOf(id)===from?arr.lastIndexOf(id):arr.indexOf(id)
 if((from-other)*(to-other)<=0){toast('先查票，再出票。');paint();return}
 leaveFilm()
 arr.splice(from,1);arr.splice(to,0,id);c.order=arr.join('')
 refresh();fx('lever')
}
$('parts').addEventListener('pointerdown',e=>{
 const target=e.target.closest('.track button')
 if(!target||e.button!==0)return
 const i=+target.dataset.act.at(-1);playing=false;paint()
 drag={x:e.clientX,i,to:i,target,boxes:Array.from(target.parentNode.children,v=>{let b=v.getBoundingClientRect();return b.x+b.width/2})}
 target.setPointerCapture(e.pointerId)
})
$('parts').addEventListener('pointermove',e=>{
 if(!drag)return
 const d=drag,dx=e.clientX-d.x
 if(Math.abs(dx)<4)return
 d.to=d.boxes.map((v,i)=>[i,Math.abs(v-d.boxes[d.i]-dx)]).sort((a,b)=>a[1]-b[1])[0][0]
 d.target.style.setProperty('--x',dx+'px');d.target.classList.add('moving')
 Array.from(d.target.parentNode.children).forEach((el,i)=>el.classList.toggle('target',i===d.to))
})
function drop(e){
 if(!drag)return
 const d=drag;drag=null
 if(d.to!==d.i&&e.type==='pointerup')move(d.i,d.to)
 drawParts();paint()
 if(d.to===d.i&&e.type==='pointerup')action('node'+d.i)
}
$('parts').onpointerup=drop;$('parts').onpointercancel=drop
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b||b.disabled||e.detail&&b.dataset.act.startsWith('node'))return
 action(b.dataset.act)
})
document.addEventListener('input',e=>{
 const input=e.target
 if(input.id==='lock'){playing=false;place(+input.value);paint()}
 if(input.id==='scrub')rewind(+input.value/100)
 if(input.id==='prologue'){playing=false;phase=input.value/100;input.style.setProperty('--position',input.value+'%')}
})
document.addEventListener('change',e=>{
 if(e.target.id==='lock'){activate();leaveFilm();const keyFocus=e.target.matches(':focus-visible');c.cover=Math.round(+e.target.value/50);refresh();if(keyFocus)$('lock').focus({preventScroll:true})}
 if(e.target.id==='prologue'&&phase<.35){activate();speed=1;enter(1)}
})
document.addEventListener('keydown',e=>{
 if($('modal').open)return
 if(e.code==='Escape'){menu();return}
 if(e.target.tagName==='INPUT')return
 if(e.code==='Space'){e.preventDefault();activate();toggle()}
 if(['ArrowLeft','ArrowRight'].includes(e.code)&&stage>0&&stage!==6){
   e.preventDefault()
   const d=e.code==='ArrowLeft'?-1:1
   if(e.target.closest('.track button')){
    const i=+e.target.dataset.act.at(-1);move(i,i+d)
    document.querySelectorAll('.track button')[clamp(i+d,0,3)].focus({preventScroll:true})
   }else rewind(d<0?Math.ceil(phase)-1:Math.floor(phase)+1)
 }
})
$('sound').onclick=()=>{sessionActive=true;setAudio(muted);fx('lever')}
$('logo').onclick=menu;$('guide').onclick=help
$('expand').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('当前窗口不支持全屏'))}
$('resetCam').onclick=()=>world?.resetCamera()
$('stage').onwheel=e=>{e.preventDefault();world?.zoom(e.deltaY>0?-.06:.06)}
function souvenir(){
 dialog('你的海风音乐节','<p>这一晚，你让两个朋友都听到了第一首歌。</p><canvas width="1050" height="760" id="ticketpng"></canvas>'+button('download','保存票根 ↓','primary wide'))
 const ctx=$('ticketpng').getContext('2d')
 const route=memory.solutions
 const lines=['',route[1]?(Array.from(route[1].order,x=>x==='A'?'蓝':'橙').join(' → ')+'　'+(route[1].cover===2?'全程锁':'出票复核')):'',route[2]?'检票桥　'+route[2].lanes.map(v=>v?'右':'左').join(' · '):'',route[3]?(route[3].fan?'R42 重试　只补回执':'R42 顺利送达　一次退款'):'','B12　跟随换票更新','两只手　第 '+(route[5]?.L+1)+' 拍相遇']
 if(route[3])lines[3]=[lines[3],'首封丢失　重寄后到账','重复投递　仅一次退款','R42 和 R43　两笔独立退款'][memory.takes?.[3]||0]
 $('paper').insertAdjacentHTML('beforeend','<p>翻到背面 · 点一段看半速回放</p>'+lines.map((t,i)=>route[i]?button('film'+i,t+'　▷','wide'):'').join(''))
 ctx.fillStyle='#0f1830';ctx.fillRect(0,0,1050,760)
 ;[0,1].forEach(i=>{
  ctx.save();ctx.translate(40,35+i*355);ctx.fillStyle=(memory.winner==='B')!==!!i?'#ffd692':'#94eafa';ctx.beginPath();ctx.roundRect(0,0,970,327,24);ctx.fill()
  ctx.fillStyle='#101f35';ctx.font='bold 32px sans-serif';ctx.fillText('海风音乐节   /   SEA LIVE',44,66)
  ctx.font='900 129px Arial';ctx.fillText(i?'B12':'A07',31,206)
  ctx.font='bold 58px sans-serif';ctx.fillText(names[i?(memory.winner==='A'?'B':'A'):memory.winner],395,190)
  ctx.font='29px sans-serif';ctx.fillText('20:00   ·   '+(i?'谢谢你，让它继续走了。':'时间曾在这里暂停。'),44,279)
  for(let j=0;j<39;j++)ctx.fillRect(737+j*4.8,42,j%4?2:4,240)
  ctx.restore()
 })
 $('paper').querySelector('[data-act="download"]').onclick=()=>{let a=document.createElement('a');a.download='海风音乐节-纪念票.png';a.href=$('ticketpng').toDataURL();a.click()}
}
let prev=performance.now()
function animate(ms){
 const dt=clamp((ms-prev)/1000,0,.13);prev=ms
 const frozen=$('modal').open||document.hidden
 if(playing&&!frozen&&!sim.pending){
  if(stage===0){
    phase=clamp(phase+dt*(speed<0?-1.02:.54),0,1)
    if($('prologue')){$('prologue').value=phase*100;$('prologue').style.setProperty('--position',phase*100+'%')}
    if(phase===1)playing=false
    if(phase<=0&&speed<0){speed=1;enter(1)}
  }else if(stage!==6){
    phase=Math.min(last,phase+dt*(slow?.5:1)*(stage===5?3.1:stage===3?1.03:stage===2||stage===4?1.14:1.4))
    const step=stage===3?Math.floor(phase):Math.ceil(phase)
    if(tick!==step){tick=step;fx('tick');paint()}
    $('scrub').value=phase*100;$('scrub').style.setProperty('--position',100*phase/last+'%')
    if(phase>=last)finish()
  }
 }
 music(stage,!frozen&&(!paused||done||stage===0||stage===6))
 const i=Math.ceil(phase)
 const u=phase-i+1
 world.update({stage,phase,c,sim,cue:cuePart,winner:memory.winner,current:sim.frames[i],previous:sim.frames[Math.max(0,i-1)],frac:u,done:done&&phase>=last,reduced,freeze:frozen||paused},ms/1000,dt)
 requestAnimationFrame(animate)
}
async function start(){
 if(connected){
   loading=true
   $('title').textContent='正在连接海风剧场'
   try{memory=await loadProgress(serverRecord)}
   catch{
     $('title').textContent='剧场服务暂时未连接'
     $('goal').textContent='请启动 Java 服务后，点击右下角的重试。'
     return
   }
   loading=false
 }
try{
 world=createWorld($('stage'),action)
 enter(0)
 requestAnimationFrame(animate)
}catch(err){
 console.error(err)
 $('title').textContent='三维剧场未能启动'
 $('goal').textContent='请用支持 WebGL 2 的 Chrome 或 Edge 打开，并启用图形加速。'
}
}
start()
