import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createChief,chooseChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,placeSpatialBuilding,stepSpatial} from '../src/simulation/spatial.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {reconcileResidenceBeds} from '../src/simulation/interiors.ts';
test('a residence under construction survives JSON backup and cannot be duplicated',()=>{
 const w=createWorld(),s=createSpatialWorld(w),c=createChief(w);let b;
 for(let x=-10;x<=10&&!b;x++)for(let z=-10;z<=10&&!b;z++)b=placeSpatialBuilding(s,'chief','casa del jefe',{x,z},0);
 assert.ok(b);b.stage=2;b.work=1;
 const snap=captureSnapshot(w,s,c),restored=restoreSnapshot(importBackup(exportBackup(snap)));
 assert.deepEqual(captureSnapshot(restored.world,restored.spatial,restored.chief),snap);
 assert.equal(placeSpatialBuilding(s,'duplicate','casa del jefe',{x:5,z:5},0),null);
 const invalid=structuredClone(snap);invalid.spatial.buildings[0]!.level=2;assert.throws(()=>exportBackup(invalid),/residencia/);
});
test('chief walks to a completed residence, rests and releases ownership after election',()=>{
 const w=createWorld();w.villagers=w.villagers.slice(0,2);const c=createChief(w),grid={min:-12,max:12,walkable:()=>true},s=createSpatialWorld(w,grid,[]);
 const b=placeSpatialBuilding(s,'chief','casa del jefe',{x:5,z:-3},0)!;assert.ok(b);b.stage=6;
 const leader=w.villagers[0]!,other=w.villagers[1]!;leader.energy=0;other.energy=0;
 for(let i=0;i<30&&leader.energy===0;i++)stepSpatial(w,s,c);
 assert.ok(leader.energy>0);assert.equal(s.agents.get(leader.id)!.position.x,b.center.x);assert.equal(s.beds.get(b.id),leader.id);
 assert.ok(chooseChief(w,c,other.id));reconcileResidenceBeds(s.buildings,s.beds,c.id);assert.equal(s.beds.has(b.id),false);
});
