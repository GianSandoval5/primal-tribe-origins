import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,stepSpatial} from '../src/simulation/spatial.ts';
import {createDepot} from '../src/simulation/haul.ts';
import {quantity,deposit} from '../src/simulation/inventory.ts';
import {assignJob} from '../src/simulation/orders.ts';
import type {ResourceNode} from '../src/simulation/resources.ts';
import type {Grid} from '../src/world/navigation.ts';
function setup(){const w=createWorld();w.villagers=w.villagers.slice(0,1);const v=w.villagers[0]!;assignJob(w,[v.id],'leñador');const nodes:ResourceNode[]=[{id:'tree',resource:'madera',position:{x:8,z:0},remaining:12,reservedBy:null},{id:'rock',resource:'piedra',position:{x:8,z:2},remaining:12,reservedBy:null}];const grid:Grid={min:-12,max:12,walkable:p=>p.x!==8};const s=createSpatialWorld(w,grid,nodes,createDepot({x:3,z:0},40));return {w,v,s,nodes,a:s.agents.get(v.id)!};}
test('woodworker walks, extracts and delivers without producing food',()=>{const {w,v,s,nodes,a}=setup();stepSpatial(w,s);assert.equal(a.position.x,4);assert.equal(nodes[0]!.remaining,12);assert.equal(v.work,0);for(let i=0;i<20;i++)stepSpatial(w,s);assert.ok(quantity(s.depot.inventory,'madera')>0);assert.equal(w.food,60);assert.equal(nodes[0]!.remaining+quantity(s.depot.inventory,'madera')+quantity(v.inventory,'madera'),12);});
test('stoneworker uses only stone stock',()=>{const {w,v,s,nodes}=setup();assignJob(w,[v.id],'cantero');for(let i=0;i<25;i++)stepSpatial(w,s);assert.ok(quantity(s.depot.inventory,'piedra')>0);assert.equal(nodes[0]!.remaining,12);assert.equal(nodes[1]!.remaining+quantity(s.depot.inventory,'piedra')+quantity(v.inventory,'piedra'),12);});
test('hunger interrupts harvest, releases reservation and retains carried material',()=>{const {w,v,s,nodes}=setup();for(let i=0;i<3;i++)stepSpatial(w,s);assert.equal(quantity(v.inventory,'madera'),1);assert.equal(nodes[0]!.reservedBy,v.id);v.hunger=80;stepSpatial(w,s);assert.equal(v.activity,'comer');assert.equal(nodes[0]!.reservedBy,null);assert.equal(quantity(v.inventory,'madera'),1);assert.equal(w.food,60);for(let i=0;i<25;i++)stepSpatial(w,s);assert.ok(quantity(s.depot.inventory,'madera')>0);assert.equal(v.job,'leñador');assert.ok(w.food<60);});
test('job change releases reservation and keeps inventory',()=>{const {w,v,s,nodes}=setup();for(let i=0;i<3;i++)stepSpatial(w,s);assignJob(w,[v.id],'guardia');stepSpatial(w,s);assert.equal(nodes[0]!.reservedBy,null);assert.equal(quantity(v.inventory,'madera'),1);assert.equal(s.hauling.get(v.id)!.phase,'idle');});
test('full depot does not destroy cargo or award work for blocked delivery',()=>{const {w,v,s}=setup();deposit(s.depot.inventory,'piedra',40);for(let i=0;i<12;i++)stepSpatial(w,s);assert.equal(s.hauling.get(v.id)!.phase,'storage-full');const work=v.work;stepSpatial(w,s);assert.equal(v.work,work);assert.equal(quantity(v.inventory,'madera'),4);});
test('normal professions still work without starting a haul state',()=>{const {w,v,s}=setup();assignJob(w,[v.id],'constructor');for(let i=0;i<4;i++)stepSpatial(w,s);assert.ok(v.work>0);assert.equal(s.hauling.size,0);});
