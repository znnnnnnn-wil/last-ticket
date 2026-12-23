import {T,pi,tau,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,colors,mix,smooth,hash,vec,group,lit,alpha,shape,box,cyl,ball,ring,rod,tube,text,badge,shadow,gear,robot,seat,ticketCard,lamp,iconLight,glow,harbor} from '../src/world.js'

export function concert(root){
 const set=group(root),water=harbor(root)
 box(set,0,-.58,-14,100,.3,36,0x2766a2)
 for(let i=0;i<100;i++)box(set,hash(i)*32-16,-.414,-4-hash(i+59)*18,.1+hash(i+3)*.86,.01,.035,lit(i%3?0x6ca2ce:0xffba91),0)
 // Boardwalk, inlaid lights and queue barriers
 for(let n=0;n<27;n++)box(set,0,-.134,-5+n*.5,17,.26,.492,[0x46557a,0x425378,0x49597e][n%3],.014)
 const gates=[],fans=[],signs=[]
 for(const s of [-1,1]){
  let c=s<0?blue:orange
  const booth=group(set,s*3.6,0,-4.42)
  box(booth,0,1,0,2.66,2,1.1,ink,.12)
  box(booth,0,1.28,.58,2.32,1.25,.14,0x295071)
  box(booth,0,.76,.74,2.68,.28,.5,c)
  box(booth,0,1.16,.71,1.2,.22,.16,dark)
  for(let i=-3;i<=3;i++)box(booth,i*.4,2.13,.15,.408,.28,1.64,i%2?c:cream,.045).rotation.x=.21
  text(booth,'售 票 亭',0,2.61,0,1.9,.59,'#192642','#ffe09d')
  for(let j of [-1,1]){
   const x=s*3.6+j*.9
   box(set,x,.55,-1.56,.27,1.1,.64,metal,.09)
   box(set,x,1.1,-1.56,.29,.15,.68,ink)
   box(set,x,1.185,-1.46,.18,.02,.24,lit(mint))
   let g=group(root,x,.75,-1.56);gates.push({g,j})
   box(g,-.37*j,0,0,.73,.41,.09,alpha(c,.68))
   box(g,-.37*j,.22,0,.75,.04,.1,lit(c))
   for(let z of [-3,-2.38]){cyl(set,x,.37,z,.047,.73,metal);ball(set,x,.75,z,.082,.082,.082,gold)}
   rod(set,[x,.66,-3],[x,.66,-2.39],.036,red)
  }
  for(let i=0;i<3;i++){
   const p=group(set,s*(5.4+i*.99),0,-2+i*.58)
   box(p,0,.53,0,.76,1.06,.7,[violet,red,mint][i],.2)
   box(p,0,.68,.33,.64,.48,.11,ink,.11)
   for(let j of [-1,1])box(p,.15*j,.69,.4,.054,.14,.04,lit(cream))
  }
  for(let i=0;i<3;i++){
   const row=group(set,s*(5.38+i*1.28),.38*i,1.59)
   box(row,0,-.16,0,1.38,.32,5.8,ink)
   for(let j=-1;j<=1;j++){
    const f=group(row,0,0,j*1.75);f.rotation.y=-s*1.11
    box(f,0,.64,-.26,1.14,1.42,.42,0x354467,.14)
    box(f,0,.38,.25,1.18,.23,.85,metal)
    const face=group(root,s*(5.38+i*1.28)-s*.12,.38*i+1.3,1.59+j*1.75)
    face.rotation.y=-s*.88;fans.push([face,face.position.y])
    box(face,0,0,0,.91,.82,.77,[blue,violet,orange,red][(i+j+1)%4],.17)
    box(face,0,0,.36,.82,.61,.19,dark,.13)
    for(let k of [-1,1])box(face,k*.185,.03,.47,.074,.18,.04,lit(cream))
    rod(face,[.52,-.31,.29],[.76,.49,.29],.043,lit(i%2?mint:orange))
   }
  }
  box(set,s*4.56,.008,1.61,.065,.022,12,lit(c))
  for(let i=0;i<16;i++)box(set,s*4.75,.008,-4+i*.69,.12,.022,.31,lit(cream))
  for(let x of [1.5,7.68]){
   cyl(set,s*x,2.2,-4.8,.076,4.4,ink)
   ball(set,s*x,4.44,-4.8,.12,.12,.12,lit(gold))
  }
  for(let i=0;i<=20;i++){
   const v=i/20,x=s*(1.5+v*6.18),y=4.34-1.11*sin(pi*v)
   if(i)rod(set,[x-s*.309,4.34-1.11*sin(pi*(v-.05)),-4.8],[x,y,-4.8],.022,ink)
   ball(set,x,y-.09,-4.8,.076,.105,.076,lit(i%3?cream:c))
   if(i%2)glow(set,x,y,-4.8,.74,gold)
  }
  for(let y=0;y<7;y++)box(set,s*1.57,y*.51+.25,-5.6,.46,.45,.56,dark)
  box(set,s*1.59,2.25,-5.13,.057,3.19,.085,lit(c))
 }
 box(set,0,2.5,-5.9,3.02,2.62,.24,ink,.16)
 text(set,'SEA LIVE',0,3.36,-5.74,2.86,.75,'#112541','#ffecba')
 for(let i=-9;i<=9;i++)signs.push(box(root,i*.14,1.56,-5.68,.08,1,.06,lit([red,orange,cream,blue][(i+9)%4])))
 cyl(set,0,.012,.34,1.55,.026,0x223354,64)
 ring(set,0,.032,.34,1.54,.029,lit(gold),true)
 seat(set,0,.04,.31,'A07',red,1.14)
 for(let s of [-1,1])for(let j=0;j<3;j++)for(let k of [-1,1])
  box(set,s*(2.17+j*.62),.012,1.04+k*.105,.093,.018,.34,lit(0xffdfa3),0).rotation.y=s*k*.72
 const bots=[robot(root,0,0,0,0,.86),robot(root,0,0,0,1,.86)]
 const stubs=[0,1].map(i=>ticketCard(root,0,0,0,'A07',i))
 const tub=group(root)
 cyl(tub,0,0,0,.224,.61,cream,24,.34)
 for(let k=0;k<10;k++){
  const band=group(tub);band.rotation.y=tau*k/10
  box(band,0,0,.286,.096,.606,.031,red,.01).rotation.x=.185
 }
 ring(tub,0,.3,0,.333,.038,cream,true)
 const popcorn=Array.from({length:36},(_,i)=>ball(root,0,0,0,.078,.09,.094,i%3?cream:gold))
 const sparks=Array.from({length:3},(_,j)=>{
  let b=group(root,(j-1)*7,5.6+(j%2)*1.6,-8.2)
  for(let i=0;i<29;i++){
   let a=i*2.4,r=1+hash(i)*1.31
   box(b,r*cos(a),r*sin(a),0,.32,.059,.06,lit([gold,cream,blue][(i+j)%3])).rotation.z=a
  }
  return b
 })

 const vouchers=[0,1].map(i=>{
  const v=group(root)
  box(v,0,0,0,1.34,1.56,.072,cream,.06)
  text(v,'候补',0,.37,.043,1.26,.63,'#1b3151','#fff1cd',83)
  text(v,'01',0,-.28,.045,1.27,.68,'#ffedbd','#332245',94)
  return v
 })
 const handoff=ticketCard(root,0,0,0,'B12',1)
 return function draw(t,cam,aspect,dive=0,winner=-1){
  const together=winner!==-1
  const walk=smooth((t-.75)/3.59),rush=smooth((t-3.76)/1.03),hit=smooth((t-4.79)/.91),unwind=1-smooth(t/1.03)
  water(t,true)
  const angle=smooth(t/5),dist=mix(15.8,9.92,angle)*Math.max(1,1.43/aspect)
  cam.position.set(1.56*sin(t*.79)*(1-angle),mix(5.7,3.7,angle),dist+1.1)
  cam.lookAt(0,mix(1.15,1.54,angle),.78)
  if(dive>0){
   const a=smooth(dive),b=smooth(dive*1.6)
   cam.position.lerp(vec(-3.6,1.16,-3.45),a)
   cam.position.y+=1.57*sin(pi*a)
   cam.lookAt(-3.6*b,1.16,mix(.78,-3.72,b))
  }
  if(together){
   cam.position.set(.33*sin(t*.57),3.16,11.51*Math.max(1,1.11/aspect))
   cam.lookAt(0,1.62,.65)
  }
  handoff.visible=together&&t>1.45
  handoff.position.set(3.43,1.88+smooth((t-1.45)/.6)*.69+.098*sin(t*4),-.86);handoff.scale.setScalar(.54)
  handoff.rotation.z=-.21+.18*sin(t*4)
  gates.forEach(({g,j})=>g.rotation.y=-j*1.48*smooth((t-1)/.6)*(1-smooth((t-2.96)/.45)))
  fans.forEach(([p,y],i)=>p.position.y=y+.12*sin(i+6*t))
  signs.forEach((m,i)=>{m.scale.y=.77+.65*cos(i*.67-t*8);m.position.y=1.49+m.scale.y/2})
  sparks.forEach((p,j)=>{let u=(t*.6+j*.31)%1;p.scale.setScalar(.04+Math.sqrt(u));p.visible=u<.82;p.position.y=5.07+(j%2)*1.2-u*u})
  bots.forEach(({p,body,arms,eyes,tick},i)=>{
   const s=i?1:-1
   const stub=stubs[i],voucher=vouchers[i]
   voucher.visible=together&&winner!==i
   stub.visible=!voucher.visible
   if(together){
    const tap=smooth((t-.39)/.65)*(1-smooth((t-1.27)/.74))
    tick(t,.09,.09)
    p.position.set(s*(1.52-.59*tap),0,1.61)
    body.position.y=.05+.11*Math.abs(sin(t*3.5))
    body.rotation.y=-s*(.31+.29*tap);body.rotation.z=s*.16*tap
    arms[i].rotation.z=s*1.18
    arms[1-i].rotation.z=-s*(.43+1.21*tap)
    eyes.forEach((e,k)=>{e.rotation.z=(k?-.55:.55);e.scale.y=.51})
    const item=voucher.visible?voucher:stub
    item.scale.setScalar(.81);item.position.set(p.position.x+s*1.01,1.29+.074*sin(t*3.5),2.17)
    item.rotation.set(-.12,.04,-s*.14)
    return
   }
   const x=s*(3.59-.81*walk-2.09*rush+(i?1.44:1.05)*hit),z=-2.42+walk*3.53+hit*(i?.69:.1)
   p.position.set(x,0,z)
   tick(t,.15,.6)
   body.position.y=.125*Math.abs(sin(t*7.6))*(1-rush)+rush*.9+(i?-.79:.05)*hit+sin(pi*rush)*.61+sin(pi*hit)*.35
   body.rotation.z=-s*(i?.93:.37)*hit+s*.22*sin(pi*rush)
   body.rotation.y=-s*(.21+.81*sin(pi*rush)+.19*hit)
   arms.forEach((a,k)=>a.rotation.z=(k?1:-1)*(1.12+.17*sin(t*7)+hit*.84))
   eyes.forEach((e,k)=>{e.scale.y=1-.62*hit;e.rotation.z=hit*(k?-.84:.84)})
   const emerge=smooth((t-.05)/.79)
   stub.scale.setScalar((.47+hit*.27)*(.03+.97*emerge))
   stub.position.set(mix(s*3.6,x+s*(.84+.56*hit),emerge),mix(1.16,1.1+body.position.y+hit*(i?1.31:.42),emerge)+sin(pi*emerge),mix(-3.68,z+.78,emerge))
   stub.rotation.set(-.17,.04,s*(-.22+.41*hit))
  })
  tub.visible=!together
  popcorn.forEach(m=>m.visible=!together)
  if(together)return
  const v=Math.max(0,t-4.76)
  tub.position.set(bots[1].p.position.x-.65-.86*hit,1.12+bots[1].body.position.y-.63*hit,bots[1].p.position.z+.57)
  tub.rotation.z=.18+1.18*hit
  popcorn.forEach((m,i)=>{
   const r=hash(i)*.26,a=2.4*i
   m.position.set(mix(tub.position.x-.07,.04,hit)+r*cos(a)+v*(hash(i+9)-.5)*4.22,
    mix(tub.position.y+.32,2.15,hit)+.12*hash(i+31)+v*(2+hash(i+43)*2.6)-3.26*v*v,
    tub.position.z+r*sin(a)+v*(hash(i+16)-.38)*2.6)
   const clear=smooth((m.position.y-1.73)/.26)*(1-smooth((m.position.y-2.42)/.29))
   m.position.x+=Math.sign(m.position.x||1)*Math.max(0,.71-Math.abs(m.position.x))*hit*clear
  })
 }
}
