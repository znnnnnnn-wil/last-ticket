import {T,pi,tau,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,colors,mix,smooth,hash,vec,group,lit,alpha,shape,box,cyl,ball,ring,rod,tube,text,badge,shadow,gear,robot,seat,ticketCard,lamp,iconLight,glow,harbor} from '../src/world.js'

export const slots=[[-5.03,.27,.19],[0,.38,1.79],[0,.38,-1.61]]
const steel=0x365775,sea=0x1c3851
function turnstile(root){
 const p=group(root),lights=[]
 box(p,0,.025,0,2.17,.115,.88,gold,.06)
 box(p,0,.092,0,1.86,.056,.81,ink)
 for(let s of [-1,1]){
  box(p,s*.88,.66,0,.4,1.21,.76,0xffba34,.095)
  box(p,s*.88,1.25,0,.44,.18,.77,ink,.068)
  lights.push(box(p,s*.88,1.365,.045,.25,.05,.45,lit(mint)))
  for(let j=0;j<2;j++)box(p,s*.88,.46+j*.23,.39,.31,.118,.019,ink,.015).rotation.z=-.42
 }
 const arm=group(p,-.82,1.02,.42)
 box(arm,.81,0,0,1.72,.24,.18,cream,.048)
 for(let k=0;k<4;k++)box(arm,.26+k*.38,0,0,.185,.248,.19,red,.02)
 cyl(arm,0,0,.09,.187,.12,steel).rotation.x=pi/2
 cyl(arm,0,0,.17,.091,.071,gold).rotation.x=pi/2
 return {p,move(open){
  arm.rotation.z=1.54*open
  lights.forEach(l=>l.material=lit(open>.45?mint:red))
 }}
}
function lane(root,s){
 const mid=group(root)
 for(const side of [-1,1]){
  const x=side*.535
  tube(mid,[[s*3.12,-.14,-3.57],[s*1.39,-.14,-3.19],[s*.31,-.14,-2.31],[0,-.14,-1.63]].map(([a,y,z])=>[a+x,.32,z]),.058,metal)
  tube(mid,[[x,.32,1.73],[s*.45+x,.32,2.59],[s*1.24+x,.32,3.14],[s*2.58+x,.32,3.45]],.058,metal)
 }
 for(const [x,z,yaw] of [[2.82,-3.46,.22],[2.32,-3.32,.32],[1.85,-3.21,.4],[1.41,-3.03,.59],[1.01,-2.78,.78],[.64,-2.49,.9],[.35,-2.13,1.08],[.25,2.26,-1.2],[.59,2.65,-.79],[.96,2.94,-.72],[1.41,3.18,-.34],[1.88,3.3,-.27],[2.36,3.41,-.18]]){
  let b=group(mid,s*x,.16,z);b.rotation.y=yaw*s
  box(b,0,0,0,.53,.24,1.13,ink)
  box(b,0,.123,0,.11,.05,.99,s>0?orange:blue)
 }
}
function cart(root,i){
 const p=group(root),c=colors[i],s=i?1:-1
 shadow(p,0,0,.58,.82,-.16)
 box(p,0,.19,0,.91,.38,.81,c,.122)
 box(p,0,.41,0,1,.13,.84,ink,.052)
 for(const k of [-1,1]){
  cyl(p,k*.46,.1,0,.16,.12,metal,16).rotation.z=pi/2
  box(p,k*.24,.19,.41,.2,.09,.035,lit(cream))
 }
 const card=group(p,0,.74,0)
 card.rotation.x=-.63
 box(card,0,0,0,1.01,.66,.095,cream,.04)
 const marks=['?','A07','候补'].map((t,k)=>text(card,t,0,0,.055,.97,.59,['#fff1c9','#dcff76','#ffe4bf'][k],'#11213d',90))
 return {p,move(q,j,u){
  const v=p.position,from=smooth(q/1.1),join=smooth((q-1.1)/.58),depart=smooth((q-3.54)/1.23)
  const z=q<1.1?mix(-3.57,-3.08,from):q<1.68?mix(-3.08,-1.58,join**1.52):q<2.4?mix(-1.58,0,(q-1.68)/.72):q<3.54?mix(0,1.94,(q-2.4)/1.14):mix(1.94,3.47,Math.sin(depart*pi*.5))
  v.set(s*(mix(3.07,1.5,from)*(1-join)**1.5+2.66*(1-Math.cos(depart*pi*.5))),.48+.12*(1-smooth((Math.abs(z)-1.94)/.69)),z)
  const shrink=smooth((q-4.12)/.56)
  p.visible=shrink<1;p.scale.setScalar(1-shrink)
  p.rotation.z=s*(.116*sin(from*pi)-.16*sin(depart*pi))
  card.position.y=.71+.18*sin(smooth((q-2.4)/.45)*pi)
  marks.forEach((m,k)=>m.visible=k===(u<j.scan?0:j.free?1:2))
 }}
}
function machine(root,i){
 const s=i?1:-1,c=colors[i],p=group(root,4.16*s,0,-1.35)
 shadow(p,0,0,1.18,.86)
 for(let j=0;j<5;j++)cyl(p,0,.19+j*.27,0,1.02-.061*j,.27,[ink,c,steel,metal,c][j])
 ring(p,0,.54,0,.94,.047,lit(c),true)
 const joints=[group(root),group(root)]
 for(let j of joints){
  cyl(j,0,0,0,.25,1,ink)
  cyl(j,0,-.06,0,.33,.63,c)
  for(let m of [-1,1])cyl(j,0,.315*m-.06,0,.345,.086,metal)
 }
 const elbow=group(root)
 ball(elbow,0,0,0,.46,.46,.46,ink)
 for(let [r,z,col] of [[.382,.29,c],[.25,.37,dark],[.158,.399,cream]])cyl(elbow,0,0,z,r,.09,col).rotation.x=pi/2
 const head=group(root)
 box(head,0,0,0,1.46,1.23,1.25,c,.24)
 box(head,0,.032,.598,1.26,.89,.26,dark,.15)
 for(let k of [-1,1]){
  box(head,k*.66,0,0,.26,.66,.91,ink,.09)
  box(head,k*.74,.015,0,.18,.51,.69,cream,.07)
  box(head,k*.42,-.68,0,.24,.38,.63,metal)
  box(head,k*.42,-.88,0,.27,.16,.63,c)
 }
 cyl(head,0,.68,0,.19,.18,metal)
 const bulb=ball(head,0,.82,0,.137,.166,.137,lit(cream))
 const eyes=[-1,1].map(k=>box(head,k*.24,.02,.742,.111,.32,.026,lit(c)))
 const ok=text(head,'有票',0,.04,.762,1.03,.59,'#1d463d','#baff7d')
 const wait=text(head,'等待',0,.04,.762,1.06,.59,'#3b3453','#ffe5a7')
 const empty=text(head,'售罄',0,.04,.762,1.06,.59,'#422d3a','#ffd0a1')
 const ray=shape(root,new T.CylinderGeometry(.069,.42,1,18),alpha(mint,.39),0,0,0)
 const lamp=glow(head,0,.83,.19,.89,mint)
 const out=group(root,2.74*s,0,3.53)
 shadow(out,0,0,1.46,.83)
 box(out,0,.57,0,2.13,1.11,1.74,ink,.19)
 box(out,0,.97,0,2.19,.44,1.79,c,.12)
 box(out,0,1.18,.09,1.79,.17,.53,metal,.07)
 box(out,0,1.27,.09,1.54,.07,.22,dark)
 for(let k of [-1,1])cyl(out,.87*k,.632,.86,.063,.11,metal).rotation.x=pi/2
 text(out,i?'阿橙':'小蓝',0,.57,.89,1.12,.42,'#102036',i?'#ffb468':'#70dcff')
 const stub=ticketCard(out,0,1.21,.09,'A07',i)
 const alt=group(out)
 box(alt,0,0,0,1.39,1.17,.096,cream)
 text(alt,'候补',0,.22,.057,1.31,.57,'#233759','#fff3d2')
 text(alt,'0 1',0,-.291,.057,1.26,.45,'#ffedbd','#302a50')
 const fumes=Array.from({length:9},(_,k)=>ball(out,0,0,0,.1,.1,.1,alpha(k%2?0xf4c3be:0x8b99ac,.48)))
 const aim=(m,a,b)=>{const dir=b.clone().sub(a);m.position.lerpVectors(a,b,.5);m.scale.y=dir.length();m.quaternion.setFromUnitVectors(vec(0,1),dir.normalize())}
 return {head,move(t,j,gate,delta,bad,q,cartPos,waiting,held){
  const start=smooth(q/.7),press=smooth((q-3.6)/1.1),up=smooth((q-4.75)/.85)
  const v=head.position
  v.set(s*(3.11-.12*start+.07*up),2.21+.28*start-.29*press+.43*up+.04*sin(q*4+i),-3.51+2.36*start+.78*press-.65*up)
  v.x+=delta.x;v.y+=delta.y
  head.rotation.z=-s*.08*sin(start*pi)-delta.x*.19
  head.rotation.x=-.42
  head.rotation.y=-s*.18
  const b=elbow.position;b.set(s*4+delta.x*.37,3.04+.43*(v.y-2.39),-1.84)
  aim(joints[0],vec(4.16*s,1.26,-1.35),b);aim(joints[1],b,v)
  const seen=t>=j.scan
  eyes.forEach(e=>e.visible=!seen&&!waiting&&!held)
  ok.visible=seen&&j.free&&!waiting&&!held;empty.visible=seen&&!j.free&&!held;wait.visible=waiting||held
  bulb.material=lit(waiting||held?red:seen?j.free?mint:orange:cream);lamp.visible=seen&&j.free
  ray.visible=q>2.06&&q<2.66
  aim(ray,vec(s*1.18,1.47,.05),cartPos.clone().add(vec(0,.6,0)))
  let lift=smooth((t-j.print)/.62)
  stub.visible=j.ok&&lift>0;alt.visible=!j.ok&&lift>0
  for(const m of [stub,alt]){
   m.scale.y=lift
   m.position.set(0,1.26+lift*(m===stub?.85:.62),.09+lift*.31)
   m.rotation.x=-lift*.51
  }
  fumes.forEach((m,k)=>{
   let f=(t-j.print-k*.043)/1.35
   m.visible=bad&&f>0&&f<1
   m.position.set(s*(.79+.27*sin(k*7)+f*.42),1.13+f*1.95,.08);m.scale.setScalar(Math.max(0,sin(pi*f)*(.18+.16*hash(k))))
  })
 }}
}

