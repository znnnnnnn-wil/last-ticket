// Opt-in local observation. No storage, network transport or identifiers.
const enabled=new URLSearchParams(location.search).get('study')==='1'
const events=[]
let origin=0
export function note(level,type,detail={}){
 if(!enabled)return
 const now=performance.now()
 if(!events.length)origin=now
 events.push({ms:Math.round(now-origin),level,type,...detail})
}
if(enabled){
 const save=document.createElement('button')
 save.id='exportStudy'
 save.textContent='导出记录'
 save.title='本页匿名操作记录，刷新后清空'
 document.body.appendChild(save)
 save.onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:9,events},null,2)],{type:'application/json'}))
  const a=document.createElement('a')
  a.download='sea-live-study.json';a.href=url;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 document.addEventListener('click',e=>{
  const id=e.target.closest('button')?.id
  if(['help','skip','retry','restart','fast','explain'].includes(id))
   note(Number(document.body.dataset.level||1),id)
 },true)
 document.addEventListener('visibilitychange',()=>note(0,document.hidden?'hidden':'visible'))
}
