const path=require('path'),assert=require('assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../../frontend')]}))
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const mobile=process.argv.includes('phone')
const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1275,height:process.argv.includes('wide')?577:701},hasTouch:mobile})
const errors=[]
p.on('pageerror',e=>{console.error(e.stack);errors.push(e)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
p.setDefaultTimeout(60000)
const prefix=mobile?'m-':process.argv.includes('wide')?'w-':'f-'
const shot=async n=>{await p.screenshot({path:'test-output/v8/'+prefix+n+'.png'});console.log(n,await p.locator(n.startsWith('principle')?'#why':'#tip').textContent())}
const click=async id=>{const el=p.locator('#'+id);await el.waitFor();await el[mobile?'tap':'click']({force:true})}
const wait=(level,k,result)=>p.waitForSelector('body[data-level="'+level+'"][data-beat="'+k+'"]'+(result?'[data-result="'+result+'"]':''),{state:'attached'})
const feedbackLong=part=>p.waitForFunction(t=>document.querySelector('#tip').textContent.includes(t),part)
const feedback=part=>p.waitForFunction(t=>document.querySelector('#tip').textContent.includes(t),part,{timeout:5000})
const drag=async(a,b)=>{
 a='obj-'+a;b='obj-'+b
 if(mobile){await click(a);await click(b);return}
 const pos=async k=>{await p.locator('#'+k).waitFor();const r=await p.locator('#'+k).boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
 await p.mouse.move(...await pos(a));await p.mouse.down()
 await p.mouse.move(...await pos(b),{steps:7});await p.mouse.up()
}
async function reveal(level){
 await p.locator('#skip').waitFor()
 await p.waitForFunction(n=>document.querySelector('#principle').textContent.includes(n),['','互斥锁','并行处理','幂等性','缓存一致性','死锁','按座位'][level])
 await shot('principle'+level)
 if(!process.argv.includes('watch'))await click('skip')
 else {
  const last=level===4||level===2?4:3
  for(let i=2;i<=last;i++){
   await p.waitForFunction(i=>document.querySelector('#clipNumber').textContent.includes(i+' /'),i)
   await shot('principle'+level+'-'+i)
  }
 }
 await p.locator('#explain').waitFor()
 if(level===4||process.argv.includes('watch')){
  await click('explain');await p.locator('#skip').waitFor();await click('skip')
 }
}
try{
const alt=process.argv.includes('alt')
const study=process.argv.includes('study')
const finale=process.argv.includes('finale')
const full=process.argv.includes('full')
const swap=process.argv.includes('swap')
const show=process.argv.includes('show')
await p.goto((process.env.GAME||'http://127.0.0.1:18772/')+(study?'?study=1':'')+(finale?'#finale':show?'#show':swap?'#swap':full?'':'#pier'))
await click('enter')
if(!finale){
if(!show){
if(!swap){
if(full){
 await p.waitForSelector('body[data-phase="freeze"]',{state:'attached'})
 await click('toggle')
 await click('turn');await p.locator('#slot2').waitFor();await shot('sockets');await click('slot2')
 await p.waitForSelector('body[data-phase="win"]',{state:'attached'})
 await reveal(1);await click('next')
}
await wait(2,0);await shot('queue')
if(alt||process.argv.includes('fast'))await click('fast')
await wait(2,0,'rest');await shot('closed')
assert.match(await p.locator('#story').innerText(),/检票结束.*2 人/)
await drag('rope','post')
await feedbackLong('多记了一次');await shot('five')
await wait(2,2,'rest');await shot('punch')
await drag('punch',alt?'scan':'belt');await wait(2,4,'rest');await shot('two-gates');if(alt){await drag('copyPass','blueGate');await wait(2,6);await feedbackLong('同一台机器');await shot('same');await wait(2,4,'rest')}
await drag('wire','sync');await wait(2,5,'won');await reveal(2);await shot('stamped')
await click('next');await wait(3,0);await shot('bank')
await wait(3,0,'rest');await shot('routes')
if(alt){
 await click('obj-copier');await wait(3,5,'rest');await shot('lost')
 await drag('seal','pad1');await wait(3,1,'rest')
 await click('obj-fan');await wait(3,3);await feedbackLong('海鸥');await shot('gull')
 await wait(3,3,'rest');await shot('again')
}
if(!alt){await drag('seal','pad1');await wait(3,1,'rest')}
await shot('wrong')
assert.match(await p.locator('#story').innerText(),/绕过了左边的章/)
assert.match(await p.locator('#tip').innerText(),/补发单/)
if(mobile)await drag('seal','pad2')
else await click('obj-pad2')
await feedbackLong('每份补发');await shot('rush')
await feedbackLong('原单没到');await shot('lost-038');await feedbackLong('038 是新单');await shot('two-bills')
await wait(3,4,'won');await reveal(3);await shot('paid')
assert.match(await p.locator('#tip').innerText(),/领到新 B12/)
await click('next')
}
await wait(4,0);await shot('old')
await wait(4,0,'rest');await shot('offline')
if(alt){
 await drag('master','reader');await feedback('线断了');await drag('guest','leftDoor');await wait(4,4);await shot('detour')
 await wait(4,5);await p.waitForTimeout(1050);await shot('clash')
 await wait(4,6);await shot('rewind')
 await wait(4,0,'rest');await shot('rewound')
}
await drag('plug','socket');await wait(4,1,'rest');await shot('linked')
await drag('valid','bin');await wait(4,1,'rest')
await feedback('保留')
if(!alt){
await drag('stale','bin');await wait(4,2,'rest');await shot('empty');await click('obj-probeDoor');await wait(4,7);await shot('no-record');await wait(4,2,'rest')
await drag('master','otherReader');await wait(4,2,'rest')
await feedback('左闸已有')
}
await drag('master','reader');await wait(4,3);await shot('copy')
await wait(4,3,'won');await reveal(4);await shot('new')
assert.match(await p.locator('#story').innerText(),/都只认新票/)
await click('next')
if(process.argv.includes('middle')){
 await wait(5,0)
 assert.deepEqual(errors,[])
 console.log('middle passed',await p.locator('body').getAttribute('data-festival'))
 return
}
}
await wait(5,0,'rest');await shot('blocked')
if(swap){
 await click('toggle');await wait(5,0,'play');await wait(5,0,'rest')
}
await drag(mobile?'give1':'give0',mobile?'robot0':'robot1')
await wait(5,1);await shot('yield')
for(const [phase,title] of [['success',/抢修成功/],['countdown',/正式演出/],['stalled',/又卡住/]]){
 await p.locator('#story[data-rig="'+phase+'"]').waitFor()
 assert.match(await p.locator('#story').innerText(),title)
 assert.equal(await p.locator('#props button:visible').count(),0)
 assert.equal(await p.locator('#end').isVisible(),false)
 await shot(phase)
}
await wait(5,2,'rest');await shot('orders')
assert.match(await p.locator('#tip').innerText(),/换顺序/)
await click('obj-startRig');await wait(5,3);await wait(5,2,'rest')
await click(mobile?'obj-order0':'obj-order1');await wait(5,2,'rest');await shot('fixed')
assert.match(await p.locator('#story').innerText(),mobile?/都先拿芯片/:/都先拿电源/)
await click('obj-startRig');await wait(5,3)
await wait(5,4,'won');await reveal(5);await shot('ready')
await click('next')
}
await wait(6,0,'rest');await shot('map')
if(finale){
 await click('dispatch');await wait(6,1,'rest');await shot('slow')
 assert.match(await p.locator('#tip').innerText(),/13 秒/)
 await click('obj-route2');await wait(6,0,'rest')
 await click('dispatch');await wait(6,1,'rest');await shot('collision')
 assert.match(await p.locator('#story').innerText(),/21 \/ 90/)
 await click('obj-route2');await wait(6,0,'rest')
}
if(mobile)await click('obj-route1')
else await drag('route1','booth1')
await wait(6,0,'rest');await shot('split')
await click('dispatch')
await wait(6,1);await feedbackLong('最慢的一次');await shot('work')
await wait(6,2);await feedbackLong('两个座位');await p.waitForSelector('body[data-level="6"][data-beat="2"]',{state:'attached'})
await p.waitForFunction(()=>Number(document.querySelector('#stamp').textContent.slice(2))>=2.55)
await shot('stars')
await wait(6,3,'won');await reveal(6);await shot('end')
const file=p.waitForEvent('download');await click('gift');await (await file).saveAs('test-output/v8/'+prefix+'ticket.png')
console.log('model',await p.locator('body').getAttribute('data-festival'))
if(study){
 const save=p.waitForEvent('download')
 await click('exportStudy')
 const data=JSON.parse(require('fs').readFileSync(await (await save).path(),'utf8'))
 assert.deepEqual(data.events.filter(e=>e.type==='trial').map(e=>e.passed),finale?[0,21,90]:[90])
 assert.ok(data.events.some(e=>e.type==='win'&&e.level===6))
 await click('retry');await wait(7,0,'rest')
 assert.equal(await p.locator('#props button:visible').count(),4)
 console.log('study export and challenge entry passed')
}
await click(study?'restart':'again');await p.waitForSelector('body[data-phase="intro"]',{state:'attached'})
assert.deepEqual(errors,[])
}catch(e){await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
