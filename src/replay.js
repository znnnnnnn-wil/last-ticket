import {ids,names} from './engine.js'

export const cases=['回执被吹走','首封未到','重复投递','两笔独立退款']
export const scenario=(n,c)=>n===0&&!c.fan?'风扇已停 · 正常送达':cases[n]
export const goals=[
 '他们约好一起听第一首歌，却拿到了同一把椅子的票。',
 '只剩一张 A07，机器却卖了两张。改变出票顺序或锁住关键步骤。',
 '4 人刷了 6 次票。拔开连杆同时检票，同号只盖一次章。',
 '蓝管寄申请，橙管送回执。钱只能退一次，用账本和钢印拦住重复。',
 'B12 退过票。撕掉旧票根，把新版星形票装进票槽。',
 '先录一只手，倒带留下分身。让两只手在同一拍拉动手柄。',
 '两个朋友，两张有效的票。海风音乐节准时开场。',
 '同一台显微镜，同一小时只能约一次。让两把钥匙都派上用场。'
]
const duplicate=f=>f.hit[0]!=null&&f.hit[0]===f.hit[1]&&f.accepted.every(Boolean)
function gateLine(f,i){
 const id=f.hit[i]
 if(id==null)return f.queues[i].length?'等连杆':'空闲'
 return ids[id]+(duplicate(f)?' 重盖':f.accepted[i]?' 盖章':' 拦下')
}
function mailLine(f){
 switch(f.action){
  case '去信丢失':return '信件丢失'
  case '只补回执':return '只补回执'
  case '退回代币':return '已退 1 枚'
  case '回执吹走':return '回执吹走'
  case '回执送达':return '已确认'
  default:return f.action
 }
}
function cell(i,main,sub,type='',note=''){
 return {i,main,sub,type,note}
}
function beats(stage,frames,c,variant){
 const shots=frames.slice(1)
 if(stage===2)return shots.map((f,j)=>cell(j+1,gateLine(f,0),gateLine(f,1),
   duplicate(f)||j>=3?'fault':'', '第 '+(j+1)+' 拍，左侧'+gateLine(f,0)+'，右侧'+gateLine(f,1)))
 if(stage===3)return shots.map((f,j)=>{
   const send=f.action==='发出退票'||f.action==='重新投递'
   const twice=f.action==='退回代币'&&frames.slice(0,j+1).some(q=>q.id===f.id&&q.action==='退回代币')
   const main=send?(f.n?variant===2?'重复 ':'重寄 ':'寄出 ')+f.id:f.action.startsWith('回执')?'回执':f.action==='去信丢失'?f.id:f.key
   return cell(j+1,main,twice?'又退 1 枚':send?(c.stamp?'待编号':f.key):mailLine(f),
    twice||f.action==='回执吹走'||f.action==='去信丢失'?'fault':f.replay?'safe':'')
 })
 if(stage===4)return shots.map((f,j)=>cell(j+1,f.seat+' V'+f.v,(f.pass?'放行':'拦下')+(f.ok?'':' · 错'),f.ok?'':'fault',f.tag+'，有效版本 V'+f.current))
 return []
}
export function drawTrail(root,stage,sim,idx,c,variant){
 if(![2,3,4].includes(stage)){root.replaceChildren();return}
 const items=beats(stage,sim.frames,c,variant)
 const caption=stage===2?'<b>左机</b><b>右机</b>':stage===3?'信件<br>记录':'过闸<br>记录'
 if(root.childElementCount!==items.length+1){
   root.innerHTML='<div class="trailkey">'+caption+'</div>'+items.map(({i})=>'<button data-act="frame'+i+'"><b></b><span></span></button>').join('')
 }
 items.forEach(({i,main,sub,type,note})=>{
   const waiting=idx<i||sim.pending
   const el=root.children[i]
   el.className=(waiting?'future':type)+(idx===i?' now':'')
   el.title='定格 · '+(note||main+' '+sub)
   el.setAttribute('aria-label','定格第 '+i+' 步，'+(note||main+' '+sub))
   el.firstChild.textContent=waiting?'第 '+i+(stage===2?' 拍':' 步'):main
   el.lastChild.textContent=waiting?'···':sub
 })
}
export function guideLine(stage,sim,i,c,variant,done){
 const f=sim.frames[i],last=i===sim.frames.length-1
 if(stage===1){
   if(!i)return '蓝、橙两台机器都在等开售。'
   if(last)return sim.ok?sim.msg:f.sold===2?'两张 A07！两台都读到了 1。拖动查票和出票，看看谁先读。':sim.msg
   if(f.action==='等锁')return names[f.owner]+' 拿着钥匙，'+names[f.who]+' 还不能查票。'
   const other=f.who==='A'?'B':'A'
   if(!f.seat&&f.read[other]===1&&f.out[other]===undefined)return '余票已归零，'+names[other]+'的机器还记着 1。'
   return names[f.who]+' · '+f.action+'　｜　余票 '+f.seat+'　已出 '+f.sold
 }
 if(stage===2){
   const lengths=sim.frames[0].queues.map(q=>q.length)
   const clash=duplicate(f)?f:sim.frames.slice(0,i+1).find(duplicate)
   if(!i)return 'A11 和 A13 各刷了两次。看两台机器怎样分工。'
   if(done&&last)return '3 拍验完 6 次，拦下 2 次重复扫码。有人退了 B12！'
   if(clash)return ids[clash.hit[0]]+' 同一拍在两台机器盖了章。把同号的两次扫码送到同一边。'
   if(c.joined)return last?'连杆让两台轮流工作，用了 6 拍。向上拔开红色连杆。':'连杆还在，一拍只能动一台。第 '+i+' 拍，已盖 '+f.stamps+' 个章。'
   if(last&&sim.ok)return '3 拍验完，4 人入场。两次重复扫码都被拦下了。'
   if(Math.max(...lengths)>3)return (lengths[0]>3?'左':'右')+'机要验 '+Math.max(...lengths)+' 次，3 拍忙不完。拨一组去另一边。'
   if(last&&!sim.ok)return '这次赶上了，换个顺序会撞票。点「看故障」重现。'
   return '第 '+i+' 拍　·　'+f.used.length+' 人入场　·　重复扫码拦下 '+(6-f.queues.flat().length-f.stamps)+' 次'
 }
 if(stage===3){
   if(!i)return '一张退票单要退 1 枚金币。柜台收到回执才知道钱已退。'
   if(last){
     if(sim.ok)return variant===3?'两笔退款各退 1 枚，B12 可以候补了。':'R42 只退了 1 枚，柜台已确认。朋友补到了 B12！'
     if(!f.ack)return f.paid?'钱已退，柜台没收到回执。打开重试，让它再确认。':'第一封没到，钱也没退。打开重试补寄。'
     if(f.paid>1&&variant!==3)return c.stamp?'同一笔退款被印成 R42-1 和 R42-2，机器当成了两笔。':'两封都叫 R42，仍退了两次。把账本接到退款机上。'
     if(sim.tests[2]===false)return (variant===3?'两笔都退了。':'这趟只退了 1 枚。')+'点「看故障」，试试同一封送两次。'
     return '这一趟成功了。点「看故障」，检查'+cases[sim.tests.indexOf(false)]+'。'
   }
   if(f.action==='回执吹走')return '风扇吹走了回执。钱已经退了，左边柜台还不知道。'
   if(f.action==='去信丢失')return '请求在半路丢了，退款机没收到，金币还没掉。'
   if(f.action==='重新投递')return variant===2?'同一份申请再次送达，看看编号变没变。':'等不到回执，柜台再寄一次 '+f.id+'。'
   if(f.action==='发出退票')return '柜台寄出 '+f.id+'。钢印给每份申请印一个编号。'
   if(f.replay)return '账本里已有 '+f.key+'，只补回执，金币不再掉落。'
   if(f.paid===2&&f.id==='R42')return '同一笔 R42 又退了 1 枚。看看两次送达的编号。'
   return f.key+' · '+f.action+'　｜　已退 '+f.paid+' 枚'
 }
 if(stage===4){
   if(!i)return '老票和新票都写着 B12，认一认票印。'
   if(last&&done)return '旧票和邻座都被拦下，两位朋友进场了。'
   if(last&&!sim.ok&&f.ok)return '刚才有票被误放。点「看故障」停在出错的那一张。'
   const reason=f.seat!=='B12'?'邻座 B13 不属于这道门':f.v!==f.current?'票上 V'+f.v+' 已过期，当前 V'+f.current:'B12 的 V'+f.v+' 有效'
   return reason+'　·　'+(f.ok?f.pass?'放行':'拦下':f.pass?'误放':'误拦')
 }
 if(stage===5){
   if(done&&last)return '第 '+(c.L+1)+' 拍两束光相遇，第一首歌响起。'
   if(sim.ok)return '动作已对齐，等第 '+(c.L+1)+' 拍的合奏。'
   if(c.ghost&&c.L>=0&&c.R>=0)return '左手第 '+(c.L+1)+' 拍，右手第 '+(c.R+1)+' 拍。点第 '+(c[c.ghost]+1)+' 格对齐。'
   if((c.L>=0||c.R>=0)&&!c.ghost)return '录在第 '+(Math.max(c.L,c.R)+1)+' 拍。点「倒带」留下分身。'
   return sim.hint
 }
 if(stage===7)return last?sim.msg:(f.id<0?'':('ABC'[f.id]+' · '))+f.action+'　｜　已登记 '+f.count+' / 2'
 return ''
}
