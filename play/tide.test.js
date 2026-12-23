import test from 'node:test'
import assert from 'node:assert/strict'
import {makeMap,judge,tideState,tideAction,evaluate} from './tide.js'
export function solution(map){
 const base=map.speeds.length,groups=[...new Set(map.wishes)]
 for(let key=0;key<base**groups.length;key++){
  const routes=map.wishes.map(w=>Math.floor(key/base**groups.indexOf(w))%base)
  if(map.inputs.every(x=>evaluate(map,routes,x).safe))return routes
 }
}
test('challenge seeds reproduce their traffic and have a feasible deadline',()=>{
 for(let round=0;round<3;round++)for(let seed=0;seed<35;seed++){
  const m=makeMap(seed,round)
  assert.deepEqual(m,makeMap(seed,round))
  assert.equal(m.wishes.length,round+4)
  assert.equal(m.speeds.length,round===0?2:3)
  assert.equal(m.inputs.length,90)
  const r=solution(m)
  assert.ok(r)
  const ok=judge(m,r)
  assert.equal(ok.passed,90)
  assert.equal(ok.trials.every(t=>t.seconds<=m.deadline),true)
  for(const t of ok.trials){
   assert.equal(t.jobs.length,m.wishes.length)
   assert.equal(t.jobs.filter(j=>j.ticket).length,new Set(m.wishes).size)
   for(const j of t.jobs){
    assert.ok(j.start>=j.arrive&&j.end>=j.confirm&&j.end>=j.start+m.speeds[j.lane])
    assert.ok(t.jobs.every(b=>b===j||b.lane!==j.lane||b.start>=j.end||j.start>=b.end))
   }
  }
  const serial=judge(m,r.map(()=>0))
  assert.ok(!serial.ok&&serial.worst.seconds>m.deadline)
  const split=r.slice()
  const i=m.wishes.findIndex((a,i)=>m.wishes.indexOf(a)!==i)
  split[i]=(r[i]+1)%m.speeds.length
  assert.ok(judge(m,split).conflicts>0)
 }
})
test('new replay keeps routes and never substitutes a passing trace',()=>{
 const s=tideState(2,222)
 tideAction(s,'dispatch')
 const first=s.report.replay
 tideAction(s,'replay')
 assert.notEqual(first.order,s.report.replay.order)
 assert.ok(!s.report.replay.safe)
 assert.equal(s.attempts,1)
 const old=s.report.passed
 tideAction(s,'dispatch')
 assert.equal(s.report.passed,old)
 tideAction(s,'route0','booth2');assert.equal(s.routes[0],2)
 tideAction(s,'route0');assert.equal(s.routes[0],0)
})
test('retry deduplicates a request without merging different people on one seat',()=>{
 const m=makeMap(38,1),r=solution(m)
 const test=evaluate(m,r,m.inputs[1])
 assert.equal(test.retries.length,5)
 assert.equal(test.jobs.length,5)
 assert.equal(test.jobs.filter(j=>!j.ticket).length,2)
})
