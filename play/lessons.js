import {locks,scan,versionTrace,refundCase,invoices,payments} from './experiments.js'
import {rigTrials} from './lab.js'
import {note} from './study.js'
import {page,button as b,row,picks,steps,info,more} from './panel.js'

const count=values=>values.filter(x=>x.ok??x.complete).length
const labels=['不设闸','只锁出票','查票至出票','锁内复核']
const orders=(list,at,set)=>row(...list.map(({order,ok,complete},i)=>b(order+' '+((ok??complete)?'✓':'×'),()=>set(i),at===i?'on':(ok??complete)?'yes':'bad')))
export function lesson(level,ctx,next){
 let sequence=[2,1,2,3,1]
 let i=[0,1,1,4,0,2][level],mode=level===1?2:0,alt=false,second=0
 const redraw=()=>{
  const change=v=>{mode=v;note(level,'experiment',{mode,i});redraw()}
  const pick=v=>{i=v;redraw()}
  const flip=()=>{alt=!alt;redraw()}
  const foot=row(next?b(next.label,next.fn,'go'):'',level===1||level===3?b(level===1?'换成选课呢？':'去食堂查账',()=>ctx.task(level===1?0:1)):'',b('我的票根',ctx.receipt))
  let title='',body=''
  if(level===1){
   const list=locks(mode),a=list[i]
   const tape=m=>{
    const x=locks(m)[i]
    return '<h3>'+labels[m]+'　·　'+x.shots.at(-1).sold+' 张 A07</h3>'+steps(x.shots.slice(1).map(e=>e.who+'　'+(e.action==='查票'?'余票 <strong>'+e.read[e.who]+'</strong>':m===3?'复核 '+e.read[e.who]+' → '+e.action:e.action)))
   }
   title='同一把闸，差在哪里？'
   body='<p>给 A 和 B 各发两次指令，先查再出。点一组顺序，看机器真正执行的先后。</p>'+
    row(...labels.map((x,j)=>b(x+'　'+count(locks(j))+'/6',()=>change(j),j===mode?'on':'')))+
    orders(list,i,pick)+tape(mode===1?2:1)+tape(mode)+
    info(a.ok&&mode<2?'这次碰巧错开了。点一组 ×，让两人都在出票前读到 1。':mode===3?'两辆车可以先查。进闸后再确认一次余量，确认与占用之间不能插队。':mode===2?'A07 从查余票起上锁，出票后放锁。另一辆车等到放锁才读数。':'两张凭条都写着 1。即使打印机排着队，它们用的仍是旧读数。')+
    more('外部字母是申请顺序，等待的申请会在释放后继续。六种交错只覆盖本模型。手动拉住机械臂只改变当次时机。')
  }else if(level===2){
   const list=scan(mode===1,alt),trial=list[i]
   title='同一拍刷两次'
   body='<p>先后重扫与同时刷分开验算。A、B 两个闸口已连到同一本账。</p>'+
    picks(['分开检查、登记','扣合检查与登记'],mode,change)+b(alt?'换回同票副本':'换两张不同的票',flip)+
    '<h3>'+(alt?'两张独立票':'同一张 A07')+'　·　符合预期 '+count(list)+'/6</h3>'+orders(list,i,pick)+steps(trial.events.map(([id,s])=>id+' 闸　'+s))+
    info('实际放行 '+trial.passed+' 人。'+(alt?'不同票各自登记，仍能并行。':mode?'登记成功才开门。已检的票拿不到第二次许可。':trial.ok?'换到 ABAB 再看。':'两闸都曾查到未检。试着扣合检查与登记。'))+more('唯一标识是场次和签发票 ID。一次性登记在可靠共享账本中完成，未模拟断网。')
   if(mode&&count(list)===6)ctx.extra.scan=true
  }else if(level===3){
   const keys=['msg','amount','bill'],tests=['正常','回信丢失','原单丢失','重复十次','同额新单','旧单迟到']
   const list=tests.map((_,j)=>refundCase(j,keys[mode],!alt)),r=list[i]
   title='没收到回信，钱退了吗？'
   body='<p>按哪个字段核对？每笔应退一枚，回信丢失和原单丢失在柜台看起来一样。</p>'+
    picks(['投递号','金额','退款业务号'],mode,change)+b(alt?'补发已停 · 恢复':'补发开启 · 暂停',flip)+
    '<h3>六种投递　·　'+count(list)+'/6</h3>'+picks(tests.map((t,j)=>t+(list[j].ok?' ✓':' ×')),i,pick)+
    steps(r.log.map(e=>e.msg+' / '+e.bill+' '+e.origin+'<br>'+(e.delivered?(e.pay?'支付 1':'已退 · 不再付')+(e.ack?'':' · 丢回信'):'途中丢失')))+
    info('共退 '+r.log.at(-1).sum+' 枚。'+(r.ok?'这组每笔恰好一次。':alt?'原单丢失后没有补单，用户收不到钱。':mode===1?'金额相同也可能是不同业务。':'重发后投递号变了，退款号没变。'))+more('业务号核验与入账视为一次原子操作，之后只回复已有结果。这里未模拟外部银行事务。关闭风扇只能排除一种回信丢失。')
   if(count(list)===6)ctx.extra.bill=true
  }else if(level===4){
   title='到得晚，就更新吗？'
   const list=versionTrace(!!mode,alt?[sequence[0],0,...sequence.slice(1,3),{seat:'B13',v:4},...sequence.slice(3)]:sequence)
   body='<p>中心已给 B12 换票。右闸重连时仍存 V1，按信封上的版本重放。</p>'+
    picks(['收到就覆盖','守住最高版本'],mode,change)+b(alt?'仅看迟到信':'插入清空和邻座通知',flip)+row(...sequence.slice(0,-1).map((v,j)=>b('第 '+(j+1)+' 封 ⇄ '+(j+2),()=>{[sequence[j],sequence[j+1]]=[sequence[j+1],sequence[j]];redraw()})))+
    steps(list.map(e=>(e.ignored?'B13 · 忽略':e.v?'收到 V'+e.v:'清空副本')+'<br>'+(e.local?'闸机 V'+e.local:'暂停放行')+(e.stale?' ×':e.local!==e.v?' · 拦下':'')))+
    info(mode?'先核对场次和座位。清空副本也记住版本下限，旧通知不能让废票复活。':list.at(-1).stale?'最后到达的 V'+list.at(-1).v+' 覆盖了 V'+list.at(-1).high+'，旧票又有效了。':list.some(e=>e.stale)?'最后已恢复，但中途有旧版本覆盖。':'这次没有版本回退，换个顺序呢？')+more('缓存依靠可信的同座通知更新。版本号挡得住回退，断网时仍可能看不到刚发生的换票。')
  }else{
   title='放手一次，还是每次都能完工？'
   const list=rigTrials([mode,second]),trial=list[i],tools=['电源','芯片']
   body='<p>A 灯光组，B 音响组。选各自先拿的工具，再检查四次申请。</p>'+
    row(b('A 先拿'+tools[mode],()=>change(1-mode)),b('B 先拿'+tools[second],()=>{second=1-second;redraw()}))+
    '<h3>两组完工并归还　·　'+count(list)+'/6</h3>'+orders(list,i,pick)+
    steps(trial.events.map(e=>'AB'[e.i]+' '+e.verb+(tools[e.r]||'')))+
    info(trial.blocked?'A 等 B，B 也等 A，形成循环等待。':mode===second?'晚到者空手等待。轮到它时，排着的申请仍会依次执行。':'这组碰巧能完成，换个顺序呢？')+more('ABBA 表示申请意图。B 第一步被阻塞时，第二步留在队列。拿齐两件才算完工，完成后全部归还。')
  }
  page('0'+level+'　/　换个顺序',title,body,foot)
 }
 if(level===5){mode=ctx.plan?.[0]??0;second=ctx.plan?.[1]??0}
 redraw()
}

