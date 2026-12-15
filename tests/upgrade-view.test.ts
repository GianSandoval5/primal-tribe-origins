import {test} from 'node:test';
import assert from 'node:assert/strict';
import {placeHut,hutStages,requestUpgrade,type Rotation} from '../src/simulation/construction.ts';
import {upgradeView,roofVisible,bedPose} from '../src/render/construction-view.ts';
const make=(rotation:Rotation=0)=>placeHut([],{min:-10,max:10,walkable:()=>true},'hut',{x:4,z:0},rotation)!;
test('upgrade view distinguishes pending, eligible, in progress and maximum level',()=>{const b=make();assert.equal(upgradeView(b).canRequest,false);b.stage=hutStages.length;assert.equal(upgradeView(b).canRequest,true);assert.equal(upgradeView(b).next?.madera,4);requestUpgrade(b);b.work=2;assert.equal(upgradeView(b).active,true);assert.equal(upgradeView(b).percent,50);assert.equal(upgradeView(b).canRequest,false);b.level=5;b.upgrade=null;assert.equal(upgradeView(b).next,null);assert.equal(upgradeView(b).canRequest,false);});
test('roof opens only after completion when requested or occupied',()=>{const b=make();assert.equal(roofVisible(b,false,false),false);b.stage=5;assert.equal(roofVisible(b,true,true),true);b.stage=6;assert.equal(roofVisible(b,false,false),true);assert.equal(roofVisible(b,true,false),false);assert.equal(roofVisible(b,false,true),false);});
test('bed pose aligns feet and head along local door axis in every rotation',()=>{for(const r of [0,1,2,3] as Rotation[]){const b=make(r),p=bedPose(b);assert.equal(p.yaw,r*Math.PI/2);assert.ok(Math.abs(p.x+Math.sin(p.yaw)*.83-b.center.x)<1e-9);assert.ok(Math.abs(p.z+Math.cos(p.yaw)*.83-b.center.z)<1e-9);}});
