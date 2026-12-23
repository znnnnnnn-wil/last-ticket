import test from 'node:test'
import assert from 'node:assert/strict'
import {locks,scan,payments,invoices,versionTrace,fixed,stress,compare,finalReport,refundCase} from './experiments.js'
import {rigTrials} from './lab.js'
import {makeMap,judge} from './tide.js'
import {readFileSync} from 'node:fs'
const count=rows=>rows.filter(v=>v.ok).length
test('六组输入 · 两种正确的临界区',()=>{
 assert.deepEqual([0,1,2,3].map(i=>count(locks(i))),[2,2,6,6])
 assert.deepEqual([count(scan(false)),count(scan(true)),count(scan(true,true))],[2,6,6])
 assert.deepEqual([0,1,2,3].map(i=>rigTrials([i>>1,i%2]).filter(t=>t.complete).length),[6,2,2,6])
 const trace=rigTrials([0,0])[2]
 assert.equal(trace.order,'ABBA')
 assert.deepEqual(trace.events.at(-1).owners,[-1,-1])
 assert.equal(trace.events.filter(e=>e.verb==='完工归还').length,2)
})
test('重复、迟到、失联、异座',()=>{
 assert.deepEqual(['msg','amount','bill'].map(k=>payments(k,invoices('R17','R18',8)).at(-1).sum),[24,8,16])
 for(let i=0;i<6;i++)assert.equal(refundCase(i,'bill').ok,true)
 assert.equal(refundCase(2,'bill',false).ok,false)
 assert.equal(refundCase(4,'amount').ok,false)
 assert.equal(versionTrace(true,[2,0,1]).at(-1).stale,false)
 assert.deepEqual(versionTrace(true).map(e=>e.local),[2,2,2,3,3])
 assert.deepEqual(versionTrace(true,[2,0,1,{seat:'B13',v:4},2]).map(e=>e.local),[2,0,0,0,2])
})
test('全量交错 · 八条路线与镜像',()=>{
 const expected=[[0,0,90,13],[21,69,0,10],[90,0,0,10],[21,69,0,10]]
 for(let i=0;i<8;i++){
  const r=finalReport([i>>2,i>>1&1,i&1])
  assert.deepEqual([r.passed,r.conflicts,r.late,r.worst.seconds],expected[Math.min(i,7-i)])
  const abc=r.trials.find(t=>t.order==='ABCABC')
  assert.equal(abc.seconds,[12,8,8,9,9,8,8,12][i])
  for(const t of r.trials){
   assert.equal(t.jobs.length,3)
   for(const j of t.jobs){
    assert.equal(j.baseEnd,j.start+4)
    assert.equal(j.end,Math.max(j.baseEnd,j.confirm))
    assert.equal(j.ticket,!t.jobs.some(k=>k.seat===j.seat&&k.end<=j.start&&k.ticket))
   }
  }
  assert.equal(new Set(r.trials.map(x=>x.order)).size,90)
 }
})
test('固定快照与独立压力输入',()=>{
 const m=fixed()
 assert.deepEqual(m,JSON.parse(readFileSync(new URL('fixed.json',import.meta.url),'utf8')))
 const a=judge(m,[1,1,0,0]),b=judge(m,[0,0,1,1])
 assert.deepEqual([a.passed,b.passed,a.trials[67].seconds,b.trials[67].seconds],[89,90,13,12])
 assert.match(compare(a.trials[67],b.trials[67]),/F08.*9.*4.*3/)
 for(let i=0;i<=3;i++)for(let j=1;j<=6;j++){
  const r=stress(m,i,j)
  assert.equal(r.capacity[0]+r.capacity[1]>=4,r.feasible.length>0)
 }
 assert.equal(stress(m,3,6).feasible.length,0)
 for(let x of ['later','faster','add'])assert.ok(stress(m,3,6,x).passed.length)
 for(const change of ['later','faster'])assert.equal(stress(m,3,6,change).passed.length,2)
 assert.equal(m.inputs.length,90)
})
test('200 个四人种子 + 五六人各 20 局 · 独立寻找见证',()=>{
 for(let n=0;n<3;n++)for(let i=0;i<(n?20:200);i++){
  const m=makeMap(i,n),k=m.speeds.length
  let ok=false
  const seats=[...new Set(m.wishes)]
  for(let z=0;z<k**seats.length&&!ok;z++){
   const routes=m.wishes.map(s=>Math.floor(z/k**seats.indexOf(s))%k)
   const r=judge(m,routes)
   ok=r.ok
   assert.equal(r.trials[1].retries.length,n+4)
   assert.equal(r.trials[89].jobs.length,n+4)
  }
  assert.ok(ok)
 }
})
