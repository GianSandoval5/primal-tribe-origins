import {test} from 'node:test';
import assert from 'node:assert/strict';
import {placeBuilding} from '../src/simulation/construction.ts';
import {createHutModel,updateHutModel} from '../src/render/building.ts';
import {animateChiefVisual,updateChiefCutaway,chiefCutaway} from '../src/render/chief-premium.ts';
const grid={min:-12,max:12,walkable:()=>true};
const house=()=>placeBuilding([],grid,'chief','casa del jefe',{x:4,z:0},0)!;
test('chief premium cutaway preserves furniture, floor, low walls and construction stages',()=>{
 const b=house(),m=createHutModel(b),c=m.chiefVisual!;
 assert.ok(c);assert.equal(c.roof.visible,false);assert.equal(c.finish.visible,false);
 b.stage=5;updateHutModel(m,b);updateChiefCutaway(c,.95,true);assert.equal(c.roof.visible,true);assert.equal(c.upperWalls.visible,true);
 b.stage=6;updateHutModel(m,b);updateChiefCutaway(c,.8,false);
 assert.equal(c.roof.visible,false);assert.equal(c.upperWalls.visible,false);assert.equal(c.upperPosts.visible,false);assert.equal(c.finish.visible,true);assert.equal(m.stages[3]!.visible,true);
 updateChiefCutaway(c,.2,false);assert.equal(c.roof.visible,true);assert.equal(c.upperWalls.visible,true);
 updateHutModel(m,b,true,false);updateChiefCutaway(c,.2,false);assert.equal(c.roof.visible,false);
 assert.equal(b.footprint.length,15);assert.equal(b.access.z,2);
});
test('cutaway activates for selected, occupied and overhead views',()=>{
 assert.equal(chiefCutaway(.3,false,false),false);
 assert.equal(chiefCutaway(.3,false,true),true);
 assert.equal(chiefCutaway(.3,false,false,true),true);
 assert.equal(chiefCutaway(.7,false,false),true);
});
test('leisure animation follows the chief and night lighting follows daylight',()=>{
 const b=house();b.stage=6;const m=createHutModel(b),c=m.chiefVisual!;
 animateChiefVisual(c,1,1,'rocking');assert.notEqual(c.rocker.rotation.x,0);assert.equal(c.light.intensity,0);
 animateChiefVisual(c,1,0,'hammock');assert.equal(c.rocker.rotation.x,0);assert.notEqual(c.hammock.rotation.z,0);assert.ok(c.light.intensity>0);
 animateChiefVisual(c,1,0,'pool');assert.equal(c.hammock.rotation.z,0);assert.ok(c.waves.every(w=>w.scale.x>0));
});
test('ordinary huts retain the original model',()=>{
 const b=placeBuilding([],grid,'hut','cabaña',{x:4,z:0},0)!;const m=createHutModel(b);assert.equal(m.chiefVisual,undefined);
});

