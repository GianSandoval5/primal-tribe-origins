import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createFoundingWorld} from '../src/simulation/world.ts';
import {createVillagerModel,animateVillager,applyJointMotion} from '../src/render/villager.ts';
import {jointPose,motionAction} from '../src/render/motion.ts';
test('hands, elbows, knees and ankles form an articulated hierarchy',()=>{
 const v=createFoundingWorld().villagers[0]!,m=createVillagerModel(v);
 assert.equal(m.leftElbow.parent,m.leftArm);assert.equal(m.rightElbow.parent,m.rightArm);
 assert.equal(m.leftHand.parent,m.leftElbow);assert.equal(m.rightHand.parent,m.rightElbow);
 assert.equal(m.leftAnkle.parent,m.leftKnee);assert.equal(m.rightAnkle.parent,m.rightKnee);
 const tool=new THREE.Group();m.rightHand.add(tool);
 m.root.updateMatrixWorld(true);const before=tool.getWorldPosition(new THREE.Vector3());
 applyJointMotion(m,'aim',1);m.root.updateMatrixWorld(true);
 assert.ok(tool.getWorldPosition(new THREE.Vector3()).distanceTo(before)>.1);
 assert.equal(tool.parent,m.rightHand);
});
test('joint profiles distinguish talking, eating, archery, swimming and walking',()=>{
 assert.equal(motionAction('comer',false,'dining'),'eat');
 assert.equal(motionAction('trabajar',true,'serving'),'carry');
 assert.notDeepEqual(jointPose('talk',.1),jointPose('aim',.1));
 assert.notDeepEqual(jointPose('swim',.1),jointPose('walk',.1));
 for(const action of ['walk','eat','cook','talk','strike','aim','gather','fish','care','ceremony','swim','rock','hammock'] as const){
  for(let t=0;t<2;t+=.1){const pose=jointPose(action,t);assert.ok(pose.leftElbow>=0&&pose.rightElbow>=0&&pose.leftElbow<1.6&&pose.rightElbow<1.6);assert.ok(Object.values(pose).every(Number.isFinite));}
 }
});
test('changing activity resets joints and preserves seating and tool attachments',()=>{
 const v=createFoundingWorld().villagers[0]!,m=createVillagerModel(v);
 applyJointMotion(m,'aim',1);assert.equal(m.rightElbow.rotation.x,-.72);
 animateVillager(m,{...v,activity:'descansar'},false,1,'waiting');assert.equal(m.leftKnee.rotation.x,Math.PI/2);assert.equal(m.rightElbow.rotation.x,-.36);
 animateVillager(m,{...v,activity:'descansar'},false,2);assert.equal(m.leftKnee.rotation.x,0);assert.equal(m.rightHand.rotation.x,0);assert.equal(m.rightElbow.rotation.x,-.09);
 assert.equal(m.bowl.parent,m.leftHand);assert.equal(m.ladle.parent,m.rightHand);
});
