import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ids,requests} from './engine.js'
export {T,pi,tau,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,colors,mix,smooth,hash,vec,group,lit,alpha,shape,box,cyl,ball,ring,rod,tube,text,badge,shadow,gear,robot,seat,ticketCard,lamp,iconLight,glow,harbor}

const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos
const blue=0x45bcff,orange=0xff8332,cream=0xffedbd,gold=0xffb43c,ink=0x13223c,metal=0x6887ac,dark=0x091426,mint=0xc5fc69,red=0xff405a,violet=0x9877ff
const colors=[blue,orange]
const mix=(a,b,k)=>a+(b-a)*k
const smooth=k=>{let v=T.MathUtils.clamp(k,0,1);return v*v*(3-2*v)}
const hash=n=>{let s=sin(n*2324.115+11.672)*24537.48;return s-Math.floor(s)}
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const geo=new Map(), mats=new Map()
function cache(map,key,fn){if(!map.has(key))map.set(key,fn());return map.get(key)}
function group(parent,x=0,y=0,z=0){let b=new T.Group();parent.add(b);b.position.set(x,y,z);return b}
function surface(col){return typeof col==='object'?col:cache(mats,col,()=>new T.MeshStandardMaterial({color:col,metalness:[gold,metal].includes(col)?.46:.12,roughness:.42}))}
function lit(col){return cache(mats,"L"+col,()=>new T.MeshBasicMaterial({color:col}))}
function alpha(col,a){return cache(mats,'a'+col+'_'+a,()=>new T.MeshBasicMaterial({color:col,transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide}))}
function shape(parent,geometry,color,x,y,z){
 let m=new T.Mesh(geometry,surface(color));parent.add(m);m.position.set(x,y,z);return m
}
function box(p,x,y,z,w,h,d,c,r=.04){
 let g=cache(geo,['b',w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d))
 return shape(p,g,c,x,y,z)
}
function cyl(p,x,y,z,r,h,c,segments=32,top=r){
 let g=cache(geo,['c',r,h,segments,top].join(),()=>new T.CylinderGeometry(top,r,h,segments))
 return shape(p,g,c,x,y,z)
}
function ball(p,x,y,z,w,h,d,c){let b=shape(p,cache(geo,'o',()=>new T.SphereGeometry(1,24,16)),c,x,y,z);b.scale.set(w,h,d);return b}
function ring(p,x,y,z,r,t,c,flat=false,arc=tau){
 let b=shape(p,cache(geo,['t',r,t,arc].join(),()=>new T.TorusGeometry(r,t,8,64,arc)),c,x,y,z)
 if(flat)b.rotation.x=pi/2
 return b
}
function rod(p,a,b,r,c){
 const start=vec(...a),end=vec(...b),direction=end.clone().sub(start)
 const m=cyl(p,...start.clone().lerp(end,.5).toArray(),r,direction.length(),c,12)
 m.quaternion.setFromUnitVectors(vec(0,1),direction.normalize());return m
}
function tube(p,positions,r,c){
 let curve=new T.CatmullRomCurve3(positions.map(v=>vec(...v)))
 return shape(p,cache(geo,'path'+JSON.stringify(positions)+'_'+r,()=>new T.TubeGeometry(curve,40,r,10)),c,0,0,0)
}
function text(p,t,x,y,z,w,h,bg='#142039',fg='#fff6d7',size=0){
 const id='text'+[t,w,h,bg,fg,size].join()
 const material=cache(mats,id,()=>{
  const cn=document.createElement('canvas');cn.height=112;cn.width=Math.max(36,Math.ceil(112*w/h))
  const cx=cn.getContext('2d');cx.fillStyle=bg;cx.beginPath();cx.roundRect(0,0,cn.width,112,17);cx.fill()
  cx.fillStyle=fg;cx.font='900 '+(size||78)+'px Arial, "Microsoft YaHei", sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,cn.width/2,60,cn.width-14)
  const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
 })
 const m=shape(p,cache(geo,'p'+w+'_'+h,()=>new T.PlaneGeometry(w,h)),material,x,y,z);m.renderOrder=4;return m
}
function badge(p,opts,x,y,z,w,h,bg,fg){
 let list=opts.map(s=>text(p,s,x,y,z,w,h,bg,fg))
 return value=>list.forEach((v,i)=>v.visible=opts[i]===value)
}
function shadow(p,x,z,r,depth=.55,y=.025){
 for(let i=0;i<3;i++)ball(p,x,y,z,r*(1-i*.14),.012,r*depth*(1-i*.11),alpha(0x03081b,.24))
}
function gear(p,x,y,z,r,c=gold,n=12){
 const turn=group(p,x,y,z)
 const part=cyl(turn,0,0,0,r*.86,r*.3,c);part.rotation.x=pi/2
 for(let i=0;i<n;i++){
 const q=i*tau/n;box(turn,cos(q)*r*.86,sin(q)*r*.86,0,.3*r,.24*r,.25*r,c,.022).rotation.z=q
 }
 ring(turn,0,0,r*.16,r*.54,.05,ink)
 cyl(turn,0,0,r*.19,r*.28,r*.14,metal,8).rotation.x=pi/2
 box(turn,0,0,.29*r,.36*r,.08*r,.05,dark)
 return turn
}
function robot(parent,x,y,z,id,scale=1){
 const p=group(parent,x,y,z),col=colors[id],sg=id?-1:1
 p.scale.setScalar(scale);shadow(p,0,0,.95)
 const body=group(p);body.rotation.y=sg*.28
 for(const k of [-1,1]){
  box(body,k*.34,.23,.09,.55,.4,.75,col,.18)
  box(body,k*.34,.085,.08,.56,.13,.75,ink,.06)
  cyl(body,k*.34,.52,0,.16,.32,metal)
 }
 box(body,0,.92,0,1.09,.93,.88,0xddeaff,.27)
 box(body,0,.99,.436,.73,.42,.15,ink,.09)
 box(body,0,.99,.525,.49,.14,.05,lit(col))
 const arms=[]
 for(const k of [-1,1]){
  const arm=group(body,k*.56,1.17,0);arms.push(arm)
  ball(arm,0,0,0,.22,.22,.22,metal);cyl(arm,0,-.22,0,.156,.39,ink)
  box(arm,0,-.54,.03,.4,.46,.47,col,.17)
 }
 const head=group(body,0,1.94,0)
 box(head,0,0,0,1.59,1.25,1.23,col,.42)
 box(head,0,.009,.362,1.49,1.1,.67,0x27405f,.32)
 box(head,0,.01,.413,1.37,.975,.64,dark,.3)
 const eyes=[]
 for(const k of [-1,1]){
   let eye=group(head,k*.29,.042,.747);eyes.push(eye)
   box(eye,0,0,0,.11,.30,.05,lit(id?0xffc977:0x84ffff),.05)
   box(head,k*.46,-.163,.718,.125,.043,.048,lit(0xfa9f82))
   cyl(head,k*.797,0,0,.257,.17,ink).rotation.z=pi/2
   cyl(head,k*.875,0,0,.194,.087,0xffecc6).rotation.z=pi/2
 }
 if(id)ring(head,0,.013,0,.854,.073,ink,false,pi)
 else{rod(head,[-.25,.43,0],[-.46,.91,0],.035,metal);ball(head,-.46,.91,0,.124,.124,.124,lit(mint))}
 return {p,body,head,arms,eyes,tick(t,joy=0,wave=0){
  let v=t*2.9+id*1.9
  body.position.y=.034*sin(v)+Math.max(0,sin(t*8))*joy*.28;head.rotation.z=sg*(.037*sin(v)+.09*wave)
  head.rotation.y=.11*sin(v*.48)
  arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.27+.12*sin(v+i)+1.8*joy+(i===id?0:wave)*1.06)})
  eyes.forEach((e,i)=>{e.scale.y=joy?.42:sin(t*1.7+id)>.985?.12:1;e.rotation.z=joy?(i?-1:1)*.48:0})
 }}
}
function seat(parent,x,y,z,id,c=red,s=1){
 const p=group(parent,x,y,z);p.scale.setScalar(s);shadow(p,0,.03,1.06)
 for(const k of [-1,1]){
  box(p,k*.59,.36,.02,.13,.66,.7,ink,.055);box(p,k*.59,.085,.02,.3,.12,.97,metal)
  box(p,k*.83,.78,.01,.15,.72,1.05,ink,.08);box(p,k*.83,1.18,.05,.24,.235,1.22,gold,.105)
 }
 box(p,0,1.46,-.48,1.53,1.95,.54,c,.225).rotation.x=-.105
 box(p,0,.675,.15,1.57,.39,1.29,c,.18)
 box(p,0,1.9,-.22,.98,.46,.12,0xa63538,.08)
 text(p,id,0,1.91,-.144,.92,.395,'#541d31','#fff2c4')
 return p
}
function ticketCard(p,x,y,z,number,id,angle=0){
 const k=group(p,x,y,z);k.rotation.z=angle
 box(k,0,0,0,1.24,1.66,.082,0xfff4d6,.04)
 text(k,'S E A   L I V E',0,.548,.048,1.244,.32,id?'#ffab50':'#6cdbfd','#122443',68)
 text(k,number,0,.06,.048,1.12,.58,'#fff4d6','#132039',96)
 for(let j=0;j<22;j++)box(k,-.51+j*.048,-.48,.055,j%3===1?.035:.018,.24,.012,ink,0)
 for(let j=0;j<8;j++)box(k,-.51+j*.145,-.237,.055,.07,.016,.01,ink,0)
 return k
}
function podium(p,x,y,z,r,c){
 cyl(p,x,y-.16,z,r,.29,ink,64);cyl(p,x,y,z,r,.1,metal,64)
 ring(p,x,y-.08,z,r,.045,lit(c),true);cyl(p,x,y+.059,z,r-.1,.05,0x304469,64)
}
function lamp(p,x,y,z,h,r,col){
 const g=cache(geo,'cone'+r+h,()=>new T.CylinderGeometry(.085,r,h,32,1,true))
 const m=shape(p,g,alpha(col,.064),x,y+h/2,z);m.renderOrder=2;return m
}
function iconLight(p,x,y,z,col){ball(p,x,y,z,.085,.085,.085,lit(col))}
function glow(parent,x,y,z,r,c,opacity=.42){
 const map=cache(mats,'bloom',()=>{
  const b=document.createElement('canvas');b.width=b.height=96
  const g=b.getContext('2d'),ramp=g.createRadialGradient(48,48,0,48,48,48)
  ramp.addColorStop(0,'white');ramp.addColorStop(.3,'#ffffff52');ramp.addColorStop(1,'#ffffff00')
  g.fillStyle=ramp;g.fillRect(0,0,96,96);return new T.CanvasTexture(b)
 })
 const mat=cache(mats,'glow'+c+'_'+opacity,()=>new T.SpriteMaterial({map,color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))
 const item=new T.Sprite(mat);parent.add(item);item.position.set(x,y,z);item.scale.setScalar(r);return item
}
function harbor(sea){
 const g=group(sea),boats=[]
 const lighthouse=group(g,-10.3,0,-8.88)
 cyl(lighthouse,0,.1,0,1.21,.35,ink,9,.91)
 for(let i=0;i<6;i++){
   cyl(lighthouse,0,.41+i*.37,0,.457-.032*i,.375,i%2?0xa04151:0x8391a7,12,.425-.032*i)
 }
 cyl(lighthouse,0,2.5,0,.46,.15,ink)
 cyl(lighthouse,0,2.78,0,.28,.48,lit(0xffd787),12)
 cyl(lighthouse,0,3.15,0,.46,.35,0xad4c5d,10,.05)
 glow(lighthouse,0,2.78,0,2.69,0xffb47c,.87)
 const beam=group(lighthouse,0,2.76,.12)
 const sweep=shape(beam,new T.CylinderGeometry(.04,.8,5,16,1,true),alpha(0xffebae,.054),2.5,0,0)
 sweep.rotation.z=pi/2
 for(let j=0;j<3;j++){
  const boat=group(g,10.34+j*2.3,.18,-7.5-j*2.31)
  boats.push(boat)
  cyl(boat,0,.04,0,.65,.33,ink,8,1.09).scale.z=.33
  box(boat,0,.33,0,1.35,.35,.49,0x778eac)
  box(boat,.12,.63,0,.68,.29,.39,0x92a8c6)
  for(let k=-2;k<=2;k++)box(boat,k*.249,.338,.26,.14,.135,.03,lit(cream))
  glow(boat,0,.44,.41,1.88,0xffab54,.42)
 }
 for(let k=0;k<25;k++){
   const x=(k%2?-10.25:10.35)+hash(k+54)*.5-.25
   box(g,x,.02,-8.2+hash(k+138)*6,.085+hash(k+59)*.47,.014,.046,alpha(0xffc374,.39),0)
 }
 return (time,visible)=>{g.visible=visible;beam.rotation.y=-.71+.69*sin(time*.52);boats.forEach((v,j)=>{v.rotation.z=.06*sin(time*1.6+j);v.position.y=.18+.07*sin(time*1.1+j)})}
}
function prop(p,x,y,z,t,color){
 const g=group(p,x,y,z);box(g,0,0,0,1.6,.56,.1,ink,.07);text(g,t,0,0,.06,1.54,.49,'#102039',color);return g
}
function show(parent,x,y,z,w,h){
 const g=group(parent,x,y,z)
 box(g,0,0,0,w,h,.45,ink,.16)
 for(const i of [-1,1]){
  box(g,i*(w*.5-.08),0,.23,.12,h-.2,.09,lit(i>0?orange:blue))
  for(let j=0;j<5;j++)box(g,i*(w*.5+.37),j*.55-h*.38,.03,.35,.42,.34,j%2?metal:ink)
 }
 const bars=[]
 for(let i=0;i<29;i++)bars.push(box(g,(i-14)*w/34,-h*.3,.25,w/52,.44,.05,lit(i%4===0?mint:i%3?blue:orange)))
 text(g,'SEA  /  LIVE',0,h*.23,.246,w*.83,h*.4,'#10203a','#fcf6d6',89)
 return t=>bars.forEach((b,i)=>b.scale.y=.35+1.1*(sin(i*.8+t*5.7)+1))
}
export function createWorld(canvas,interact){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,4,-4,.1,130)
 renderer.setClearColor(0,0)
 const hemi=new T.HemisphereLight(0xe4efff,0x8991ce,1.85)
 scene.add(hemi)
 for(const [x,y,z,c,power] of [[-4,10,7,0xfff3de,2.1],[5,6,-6,0x8cbaff,3.6],[0,4,4,0xffc49a,.45]]){
   const l=new T.DirectionalLight(c,power);l.position.set(x,y,z);scene.add(l)
 }
 const sea=group(scene,0,-1.6,0)
 const shore=harbor(sea)
 const points=[],col=[]
 for(let i=0;i<970;i++){
   let x=hash(i)*76-38,z=hash(i+301)*58-44
   points.push(x,0,z,x+hash(i+131)*.55+.04,0,z)
   const cc=new T.Color(hash(i+40)>.85?0xffbb80:0x829feb).multiplyScalar(.22+hash(i*7+2)*.55)
   col.push(...cc.toArray(),...cc.toArray())
 }
 const waterGeo=new T.BufferGeometry()
 waterGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));waterGeo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 sea.add(new T.LineSegments(waterGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.5})))
 const base=group(scene)
 const plinth=group(base);plinth.scale.z=.675
 cyl(plinth,0,-.53,0,7.12,.95,0x15243f,96,7.49)
 for(const [y,c,r] of [[-.72,metal,7.25],[-.41,lit(0x5087dc),7.4],[-.13,gold,7.51],[0,0x445777,7.51]])cyl(plinth,0,y,0,r,.1,c,96)
 cyl(plinth,0,.055,0,7.29,.05,0x263856,96)
 ring(plinth,0,.088,0,6.98,.032,lit(0x7c96b4),true)
 for(let i=0;i<48;i++){let a=tau*i/48;iconLight(base,7.36*cos(a),-.26,4.975*sin(a),i%3?0xffca77:0xfefae0)}
 // Audience in stepped banks. Instancing keeps each tier to a handful of draw calls.
 function batch(geometry,color,items){
  const m=new T.InstancedMesh(geometry,surface(color),items.length)
  items.forEach(([x,y,z,angle=0],i)=>{let mat=new T.Matrix4().makeRotationY(angle);mat.setPosition(x,y,z);m.setMatrixAt(i,mat)})
  base.add(m);return m
 }
 const tiers=[[],[]]
 for(let r=0;r<3;r++)for(let i=-12;i<=12;i++){
   let a=i*.091
   if(Math.abs(i)<4)continue
   tiers[(r+i+12)%2].push([Math.sin(a)*(8+r*.6),.31+r*.45,-Math.cos(a)*(6.2+r*.86)+.5,-a*.58])
 }
 tiers.forEach((a,i)=>{batch(new RoundedBoxGeometry(.66,1.02,.58,1,.12),i?0x47588a:0x384970,a)
 batch(new RoundedBoxGeometry(.48,.18,.48,1,.055),0x263755,a.map(([x,y,z,q])=>[x,y-.22,z+.42,q]))})
 const backdrop=group(base)
 const guests=group(base)
 const faces=tiers.flat()
 for(let i=0;i<faces.length;i++){
   const [x,y,z,a]=faces[i]
   const head=group(guests,x+.39*sin(a),y+.51,z+.39*cos(a));head.rotation.y=a
   const hue=[0x4b75b5,0x6456ab,0xa45759,0x338e9e,0xaa8745][i%5]
   box(head,0,0,0,.52,.57,.48,hue,.13)
   box(head,0,.04,.22,.43,.28,.13,dark,.07)
   for(const d of [-1,1])box(head,d*.101,.05,.295,.045,.089,.035,lit(i%2?cream:blue),0)
 }
 const booth=show(backdrop,0,1.52,-5.94,4.45,2.65)
 const lamps=[]
 for(const side of [-1,1]){
  for(const j of [0,1,2]){
   let x=side*(4.9+j*1.34),z=-6.6+j*1.3
   const h=2.77+j*.35
   cyl(base,x,h/2,z,.057,h,ink,10)
   const light=lamp(base,x,0,z,h,1.04,j%2?0xff8cca:0x9bdbff)
   lamps.push(light)
   box(base,x,h,z,.72,.47,.5,ink,.08)
   box(base,x,h-.07,z+.23,.54,.21,.15,lit(j%2?0xffbc99:0xbfeaff))
   glow(base,x,h-.07,z+.35,1.76,j%2?0xff9f76:0x80c6ff,.64)
  }
  for(let i=0;i<16;i++){
   let q=i/15
   const point=f=>[side*(2.3+f*5.5),3.02+.39*f-.99*sin(f*pi),-6+2.6*f]
   if(i)rod(base,point(q-1/15),point(q),.019,ink)
   iconLight(base,...point(q),i%4===0?0x84eaff:0xffdc8d)
   glow(base,...point(q),.67,i%4===0?0x84eaff:0xffdc8d,.49)
  }
 }
 const sprinkles=[]
 for(let i=0;i<90;i++){
  let c=[0xff9f50,0x73d9ff,0xff7997,0xd4ff74,0xa9a2fc][i%5]
  sprinkles.push(box(scene,(hash(i+881)-.5)*15,0,(hash(i+66)-.5)*7,.067,.16,.02,lit(c),0))
 }
 let stage=-1,root,draw,taps=[],now=0,swing=.07,lift=.38,zoom=1,drag,transition=0
 const tooltip=document.createElement('div')
 tooltip.id='label3d'
 canvas.parentNode.appendChild(tooltip)
 const target=document.createElement('div')
 target.id='target3d'
 target.setAttribute('aria-hidden','true')
 target.hidden=true
 canvas.parentNode.appendChild(target)
 const anchor=vec(),bounds=new T.Box3()
 const labels={bar:'↑ 拔起',stamp:'← 移动钢印',ledger:'拖到退款机 →',fan:'风扇',retry:'重试',lock:'移动锁环',seat:'转动座号镜',seal:'转动票印镜',live:'↑ 接上实时轴',L:'拉下',R:'拉下',recheck:'复核探针'}
 let hovered=''
 const controls=document.getElementById('parts')
 controls.addEventListener('pointerover',e=>{hovered=e.target.closest('button')?.dataset.act||''})
 controls.addEventListener('pointerout',()=>{hovered=''})
 function mark(v,width){
   const a=hovered||v.cue
   const obj=taps.find(o=>o.userData.act===a)
   target.hidden=!obj||!!drag||stage===6||stage===0
   if(target.hidden)return
   obj.updateWorldMatrix(true,true)
   bounds.setFromObject(obj).getCenter(anchor)
   anchor.project(cam)
   const dim=canvas.clientWidth/width
   const r=(a==='bar'?2.06:a==='seat'||a==='seal'?1.26:a==='fan'?1.12:.86)*dim
   const top=(1-anchor.y)*.5*canvas.clientHeight
   const x=(anchor.x+1)*.5*canvas.clientWidth
   target.style.left=x+'px';target.style.top=top+'px'
   target.style.width=Math.max(41,r*2)+'px'
   target.style.height=Math.max(35,(a==='bar'?1.18:a==='seat'||a==='seal'?3.87:a==='fan'||a==='L'||a==='R'?2.72:1.93)*dim)+'px'
   target.dataset.tip=hovered?'':a.startsWith('lane')?'↔ 拨动 '+ids[+a.at(-1)]:labels[a]||''
   target.classList.toggle('below',top<r+46)
 }
 const gestures={intro:'点击倒带',lock:'左右拖动 · 改变上锁范围',step0:'查看小蓝查票时的库存',step1:'查看阿橙查票时的库存',bar:'上下拖动 · 拆装连杆',fan:'开关风扇 · 吹走第一张回执',stamp:'拖过复印机 · 改变编号时机',ledger:'拖到退款机 · 记住退过的编号',retry:'开关重寄 · 收不到回执再寄',seat:'转动座号镜',seal:'转动票印镜',live:'上下拖动 · 同步票印',L:'拉左手柄',R:'拉右手柄',recheck:'开关探针 · 出票时再查一次'}
 function describe(e,a){
   const rect=canvas.getBoundingClientRect()
   tooltip.textContent=a?(gestures[a]||(a.startsWith('key')?'拨动预约钥匙':'左右拨动 · '+ids[Number(a.at(-1))])):''
   tooltip.style.left=T.MathUtils.clamp(e.clientX-rect.left,88,rect.width-88)+'px'
   tooltip.style.top=Math.max(25,e.clientY-rect.top-40)+'px'
   canvas.style.cursor=a?'pointer':'grab'
 }
 function hit(obj,action){obj.userData.act=action;taps.push(obj);return obj}
 const ray=new T.Raycaster()
 function get(e){
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),cam)
   for(const {object} of ray.intersectObjects(taps,true)){
    let v=object
    while(v&&!v.userData.act&&v.visible)v=v.parent
    if(v?.visible&&v.userData.act)return v.userData.act
   }
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,a:swing,b:lift,pick:get(e),dx:0,dy:0}
  describe(e,drag.pick)
 }
 canvas.onpointermove=e=>{
   if(!drag){if(e.pointerType==='mouse')describe(e,get(e));return}
   if(drag.pick){drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y;describe(e,drag.pick);return}
   swing=T.MathUtils.clamp(drag.a+(drag.x-e.clientX)*.006,-.88,.88)
   lift=T.MathUtils.clamp(drag.b+(e.clientY-drag.y)*.004,.19,.76)
 }
 canvas.onpointerleave=()=>tooltip.textContent=''
 canvas.onpointercancel=()=>{drag=null;tooltip.textContent=''}
 canvas.onpointerup=e=>{
   if(drag?.pick)interact(drag.pick,e.clientX-drag.x,e.clientY-drag.y)
   drag=null;tooltip.textContent=''
 }
 canvas.ondblclick=resetCamera
 function resetCamera(){swing=.045;lift=.38;zoom=1}
 function stageChange(n){
   if(root)scene.remove(root)
   root=group(scene);taps=[];stage=n;resetCamera();transition=1;drag=null;tooltip.textContent='';hovered=''
   draw=stages[n](root,hit)
 }
 let prevFrame,prevSim
 function size(){
   prevFrame=null
   const w=canvas.clientWidth,h=canvas.clientHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2250000/(w*h))))
   renderer.setSize(w,h,false)
 }
 new ResizeObserver(size).observe(canvas);size()
 function update(v,t,dt){
   if(stage!==v.stage)stageChange(v.stage)
   const state=[stage,v.phase,v.done,swing,lift,zoom,transition,v.cue,hovered,drag?.pick,drag?.dx,drag?.dy].join()
   if((v.freeze||v.reduced)&&prevFrame===state&&prevSim===v.sim)return
   prevFrame=state;prevSim=v.sim
   const reduced=v.reduced
   transition=Math.max(0,transition-dt*1.24)
   const fly=reduced?0:transition*transition
   root.position.y=-fly*1.2
   const tilt=lift+(stage===2?.11:0)
   const angle=swing+fly*.28
   const ratio=canvas.clientWidth/Math.max(canvas.clientHeight,1)
   const width=Math.max(13.65,ratio*(stage===2?9.30:stage===3?8.42:8.99))*(1+fly*.08)*(v.stage===6?1.04:1)/zoom
   cam.right=width/2;cam.left=-cam.right;cam.top=width/ratio/2;cam.bottom=-cam.top
   cam.updateProjectionMatrix()
   const center=vec(0,stage===2?1.65:1.43,0)
   cam.position.set(22*sin(angle)*cos(tilt),22*sin(tilt),22*cos(angle)*cos(tilt)).add(center)
   cam.lookAt(center);cam.updateMatrixWorld()
   if(!v.freeze)now+=dt
   let clock=reduced?0:now
   backdrop.visible=stage===0
   booth(clock*.7)
   lamps.forEach((m,i)=>{m.rotation.z=.25*sin(clock*.67+i*2)})
   sea.position.x=sin(clock*.41)*.16
   shore(clock,ratio>2.14&&stage!==2&&Math.abs(swing)<.23&&lift<.49)
   guests.visible=stage>=3&&stage!==7||stage===2&&v.done
   if(guests.visible)guests.children.forEach((h,i)=>{
    h.visible=stage>=5||i%3===0||stage===4&&i%2===1
    h.position.y=faces[i][1]+.51+.05*sin(clock*3+i)+(stage===6?Math.max(0,sin(clock*6+i*.19))*.32:0)
   })
   const party=stage===6
   sprinkles.forEach((p,i)=>{
    p.visible=(party||i%4===0)&&!reduced
    if(!p.visible)return
    p.position.y=(hash(i+701)*8+(party?2000-clock*1.61:1000-v.phase*.63))%8-.35
    p.rotation.set(clock+i,i+clock*2,i+clock*.86)
   })
   v.hand=drag?.pick;v.dx=(drag?.dx||0)*width/canvas.clientWidth;v.dy=(drag?.dy||0)*width/canvas.clientWidth
   draw(v,clock,v.freeze?0:dt)
   mark(v,width)
   renderer.render(scene,cam)
 }
 return {update,resetCamera,zoom:n=>zoom=T.MathUtils.clamp(zoom+n,.82,1.32)}
}
function intro(p,hit){
 const bots=[robot(p,-1,0,0,0,1.28),robot(p,1,0,0,1,1.28)]
 podium(p,0,.32,-.5,1.83,gold)
 const a=seat(p,0,.405,-.63,'A07',red,1.4)
 lamp(p,0,.55,-.6,5.55,1.85,0xffdb91)
 const cards=bots.map((b,i)=>hit(ticketCard(p,0,2,.8,'A07',i,(i?1:-1)*.15),'intro'))
 cards.forEach((k,i)=>text(k,i?'K32':'K31',0,-.717,.062,.9,.182,'#fff4d6','#172945',92))
 hit(a,'intro')
 return (s,t)=>{
  let f=s.phase
  const approach=smooth(f*2),rebound=smooth((f-.52)*4)
  bots.forEach((b,i)=>{
    let d=i?1:-1
    b.p.position.set(d*(5.42-4.59*approach+3.28*rebound),.12+Math.max(0,sin(rebound*pi))*1.12,1.07+sin(approach*pi)*.36)
    b.body.rotation.z=d*(.08+.4*sin(pi*rebound));b.head.rotation.x=.08*sin(t)
    b.tick(t,0,rebound)
    const k=cards[i];k.position.x=d*(5.8-3.64*rebound)
    k.position.y=2.58+sin(t*2+i)*.055+sin(pi*rebound)*1.4;k.position.z=1.96
    k.scale.setScalar(.63+.44*rebound)
    k.rotation.x=-.23
  })
 }
}
function marquee(p,choices,x,y,z,width=4.14,color='#fff0cb'){
 const board=group(p,x,y,z)
 board.rotation.x=-.23
 box(board,0,0,0,width+.25,.96,.2,ink,.08)
 for(const d of [-1,1])box(board,d*width*.5,0,.117,.07,.72,.04,lit(d===1?orange:blue))
 return badge(board,choices,0,0,.126,width-.21,.735,'#0d1930',color)
}
function sale(p,hit){
 const stock=marquee(p,['余票 1','余票 0','A07 超卖'],0,2.93,-4.85,3.5)
 podium(p,0,.16,-.85,1.55,gold);const center=seat(p,0,.24,-.85,'A07',red,1.23)
 hit(center,'lock');lamp(p,0,.2,-.97,5,1.68,0xffcf88)
 const bots=[],cards=[],gears=[],display=[],sensors=[]
 for(let i=0;i<2;i++){
  let d=i?1:-1,x=d*3.32,col=colors[i],g=group(p,x,.1,.92)
  bots.push(robot(p,d*5.31,.1,.59,i,.91))
  shadow(p,x,1,1.38)
  box(g,0,.93,0,2.08,1.9,1.67,ink,.25)
  box(g,0,1.11,.035,2.02,1.49,1.73,col,.19)
  box(g,0,1.15,.878,1.75,1.04,.18,dark,.12)
  hit(g,'step'+i)
  display.push(badge(g,['待命','查到 1','查到 0','等锁','已出票','候补 01'],0,1.16,.985,1.59,.64,'#101b35',i?'#ffcf70':'#72e4ff'))
  box(g,0,1.96,0,1.61,.12,.36,dark,.06)
  const card=ticketCard(g,0,2.76,0,'A07',i)
  cards.push(card)
  gears.push(hit(gear(g,-d*.82,.45,.98,.31),'step'+i))
  const pipe=[[-1*d,.88,-.21],[-1.66*d,.88,-.21],[-2.12*d,.67,-1.5],[-2.7*d,.67,-1.7]]
  tube(g,pipe,.13,metal);tube(g,pipe.map(([a,b,c])=>[a,b+.085,c]),.072,lit(col))
  sensors.push(ball(g,0,0,0,.2,.2,.2,lit(cream)))
 }
 const clamp=hit(group(p,0,.18,2.29),'lock')
 box(clamp,0,.03,0,3.69,.21,.6,ink,.09)
 const slide=group(clamp);box(slide,0,.29,0,.77,.67,.62,mint,.095)
 ring(slide,0,.66,0,.238,.065,gold,false,pi)
 box(slide,0,.31,.319,.118,.277,.064,dark)
 const led=[]
 const probe=hit(group(p,0,.6,1.56),'recheck')
 ring(probe,0,0,0,.256,.052,metal)
 const lens=ball(probe,0,0,0,.22,.22,.084,lit(blue))
 rod(probe,[.18,-.18,0],[.41,-.41,0],.07,gold)
 for(let i=0;i<6;i++)led.push(ball(p,(i-2.5)*.5,.18,3.03,.115,.09,.115,lit(mint)))
 return(s,t)=>{
  const f=s.current
  const u=s.frac
  stock(f.sold>1?'A07 超卖':'余票 '+f.seat)
  for(let i=0;i<2;i++){
   const id=i?'B':'A',live=f.who===id
   let end=f.out[id],b=bots[i];b.tick(t,end&&s.done?1:0,live?.85:0)
   const before=s.previous.out[id]===true?1:0,after=end===true?1:0
   let k=mix(before,after,smooth(u))
   cards[i].visible=k>.012;cards[i].scale.y=k;cards[i].position.y=1.984+.83*k
   sensors[i].position.set((i?1:-1)*(-1.07-(live?1.53*sin(u*pi):0)),1.02,-.22-(live?1.39*sin(u*pi):0))
   gears[i].rotation.z=(i?1:-1)*s.phase
   display[i](end!==undefined?end?'已出票':'候补 01':live&&f.action==='等锁'?'等锁':f.read[id]!==undefined?'查到 '+f.read[id]:'待命')
  }
  center.rotation.y=sin(s.phase)*.11
  slide.position.x=T.MathUtils.clamp((1-s.c.cover)*1.33+(s.hand==='lock'?s.dx:0),-1.33,1.33)
  probe.position.x=s.c.recheck?1.3:-1.3
  lens.material=lit(s.c.recheck?mint:blue)
  led.forEach((v,i)=>v.material=lit(s.sim.tests[i]?mint:red))
 }
}

