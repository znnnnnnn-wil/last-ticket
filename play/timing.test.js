import test from 'node:test'
import assert from 'node:assert/strict'
import {schedule,hold,passes} from './timing.js'
import {ticket,orders} from '../src/engine.js'

test('only the full path prevents duplicate tickets for every arrival order',()=>{
 assert.deepEqual([0,1,2].map(passes),[false,false,true])
 for(const side of [0,1]){
  for(const gate of [0,1,2]){
   const run=schedule(gate,side)
   assert.equal(run.success,gate===2)
   assert.equal(run.first,side)
   const a=run.jobs[side],b=run.jobs[1-side]
   assert.equal(a.ok,true)
   assert.equal(b.ok,gate!==2)
   assert.equal(a.print<b.scan,gate===2)
   if(gate===2)assert.equal(run.at(a.print)[1-side],1.1)
   if(gate===1)assert.equal(run.at(a.print)[1-side],185/60)
  }
 }
})

test('grabbing a machine preserves completed action and releases from its current location',()=>{
 for(const gate of [0,1,2]){
  const base=schedule(gate,0)
  const delayed=hold(base,0,.21,4)
  assert.equal(delayed.first,1)
  assert.equal(delayed.success,true)
  assert.equal(delayed.at(4)[0],base.at(.21)[0])
  assert.ok(delayed.at(4)[1]>3)
  assert.ok(delayed.at(4.5)[0]>base.at(.21)[0])
  for(const side of [0,1]){
   for(let k=0;k<60;k++){
    const t=k/10,r=hold(base,side,t,2)
    assert.deepEqual(r.at(t),base.at(t))
    for(const j of r.jobs)assert.ok(j.print>j.scan)
    for(let i=0;i<2;i++){
     if(base.jobs[i].scan<t)assert.equal(r.jobs[i].free,base.jobs[i].free)
     if(base.jobs[i].print<t)assert.equal(r.jobs[i].ok,base.jobs[i].ok)
    }
    if(gate===2)assert.ok(r.success)
   }
  }
 }
})
test('compare Java and offline results across all 18 schedules',{skip:!process.env.GAME},async()=>{
 const runs=await (await fetch(new URL('/stage/runs',process.env.GAME))).json()
 for(const gate of [0,1,2])for(const order of orders){
  const remote=runs[gate+order].map(({worker,...data})=>data)
  assert.deepEqual(remote,ticket(order,gate))
 }
})
