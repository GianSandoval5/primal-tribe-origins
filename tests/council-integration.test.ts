import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,placeSpatialBuilding,stepSpatial} from '../src/simulation/spatial.ts';
import {setCouncil,councilSettings} from '../src/simulation/council.ts';
import {councilNeeds,applySpatialCouncil} from '../src/simulation/council-spatial.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
const grid={min:-12,max:12,walkable:()=>true};
function setup(){const w=createWorld();w.villagers=w.villagers.slice(0,3);w.villagers[0]!.job='guardia';w.villagers[1]!.job='sin asignar';w.villagers[2]!.job='recolector';const c=createChief(w),s=createSpatialWorld(w,grid,[]);assert.ok(placeSpatialBuilding(s,'hut','cabaña',{x:-5,z:0},3));return {w,c,s};}
test('manual preserves assignments, assisted applies one actual profession, delegated runs on the spatial tick',()=>{const {w,c,s}=setup(),idle=w.villagers[1]!;assert.equal(councilNeeds(s).construction,1);assert.equal(applySpatialCouncil(w,s,c,false),false);assert.ok(setCouncil(w,'asistido','construcción'));assert.ok(applySpatialCouncil(w,s,c,false));assert.equal(idle.job,'constructor');idle.job='sin asignar';setCouncil(w,'delegado','construcción');stepSpatial(w,s,c);assert.equal(idle.job,'constructor');assert.equal(w.villagers[0]!.job,'guardia');assert.equal(w.villagers[2]!.job,'recolector');});
test('council settings persist without applying assignments on restore; legacy defaults manual',()=>{const {w,c,s}=setup();const old=captureSnapshot(w,s,c);assert.deepEqual(councilSettings(restoreSnapshot(importBackup(exportBackup(old)),grid).world),{mode:'manual',priority:'alimento'});setCouncil(w,'delegado','bienestar');const saved=captureSnapshot(w,s,c);const r=restoreSnapshot(importBackup(exportBackup(saved)),grid);assert.deepEqual(captureSnapshot(r.world,r.spatial,r.chief),saved);assert.equal(r.world.villagers[1]!.job,'sin asignar');const bad=structuredClone(saved);bad.world.council!.mode='unknown' as never;assert.throws(()=>exportBackup(bad),/consejo tribal/);});
