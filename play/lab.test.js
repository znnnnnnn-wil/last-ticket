import test from 'node:test'
import assert from 'node:assert/strict'
import {inspect,seats,rigTrials,crossScan,deliver,gateTrials,payTrials,doorTrials} from './lab.js'
import {arrivals,orders} from '../src/engine.js'

test('90 distinct arrival orders give every guest two turns',()=>{
 assert.equal(arrivals.length,90)
 assert.equal(new Set(arrivals).size,90)
 for(const order of arrivals)assert.equal([...order].sort().join(''),'AABBCC')
})
test('three seating charts × eight routes × ninety schedules',()=>{
 for(let offset=0;offset<3;offset++){
  const wishes=seats.map((_,i)=>seats[(i+offset)%3])
  for(let mask=0;mask<8;mask++){
   const routes=wishes.map((_,i)=>mask>>i&1)
   const [a,c]=routes.filter((_,i)=>wishes[i]==='C07')
   const serial=new Set(routes).size===1
   const report=inspect(routes,wishes)
   assert.equal(report.passed,serial?0:a===c?90:21)
   assert.equal(report.ok,!serial&&a===c)
   assert.equal(report.worst.seconds,serial?13:10)
   assert.equal(report.replay.safe,report.ok)
   for(const {jobs,seconds,conflict,safe} of report.trials){
    for(const j of jobs){
     assert.ok(j.start>=j.arrive && j.end>=j.confirm && j.end-j.start>=4)
     for(const h of jobs)if(h!==j&&h.lane===j.lane)assert.ok(h.end<=j.start||j.end<=h.start)
    }
    const valid=jobs.filter(j=>j.ticket).map(j=>j.seat).sort().join(',')
    assert.equal(valid,conflict?'C07,C07,D12':'C07,D12')
    assert.equal(safe,seconds<=10&&valid==='C07,D12')
   }
  }
 }
})
test('a shared ledger rejects the same pass across readers',()=>{
 assert.deepEqual(crossScan(false).map(x=>x.count),[4,4,5,5])
 assert.deepEqual(crossScan(true).map(x=>x.count),[4,4,4,4])
})
test('stopping retries helps when an acknowledgment is lost but loses a missing bill',()=>{
 assert.deepEqual(deliver(false).map(x=>x.paid),[1,0])
 assert.deepEqual(deliver(true).map(x=>x.paid),[2,1])
})
test('both consistent acquisition orders work for all six schedules',()=>{
 assert.equal(orders.length,6)
 for(const p of [[0,1],[1,0],[0,0],[1,1]]){
  const runs=rigTrials(p)
  assert.equal(runs.filter(x=>x.blocked).length,p[0]===p[1]?0:4)
 }
})

test('same reader twice is insufficient evidence for a shared ledger',()=>{
 assert.deepEqual(gateTrials(false).filter(t=>t.ok).map(t=>t.route),['蓝蓝','橙橙'])
 assert.equal(gateTrials(true).filter(t=>t.ok).length,4)
})
test('only a shared stamp with retries pays exactly one coin in all loss cases',()=>{
 for(const stamp of [0,1,2])for(const backup of [true,false]){
  const cases=payTrials(stamp,backup)
  assert.equal(cases.every(t=>t.ok),stamp===2&&backup)
  assert.equal(cases[2].paid,Number(backup))
  if(stamp===1&&backup)assert.equal(cases[3].paid,11)
 }
})
test('evicting an old pass does not admit its replacement until sync',()=>{
 assert.deepEqual(doorTrials(2,1).map(t=>t.ok),[true,true,false,false])
 assert.deepEqual(doorTrials(2,0).map(t=>t.ok),[true,true,true,false])
 assert.deepEqual(doorTrials(2,2).map(t=>t.ok),[true,true,true,true])
})