export function factory(root){
 const arms=[0,1].map(i=>machine(root,i)),gate=turnstile(root)
 const bg=group(root),cogs=[]
 box(bg,0,-.24,0,35,.43,23,sea)
 for(let i=-6;i<=6;i++)for(let j=-2;j<=3;j++){
  box(bg,i*2,-.06,j*2,1.974,.12,1.974,0x2a4860,.042)
  for(let k of [-1,1])cyl(bg,i*2+.83*k,0,j*2+.83,.04,.02,metal,6)
 }
 box(bg,0,1,-5.65,32,26,.86,0x172e49)
 for(let i=-6;i<=6;i++){
  box(bg,i*2,3.62,-5.1,1.82,4.44,.34,steel,.21)
  box(bg,i*2,3.62,-4.94,1.61,4.24,.23,ink,.23)
  for(let k=0;k<6;k++)box(bg,i*2,2.03+k*.64,-4.82,1.39,.56,.08,lit([0xd77b58,0xf69c67,0xffbc84,0xffd398,0xffbe8b,0xffb885][k]),.05)
 }
 for(let s of [-1,1]){
  for(let k=0;k<3;k++){
   let y=1.46+k*.49
   tube(bg,[[s*11,4+k*.61,-2.82],[s*(7.36+k*.49),4+k*.61,-2.82],[s*(6.34+k*.49),y,-2.82],[s*3.6,y,-3.22],[s*3.21,0,-3]],.178,k%2?metal:0xae653b)
  }
  for(let k=0;k<3;k++)cogs.push(gear(root,s*(5.19+k*1.47),3.9-k*.71,-3.78,.91,0x466482,15))
  for(let x of [5.92,8.11]){
   box(bg,x*s,1,-.69,.32,2,.32,metal)
   box(bg,x*s,2.03,-.69,.42,.42,.42,ink)
   box(bg,x*s,2.27,-.69,.28,.11,.28,lit(orange))
  }
  box(bg,s*7,.87,-.69,2.2,1.25,.2,ink)
  for(let j=0;j<5;j++)box(bg,s*(6.23+j*.38),.88,-.58,.16,.96,.05,0xce813e).rotation.z=-.33
  lane(bg,s)
  {
   let lamp=group(bg,s*1.18,.51,.015)
   cyl(lamp,0,.36,0,.145,.77,metal)
   box(lamp,0,.92,0,.45,.59,.43,gold,.13)
   box(lamp,-s*.173,.97,0,.18,.39,.39,lit(mint))
  }
 }
 for(let j=-6;j<=6;j++){
  box(bg,0,.19,j*.31,1.32,.24,.304,ink)
  cyl(bg,0,.29,j*.31,.115,1.28,steel).rotation.z=pi/2
 }
 for(let s of [-1,1]){
  box(bg,s*.69,.32,0,.104,.14,4.11,metal)
  for(let k of [-1,1])for(let j=0;j<2;j++)
   box(bg,.19*s,.44,k*(.71+j*.36),.089,.033,.47,lit(cream),.01).rotation.y=-s*.93
 }
 const scanPad=cyl(bg,0,.415,0,.813,.13,gold,48)
 ring(bg,0,.51,0,.71,.046,lit(cream),true)
 text(bg,'查票',0,.51,0,1.15,.69,'#ffba30','#382314',87).rotation.x=-pi/2
 for(let x=-14;x<=14;x++){
  box(bg,x,.09,5.18,.96,.19,.43,ink)
  box(bg,x,.193,5.18,.34,.018,.43,gold,0).rotation.y=-.42
 }
 box(bg,0,1.17,-4.57,2.27,2.34,.94,ink,.18)
 const face=group(root,0,2.12,-4.07)
 face.rotation.x=-.44
 cyl(face,0,0,0,1.28,.45,ink,64).rotation.x=pi/2
 ring(face,0,0,.25,1.17,.081,gold)
 const token=group(face,0,0,.23)
 cyl(token,0,0,0,1.055,.16,gold,64).rotation.x=pi/2
 ring(token,0,0,.09,.945,.032,lit(cream))
 text(token,'A07',0,.16,.106,1.63,.77,'#ffce53','#432218',101)
 text(token,'仅剩 1 张',0,-.44,.11,1.38,.4,'#502924','#fff3c3')
 const sold=text(face,'已售罄',0,0,.28,1.92,.72,'#391d2a','#ffa291')
 const mounts=slots.map(([x,y,z],n)=>{
  let a=group(root,x,y,z)
  box(a,0,-.055,0,2.24,.2,1.31,ink,.12)
  const lamp=box(a,0,.036,0,2.14,.072,1.24,lit(gold))
  box(a,0,.077,0,1.99,.039,1.09,sea)
  for(let s of [-1,1])for(let r of [-1,1])box(a,s*.85,.112,r*.38,.26,.03,.13,lit(cream))
  return lamp
 })
 const points=slots.map(([x,y,z])=>vec(x,y+.55,z))
 const colorsAt=[blue,orange,cream,mint,violet]
 const rain=Array.from({length:96},(_,k)=>box(root,0,0,0,.081,.173,.021,lit(colorsAt[k%5]),0))
 const carts=[0,1].map(i=>cart(root,i))
 const ghost=turnstile(root)
 ghost.p.traverse(m=>{if(m.material)m.material=alpha(mint,.28)})
 return function draw(t,run,cam,aspect,drag,celebrate,choosing){
  const {gate:n,first,jobs,success}=run
  const mobile=aspect<.87,q=run.at(t)
  cam.position.set(0,mobile?16.2:12.35,mobile?11.5:15.27)
  cam.fov=2*Math.atan(Math.max(.311,(mobile?.35:.37)/aspect))*180/pi
  cam.lookAt(0,.74,.62)
  cogs.forEach((m,i)=>m.rotation.z=(i%2?1:-1)*t*.41)
  const spent=t>=Math.min(...jobs.map(j=>j.print))
  token.visible=!spent;sold.visible=spent
  token.rotation.y=.14*sin(t*3)
  scanPad.material=lit(spent?orange:gold)
  const lift=drag?.kind==='gate'
  gate.p.position.set(...slots[n]);gate.p.position.y+=.079
  if(lift&&drag.moved)gate.p.position.copy(drag.pos)
  gate.p.rotation.z=lift?.049*sin(performance.now()/118):0
  const strike=n===2?1.71:3.68
  gate.move(n?Math.max(...q.map(k=>smooth((k-strike+.57)/.27)*(1-smooth((k-strike-.26)/.25)))):0)
  ghost.p.visible=!!(lift&&drag.moved&&drag.hover> -1)
  if(ghost.p.visible)ghost.p.position.set(...slots[drag.hover])
  mounts.forEach((m,i)=>m.material=lit(choosing?(drag?.hover===i?mint:gold):i===n?mint:metal))
  carts.forEach((c,i)=>c.move(q[i],jobs[i],t))
  arms.forEach((m,i)=>{
   const held=drag?.kind===i
   const waiting=i!==first&&((q[i]===1.1&&q[first]>1.4)||(q[i]===185/60&&q[first]>3.5))
   m.move(t,jobs[i],n,held?drag.delta:vec(),!success&&t>=Math.max(...jobs.map(j=>j.print)),q[i],carts[i].p.position,waiting,held)
  })
  rain.forEach((m,i)=>{
   m.visible=celebrate>0
   if(m.visible){let u=(celebrate*.47+hash(i+11))%1
    m.position.set((hash(i)-.5)*16,7-u*8,hash(i+77)*4)
    m.rotation.set(i+u*12,u*7,i+u*5)
   }
  })
  return {points,heads:arms.map(a=>a.head.position),gate:gate.p.position}
 }
}
