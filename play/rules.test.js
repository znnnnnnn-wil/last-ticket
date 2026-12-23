import test from 'node:test'
import assert from 'node:assert/strict'
import {model} from './rules.js'
const runs=model()
test('two entrances handle all four guests within two waves',()=>{
 assert.deepEqual(runs.queue0.remaining,[2,3])
 assert.deepEqual(runs.queue1.remaining,[])
 assert.deepEqual(runs.queue1.frames.flat(),[0,1,2,3])
})
test('punch and ledger reject repeated events after the first',()=>{
 assert.deepEqual(runs.ticket1.map(r=>r.admit),[true,false,false,false])
 assert.deepEqual(runs.ticket0.map(r=>r.admit),[true,true])
 assert.deepEqual([0,1,2].map(k=>runs['refund'+k].at(-1).balance),[2,2,2])
 assert.deepEqual(runs.refund2.map(r=>r.pay),[true,...Array(10).fill(false),true])
 assert.equal(runs.refund2.at(-2).balance,1)
 assert.equal(runs.refund2.at(-1).bill,'038')
})
test('only a stamp after the copier sees both slips with the same refund ID',()=>{
 for(const [place,expected] of [[0,[false,false]],[1,[true,false]],[2,[true,true]]]){
  const entries=runs['refund'+place].slice(0,2)
  assert.deepEqual(entries.map(r=>r.origin),['counter','copier'])
  assert.deepEqual(entries.map(r=>r.bill),['037','037'])
  assert.deepEqual(entries.map(r=>r.checked),expected)
  assert.deepEqual(entries.map(r=>r.balance),[1,place===2?1:2])
 }
})
test('reconnecting does not overwrite a stale cache, eviction fails closed until sync',()=>{
 assert.deepEqual(runs.cache.map(x=>[x.online,x.old,x.fresh]),[
  [false,true,false],[true,true,false],[true,false,false],[true,false,true]])
})
test('either order works when shared, opposed orders block, yielding rescues this run only',()=>{
 for(const key of ['rig01','rig10']){
  assert.equal(runs[key].blocked,true)
  assert.deepEqual(runs[key].frames.at(-1).done,[false,false])
 }
 for(const key of ['rig00','rig11','yield0','yield1']){
  const {blocked,frames}=runs[key]
  assert.equal(blocked,false)
  assert.deepEqual(frames.at(-1),{owners:[-1,-1],done:[true,true]})
  for(const side of [0,1]){
   const i=frames.findIndex(f=>f.done[side])
   assert.deepEqual(frames[i-1].owners,[side,side])
  }
 }
 assert.deepEqual(runs.yield0.frames[2].owners,[1,1])
 assert.deepEqual(runs.yield1.frames[2].owners,[0,0])
})
test('Java event table and offline results agree',{skip:!process.env.GAME},async()=>{
 const r=await fetch(new URL('/stage/festival',process.env.GAME))
 assert.ok(r.ok);assert.deepEqual(await r.json(),runs)
})
