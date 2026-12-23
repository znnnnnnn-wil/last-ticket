import {fx} from '../src/music.js'
import {schedule} from './timing.js'

const $=id=>document.getElementById(id)
// Each clip samples the same models that the player just operated. Nothing
// advances the live simulation or changes the winner during a replay.
const clips={
 1:['互斥锁',[
  [2.45,1,1.88,6.3,'对照实验 · 只锁出票，两辆车早已各拿了一张余票 1。'],
  [2.48,2,.83,4.85,'闸机就是一把锁。第一辆出票前，第二辆只能等。'],
  [2.27,2,4.85,8.6,'锁一放开，第二辆查到余票 0，转入候补。']]],
 2:['并行处理与去重',[
  [1.95,0,.1,6,'每个口要 3 秒验一人。6 秒，单口只能过两人。'],
  [2.04,1,.72,8.28,'两个口并行，同样 6 秒，四个人都能进场。'],
  [2.58,5,.03,4.91,'先后重扫看共享记录。同时刷呢？去实验台试试。']]],
 3:['幂等性',[
  [2.5,1,3.72,9.33,'回信丢了，复印机补发 037，绕过了左边的章。'],
  [2.5,2,2.05,8.1,'在两条路汇合处记下单号。再来一张 037 就拦下。'],
  [2.5,2,8.48,17.56,'037 重试十次只退一枚。038 原单丢失，补发照样能退。']]],
 4:['缓存一致性',[
  [2.36,0,.37,3.91,'右闸断线，错过了换票通知。'],
  [2.16,1,.04,3.1,'重新接线，右闸存的旧记录还在。'],
  [2.5,3,.05,6.21,'从中心取回新记录，两个入口都只认新票。']]],
 6:['按座位排队',[
  [2.49,1,.1,2.15,'把三人的申请与确认交错排列，一共有 90 种顺序。'],
  [2.5,1,2.15,5.29,'两人申请同一座位，在同一个站排队，避免重复出票。'],
  [2.5,1,5.29,8.21,'另一座位同时办理。最慢 10 秒，三个人都有结果。']]],
 5:['死锁与资源顺序',[
  [2.43,0,.08,3.3,'各拿一件，又都在等对方松手，这就是死锁。'],
  [2.14,1,0,5.56,'让出一件，能救这一次。顺序没变，重启还会卡住。'],
  [2.5,3,0,6.65,'统一取用顺序，先拿到的用完归还，另一组再开工。']]]
}
export function createReveal(){
 let active=null,previous=null
 function start(){
  if(!previous||active)return
  $('pauseClip').textContent='暂停'
  active={...previous,elapsed:0,index:-1}
  $('reveal').hidden=false
  document.body.dataset.reveal='playing'
  fx('back')
 }
 function close(){
  active=null;$('reveal').hidden=true
  delete document.body.dataset.reveal
 }
 $('pauseClip').onclick=()=>{if(active){active.paused=!active.paused;$('pauseClip').textContent=active.paused?'继续':'暂停'}}
 $('skip').onclick=close
 $('explain').onclick=start
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)close()})
 return {
  begin(level,state,draw){
   const jobs=level===1?[schedule(0,state.first),schedule(1,state.first),schedule(2,state.first)]:null
   previous={level,state,draw,jobs}
   start()
  },
  clear(){close();previous=null},
  get playing(){return !!active},
  frame(dt){
   if(!active)return false
   const a=active,[title,parts]=clips[a.level],length=parts.reduce((n,p)=>n+p[0],0)
   if(!a.paused)a.elapsed+=dt
   if(a.elapsed>=length){close();return false}
   let time=a.elapsed,i=0
   while(i<parts.length-1&&time>=parts[i][0])time-=parts[i++][0]
   const [duration,k,from,to,line]=parts[i]
   if(i!==a.index){
    $('principle').textContent=title
    $('why').textContent=line
    $('clipNumber').textContent='原理揭晓　'+(i+1)+' / '+parts.length
    a.index=i;fx('tick')
   }
   $('clipProgress').style.transform='scaleX('+a.elapsed/length+')'
   const t=from+(to-from)*Math.min(1,time/duration*1.12)
   const orders=a.level===5&&k!==3?[0,1]:a.state.orders
   a.draw({...a.state,orders,k,t,fanOff:false,overwrite:false,age:a.elapsed,drag:null},a.jobs?.[k])
   return true
  }
 }
}
