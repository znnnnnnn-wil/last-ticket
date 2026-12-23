import {pi,sin,blue,orange,cream,gold,ink,mint,red,violet,colors,group,lit,box,cyl,ball,rod,text,badge,robot,seat,ticketCard,glow,mix} from '../src/world.js'
import {plate,pier,view,tween,fire} from './scenery.js'

// The same chair and the same two passes appear in the handoff and the
// optional left-gate incident. All positions are sampled, including on rewind.
export function seatStory(root,winner,conflict=false){
 const water=pier(root,2),burst=fire(root),friend=1-winner
 const name=friend?'阿橙':'小蓝'
 const chair=seat(root,0,0,-.24,'B12',violet,1.25)
 const marquee=group(root,0,3.75,-1.79)
 box(marquee,0,0,0,5.1,1.03,.38,ink,.17)
 const sign=badge(marquee,['B12 已退票','B12 空出来了','候补成功！','一座两票！'],0,0,.205,4.73,.77,'#132742','#efffc2')
 for(const side of [-1,1])for(let i=0;i<3;i++)
  ball(marquee,side*(2.77+i*.29),0,0,.093,.093,.093,lit(i===1?gold:mint))
 const friendBot=robot(root,-3.05,0,.5,friend,.96)
 const other=robot(root,3.05,0,.5,winner,1)
 if(conflict){
  box(other.head,0,.64,0,1.42,.36,1.14,red,.16)
  box(other.head,0,.56,.63,1.26,.1,.49,red,.04)
 }
 const stub=ticketCard(other.p,.87,1.12,.99,conflict?'B12':'A07',winner,-.13)
 if(conflict)plate(stub,0,.54,.094,'已退票',1.23,.36,'#c53244','#fff3d8')
 const number=ticketCard(friendBot.p,-.92,1.12,.99,'01',friend,.12)
 plate(number,0,.54,.106,'候补',1.21,.37,'#293d61','#ffed92')
 const fresh=ticketCard(root,0,0,0,'B12',friend,.12)
 plate(fresh,0,.54,.106,'新票',1.21,.37,'#84edff','#122241')
 const beam=glow(chair,0,1.68,.23,4.1,mint,.66)
 const sold=plate(chair,0,1.24,.54,'已退票',1.42,.49,'#a02641','#fff6d9')
 return (s,cam,aspect,t)=>{
  view(cam,aspect,1.79,.43,5.57,12)
  water(s.age)
  const jump=tween(t,1.18,2.77),crash=tween(t,.19,1.44),surprise=conflict&&t>1.35
  const spread=conflict?4.49-3.06*crash+.46*tween(t,1.39,1.89):3.05
  sign(conflict?'一座两票！':t<.72?'B12 已退票':t<1.96?'B12 空出来了':'候补成功！')
  burst(s.age,!conflict&&t>2.61)
  sold.visible=!conflict&&t<.72;beam.visible=!conflict&&t>=.72
  number.visible=!conflict&&t<1.85
  number.scale.setScalar(1-tween(t,1.22,1.85))
  number.rotation.z=.12+.12*sin(t*24)
  for(const [i,b] of [friendBot,other].entries()){
   const dir=i?1:-1
   b.p.position.x=dir*spread
   b.p.position.y=conflict?.18*Math.abs(sin(t*11))*(1-crash):0
   b.tick(s.age,conflict?0:i?.57:jump,.26)
   b.body.rotation.y=-dir*.34
   b.head.rotation.z+=surprise?-.32*dir:0
   if(!conflict&&i)b.arms[0].rotation.z=-2.4+.4*sin(s.age*6)
  }
  const f=conflict?1:jump
  fresh.visible=f>0;fresh.scale.setScalar(f*(1+.48*sin(f*pi)))
  fresh.position.set(mix(0,-spread-.89,f),1.18+1.35*sin(pi*f)+friendBot.body.position.y,1.51)
  fresh.rotation.z=.13+.94*sin(pi*f)
  const line=conflict?'左闸放了新票，右闸还放旧票。得修好右闸！':t<1.9?name+'排在候补第一位。':name+'领到新 B12 了！去检票吧。'
  return {title:conflict?'又有两个人抢同一个座位！':t<1.9?'退款成功，B12 空出来了！':name+'候补成功！',line,items:[],hint:line,still:true}
 }
}

export function gull(parent){
 const g=group(parent)
 ball(g,0,0,0,.62,.27,.27,cream)
 ball(g,-.41,.17,0,.31,.28,.27,cream)
 ball(g,-.5,.23,.25,.052,.067,.031,ink)
 cyl(g,-.81,.106,0,.141,.36,orange,10,.01).rotation.z=pi/2
 const wings=[-1,1].map(side=>{
  const w=group(g)
  ball(w,.12,.02,side*.52,.34,.083,.65,cream)
  ball(w,.26,.06,side*1.09,.19,.06,.33,metalGrey)
  return w
 })
 return {g,flap(t){wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(.62*sin(12*t)-.31))}}
}
const metalGrey=0x435779
