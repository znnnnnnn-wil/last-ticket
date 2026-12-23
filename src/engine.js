export const orders=['AABB','ABAB','ABBA','BAAB','BABA','BBAA']
export const ids=['A11','A12','A13','A14']
export const names={A:'小蓝',B:'阿橙'}
export const initial=n=>[{}, {order:'ABAB',cover:1,recheck:false},{joined:true,lanes:[2,0,2,1]},{stamp:1,ledger:false,fan:true,retry:true},{seat:false,seal:false,live:false},{L:-1,R:-1,ghost:''},{},{locks:[0,0,0],pattern:0}][n]
export const requests=[['M1 · 09','M1 · 10','M1 · 09'],['M2 · 10','M2 · 10','M1 · 10'],['M1 · 09','M2 · 11','M2 · 11']]
function interleave(prefix='',out=[]){
 if(prefix.length===6)out.push(prefix)
 else for(const id of 'ABC')if(prefix.split(id).length<=2)interleave(prefix+id,out)
 return out
}
export const arrivals=interleave()
// Each student holds their assigned key from reading the calendar through committing.
export function book(c,order){
 const jobs=requests[c.pattern],read=[null,null,null],out=[null,null,null]
 const owners=[-1,-1],waiting=[],busy=new Set(),frames=[]
 const snap=(id=-1,action='预约开始')=>frames.push({id,action,read:read.slice(),out:out.slice(),owners:owners.slice(),count:out.filter(Boolean).length})
 function run(id){
  const lane=c.locks[id],resource=jobs[id]
  if(owners[lane]!==-1&&owners[lane]!==id){
    waiting.push(id);snap(id,'等钥匙')
  }else if(read[id]===null){
   owners[lane]=id;read[id]=!busy.has(resource);snap(id,read[id]?'查到空闲':'查到已占')
  }else{
   out[id]=read[id];owners[lane]=-1;busy.add(resource);snap(id,out[id]?'预约成功':'加入候补')
   for(let i=0;i<waiting.length;){
    let next=waiting[i]
    if(owners[c.locks[next]]!==-1&&owners[c.locks[next]]!==next){i++;continue}
    waiting.splice(i,1);run(next)
   }
  }
 }
 snap()
 for(const id of order)run('ABC'.indexOf(id))
 return frames
}

