import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,step} from '../src/simulation/world.ts';
test('eight unique founders',()=>{const w=createWorld();assert.equal(w.villagers.length,8);assert.equal(new Set(w.villagers.map(v=>v.id)).size,8);});
test('hunger interrupts but preserves assigned job',()=>{const w=createWorld(),v=w.villagers[0]!;v.job='constructor';v.hunger=80;step(w);assert.equal(v.activity,'comer');assert.equal(v.job,'constructor');for(let i=0;i<4;i++)step(w);assert.equal(v.activity,'trabajar');assert.equal(v.job,'constructor');});
test('rest resumes work automatically',()=>{const w=createWorld(),v=w.villagers[0]!;v.energy=10;v.job='guardia';step(w);assert.equal(v.activity,'dormir');for(let i=0;i<10;i++)step(w);assert.equal(v.activity,'trabajar');assert.ok(v.work>0);});
test('same initial conditions produce same results',()=>{const a=createWorld(),b=createWorld();for(let i=0;i<100;i++){step(a);step(b);}assert.deepEqual(a,b);assert.ok(a.food>=0);});
