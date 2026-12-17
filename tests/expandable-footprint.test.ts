import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,requestSpatialUpgrade} from '../src/simulation/spatial.ts';
import {placeHut,executeBuild,type Rotation} from '../src/simulation/construction.ts';
import {builtCells,homeFootprint,validFootprint} from '../src/simulation/footprint.ts';
import {deposit,createInventory} from '../src/simulation/inventory.ts';
import {createChief} from '../src/simulation/chief.ts';
import {captureSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {createHutModel} from '../src/render/building.ts';
import {findPath} from '../src/world/navigation.ts';
import * as THREE from 'three';
const grid={min:-47,max:47,walkable:(p:{x:number;z:number})=>Math.abs(p.x)<=47&&Math.abs(p.z)<=47};
function setup(){const w=createWorld(),s=createSpatialWorld(w,grid,[]),b=placeHut(s.buildings,s.grid,'h',{x:10,z:0},0)!;b.stage=6;return {w,s,b};}
test('nested rectangular footprints preserve door and original cells in all rotations',()=>{
 for(const r of [0,1,2,3] as Rotation[]){let prior=homeFootprint({x:10,z:0},r,1);for(const [l,n] of [[2,12],[3,16],[4,20],[5,25]] as const){const next=homeFootprint({x:10,z:0},r,l);assert.equal(next.length,n);assert.ok(prior.every(p=>next.some(q=>p.x===q.x&&p.z===q.z)));prior=next;}}
});
test('upgrade reserves expansion, keeps current home usable and activates new area after work',()=>{
 const {w,s,b}=setup(),before=b.footprint.length;assert.equal(requestSpatialUpgrade(s,b).ok,true);assert.equal(b.footprint.length,12);assert.equal(builtCells(b).length,before);assert.ok(validFootprint(b));
 const snapshot=captureSnapshot(w,s,createChief(w));assert.deepEqual(importBackup(exportBackup(snapshot)),snapshot);
 assert.ok(findPath(s.grid,s.depot.position,b.center));
 deposit(b.materials,'madera',4);deposit(b.materials,'piedra',2);
 assert.ok(executeBuild(b,createInventory(12),s.depot,b.access,{kind:'work',goal:b.access},4));assert.equal(b.level,2);assert.equal(builtCells(b).length,12);assert.equal(b.previousFootprint,undefined);
 const model=createHutModel(b),bounds=new THREE.Box3().setFromObject(model.stages[1]!);assert.ok(bounds.max.x-bounds.min.x>3.5);
});
test('blocked extra cells reject without spending resources or changing level',()=>{
 const {s,b}=setup();const extra=homeFootprint(b.center,b.rotation,2).find(p=>!b.footprint.some(q=>p.x===q.x&&p.z===q.z))!;
 s.wildFruit={sources:[{id:'blocked',kind:'arbusto',position:extra,sectorId:'s',stock:1,owner:null}],sectors:['s']};
 const before=structuredClone(b);assert.equal(requestSpatialUpgrade(s,b).ok,false);assert.deepEqual(b,before);
});
