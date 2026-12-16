import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,enableKitchen,enableWorkshop,enableArchery,enableMace,enableFauna,enableFarm,enablePen,placeSpatialBuilding,stepSpatial} from '../src/simulation/spatial.ts';
import {deposit} from '../src/simulation/inventory.ts';
import {completed} from '../src/simulation/construction.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {enableHusbandry} from '../src/simulation/husbandry.ts';
test('physical corral construction expands animal slots once and preserves JSON snapshot',()=>{
 const w=createWorld(),s=createSpatialWorld(w),c=createChief(w);
 for(const enable of [enableKitchen,enableWorkshop,enableArchery,enableMace,enableFauna,enableFarm,enablePen])assert.ok(enable(s),enable.name);
 const p=s.pen!;enableHusbandry(p);const original=structuredClone(p.slots);const resident=s.fauna!.animals[0]!;resident.domesticated=true;resident.position={...p.slots[0]!};resident.previous={...resident.position};
 for(const v of w.villagers)v.job=v.id===w.villagers[1]!.id?'constructor':'sin asignar';
 let b;for(let x=-11;x<=11&&!b;x++)for(let z=-11;z<=11&&!b;z++)b=placeSpatialBuilding(s,'extension','corral',{x,z},0);assert.ok(b);
 assert.equal(p.slots.length,3);assert.ok(deposit(s.depot.inventory,'madera',14));assert.ok(deposit(s.depot.inventory,'piedra',4));
 const before=importBackup(exportBackup(captureSnapshot(w,s,c)));assert.equal(before.spatial.pen!.slots.length,3);
 for(let i=0;i<2400&&!completed(b);i++){w.food=60;stepSpatial(w,s,c);}
 assert.ok(completed(b));assert.equal(p.slots.length,6);assert.deepEqual(p.slots.slice(0,3),original);assert.deepEqual(resident.position,original[0]);
 for(let i=0;i<5;i++){w.food=60;stepSpatial(w,s,c);}assert.equal(p.slots.length,6);
 const snap=captureSnapshot(w,s,c);assert.deepEqual(importBackup(exportBackup(snap)),snap);const restored=restoreSnapshot(snap);assert.equal(restored.spatial.pen!.slots.length,6);
 const invalid=structuredClone(snap);invalid.spatial.pen!.slots.push({x:0,z:0});assert.throws(()=>exportBackup(invalid),/corrales/);
});
