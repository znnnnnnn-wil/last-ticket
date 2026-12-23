import {T,pi,tau,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,colors,mix,smooth,hash,vec,group,lit,alpha,shape,box,cyl,ball,ring,rod,tube,text,badge,shadow,gear,robot,seat,ticketCard,lamp,iconLight,glow,harbor} from '../src/world.js'

export const tween=(t,a,b)=>smooth((t-a)/(b-a))
export function plate(p,x,y,z,label,w=1.82,h=.5,bg='#14263c',fg='#fff2bd'){
 const g=group(p,x,y,z)
 box(g,0,0,0,w+.09,h+.1,.12,ink,.07)
 text(g,label,0,0,.072,w,h,bg,fg,74)
 g.rotation.x=-.23
 return g
}
export function lights(root,x,y,z,w,c){
 for(let i=-1;i<=1;i+=2){
  cyl(root,x+i*w,y/2,z,.063,y,ink)
  ball(root,x+i*w,y,z,.12,.12,.12,lit(cream));glow(root,x+i*w,y,z,1,gold)
 }
 const at=a=>[x+a*w,y-1.1*(1-a*a),z]
 for(let k=-10;k<=10;k++){
  let q=at(k/10)
  if(k>-10)rod(root,at((k-1)/10),q,.018,ink)
  const tint=k%2?cream:c
  ball(root,q[0],q[1]-.09,z,.077,.11,.077,lit(tint))
  glow(root,...q,.63,tint,.48)
 }
}
export function pier(root,theme=0){
 const water=harbor(root)
 // Keep sky and distant water on one continuous backdrop, even in portrait
 // and in exported WebGL snapshots. The pier and ripples stay in world space.
 const night=theme>=2
 const sky=shape(root,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthWrite:false,depthTest:false,
  uniforms:{
   topTint:{value:new T.Color(night?0x07142e:0x102248)},
   haze:{value:new T.Color(theme===5?0x11686d:theme===4?0x0b5369:theme===3?0x513c80:night?0x343773:theme===1?0xa55961:0x425f97)},
   waterTint:{value:new T.Color(theme===5?0x112045:theme===4?0x122b46:theme===3?0x1c305d:night?0x153968:theme===1?0x376682:0x3376a1)},
   deep:{value:new T.Color(night?0x081933:0x113a5a)}
  },
  vertexShader:`varying float y;
   void main(){y=1.-uv.y;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying float y;
   uniform vec3 topTint,haze,waterTint,deep;
   void main(){
    vec3 color=mix(topTint,haze,smoothstep(0.,.22,y));
    color=mix(color,waterTint,smoothstep(.14,.39,y));
    gl_FragColor=vec4(mix(color,deep,smoothstep(.42,1.,y)),1.);
    #include <colorspace_fragment>
   }`
 }),0,0,0)
 sky.frustumCulled=false
 sky.renderOrder=-100
 for(let k=0;k<95;k++)box(root,hash(k)*38-19,-.4,-14+hash(k+23)*19,.23+hash(k+51)*.94,.013,.045,lit(k%3?0x78abcc:0xffb48c),0)
 const planks=theme===5?[0x112438,0x132d47]:theme===4?[0x1f4054,0x233c51]:theme===3?[0x1c2947,0x263354]:theme===1?[0x916046,0x8d5843]:[0x465779,0x425275]
 for(let k=0;k<23;k++)box(root,0,-.165,-4.77+k*.5,14.86,.32,.488,planks[k%2],.023)
 for(let s of [-1,1]){
  const tint=colors[+(s>0)]
  if(theme!==4&&theme!==5)lights(root,s*5.22,4.1,-4.6,2.68,tint)
  for(let i=0;i<6;i++){
   const a=group(root,s*7.18,.01,-4.8+2*i)
   cyl(a,0,.6,0,.18,1.2,ink);cyl(a,0,1,0,.203,.12,gold)
   cyl(a,0,1.25,0,.168,.16,lit(cream))
   if(i<5)tube(a,[[0,1,0],[0,.66,1],[0,1,2]],.045,cream)
  }
  for(let k=0;k<(theme===5?0:4);k++){
   let f=group(root,s*(5.58+.27*(k%2)),0,-3.82+k*.89)
   f.rotation.y=-s*.62
   const col=[violet,blue,orange,mint][k]
   box(f,0,.5,0,.69,.94,.62,col,.19)
   box(f,0,.77,.29,.59,.39,.11,dark,.09)
   for(let i of [-1,1])box(f,.135*i,.78,.36,.052,.14,.04,lit(cream))
   rod(f,[.37,.46,.22],[.58,1.38,.22],.055,lit(col))
  }
 }
 return t=>water(t,true)
}
export function view(cam,aspect,y=1.25,z=0,height=8.6,span=13,depth=17,minHeight=9.93){
 const portrait=aspect<.86
 cam.position.set(0,y+height+(portrait?3:0),z+depth)
 const distance=cam.position.distanceTo(vec(0,y,z))
 const width=Math.max(span/aspect,minHeight)
 cam.fov=2*Math.atan(width/(2*distance))*180/pi
 cam.lookAt(0,y,z)
}
export function dock(p,x,y,z,r=1){
 const g=group(p,x,y,z)
 box(g,0,0,0,r*1.95,.16,r*1.5,ink,.08)
 for(let k of [-1,1])for(let s of [-1,1]){
  box(g,k*r*.72,.093,s*r*.61,r*.33,.023,.067,lit(cream))
  box(g,k*r*.86,.093,s*r*.53,.067,.023,r*.24,lit(cream))
 }
 return g
}
export function coin(parent){
 const p=group(parent)
 cyl(p,0,0,0,.59,.17,gold,40).rotation.x=pi/2
 ring(p,0,0,.09,.51,.037,lit(cream))
 text(p,'¥',0,0,.096,.62,.69,'#ffbd42','#734419',110)
 return p
}
export function fire(root){
 const bursts=[]
 for(let j=0;j<4;j++){
  const p=group(root,(j-1.5)*4.7,j%2?5.4:4,-6)
  bursts.push(p)
  for(let i=0;i<30;i++){
   const a=i*2.399,r=1.1+hash(i)*1.15
   box(p,r*cos(a),r*sin(a),0,.36,.055,.049,lit([gold,mint,blue,red,cream][(i+j)%5])).rotation.z=a
  }
 }
 const rain=Array.from({length:98},(_,k)=>box(root,0,0,0,.064,.159,.018,lit([red,mint,blue,gold,violet][k%5])))
 return (t,on)=>{
  bursts.forEach((p,j)=>{let u=(t*.58+j*.37)%1;p.visible=on&&u<.81;p.scale.setScalar(.021+Math.sqrt(u));p.position.y=4.93+j%2-u*u})
  rain.forEach((m,k)=>{
   m.visible=on;if(!on)return
   let u=(t*.38+hash(k+52))%1
   m.position.set((hash(k)-.5)*15,7.8-u*8.6,hash(k+88)*4.5);m.rotation.set(k+u*8,k+u*6,u*7)
  })
 }
}
export function toolPos(g,drag,origin){
 g.position.copy(drag?.pos||origin)
 g.rotation.z=drag?-.082:0
}
export function tap(id,label,pos,size=1.5,caption=''){return {id,label,pos,size,caption}}
export function carry(id,label,pos,size,to,caption=''){
 return {...tap(id,label,pos,size,caption),to}
}
