import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFoundingWorld} from '../src/simulation/world.ts';
import {createSpatialWorld} from '../src/simulation/spatial.ts';
import {expressionFor,facialPose} from '../src/render/expression.ts';
import {createVillagerModel,createPortraitFace,animateFace} from '../src/render/villager.ts';
test('expressions reflect actual social and physical conditions without mutating simulation',()=>{
 const w=createFoundingWorld(),v=w.villagers[0]!,s=createSpatialWorld(w),a=s.agents.get(v.id)!;const original=structuredClone(v);
 assert.equal(expressionFor(v,a).emotion,'sereno');assert.deepEqual(v,original);
 v.hunger=90;assert.equal(expressionFor(v,a).emotion,'preocupado');
 v.hunger=0;v.energy=15;assert.equal(expressionFor(v,a).emotion,'cansado');
 v.energy=100;v.activity='dormir';a.executing=true;assert.equal(expressionFor(v,a).emotion,'dormido');
 v.activity='descansar';a.socialAction='talking';assert.equal(expressionFor(v,a).emotion,'alegre');assert.equal(expressionFor(v,a).talking,true);
 a.position.x++;assert.equal(expressionFor(v,a).talking,false);
});
test('facial rig moves eyes, brows and mouth, and resets to calm',()=>{
 const v=createFoundingWorld().villagers[0]!,m=createVillagerModel(v);
 animateFace(m.face,v,{emotion:'dormido',talking:false,chewing:false},0);assert.ok(m.face.eyes.every(e=>e.scale.y<.1));
 animateFace(m.face,v,{emotion:'alegre',talking:true,chewing:false},.2);assert.ok(m.face.corners.every(c=>c.position.y>0));
 animateFace(m.face,v,{emotion:'concentrado',talking:false,chewing:false},1);assert.equal(m.face.brows[0]!.position.y,.214);
 animateFace(m.face,v,{emotion:'sereno',talking:false,chewing:false},1);assert.ok(m.face.corners.every(c=>c.position.y===0));
 assert.notEqual(facialPose({emotion:'alegre',talking:true,chewing:false},0).mouth,facialPose({emotion:'alegre',talking:false,chewing:false},0).mouth);
});
test('portrait uses independent resources and same face identity including babies',()=>{
 const v=createFoundingWorld().villagers[1]!,m=createVillagerModel(v),portrait=createPortraitFace(v);
 assert.notEqual(m.face.head,portrait.head);assert.equal(m.face.eyes[0]!.position.x,portrait.eyes[0]!.position.x);
 const baby=createVillagerModel({...v,ageYears:0,appearance:{...v.appearance,height:.52}});assert.equal(baby.head.visible,false);assert.notEqual(baby.face.head,baby.head);assert.equal(baby.face.head.visible,true);
});