export function ticket(order,cover,recheck=false){
  const read={},out={},started=new Set(),delayed=[],frames=[]
  let seat=1,owner='',winner=''
  function push(who='',action='',i=-1){
    frames.push({who,action,i,read:{...read},out:{...out},seat,owner,winner,sold:Object.values(out).filter(Boolean).length})
  }
  push()
  function run(id,op,i){
    if(cover===2&&owner&&owner!==id){delayed.push([id,op,i]);push(id,'等锁',i);return}
    if(!op){
      if(cover===2)owner=id
      read[id]=seat;push(id,'查票',i);return
    }
    if(recheck&&cover>0)read[id]=seat
    out[id]=read[id]===1
    if(out[id]){seat=0;winner=winner||id}
    owner='';push(id,out[id]?'出票':'候补',i)
    while(delayed.length)run(...delayed.shift())
  }
  for(const [i,id] of Array.from(order).entries()){run(id,started.has(id),i);started.add(id)}
  return frames
}
export function gate(c,order=[0,0,2,2,1,3]){
  const queues=[[],[]],seen=new Set(),used=new Set()
  for(const id of order){
    const lane=c.lanes[id]===2?Number(seen.has(id)):c.lanes[id]
    queues[lane].push(id);seen.add(id)
  }
  let stamps=0,duplicate=false
  const frames=[]
  function snap(hit=[null,null],accepted=[]){
    frames.push({queues:queues.map(q=>q.slice()),used:[...used],stamps,duplicate,hit,accepted})
  }
  snap()
  while(queues.some(q=>q.length)){
    const hit=queues.map((q,i)=>q.length&&(!c.joined||!i||!queues[0].length)?q[0]:null)
    const accepted=hit.map(v=>v!==null&&!used.has(v))
    hit.forEach((v,i)=>{
      if(v===null)return
      queues[i].shift()
      if(accepted[i]){
        if(used.has(v))duplicate=true
        stamps++;used.add(v)
      }
    })
    snap(hit,accepted)
  }
  return frames
}
export function refund(c,fault){
  let paid=0,ack=false
  const frames=[],book=new Set()
  function record(action,extra={}){frames.push({action,paid,ack,...extra})}
  record('待退票')
  const jobs=fault==='fresh'?['R42','R43']:['R42']
  for(const id of jobs){
    ack=false
    for(let n=0;n<2;n++){
      let key=c.stamp===0?id:id+'-'+(n+1)
      const status={id,key,n}
      record(n?'重新投递':'发出退票',status)
      if(!n&&fault==='request'){record('去信丢失',status)}
      else{
        const replay=c.ledger&&book.has(key)
        if(!replay){paid++;book.add(key)}
        record(replay?'只补回执':'退回代币',{...status,replay})
        if(!n&&fault==='reply'&&c.fan){record('回执吹走',status)}
        else{ack=true;record('回执送达',status)}
      }
      if(ack&&!(fault==='duplicate'&&!n))break
      if(!ack&&!c.retry)break
    }
    if(!ack)break
  }
  return {frames,ok:paid===jobs.length&&ack,paid,ack,fault}
}
export function optics(c){
  return [['B12',1,2,'旧票'],['B12',2,2,'候补票'],['B13',2,2,'邻座票'],['B12',2,3,'再次退票'],['B12',3,3,'最新门票']].map(([seat,v,current,tag])=>{
    const expected=seat==='B12'&&current===v
    const pass=(!c.seat||seat==='B12')&&(!c.seal||v===(c.live?current:2))
    return {seat,v,current,tag,pass,expected,ok:expected===pass}
  })
}
export function simulate(stage,c,variant=0){
  let frames=[],tests=[],ok=false,msg='',hint='',variants=[]
  if(stage===1){
    variants=orders.map(x=>ticket(x,c.cover,c.recheck))
    tests=variants.map(t=>t.at(-1).sold===1)
    frames=variants[orders.indexOf(c.order)]
    const end=frames.at(-1)
    ok=tests.every(Boolean)
    msg=ok?names[end.winner]+' 拿到 A07，朋友排在候补第一位。':end.sold===2?'两张 A07！两台机器都记着余票为 1。':'这次只出了一张。换个顺序，还会超卖。'
    hint=c.recheck?'复核和出票必须一起上锁。':'两台机器都记着旧读数。往左拉长共享锁，连查票也一起保护。'
  }else if(stage===2){
    variants=[[0,0,2,2,1,3],[2,2,0,0,3,1],[3,0,2,0,2,1]].map(seq=>gate(c,seq))
    tests=variants.map(arr=>arr.length<=4&&arr.at(-1).stamps===4&&!arr.at(-1).duplicate)
    frames=variants[variant%3];ok=tests.every(Boolean)
    hint=c.joined?'拔起两个滚筒中间的连杆。':c.lanes.includes(2)?'分叉会让同一张票进两边。将同号的票拨向同一筒。':'每边放一对重复票和一张单票，三拍刚好。'
    msg=ok?'三拍，四人入场。重复的两次扫描都被拦住了。':c.joined?'两筒共用一根连杆，一拍只能验一张。':c.lanes.includes(2)?'同号走了两边，可能同时被盖章。':'有一边还没验完，看看两边各有几张。'
  }else if(stage===3){
    variants=['reply','request','duplicate','fresh'].map(x=>refund(c,x))
    tests=variants.map(x=>x.ok);ok=tests.every(Boolean)
    const v=variants[variant%variants.length];frames=v.frames
    hint=!c.retry?'第一封信也可能丢失，打开重试。':c.stamp===1?'把钢印挪到复印前，原件和副本就会拥有同一编号。':'把绿账本拖到右边退款机，认出已经退过的编号。'
    msg=ok?'R42 只退了一次。候补的朋友拿到了 B12。':!v.ack?'没有收到回执，柜台还在等。':v.paid>(v.fault==='fresh'?2:1)?'同一笔退款，掉出了两枚代币。':'这趟没出错，点复验看另一封信。'
  }else if(stage===4){
    const list=optics(c)
    frames=[{tag:'放入票根',current:2},...list];tests=list.map(f=>f.ok);ok=tests.every(Boolean)
    hint=!c.seat?'转动座号镜，挡住邻座。':!c.seal?'同一个座位已经换票。把票印镜转到光路上。':'底片停在第二版。接上实时传动轴，才能跟着换版。'
    const f=list.find(f=>!f.ok)
    msg=ok?'旧票的光熄灭了，B12 的闸门打开。':f.tag+(f.pass?' 也能入场，镜片漏看了什么？':' 没能入场，底片跟着新票转了吗？')
  }else if(stage===5){
    frames=Array.from({length:8},(_,beat)=>({beat,L:c.L===beat,R:c.R===beat}))
    ok=!!c.ghost&&c.L>=0&&c.L===c.R
    tests=[c.L>=0,c.R>=0,ok]
    hint=c.L<0&&c.R<0?'先拉任意一边，录下你的动作。':!c.ghost?'向后拖动磁带，留下刚才的分身。':c.L<0||c.R<0?'分身已经就位，拉动另一侧手柄。':'点亮分身所在的格子，让两只手同拍。'
    msg=ok?'两束光碰到一起，开场了。':hint
  }
  if(stage===7){
    variants=arrivals.map(s=>book(c,s))
    tests=variants.map(arr=>arr.at(-1).count===2)
    const parallel=new Set(c.locks).size===2
    ok=tests.every(Boolean)&&parallel
    frames=variants[variant]
    hint=parallel?'同一台、同一时段的申请应共用一把钥匙。':'先分出不冲突的申请，让两把钥匙同时工作。'
    msg=ok?'九十次都只登记了两份预约，两把钥匙也都用上了。':!parallel?'一把钥匙把三个人都拦住了，另一把还闲着。':frames.at(-1).count>2?'只有两个可用档期，却发出了三张凭条。':'这次没有撞单。点复验，看看别的顺序。'
  }
  return {frames,tests,ok,msg,hint,variants}
}
