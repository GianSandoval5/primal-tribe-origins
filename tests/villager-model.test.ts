import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createFoundingWorld} from '../src/simulation/world.ts';
import {createVillagerModel,animateVillager,facialProfile} from '../src/render/villager.ts';
test('founders have deterministic distinct faces and fully articulated human silhouettes',()=>{
 const w=createFoundingWorld(),profiles=w.villagers.map(facialProfile);
 assert.ok(new Set(profiles.map(p=>JSON.stringify(p))).size>=10);
 assert.deepEqual(facialProfile(w.villagers[0]!),profiles[0]);
 const v=w.villagers[0]!,m=createVillagerModel(v);
 assert.equal(m.root.userData.villagerId,v.id);
 assert.equal(m.head.parent,m.body);assert.equal(m.eyes.length,2);
 assert.equal(m.leftKnee.parent,m.leftLeg);assert.equal(m.rightKnee.parent,m.rightLeg);
 assert.equal(m.bowl.parent,m.leftHand);assert.equal(m.ladle.parent,m.rightHand);
 const bounds=new THREE.Box3().setFromObject(m.body);assert.ok(bounds.max.y>1.6&&bounds.max.y<2.0);assert.ok(bounds.min.y>-.15);
 let meshes=0;m.body.traverse(o=>{if(o instanceof THREE.Mesh)meshes++;});assert.ok(meshes<80,'static parts are batched per joint');
});
test('walking bends knees and breathing/head motions do not replace work attachments',()=>{
 const v=createFoundingWorld().villagers[0]!,m=createVillagerModel(v);
 animateVillager(m,v,true,.2);assert.ok(m.leftKnee.rotation.x>0||m.rightKnee.rotation.x>0);
 animateVillager(m,v,false,.4,'dining');assert.equal(m.bowl.visible,true);assert.equal(m.leftKnee.rotation.x,Math.PI/2);
 animateVillager(m,v,false,.6,'cooking');assert.equal(m.ladle.visible,true);assert.equal(m.leftKnee.rotation.x,0);
 animateVillager(m,{...v,activity:'dormir'},false,1);assert.ok(m.eyes.every(e=>e.scale.y<.1));assert.equal(m.body.rotation.x,Math.PI/2);
});
test('infants have swaddled faces and seniors have distinct aging profile',()=>{
 const v=createFoundingWorld().villagers[1]!,baby={...v,ageYears:0,appearance:{...v.appearance,height:.52}},senior={...v,ageYears:65};
 const model=createVillagerModel(baby);assert.equal(model.body.scale.x,1);assert.equal(model.head.visible,false);
 assert.equal(facialProfile(baby).stage,'bebé');assert.equal(facialProfile(senior).elder,true);
 assert.equal(facialProfile({...v,ageYears:9}).stage,'niño');assert.equal(facialProfile({...v,ageYears:15}).stage,'adolescente');
});
