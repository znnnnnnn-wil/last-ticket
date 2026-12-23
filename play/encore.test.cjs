const path=require('path'),assert=require('assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../../frontend')]}))
;(async()=>{
const {makeMap,judge}=await import('./tide.js')
const phone=process.argv.includes('phone')
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:688},hasTouch:phone})
const errors=[]
p.on('pageerror',e=>{console.log(e.stack);errors.push(e)})
const shot=async n=>{await p.screenshot({path:'test-output/v8/'+(phone?'p-':'d-')+n+'.png'});console.log(n,await p.locator('#story').textContent())}
const click=async id=>p.locator('#'+id)[phone?'tap':'click']({timeout:10000})
const wait=async(k,result)=>p.waitForSelector('body[data-level="7"][data-beat="'+k+'"][data-result="'+result+'"]',{state:'attached',timeout:45000})
try{
 const seed=512,round=phone?2:0,map=makeMap(seed,round),base=map.speeds.length
 const url=process.env.GAME||'http://127.0.0.1:18772/'
 await p.goto(url)
 await p.locator('#challenge').waitFor()
 await shot('intro')
 await click('challenge');await wait(0,'rest')
 assert.equal(await p.locator('#props button:visible').count(),4)
 await p.goto(url+'?seed='+seed+'&round='+(round+1)+'#challenge')
 await click('enter');await wait(0,'rest');await shot('challenge')
 await click('dispatch');await wait(1,'play');await click('fast')
 await wait(1,'rest');await shot('late')
 await click('another');await wait(1,'play');await wait(1,'rest')
 const double=map.wishes.findIndex((v,i)=>map.wishes.indexOf(v)!==i)
 const change=async(i,l)=>{
  if(phone)await click('obj-route'+i)
  else{
   const pos=async id=>{const r=await p.locator('#obj-'+id).boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
   await p.mouse.move(...await pos('route'+i));await p.mouse.down()
   await p.locator('#obj-booth'+l).waitFor({timeout:7000})
   await p.mouse.move(...await pos('booth'+l),{steps:5});await p.mouse.up()
  }
  await wait(0,'rest')
 }
 await change(double,1)
 await click('dispatch');await wait(1,'play');await wait(1,'rest');await shot('conflict')
 assert.match(await p.locator('#story').textContent(),/卖重/)
 const ids=[...new Set(map.wishes)]
 let solution
 for(let k=0;k<base**ids.length;k++){
  const routes=map.wishes.map(w=>Math.floor(k/base**ids.indexOf(w))%base)
  if(judge(map,routes).ok){solution=routes;break}
 }
 for(const [i,lane] of solution.entries()){
  let old=i===double?1:0
  while(lane!==old){old=(old+1)%base;await change(i,old)}
 }
 await shot('solve')
 await click('dispatch');await wait(1,'play');await wait(1,'won');await shot('won')
 await click('revisit');await wait(1,'play');await wait(1,'won')
 await click('retry');await wait(0,'rest');await shot('next')
 assert.equal(await p.locator('#props button:visible').count(),4+(round+1)%3)
 await click('restart');await p.locator('[data-phase="intro"]').waitFor({state:'attached'})
 assert.deepEqual(errors,[])
}catch(e){await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