export const subjects=['最后一个名额','两笔都是八元','实验室预约','打印费对账','预约记录复核']
export function transfer(id,ctx,next){
 const money=id%2===1,other=id>=2,safe=id===4,unit=other?6:8
 const rows=invoices(other?'P32':'R17',other?'P57':'R18',unit)
 if(other)rows.reverse()
 const records=money?rows.map(r=>r.bill+'　/　'+r.msg+'　/　'+r.amount+' 元'):safe?['甲 读到 1','甲 登记成功','乙 读到 0','乙 候补']:['甲 读到 1','乙 读到 1','甲 登记成功','乙 登记成功']
 const keys=['msg','amount','bill']
 const q=ctx.tasks[id]??={attempts:0,selected:[],hint:0}
 const log=(type)=>note(9,type,{id,...q,selected:[...q.selected]})
 function draw(){
  const pick=n=>{q.prediction=n;q.firstPrediction??=n;log('prediction');draw()}
  const choose=i=>{if(q.ok)return;q.selected=q.selected.includes(i)?q.selected.filter(j=>i!==j):[...q.selected,i];draw()}
  const solve=i=>{
   if(q.ok)return
   const proof=money?other?'1,2':'0,1':safe?'':'0,1'
   q.evidence=q.selected.slice().sort().join()===proof
   q.repair=money?payments(keys[i],rows).at(-1).sum===unit*2:safe?i===0:count(locks(i))===6
   q.attempts++
   q.choice=i
   q.first??={i,prediction:q.prediction,evidence:q.evidence,selected:q.selected.slice(),repair:q.repair,hint:q.hint}
   q.ok=q.repair&&q.evidence
   q.result=q.ok?(q.hint===3?'跟随复现':q.attempts===1&&!q.hint?'独立解决':'练习完成'):q.repair?'修复有效，原因待确认':'仍需修复'
   log('submit');draw()
  }
  const forecast=money?[unit,unit*2,unit*3,'不确定']:[0,1,2,'不确定']
  const correct=money?unit*2:safe?1:2
  const labels=money?['按投递号','按金额','按业务号']:safe?['保留原流程','取消排队']:['不加限制','只保护登记','从读取保护到登记','登记时原子核减']
  const hint=()=>{q.hint++;if(q.hint===3){q.selected=money&&other?[1,2]:safe?[]:[0,1]}log('hint');draw()}
  let body='<p>'+(money?'账单按业务 / 投递 / 金额列出。共应退款多少元？':(other?'一间实验室':'一门课程')+'只剩一个名额。'+(safe?'甲完成登记后乙才查询。':'甲乙都查到 1，再各自提交。')+'预计实际成功几条？')+'</p>'
  if(q.prediction==null)body+=(money?steps(records):'')+row(...forecast.map(v=>b(v,()=>pick(v))))
  else{
   body+='<h3>预测 '+q.prediction+'　/　'+(money?'圈出同一笔业务的两次投递':'点出造成超额的两次读取，正常则留空')+'</h3>'+
    row(...records.map((x,i)=>b(x,()=>choose(i),q.selected.includes(i)?'on':'')))+'<h3>提交处理规则</h3>'+row(...labels.map((x,i)=>b(x,()=>solve(i),q.choice===i?'on':'')))
   if(q.choice!=null)body+=info('预测'+(q.prediction===correct?'正确':'与结果不同，实际 '+correct)+'　·　'+q.result+'　·　'+(money?'按此核对退了 '+payments(keys[q.choice],rows).at(-1).sum+' 元 · 反向投递 '+payments(keys[q.choice],rows.slice().reverse()).at(-1).sum+' 元':safe?'原记录仅一人登记成功':count(locks(q.choice))+'/6 组恰好一人成功'))
   if(q.ok)body+=b('重练 · 保留首答',()=>{q.ok=false;q.prediction=null;q.selected=[];q.choice=null;draw()})+steps(money?payments(keys[q.choice],rows).map(e=>e.bill+(e.pay?' 支付 '+unit:' 只回执')):safe?records:locks(q.choice)[1].shots.slice(1).map(e=>e.who+' '+(e.action==='查票'?'读到 '+e.read[e.who]:e.action==='出票'?'登记成功':e.action)))
   else body+=(q.hint?info(q.hint===3?'已圈出证据。试试「'+labels[money?2:safe?0:2]+'」。':q.hint===1?'先比较前后两条记录。':money?'核对同一业务的不同投递。':'看第二次读取是否早于第一次登记。'):'')+(q.hint<3?b(q.hint===2?'演示一步':'提示 '+(q.hint+1),hint):'')
  }
  page('校园现场　/　0'+(id+1),subjects[id],body,row(next?b(q.ok?next.label:'稍后再做 · '+next.label,next.fn,'go'):'',b('查看票根',ctx.receipt)),'campus')
 }
 draw()
}
