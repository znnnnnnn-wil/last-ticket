import {T,pi,tau,sin,cos,blue,orange,cream,gold,ink,metal,dark,mint,red,violet,colors,mix,smooth,hash,vec,group,lit,alpha,shape,box,cyl,ball,ring,rod,tube,text,badge,shadow,gear,robot,seat,ticketCard,lamp,iconLight,glow,harbor} from '../src/world.js'
import {plate,pier,view,dock,tween,carry,tap,toolPos,fire,coin} from './scenery.js'
import {trace} from './rules.js'

export function stageShow(root,winner){
 const water=pier(root,2),burst=fire(root)
 const deck=group(root)
 box(deck,0,2.46,-3.73,8.86,4.49,.63,ink,.34)
 box(deck,0,2.46,-3.37,8.34,4.02,.19,dark,.28)
 const sign=badge(deck,['SEA  LIVE','ON  AIR'],0,3.54,-3.22,6.12,1.27,'#091426','#fff3ad')
 const bands=Array.from({length:38},(_,i)=>box(deck,i*.204-3.79,1.63,-3.23,.119,1,.11,lit([blue,violet,red,gold,mint][i%5])))
 const sides=[]
 for(let i=0;i<2;i++){
  const s=i?1:-1,x=s*3.46,c=colors[i]
  const bank=group(root,s*4.61,0,-3.48)
  for(let j=0;j<3;j++){
   box(bank,0,.83+j*1.41,0,1.16,1.29,1.17,ink,.126)
   cyl(bank,0,.83+j*1.41,.638,.47,.173,dark).rotation.x=pi/2
   ring(bank,0,.83+j*1.41,.739,.42,.034,metal)
   cyl(bank,0,.83+j*1.41,.733,.17,.06,metal).rotation.x=pi/2
  }
  const beam=group(root,x,4.13,-2.91)
  lamp(beam,0,-4.2,0,4.2,1.44,c)
  glow(beam,0,0,0,2.61,c,.79)
  const b=robot(root,s*1.33,0,1.45,i,.88)
  const row=seat(root,s*1.33,0,.24,i===winner?'A07':'B12',i===winner?red:violet,1.04)
  const wand=group(b.arms[i],0,-.63,.21)
  cyl(wand,0,-.39,0,.064,.91,lit(c))
  glow(wand,0,-.81,0,1.34,c,.7)
  sides.push({b,beam,wand})
 }
 return (s,cam,aspect)=>{
  const {t}=s,won=t>=2.8
  water(s.age);burst(s.age,true)
  view(cam,aspect,1.92,.41,5.61,12.68)
  sign('ON  AIR')
  bands.forEach((m,i)=>{m.scale.y=1.71*(.59+.41*sin(i*.72+s.age*6))})
  sides.forEach(({beam,b,wand},i)=>{
   beam.rotation.z=sin(s.age*2+i)*.48
   b.tick(s.age,.81,.1)
   b.arms[i].rotation.z=(i?1:-1)*(2.82+.38*sin(s.age*4))
   const sit=tween(t,.7,1.72)
   b.p.position.y=.66*sit;b.p.position.z=1.45-.67*sit
  })
  return {title:'灯光就位，音乐响起！',line:'小蓝和阿橙，终于赶上了开场。',items:[],limit:2.8,won,still:true}
 }
}

export function souvenir(canvas,winner,report){
 const c=document.createElement('canvas');c.width=1400;c.height=1010
 const ctx=c.getContext('2d')
 ctx.fillStyle='#0e1933';ctx.fillRect(0,0,1400,1010)
 const f=Math.min(canvas.width/1400,canvas.height/680)
 ctx.save();ctx.beginPath();ctx.rect(0,0,1400,680);ctx.clip()
 ctx.drawImage(canvas,0,0,canvas.width,canvas.height,(1400-canvas.width/f)/2,(680-canvas.height/f)/2,canvas.width/f,canvas.height/f)
 ctx.restore()
 const label=(t,x,y,font,color)=>{ctx.fillStyle=color;ctx.font=font+' "Microsoft YaHei",sans-serif';ctx.fillText(t,x,y)}
 for(let i=0;i<2;i++){
  const x=49+i*662
  ctx.fillStyle=i?'#ffc78c':'#8adeff';ctx.beginPath();ctx.roundRect(x,701,633,242,28);ctx.fill()
  label('SEA LIVE   /   海风音乐节',x+34,764,'bold 23px','#102642')
  label(i?'阿橙':'小蓝',x+34,868,'bold 65px','#112343')
  label(i===winner?'A07':'B12',x+352,891,'bold 105px','#102642')
  label('最后一张票   ·   纪念票根',x+36,914,'bold 21px','#264664')
  for(let j=0;j<35;j++)ctx.fillRect(x+365+j*6,738,j%2?4:2,38)
 }
 if(report?.ok){
  const groups=[0,1].map(i=>[...new Set(report.worst.jobs.filter(j=>j.lane===i).map(j=>j.seat))].join(' '))
  label('终章   /   蓝站 '+groups[0]+'     橙站 '+groups[1]+'      ·      '+report.passed+' / 90 通过      ·      最慢 '+report.worst.seconds+' 秒',54,986,'bold 24px','#c4edff')
 }
 const a=document.createElement('a');a.download='海风音乐节-双人纪念票.png';a.href=c.toDataURL();a.click()
}
