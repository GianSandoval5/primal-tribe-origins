import {test} from 'node:test';
import assert from 'node:assert/strict';
import {villagerPose,isSelectionTap} from '../src/render/pose.ts';
test('walking alternates opposite arms and legs',()=>{const p=villagerPose('dormir',true,.2);assert.equal(p.leftArm,-p.leftLeg);assert.equal(p.rightArm,-p.rightLeg);assert.equal(p.tilt,0);assert.notEqual(p.leftLeg,0);});
test('sleep pose only when stopped',()=>{const p=villagerPose('dormir',false,1);assert.equal(p.tilt,Math.PI/2);assert.ok(p.lift>0);});
test('work and eating have distinct arm motion',()=>{for(const a of ['comer','trabajar'] as const){const p=villagerPose(a,false,0);assert.notEqual(p.rightArm,villagerPose(a,false,.2).rightArm);assert.equal(p.leftLeg,0);}assert.notEqual(villagerPose('comer',false,0).rightArm,villagerPose('trabajar',false,0).rightArm);});
test('idle and food waiting use neutral stance',()=>{for(const a of ['descansar','esperar alimento'] as const)assert.deepEqual(villagerPose(a,false,5),{leftArm:0,rightArm:0,leftLeg:0,rightLeg:0,tilt:0,lift:0});});
test('selection rejects camera drags',()=>{assert.equal(isSelectionTap(0,0),true);assert.equal(isSelectionTap(8,0),true);assert.equal(isSelectionTap(6,6),false);assert.equal(isSelectionTap(-20,0),false);});