function bridge(p,hit){
 const display=marquee(p,['一拍只验 1 次','两台同时检票','A11 重复盖章','A13 重复盖章','超过 3 拍','4 人入场'],0,2.99,-4.25,4.58)
 const knobs=[],routes=[],reels=[],tickets=[],lights=[],bots=[],punch=[]
 for(let i=0;i<2;i++){
  const x=(i?1:-1)*2.06
  box(p,x,.31,-1.6,2.85,.5,4.67,metal,.12)
  box(p,x,.58,-1.6,2.64,.123,4.52,ink)
  for(let j=0;j<8;j++)box(p,x,.66,-3.6+j*.53,2.37,.067,.095,0x596f91)
  const r=group(p,x,1.1,-1.39)
  cyl(r,0,0,0,.83,.91,colors[i],24).rotation.x=pi/2
  for(let k=0;k<8;k++){
   let a=tau*k/8
   box(r,sin(a)*.77,cos(a)*.77,0,.31,.21,1.1,cream,.07).rotation.z=-a
  }
  gear(r,0,0,.53,.57);reels.push(r)
  lights.push(ball(p,x,2.28,-1.54,.18,.18,.18,lit(cream)))
  bots.push(robot(p,(i?1:-1)*5.32,.11,-.54,i,.88))
   const q=group(p,x,1,0)
  box(q,0,0,0,1.29,.51,.1,cream)
  punch.push({q,set:badge(q,ids,0,0,.07,1.18,.46,'#fff5cc','#131f39'),mark:ball(q,.46,.15,.09,.128,.128,.045,lit(mint))})
 }
 const bar=hit(group(p,0,1.68,-.86),'bar')
 box(bar,0,0,0,3.36,.23,.29,gold,.08)
 box(bar,0,.12,0,.93,.51,.52,red,.12)
 const arrow=badge(bar,['↑','↓'],0,.12,.269,.68,.41,'#c53538','#fff7e6')
 for(let j=0;j<4;j++){
  const x=(j-1.5)*2.35
  const q=hit(group(p,x,0,2.06),'lane'+j)
  cyl(q,0,.36,0,.78,.5,metal);cyl(q,0,.68,0,.76,.17,ink)
  ring(q,0,.8,0,.69,.043,lit(j%2?violet:gold),true)
  const arm=group(q,0,.85,0)
  rod(arm,[0,0,0],[0,.46,-.58],.08,cream)
  ball(arm,0,.46,-.58,.22,.22,.22,gold);knobs.push(arm)
  prop(q,0,.58,.79,ids[j]+' ×'+(j%2?1:2),'#fff8d5').rotation.x=-.28
  const a=[]
  for(let i=0;i<2;i++){
   const x2=(i?1:-1)*2.06,path=[[x,.36,1.91],[x,.38,1.14],[x2,.46,.15],[x2,.58,-.63]]
   const g=group(p);tube(g,path,.128,ink);tube(g,path.map(([x,y,z])=>[x,y+.117,z]),.056,lit(colors[i]))
   a.push(g)
  }
  routes.push(a)
 }
 for(let i=0;i<6;i++){
  let q=group(p);box(q,0,0,0,1.29,.51,.1,cream)
  tickets.push({q,set:badge(q,ids,0,0,.07,1.18,.46,'#fff5cc','#131f39')})
 }
 return(s,t)=>{
  const f=s.current
  const collision=f.hit[0]!=null&&f.hit[0]===f.hit[1]&&f.accepted.every(Boolean)
  const bad=collision?f:s.sim.frames.slice(0,Math.ceil(s.phase)+1).find(row=>row.duplicate)
  display(s.done?'4 人入场':bad?ids[bad.hit[0]]+' 重复盖章':s.phase>3?'超过 3 拍':s.c.joined?'一拍只验 1 次':'两台同时检票')
  arrow(s.c.joined?'↑':'↓')
  bar.position.y=T.MathUtils.clamp((s.c.joined?1.68:3.06)-(s.hand==='bar'?s.dy:0),1.68,3.06);bar.rotation.z=s.c.joined?0:.12
  let k=0
  for(let i=0;i<2;i++){
   bots[i].tick(t,s.done?1:0)
   const active=f.hit[i]!=null
   const steps=s.sim.frames[0].queues[i].length-f.queues[i].length
   reels[i].rotation.z=(i?1:-1)*(steps-(active?1-s.frac:0))*.7854
   lights[i].material=lit(collision?red:active?f.accepted[i]?mint:gold:cream)
   const card=punch[i]
   card.q.visible=active
   if(active){
    const u=smooth(s.frac)
    card.set(ids[f.hit[i]])
    card.mark.material=lit(collision?red:f.accepted[i]?mint:gold)
    card.q.position.set((i?1:-1)*(2.06+(f.accepted[i]?0:1.22)*u),2.49-u*1.42,-2.4+u*2.58)
    card.q.rotation.z=f.accepted[i]?0:(i?1:-1)*u*.41
   }
   const x=(i?1:-1)*2.06
   f.queues[i].forEach((id,j)=>{
    const a=tickets[k++];a.q.visible=true;a.set(ids[id]);a.q.position.set(x+(j>=3?(i?1:-1)*1.38:0),2.44+(j%3)*.56,-2.52+sin(t+j)*.068)
   })
  }
  for(;k<tickets.length;k++)tickets[k].q.visible=false
  s.c.lanes.forEach((v,j)=>{
   knobs[j].rotation.y=s.hand==='lane'+j?T.MathUtils.clamp(-s.dx*1.6,-1.12,1.12):v===2?0:v===0?1.02:-1.02
   routes[j].forEach((g,i)=>g.visible=v===2||v===i)
  })
 }
}
// A desk fan with curved blades, protective rings, motor and independent airflow.
function deskFan(p,hit){
 const stand=hit(group(p,0,.1,2.45),'fan')
 box(stand,0,.12,0,1.64,.24,.85,0x247bba,.12)
 box(stand,0,.42,-.18,.33,.63,.32,blue,.09)
 const housing=group(stand,0,1.27,0)
 housing.rotation.x=-.31
 const disk=(z,r,h,color)=>{const d=cyl(housing,0,0,z,r,h,color,48);d.rotation.x=pi/2;return d}
 disk(-.24,.41,.46,ink)
 disk(-.12,.995,.055,0x133657)
 ring(housing,0,0,.02,1.015,.082,blue)
 ring(housing,0,0,.22,1.018,.055,0x9ae7ff)
 ring(housing,0,0,.247,.859,.014,metal)
 ring(housing,0,0,.26,.59,.012,metal)
 for(let i=0;i<8;i++){
   const a=tau*i/8
   rod(housing,[cos(a)*.2,sin(a)*.2,.292],[cos(a),sin(a),.222],.011,metal)
 }
 const spindle=group(housing,0,0,.085)
 const blade=cache(geo,'fanBlade',()=>{
   const s=new T.Shape()
   s.moveTo(-.07,.08)
   s.bezierCurveTo(-.3,.47,-.21,.96,.067,.95)
   s.bezierCurveTo(.47,.94,.51,.68,.258,.53)
   s.bezierCurveTo(.09,.41,.145,.21,.08,.08)
   s.closePath()
   return new T.ExtrudeGeometry(s,{depth:.055,bevelThickness:.022,bevelSize:.018,bevelSegments:2,curveSegments:10})
 })
 for(let i=0;i<5;i++)shape(spindle,blade,0x73eaff,0,0,0).rotation.z=tau*i/5
 disk(.292,.24,.093,0xf8f4d9)
 const led=disk(.35,.127,.042,lit(mint))
 const streams=Array.from({length:7},(_,i)=>{
  const strand=group(stand)
  tube(strand,[[0,0,0],[.04,.19,.01],[.10,.36,0],[.19,.41,0]],.024,lit(0xc5f6ff))
  return strand
 })
 let speed=0,angle=0
 return (s,t,dt)=>{
  const active=s.c.fan
  speed+=(Number(active)-speed)*(1-Math.exp(-dt*6))
  if(!s.reduced)angle=(angle+speed*dt*3.82)%tau
  spindle.rotation.z=-angle
  led.material=lit(active?mint:red)
  streams.forEach((m,i)=>{
   let u=(t*1.35+i*.317)%1
   m.visible=speed>.08&&!s.reduced
   m.position.set((i-3)*.266+u*.15,2.14+u*.91,-.23)
   m.scale.setScalar(Math.sin(u*pi)*speed)
  })
 }
}
function accountBook(p,hit){
 const cover=hit(group(p,2.12,1,2.54),'ledger')
 cover.rotation.x=-.38
 box(cover,0,0,0,1.34,1.51,.19,0x16846f,.10)
 box(cover,.05,0,.127,1.1,1.33,.09,cream,.035)
 for(let i=0;i<4;i++)ring(cover,-.538,(i-1.5)*.299,.126,.14,.038,gold,true)
 text(cover,'退款账本',.062,.417,.19,1.02,.328,'#146555','#faffde',74)
 const rows=['R42','R42-1','R42-2','R43','R43-1','R43-2']
 const set=[.034,-.318].map(y=>badge(cover,['未接入','空白',...rows],.062,y,.19,1.01,.34,'#ffedbd','#0b423d',86))
 return s=>{
   const on=s.c.ledger
   const dx=s.hand==='ledger'?s.dx:0
   const x=T.MathUtils.clamp((on?5.62:2.11)+dx,2.11,5.62)
   cover.position.set(x+(x-2.11)*.128,1.06+(x-2.11)*.401,2.49-(x-2.11)*.34)
   const keys=s.sim.frames.slice(0,Math.floor(s.phase+.24)+1).filter(f=>f.action==='退回代币').map(f=>f.key)
   set[0](on?(keys[0]||'空白'):'未接入')
   set[1](on?keys[1]:'')
 }
}
function pipes(p,hit){
 const top=[[-4.7,1.76,0],[-4.2,2.92,0],[0,3,0],[4.2,2.92,0],[4.7,1.76,0]]
 const bottom=[[4.7,1.14,0],[3.48,1.39,1.54],[1.23,2.67,1.91],[0,2.77,2.1],[-1.23,2.67,1.91],[-3.48,1.39,1.54],[-4.7,1.14,0]]
 const lines=[top,bottom].map((path,i)=>{
   tube(p,path,.22,alpha(i?orange:blue,.3))
   tube(p,path,.038,lit(i?orange:blue))
   return new T.CatmullRomCurve3(path.map(v=>vec(...v)))
 })
 for(let i=0;i<2;i++){
   let x=i?4.75:-4.75
   box(p,x,.95,0,1.88,1.74,1.71,ink,.24)
   box(p,x,1.75,0,1.97,.24,1.77,colors[i],.09)
   prop(p,x,1.29,.9,i?'退款机':'退票柜台',i?'#ffb067':'#7fdcff')
   for(let j=-2;j<=2;j++)box(p,x+j*.23,.62,.876,.13,.25,.055,metal)
   robot(p,x*.68,.08,-2.11,i,.68)
 }
 const fan=deskFan(p,hit),ledger=accountBook(p,hit)
 const outgoing=prop(p,-4.28,3.61,-.22,'退票单 →','#91edff')
 const incoming=prop(p,-2.41,1.05,2.55,'← 回执','#ffca86')
 incoming.rotation.x=-.33
 const stamp=hit(group(p,-1,3,0),'stamp')
 box(stamp,0,.32,0,1.03,.29,.88,red,.072);cyl(stamp,0,.68,0,.25,.56,gold)
 ball(stamp,0,.96,0,.37,.19,.37,red)
 text(stamp,'编号',0,.322,.452,.87,.293,'#b41737','#fff7ea',87)
 const copier=hit(group(p,0,2.94,0),'retry')
 box(copier,0,0,0,1.48,.93,.81,metal,.15)
 const tag=badge(copier,['复印','停用'],0,0,.43,1.35,.57,'#182135','#ffedcb')
 const mail=group(p)
 box(mail,0,0,0,1.3,.69,.57,cream,.16)
 const num=badge(mail,['R42','R42-1','R42-2','R43','R43-1','R43-2','回执'],0,0,.308,1.21,.62,'#ffedb0','#131e36')
 const coins=[]
 for(let i=0;i<2;i++){let x=3.28+i*.92;const m=group(p,x,.74,2.07);cyl(m,0,0,0,.432,.14,gold).rotation.x=pi/2;ring(m,0,0,.072,.32,.036,lit(cream));text(m,'¥',0,0,.09,.43,.45,'#d77a10');coins.push(m)}
 const blank=text(mail,'待编号',0,0,.332,1.23,.57,'#ffedb0','#333f56')
 const copy=marquee(p,['待退款','已退 1 枚','已退 2 枚','重复退款！','只补回执','回执被吹走'],0,2.89,-4.81,3.72)
 return(s,t,dt)=>{
  const f=s.current,c=s.c
  stamp.position.x=T.MathUtils.clamp((c.stamp===0?-2.27:2.24)+(s.hand==='stamp'?s.dx:0),-2.27,2.24)
  fan(s,t,dt);ledger(s);tag(c.retry?'复印':'停用')
  const settled=s.frac<.76?s.previous:f
  copy(settled.replay?'只补回执':settled.action==='回执吹走'?'回执被吹走':settled.paid===2&&settled.id==='R42'?'重复退款！':settled.paid?'已退 '+settled.paid+' 枚':'待退款')
  const back=f.action==='回执送达'||f.action==='回执吹走'
  mail.visible=!!f.id
  const v=f.action==='回执吹走'||f.action==='去信丢失'
  const start=f.action==='重新投递'||f.action==='发出退票'
  const blown=f.action==='回执吹走',lost=f.action==='去信丢失'
  const progress=back?(blown?.49*smooth(s.frac*1.7):s.frac):start?.50*s.frac:.50+(lost?.26:.50)*s.frac
  mail.position.copy(lines[+back].getPointAt(progress))
  mail.position.z+=back?.59:.86
  const lift=smooth((s.frac-.52)/.48)
  if(blown){mail.position.y+=lift*2.81;mail.position.x-=lift*1.34}
  if(lost)mail.position.y-=lift*2.4
  mail.rotation.z=v?lift*1.85:0
  mail.scale.setScalar(v?1-.95*smooth((s.frac-.86)/.14):1)
  if(f.action==='回执送达')mail.position.y+=smooth((s.frac-.76)*4.2)*1.36
  const diff=mail.position.x-stamp.position.x
  const stamped=diff>=0||(!c.stamp&&f.n>0)
  stamp.position.y=3.38+(s.hand==='stamp'?.42:0)-(!back&&mail.visible?.39*Math.exp(-diff*diff*3):0)
  blank.visible=!back&&!stamped
  num(back?'回执':stamped?f.key:'')
  coins.forEach((m,i)=>{
   const drop=i>=s.previous.paid?smooth((s.frac-.66)/.34):1
   m.visible=i<f.paid&&drop>0
   m.rotation.y=sin(t*3)*.28;m.position.y=.69+(1-drop)*1.18
  })
 }
}
function glass(p,hit){
 const actual=marquee(p,['有效 B12 V2','有效 B12 V3'],0,2.83,-5.09,4.31)
 const seatB=seat(p,0,.38,-2.27,'B12',violet,1.12)
 podium(p,0,.29,-2.18,1.6,violet)
 const lenses=[],ghost=robot(p,-5,.08,0,0,.81)
 const friend=robot(p,5,.08,0,1,.81)
 for(let i=0;i<2;i++){
  const x=i?2.63:-2.63
  const l=hit(group(p,x,1.89,.28),i?'seal':'seat')
  cyl(l,0,-1.1,0,.12,1.39,gold);podium(l,0,-1.54,0,.89,colors[i])
  ring(l,0,.32,0,1.107,.12,gold)
  cyl(l,0,.32,0,1.07,.074,alpha(colors[i],.23),48).rotation.x=pi/2
  prop(l,0,-.86,.23,i?'票印镜':'座号镜','#c0e9ff')
  const pointer=group(l,0,.32,0)
  box(pointer,0,.91,0,.31,.61,.27,colors[i],.1)
  const beam=rod(p,[x*.72,2.21,.42],[0,2.38,1.2],.039,lit(colors[i]))
  const result=badge(l,i?['V1','V2','V3']:['B12','B13'],0,.32,.15,1.29,.62,'#131c39','#fffad7')
  lenses.push({pointer,beam,result,light:ball(l,0,1.79,0,.149,.149,.149,lit(mint))})
 }
 const axle=hit(gear(p,0,.92,2.5,.67),'live')
 const ticket=ticketCard(p,0,2.12,1.38,'B12',1)
 const face=badge(ticket,['B12','B13'],0,.06,.086,1.15,.61,'#fff4d6','#14213b')
 const ticks=badge(ticket,['V1','V2','V3'],0,-.48,.087,1.08,.34,'#122238','#fff5b9')
 const live=badge(p,['V2','V3'],0,3.27,-.41,1.3,.56,'#251948','#f0dfff')
 const lamp1=ball(p,0,3.97,-.61,.166,.166,.166,lit(mint))
 const stops=[-1,1].map(d=>{
   const gate=group(p,d*.94,1.92,1.82)
   box(gate,-d*.47,0,0,.94,.2,.16,red)
   for(let k=0;k<3;k++)box(gate,-d*(.17+k*.28),0,.09,.11,.19,.05,cream,.01).rotation.z=-.32
   cyl(gate,0,0,0,.17,.26,metal).rotation.x=pi/2
   return gate
 })
 return (s,t)=>{
  const f=s.current
  ghost.tick(t,s.done&&s.winner==='B'?1:0);friend.tick(t,s.done&&s.winner==='A'?1:0)
  stops.forEach((m,i)=>m.rotation.z=(i?1:-1)*(f.pass?1.41:0))
  lenses.forEach(({pointer,light,beam,result},i)=>{
   let on=i?s.c.seal:s.c.seat
   pointer.rotation.z=on?0:-pi*.6
   if(s.hand===(i?'seal':'seat'))pointer.rotation.z+=T.MathUtils.clamp(-s.dx,-1.56,1.56)
   const same=i?f.v===(s.c.live?f.current:2):f.seat==='B12'
   beam.visible=on&&!!f.seat
   light.material=lit(on?same?mint:red:cream);beam.material=lit(same?colors[i]:red)
   result(on?(i?'V'+f.v:f.seat):'')
  })
  actual('有效 B12 V'+f.current)
  face(f.seat||'B12');ticks('V'+(f.v||1));live('V'+(s.c.live?f.current:2))
  axle.position.y=T.MathUtils.clamp((s.c.live?1.07:.8)-(s.hand==='live'?s.dy:0),.72,1.29);axle.rotation.z=s.c.live?-f.current:.45
  ticket.rotation.y=.29*(1-s.frac)
  ticket.position.y=2.28+sin(s.frac*pi)*.41
  lamp1.material=lit(f.ok===false?red:mint)
 }
}
function finale(p,hit,end=false){
 const bots=[],levers=[],rays=[],stars=[],halves=[],places=[],echoes=[]
 const panel=show(p,0,2.14,-2.39,6.25,3.31)
 const moon=group(p,0,2.33,1.9)
 cyl(moon,0,0,0,.84,.09,lit(cream),64).rotation.x=pi/2
 glow(moon,0,0,.17,4.17,0xffbb66,.74)
 for(const [x,y,r] of [[-.47,.21,.17],[-.31,.5,.084],[.29,-.43,.218],[.51,-.15,.092]])ball(moon,x,y,.071,r,r,.015,lit(0xffd37f))
 for(let j=0;j<2;j++){
  const d=j?1:-1,x=d*4.18
  const place=group(p)
  seat(place,0,.16,-.52,j?'B12':'A07',j?violet:red,1.17)
  prop(place,0,.51,.77,j?'B12':'A07','#fff3aa')
  places.push(place)
  bots.push(robot(p,x,1.14,.24,j,.79))
  const g=hit(group(p,d*2.58,.44,2.11),j?'R':'L')
  podium(g,0,-.22,0,1.04,colors[j])
  const h=group(g);cyl(h,0,.79,0,.125,1.59,metal)
  box(h,0,1.62,0,1.2,.48,.52,colors[j],.22)
  levers.push(h)
  const echo=group(g)
  box(echo,0,1.62,0,1.28,.54,.62,alpha(colors[j],.47),.22)
  cyl(echo,0,.79,0,.133,1.59,alpha(cream,.38))
  echo.rotation.x=1.1;echoes.push(echo)
  const r=lamp(p,d*2.35,.3,1,4.63,1.55,colors[j]);r.rotation.z=d*.71;rays.push(r)
  const m=ring(p,0,3,1.9,.87,.143,lit(cream),false,pi)
  m.rotation.z=-d*pi/2;halves.push(m)
 }
 for(let j=0;j<26;j++){
  const x=(j-12.5)*.48
  stars.push(ball(p,x,.34,3.51-.052*x*x,.127,.127,.127,lit(j%2?blue:orange)))
 }
 return(s,t)=>{
  let win=end||s.done
  moon.visible=win
  panel(t*1.27)
  bots.forEach((b,i)=>{
   const side=i?'R':'L'
   places[i].position.x=(i?1:-1)*(s.winner==='B'?-4.18:4.18)
   echoes[i].visible=!win&&s.c.ghost===side
   b.tick(t,win?1:0,.52)
   let pulled=win||s.current[side]
   levers[i].rotation.x=s.hand===side?T.MathUtils.clamp(s.dy+.08,-.34,1.1):pulled?1.1:-.34
   rays[i].visible=pulled
   const meeting=win||s.current.L&&s.current.R
   halves[i].position.x=(i?1:-1)*(meeting?0:1.37)
   halves[i].position.y=2.33
   halves[i].visible=win||s.c[side]>=0
  })
  stars.forEach((m,i)=>m.position.y=.35+Math.max(0,sin(i*1.47+t*4))*(win?.8:.1))
 }
}
function laboratory(p,hit){
 const controls=[],tags=[...new Set(requests.flat())]
 const groupColors=[blue,orange,violet]
 for(let i=0;i<3;i++){
  const x=(i-1)*4.16
  const stand=group(p,x,.18,0)
  podium(stand,0,.08,0,1.66,groupColors[i])
  const lens=group(stand,0,.23,-.36)
  // Microscope body, focus wheel, objective and glass slide.
  box(lens,0,.19,0,1.82,.32,1.34,cream,.11)
  tube(lens,[[-.66,.26,-.3],[-.92,1.7,-.3],[-.55,2.34,-.3],[.12,2.49,-.22]],.193,groupColors[i])
  box(lens,0,.99,0,1.24,.11,1.04,metal)
  box(lens,0,1.09,0,.79,.075,.51,lit(0x90f6ff))
  const barrel=group(lens,.19,2.36,-.09);barrel.rotation.z=-.22
  cyl(barrel,0,0,0,.32,1.15,cream)
  cyl(barrel,0,.78,0,.19,.48,ink)
  cyl(barrel,0,1,0,.26,.13,metal)
  cyl(barrel,0,-.72,0,.18,.36,ink)
  cyl(barrel,0,-.93,0,.13,.15,lit(mint))
  const wheel=hit(gear(lens,-.75,1.8,.03,.43),'key'+i)
  const m=hit(group(stand,0,.99,1.05),'key'+i)
  box(m,0,0,0,2.89,1.32,.51,ink,.16)
  const job=badge(m,tags,0,.28,.27,2.61,.52,'#142139','#f8eacc')
  const state=badge(m,['待命','已占','空闲','已预约','候补'],0,-.25,.27,1.71,.46,'#142139','#bcfaff')
  const key=hit(group(stand,0,.29,2.18),'key'+i)
  box(key,0,0,0,2.58,.25,.72,metal)
  const slider=box(key,0,.29,0,1.14,.6,.62,blue,.16)
  const light=glow(lens,0,1.31,0,1.83,0x90efff,.73)
  controls.push({slider,light,job,state,wheel})
 }
 return s=>controls.forEach(({slider,light,job,state,wheel},i)=>{
  const k=s.c.locks[i],f=s.current
  slider.position.x=T.MathUtils.clamp((k?1:-1)*.64+(s.hand==='key'+i?s.dx:0),-.64,.64)
  slider.material=surface(colors[k]);wheel.rotation.z=s.phase*.27+k*1.65
  light.visible=f.id===i
  job(requests[s.c.pattern][i]);state(f.out[i]!==null?f.out[i]?'已预约':'候补':f.read[i]===null?'待命':f.read[i]?'空闲':'已占')
 })
}
const stages=[intro,sale,bridge,pipes,glass,finale,(p,h)=>finale(p,h,true),laboratory]

