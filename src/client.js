export const connected=location.protocol==='http:'||location.protocol==='https:'
let revision=0,queue=Promise.resolve(),broken=false,serial=0
const status=document.createElement('button')
status.id='connection'
status.title='查看本轮的服务器记录'
status.type='button'
if(connected)document.getElementById('space').append(status)
function indicator(label,mode=''){
 status.textContent=label
 status.className=mode
}
async function request(path,body){
 const response=await fetch('/api/'+path,{
   cache:'no-store',signal:AbortSignal.timeout(10000),
   ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,...body})}:{})
 })
 if(!response.ok)throw new Error(String(response.status))
 const result=await response.json()
 if(result.revision!=null)revision=result.revision
 return result
}
function blocked(error){
 broken=true
 indicator(error.message==='409'?'进度已更新 · 刷新':'未连接 · 重试','lost')
 status.onclick=()=>location.reload()
}
export async function loadProgress(open){
 indicator('连接剧场…','pending')
 status.onclick=open
 try{
  const r=await request('game')
  if(!r.progress)throw new Error('invalid')
  indicator('已连接 · 存档 '+revision)
  return r.progress
 }catch(e){blocked(e);throw e}
}
export function send(play,film){
 const turn=++serial
 indicator(film?'读取录像…':'试跑中…','pending')
 const work=queue.then(async()=>{
  if(broken)throw new Error('stale')
  if(film)return {id:film,result:await request('film/'+film)}
  if(play.stage===0||play.stage===6)return request('position',{stage:play.stage})
  return request('run',{play})
 })
 queue=work.catch(()=>{})
 work.then(()=>{
   if(!broken&&serial===turn)indicator(film?'服务器录像':'已存档 · '+revision)
 },e=>{if(!broken)blocked(e)})
 return work
}
export function failed(){return broken}
