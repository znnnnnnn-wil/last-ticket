import {fixed,routeNames,routeText,finalReport,compare,focusCase,stress} from './experiments.js'
import {judge} from './tide.js'
import {seats} from './lab.js'
import {note} from './study.js'
import {page,button as b,row,steps,info,more,picks} from './panel.js'

const id=i=>'ABCDEF'[i]
const status=(t,d)=>t.safe?'✓':(t.conflict?'×':'')+(t.seconds>d?'◷':'')
const light=(t,d,i,fn,current)=>b(status(t,d),fn,(current?'selected ':'')+(t.safe?'safe':t.conflict?'error':'late'),'第 '+(i+1)+' 组 '+(t.safe?'通过':(t.conflict?'卖重 ':'')+(t.seconds>d?'超时':'')))
const lamps=(r,d,index,choose)=>'<div class="lamps">'+r.trials.map((v,i)=>light(v,d,i,()=>choose(i),i===index)).join('')+'</div>'
const naming=(w,r,click)=>row(...r.map((v,i)=>b(id(i)+' '+w[i]+'　'+routeNames[v]+' ↔',()=>click(i),'lane'+v)))
const outcome=j=>j.duplicate?'卖重':j.ticket?'出票':'候补'
const timing=(trial,max,d,clock,select,selected)=>{
 const pct=x=>100*x/max+'%'
 const bar=(a,l,c)=>'<i class="'+c+'" style="left:'+pct(a)+';width:'+pct(l)+'"></i>'
 return '<div class="gantt" style="--step:'+pct(1)+';--now:'+pct(clock)+';--stop:'+pct(d)+'">'+trial.jobs.map(j=>b('<b>'+id(j.i)+' '+j.seat+'</b><span>'+bar(j.arrive,j.start-j.arrive,'wait')+bar(j.start,j.baseEnd-j.start,'fill l'+j.lane)+bar(j.baseEnd,j.end-j.baseEnd,'confirm')+bar(j.confirm,0,'pin')+'</span><em>'+j.end+'s '+outcome(j)+'</em>',()=>select(j.i),'trackrow '+(selected===j.i?'focus':''))).join('')+'</div>'
}
function explain(t,i){
 const j=t.jobs[i]
 const retry=t.retries?.filter(x=>x.id===j.i).map(x=>x.at+'s').join('、')
 return id(i)+' '+j.seat+'　'+routeNames[j.lane]+'站　'+j.arrive+'s 到达 → '+j.start+'s 查到'+(j.ticket?'空座':'已售')+' → '+j.baseEnd+'s 办完 · '+j.confirm+'s 确认 → '+j.end+'s '+outcome(j)+(retry?'　重试 '+retry+' 已合并':'')
}
const rules='站内先进先出，开工时查座。先完成基础服务并等到确认才能提交，等确认时仍占工位，候补也要办理。同秒先提交再查座。重试按请求 ID 合并，不合并不同人的同座申请。通过组数不能解释为现实事故概率。'
export function board(ctx,kind,scene){
 const fixedMode=kind==='fixed',live=!!scene,final=kind==='final'
 const map=fixedMode?(ctx.map??=fixed()):scene?.map
 const w=map?.wishes||scene?.wishes||seats,d=map?.deadline||10
 const calc=r=>final?finalReport(r,w):judge(map,r)
 const saved=live?null:ctx.boards[kind]
 let routes=[...(saved?.routes||scene?.lastRoutes||(final?[0,0,0]:[1,1,0,0]))]
 let draft=routes.slice(),r=saved?.r||calc(routes),previous=saved?.previous||scene?.previousReport,tries=saved?.tries||scene?.attempts||0
 const abc=r.trials.findIndex(t=>t.order==='ABCABC')
 let index=fixedMode?67:final&&!live?abc:focusCase(previous,r),seat=fixedMode?3:0,clock,rate=1
 const go=i=>{index=i;clock=null;draw()}
 const change=i=>{draft[i]=(draft[i]+1)% (map?.speeds.length||2);draw()}
 function run(preset){
  if(preset)draft=preset.slice()
  previous=r;routes=draft.slice();r=calc(routes);tries++
  note(final?6:7,'bench',{routes,passed:r.passed,kind})
  ctx.boards[kind]={routes,r,previous,tries}
  if(fixedMode&&r.ok)ctx.fixed={routes,report:r}
  if(final&&r.ok)ctx.extra.final=true
  go(index)
 }
 function draw(){
  const t=r.trials[index],old=previous?.trials[index],max=Math.max(t.seconds,old?.seconds||0,d+1)
  const late=r.trials.filter(x=>x.seconds>d).length,errors=r.trials.filter(x=>x.conflict).length
  const fresh=r.trials.filter((x,i)=>!x.safe&&previous?.trials[i].safe).length
  const nextFail=r.trials.map((_,j)=>(index+1+j)%90).find(j=>!r.trials[j].safe)
  const candidates=final?row(...[[0,0,0],[0,0,1],[1,0,1]].map(a=>b(routeText(a),()=>run(a)))):''
  const firstChange=old?Math.min(...t.jobs.flatMap((j,k)=>{
   const before=old.jobs[k]
   return ['start','baseEnd','end'].filter(key=>j[key]!==before[key]).map(key=>Math.min(j[key],before[key]))
  })):Infinity
  const last=r.trials[index].jobs.find(j=>j.end===t.seconds)
  clock??=Math.max(t.seconds,old?.seconds||0)
  const select=i=>{seat=i;draw()}
  const back=()=>go(index===89?0:index+1)
  const showCase=()=>'<h3>第 '+(index+1)+' 组　'+(final?t.order:'样本')+'　·　'+status(t,d)+' '+t.seconds+' 秒</h3>'+
   (isFinite(firstChange)?row(b('定位分歧 · '+firstChange+'s',()=>{clock=firstChange;draw()})):'')+
   '<small>灰色排队　实色办理　斜纹等确认　◆ 确认　红线截止</small>'+
   (old?'<h4>上次 '+routeText(old.jobs.map(j=>j.lane))+' · '+old.seconds+' 秒</h4>'+timing(old,max,d,clock,select,seat):'')+
   '<h4>本次 '+routeText(routes)+' · '+t.seconds+' 秒</h4>'+timing(t,max,d,clock,select,seat)+
   '<div class="scrub">'+b('−',()=>{clock=Math.max(0,clock-1);draw()},'','退一秒')+'<input aria-label="回放秒数" type="range" min="0" max="'+max+'" value="'+clock+'"><output>'+clock+' s</output>'+b('+',()=>{clock=Math.min(max,clock+1);draw()},'','进一秒')+b('▶',()=>{},'playback','播放对照')+b(rate+'×',()=>{rate=3-rate;draw()})+'</div><small class="instant"></small>'+
   info((old?'上次　'+explain(old,seat)+'<br>':'')+'本次　'+explain(t,seat))+
   (t.retries?.length?'<small>已合并重试　'+t.retries.map(x=>id(x.id)+' @ '+x.at+'s').join('　')+'</small>':'')
  const caption=old?compare(old,t):fixedMode&&index===67&&!tries?'H06 在等确认，F08 在等 H06。能让队尾早点办完吗？':t.conflict?t.conflict+' 被重复卖出。看看两次查座之间发生了什么。':last.seat+' 最后完成。'
  const base='<p>'+(final?'3 人 · 每人申请与确认各一次 · 全部 90 种合法交错':'样本实验 · '+w.length+' 人 · 90 组输入'+(fixedMode?' · 种子 0': ' · 题码 V9 / '+map.seed+' / '+(map.round+1)))+'　｜　'+(map?.speeds||[4,4]).map((v,i)=>routeNames[i]+v+' 秒').join('　')+'　｜　'+d+' 秒截止</p>'
  const controls=live?'':naming(w,draft,change)+row(fixedMode?b('两组互换',()=>{draft=draft.map(v=>1-v);draw()}):'',b('试跑 90 次',()=>run(),'go'),draft.join()!==routes.join()?'<small>待试跑 · 下方仍是上次结果</small>':'')+candidates
  const report='<div class="split"><div><h3>'+(fixedMode&&!tries?'上一班 · ':'')+r.passed+'/90　最慢 '+r.worst.seconds+' 秒</h3>'+
   '<small>不卖重 '+(90-errors)+'　准时 '+(90-late)+'　'+(fresh?'新增失败 '+fresh:'✓ 通过　× 卖重　◷ 超时')+'</small>'+
   lamps(r,d,index,go)+'<label class="caseNumber">定位第 <input type="number" aria-label="样本编号" min="1" max="90" value="'+(index+1)+'"> 组</label>'+row(b('上一组',()=>go((index+89)%90)),b('下一组',back),nextFail==null?'':b('下一失败',()=>go(nextFail)),b(final?'ABCABC':'第 68 组',()=>go(final?abc:67)))+
   info(caption)+more(rules)+'</div><div>'+showCase()+'</div></div>'
  const next=fixedMode&&r.ok?b('自定义第 91 组 →',()=>extra(ctx),'go'):final&&r.ok?b('找出丢掉的一秒 →',ctx.fixedLab,'go'):live?b('返回现场',ctx.close,'go'):''
  page(final?'06　/　全量验算':'07　/　样本验算',final?'十秒内，不能卖重':fixedMode?'找出丢掉的一秒':'潮汐调度台',base+controls+report,row(next,live&&final?b('换三种分站',ctx.quickBoard):'',live&&!final?b('换到四人极限实验',ctx.fixedLab):'',b('我的票根',ctx.receipt)),'wide',el=>{
   el.querySelector('[type=number]').onchange=e=>{const n=+e.target.value;if(Number.isInteger(n)&&n>=1&&n<=90)go(n-1);else e.target.value=index+1}
   const range=el.querySelector('[type=range]'),play=el.querySelector('.playback')
   let timer
   function seek(x){
    clock=x;range.value=x
    el.querySelector('output').textContent=x+' s'
    el.querySelectorAll('.gantt').forEach(g=>g.style.setProperty('--now',100*x/max+'%'))
    el.querySelector('.instant').textContent=t.jobs.map(j=>id(j.i)+' '+(x<j.arrive?'未到':x<j.start?'排队':x<j.baseEnd?'办理':x<j.end?'等确认':outcome(j))).join('　')
   }
   seek(clock)
   function stop(){clearInterval(timer);timer=null;play.textContent='▶'}
   range.oninput=()=>{stop();seek(+range.value)}
   play.onclick=()=>{if(timer)return stop();if(clock>=max)seek(0);play.textContent='Ⅱ';timer=setInterval(()=>{seek(clock+1);if(clock>=max)stop()},450/rate)}
   return stop
  })
 }
 draw()
}
export function extra(ctx){
 if(!ctx.fixed)return ctx.fixedLab()
 const {routes,report}=ctx.fixed,map=ctx.map
 const s=ctx.pressure??={at:0,delay:1,change:0,draft:routes.slice(),guess:0,filled:[false,false]}
 const conditions=['原条件','晚一秒开场','蓝站快一秒','增设紫站']
 function reset(){s.retry=false;s.guess=0;s.change=0;s.check=null;s.proof=false;s.verified=false;s.filled=[false,false];s.draft=routes.slice();draw()}
 function run(){
  const result=stress(map,s.at,s.delay,['none','later','faster','add'][s.change])
  const mine=result.all.find(x=>x.routes.join()===s.draft.join())
  s.check={result,mine}
  note(8,'pressure',{arrival:s.at,delay:s.delay,change:s.change,routes:s.draft,ok:mine.ok})
  if(mine.ok)ctx.extra.proof=conditions[s.change]+' · 到达 '+s.at+'s / 确认 '+(s.at+s.delay)+'s'
  draw()
 }
 function draw(){
  const {mine,result}=s.check||{},t=mine?.trial,d=result?.deadline||12
  const hardest=s.at===3&&s.delay===6
  const slider=(name,k,min,max)=>'<label>'+name+'　<b>'+s[k]+' 秒</b><input aria-label="'+name+'" type="range" min="'+min+'" max="'+max+'" value="'+s[k]+'" data-key="'+k+'"></label>'
  const select=i=>{s.draft[i]=(s.draft[i]+1)%(s.change===3?3:2);s.check=null;draw()}
  const change=i=>{s.change=i;s.draft=s.draft.map(x=>i!==3&&x===2?0:x);s.check=null;draw()}
  let left='<h3>原方案　90/90　·　已保留</h3>'+lamps(report,12,-1,()=>ctx.fixedLab())+
   '<h3>第 91 组　'+(t?status(t,d)+' '+t.seconds+' 秒':'○ 待试跑')+'</h3>'+slider('同步到达','at',0,3)+slider('确认延迟','delay',1,6)+
   '<p>第 '+(s.at+s.delay)+' 秒收到确认 · '+(s.change===1?13:12)+' 秒截止</p>'+
   row(b('同步到达',()=>{s.at=0;reset()}),b('最晚确认',()=>{s.delay=6;reset()}),b('找最吃紧的例子',()=>{s.at=3;s.delay=6;reset()}))+
   more(rules+' 这里四人同时到达时依 A 到 D 排队。改为异步确认或提前剔除候补，容量可能改变。')
  let right='<h3>四位观众一起来，会怎样？</h3>'+naming(map.wishes,s.draft,select)
  if(s.verified)right+='<h3>调整券 · 只改一个条件</h3>'+picks(conditions,s.change,change)
  right+=row(b(s.change?'重验 90 + 1 组':'运行第 91 组',run,'go'))
  if(t){
   right+=timing(t,Math.max(14,t.seconds),d,d,i=>{s.seat=i;draw()},s.seat??3)+'<small>'+explain(t,s.seat??3)+'</small>'
   if(mine.ok)right+=info('已通过这 91 组。'+(!hardest?'试试让所有人再晚些到。':'原 90 组与新输入均已重新验算。'))
   else if(result.feasible.length)right+=info((t.safe?'新增组通过，原样本未全过。':'这条路线失败，另有可行路线。')+'见证　'+routeText((result.passed[0]||result.feasible[0]).routes))
   else if(!s.verified)right+=info('这条分站超时。可以继续换站，或检查处理能力。')+row(b('我再换站',()=>select(0)),b('这两站办得到吗？',()=>{s.proof=true;draw()},'go'))
  }
  if(s.proof&&!s.verified){
   right+='<h3>第 9 秒各完成一人，还剩 3 秒</h3><p>拖动或点选服务条，试着放进余下的时间。</p><div class="capacity">'+map.speeds.map((v,i)=>'<div data-drop="'+i+'">'+routeNames[i]+'站　9s<b class="slots">'+(s.filled[i]?'<i style="width:'+v/3*100+'%"></i>':'')+'</b>12s</div>').join('')+'</div>'+
    row(...map.speeds.map((v,i)=>b(routeNames[i]+'站 '+v+' 秒'+(s.filled[i]?v>3?'　▰▰▰▰ 越界':'　▰▰▰ 刚好':''),()=>{s.filled[i]=true;draw()},s.filled[i]?v>3?'bad':'yes':'')))+
    row(b('−',()=>{s.guess=Math.max(0,s.guess-1);draw()}),'最多 '+(s.guess||'？')+' 人',b('+',()=>{s.guess=Math.min(4,s.guess+1);draw()}),b('验证上限',()=>{
     const proof=stress(map,s.at,s.delay)
     if(s.filled.every(Boolean)&&s.guess===proof.capacity.reduce((a,x)=>a+x)&&!proof.feasible.length){s.verified=true;s.all=proof.all}
     else s.retry=true
     draw()
    }))+(s.retry?info('先放两条，再数一数第 9 秒已完成的两人和能赶上的人。'):'')
  }
  if(s.verified)right+='<details open><summary>原条件 · '+s.all.filter(x=>x.trial.safe).length+'/16　蓝站 1 人 + 橙站 2 人</summary>'+steps(s.all.map(x=>x.routes.join('')+' '+x.trial.seconds+'s'))+'0 为蓝，1 为橙。原先最多办完三人。</details>'
  page('08　/　极限实验','第 91 次','<div class="split"><div>'+left+'</div><div>'+right+'</div></div>',row(b('查看交班票根',ctx.receipt,mine?.ok?'go':''),b('回第 68 组',ctx.fixedLab)),'wide',el=>{
   for(const slot of el.querySelectorAll('[data-drop]')){
    const i=+slot.dataset.drop
    const target=[...el.querySelectorAll('button')].find(e=>e.textContent.startsWith(routeNames[i]+'站 '))
    if(!target)continue
    target.style.touchAction='none'
    target.onpointerdown=e=>{
     target.setPointerCapture(e.pointerId)
     const x=e.clientX,y=e.clientY
     target.onpointermove=p=>{target.style.transform='translate('+(p.clientX-x)+'px,'+(p.clientY-y)+'px)'}
     target.onpointercancel=()=>{target.style.transform='';target.onpointermove=null}
     target.onpointerup=p=>{
      target.onpointercancel()
      if(Math.hypot(p.clientX-x,p.clientY-y)<6)return
      const r=slot.getBoundingClientRect()
      if(p.clientX>=r.left&&p.clientX<=r.right&&p.clientY>=r.top&&p.clientY<=r.bottom)s.filled[i]=true
      draw()
     }
    }
   }
   el.querySelectorAll('input').forEach(x=>{x.oninput=()=>{x.previousElementSibling.textContent=x.value+' 秒'};x.onchange=()=>{s[x.dataset.key]=+x.value;reset()}})
  })
 }
 draw()
}
