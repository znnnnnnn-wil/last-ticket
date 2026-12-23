import {panel,page,button as b,row,steps,info,configure,close} from './panel.js'
import {lesson,transfer,subjects} from './lessons.js'
import {board,extra} from './dispatch.js'
import {note} from './study.js'
const $=id=>document.getElementById(id)
const names=['序章','售票工厂','检票码头','退票柜台','幽灵门票','沉默的舞台','开场前最后十秒','自由挑战']
function save(lines){
 const c=document.createElement('canvas')
 c.width=1200;c.height=380+lines.length*78
 const p=c.getContext('2d')
 p.fillStyle='#0b2039';p.fillRect(0,0,c.width,c.height)
 p.fillStyle='#fff6dc';p.fillRect(34,34,1132,c.height-68)
 p.fillStyle='#124035';p.font='bold 32px Microsoft Yahei';p.fillText('SEA LIVE     /     19:00                                   V9    ✦    海风音乐节',90,112)
 p.font='bold 62px Microsoft Yahei';p.fillText('最后一张票',90,207)
 p.setLineDash([10,10]);p.beginPath();p.moveTo(34,255);p.lineTo(1166,255);p.stroke()
 p.font='bold 33px Microsoft Yahei';lines.forEach((x,i)=>p.fillText(x,90,335+i*78,1020))
 for(let i=0;i<92;i++)p.fillRect(89+11*i,c.height-98,2+i*i%7,37)
 const preview=panel.querySelector('.preview')
 const png=c.toDataURL('image/png')
 const binary=atob(png.split(',')[1])
 const bytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0))
 const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
 const old=preview.dataset.url
 if(old)URL.revokeObjectURL(old)
 preview.dataset.url=url
 preview.hidden=false
 preview.querySelector('img').src=png
 const a=preview.querySelector('a')
 a.href=url
 a.download='海风音乐节-V9-事故票根.png'
 a.textContent='下载 PNG 票根'
 a.setAttribute('aria-label','下载 PNG 票根')
 preview.scrollIntoView({block:'nearest'})
}
export function createStudio(api){
 const fallback=!api
 let state,quick=location.hash==='#quick'
 const seen=new WeakSet()
 const ctx={close,tasks:{},extra:{},boards:{},wins:new Set(),receipt,task,quickBoard:()=>board(ctx,'final'),fixedLab:()=>board(ctx,'fixed')}
 const quickNext={label:'去加座调度',fn:ctx.quickBoard}
 function task(id){transfer(id,ctx,quick&&id===0?quickNext:null)}
 function reset(){
  ctx.wins.clear();ctx.first=null;ctx.winner=null;ctx.plan=null;ctx.free=null
  ctx.extra={};ctx.boards={};ctx.fixed=null;ctx.pressure=null
 }
 function begin(speed=false,n=0){
  if(fallback)return lesson(1,ctx,{label:'去选课',fn:()=>task(0)})
  close();reset();quick=speed;api.start(n,speed)
 }
 function jump(n){
  if(fallback)return n===7?ctx.fixedLab():n===6?ctx.quickBoard():lesson(n,ctx)
  close();quick=false;api.enter(n,ctx.winner??1)
 }
 function receipt(){
  const completed=[1,2,3,4,5,6].every(x=>ctx.wins.has(x))
  const lines=[completed?(ctx.winner?'阿橙 A07　·　小蓝 B12':'小蓝 A07　·　阿橙 B12'):'调度员交班　·　故事完成 '+[...ctx.wins].filter(x=>x<7).length+' / 6 章']
  if(ctx.first!=null)lines.push(ctx.first===2?'第一次就把查票放进闸内。只锁出票的对照仅过 2/6。':'首次只锁出票，仍有 4/6 组卖重。')
  if(ctx.wins.has(1))lines.push('查票到出票一起保护　·　6/6 组只卖一张')
  for(let i=0;i<2;i++)lines.push(subjects[i]+'　·　'+(ctx.tasks[i]?.result||'未提交'))
  if(ctx.wins.has(6)||ctx.extra.final)lines.push('加座调度　·　90 种交错全部安全准时，最慢 10 秒')
  if(ctx.free)lines.push('自由挑战　·　'+ctx.free.report.passed+'/90 样本　题码 '+ctx.free.map.seed+' / '+(ctx.free.pattern+1))
  if(ctx.extra.proof)lines.push('91 组通过　·　'+ctx.extra.proof)
  else if(ctx.fixed)lines.push('四人加演　·　原 90 组样本通过')
  const url=new URL(location.href);url.search='?v=9';url.hash=ctx.free?'challenge':ctx.fixed?'fixed':'quick'
  if(ctx.free){url.searchParams.set('seed',ctx.free.map.seed);url.searchParams.set('round',ctx.free.pattern+1)}
  const share=()=>{const x=panel.querySelector('textarea');x.hidden=false;x.focus();x.select();navigator.clipboard?.writeText(x.value).then(()=>x.previousElementSibling.textContent='题面链接已复制').catch(()=>{})}
  const code=location.protocol==='file:'?'题码 V9 · '+(ctx.free?ctx.free.map.seed+' / '+(ctx.free.pattern+1):ctx.fixed?'固定加演':'快速体验'):url.href
  page('个人记录　/　免登录','我的事故票根','<div class="ticket">'+lines.map(t=>'<div>'+t+'</div>').join('')+'</div>'+
   row(b('保存票根 PNG',()=>save(lines),'go'),b('让同学试同一道题',share),b('回看对照',()=>ctx.free?board(ctx,'free',ctx.free):ctx.fixed?ctx.fixedLab():lesson(1,ctx)))+
   '<div hidden class="preview"><a download="海风音乐节-V9-事故票根.png">下载 PNG 票根</a>　也可长按或右键保存图片<img alt="个人事故票根 PNG 预览"></div><small></small><textarea hidden readonly aria-label="题面链接"></textarea>'+
   '<details><summary>分章记录与首次提交</summary>'+steps(names.slice(1,7).map((x,i)=>x+(ctx.wins.has(i+1)?' ✓':' · 未完成')))+subjects.map((t,i)=>{
    const q=ctx.tasks[i]
    return q?info(t+'　预测 '+(q.firstPrediction??'未作答')+'　'+(q.first?'首答证据 '+(q.first.evidence?'✓':'×')+' / 修法 '+(q.first.repair?'✓':'×')+' / 提示 '+q.first.hint:'未提交')+'　共 '+q.attempts+' 次'):''
   }).join('')+'</details>',row(b(ctx.fixed?'再试第 91 次':'挑战第 91 次 · 先找丢掉的一秒',()=>extra(ctx),'go'),quick?b('回去看候补的故事',()=>jump(2)):'',b('选一场事故',menu)),'',el=>{el.querySelector('textarea').value=code})
 }
 function menu(){
  const current=state?.report?b('本次试跑 · 逐组验算',()=>board(ctx,state.level===6?'final':'free',state),'go'):''
  page('V9　/　换个顺序呢？','选一场事故',
   (fallback?info('二维实验台 · 无需 3D 加速。可切换各关实验和三人、四人灯板。'):row(b('快速体验 · 约 3 分钟',()=>begin(true),'go'),b('从序章开始',()=>begin()),current,b(api.lite()?'恢复高清':'低负载模式',()=>{api.toggleLite();menu()})))+
   '<h3>故事现场</h3>'+row(...names.slice(1).map((x,i)=>b('0'+(i+1)+'　'+x,()=>i?jump(i+1):begin(false,1))))+
   '<h3>对照实验</h3>'+row(...['两张凭条','同一拍刷两次','退款号','迟到的旧票','工具申请'].map((x,i)=>b(x,()=>lesson(i+1,ctx))),b('三人 90 种交错',ctx.quickBoard),b('四人 · 找出丢掉的一秒',ctx.fixedLab,'go'),ctx.fixed?b('第 91 次',()=>extra(ctx)):'')+
   '<h3>校园现场　/　独立试一题</h3>'+row(...subjects.map((x,i)=>b(x,()=>task(i))))+
   '<small>切换故事章节会从该章开头开始。实验台可随时关闭，回到暂停的位置。</small>',row(b('我的事故票根',receipt),fallback?'':b('继续现场',close,'go')))
 }
 configure(menu,fallback)
 if(fallback){$('loading').hidden=true;menu();return}
 if(quick)$('enter').textContent='快速体验 · 回到售票前'
 $('challenge').onclick=$('directory').onclick=menu
 $('quick').onclick=()=>begin(true)
 $('inspect').onclick=()=>board(ctx,state.level===6?'final':'free',state)
 $('stub').onclick=receipt
 $('fixed').onclick=ctx.fixedLab
 $('again').onclick=$('restart').onclick=()=>begin()
 $('pair').onclick=()=>{$('pair').classList.add('checked');$('pair').innerHTML='<span>✓ 真票　A07</span><span>✓ 真票　A07</span>'}
 $('return').onclick=api.rewind
 function sync(p,r,s){
  state=s
  if(s)$('slips').hidden=true
  const level=s?.level||1,win=s?s.done:p==='win'
  $('deeper').hidden=!(win&&level<6)
  $('directory').hidden=!s&&p==='welcome'
  $('pair').hidden=!!s||p!=='freeze'
  $('return').hidden=!!s||!['freeze','intro'].includes(p)
  $('inspect').hidden=!(s?.report&&(win||s.ready))
  $('fixed').hidden=!(win&&level>=6)
  $('stub').hidden=!(win&&level>=6)
  if(!win||seen.has(s||r)||document.body.hasAttribute('data-reveal'))return
  seen.add(s||r)
  ctx.wins.add(level)
  if(level===1)ctx.winner=r.first
  if(level===5)ctx.plan=s.orders.slice()
  if(level===7)ctx.free=s
  if(level<6){
   const next=quick&&level===1?{label:'换成选课 →',fn:()=>task(0)}:{label:$('next').textContent,fn:()=>{close();$('next').click()}}
   if(level===1||level===4){$('deeper').onclick=()=>lesson(level,ctx,next);lesson(level,ctx,next)}
   else{$('deeper').onclick=()=>lesson(level,ctx,next)}
  }
 }
 return {sync,get open(){return panel.open},get quick(){return quick},begin,record:i=>{if(i)ctx.first??=i},init(){
  if(location.hash==='#fixed')ctx.fixedLab()
 }}
}
