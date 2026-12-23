// Original short seaside loop, layered as the stage comes back to life.
let ctx,master,enabled=false,index=0,next=0,part=0,running=true
const scale=[62,66,69,74,71,69,66,64,62,64,66,69,76,74,69,66,59,62,66,69,71,66,64,62,57,61,64,69,73,69,64,61]
const hz=n=>440*Math.pow(2,(n-69)/12)
function note(freq,start,duration,gain,type='sine',end=null,pan=0){
 if(!enabled||!ctx)return
 const sound=ctx.createOscillator(),amp=ctx.createGain()
 sound.type=type;sound.frequency.setValueAtTime(freq,start)
 if(end)sound.frequency.exponentialRampToValueAtTime(end,start+duration)
 amp.gain.setValueAtTime(.0001,start);amp.gain.exponentialRampToValueAtTime(gain,start+.012)
 amp.gain.exponentialRampToValueAtTime(.0001,start+duration)
 sound.connect(amp)
 if(pan&&ctx.createStereoPanner){
  const channel=ctx.createStereoPanner()
  channel.pan.value=pan; amp.connect(channel).connect(master)
 }else amp.connect(master)
 sound.start(start);sound.stop(start+duration+.04)
}
export function audio(v){
 if(v&&!ctx){
   try{ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);master.gain.value=.43}
   catch{return false}
 }
 enabled=v
 if(ctx){if(v){ctx.resume().catch(()=>{});next=ctx.currentTime+.04}else ctx.suspend().catch(()=>{})}
 return enabled
}
export function fx(name){
 if(!enabled)return
 let time=ctx.currentTime
 if(name==='win') [62,66,69,74,81].forEach((v,i)=>note(hz(v),time+.105*i,.78,.17))
 else if(name==='left'||name==='right'){
  const right=name==='right'
  const phrase=right?[74,78,81,86]:[50,57,62,66]
  phrase.forEach((v,i)=>note(hz(v),time+i*.148,.57,.17,right?'sine':'triangle',null,right?.9:-.9))
 }
 else if(name==='coin'){
  note(1210,time,.31,.13);note(1910,time+.068,.39,.075)
 }
 else if(name==='clip'){
  note(350,time,.069,.15,'triangle',84);note(611,time+.076,.066,.12,'triangle',170)
 }
 else if(name==='error')note(192,time,.26,.2,'triangle',71)
 else if(name==='back')note(520,time,.19,.135,'sine',210)
 else note(name==='lever'?540:735,time,.102,.105,'triangle',name==='lever'?190:455)
}
export function music(level,on){part=level;running=on}
setInterval(()=>{
 if(!enabled||!running||document.hidden)return
 if(next<ctx.currentTime)next=ctx.currentTime+.03
 while(next<ctx.currentTime+.1){
  const i=index%32,k=i%8,root=[38,43,35,33][Math.floor(i/8)]
  if(k!==1&&k!==6)note(hz(scale[i]),next,.9,.092)
  if(part>=2&&k%4===0)note(125,next,.24,.25,'sine',42)
  if(part>=3&&k%2===0)note(hz(root+(k===6?7:0)),next,.49,.19,'triangle')
  if(part>=4&&k===0)[12,19,28].forEach(n=>note(hz(root+n),next,1.82,.06))
  if(part>=6&&k%2===1)note(hz(scale[i]+12),next,.44,.08)
  index++;next+=.267
 }
},50)
