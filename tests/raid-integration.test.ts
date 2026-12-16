import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,stepSpatial} from '../src/simulation/spatial.ts';
import {createTerritory} from '../src/simulation/territory.ts';
import {enableRaids} from '../src/simulation/raid-spatial.ts';
import {deposit,quantity} from '../src/simulation/inventory.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
const grid={min:-47,max:47,walkable:()=>true};
function setup(){const w=createWorld();w.villagers=w.villagers.slice(0,1);w.villagers[0]!.job='sin asignar';const c=createChief(w),s=createSpatialWorld(w,grid,[]);s.territory=createTerritory(s.grid,[])!;return {w,c,s};}
test('opt-in incident persists through backup and resolves exactly once with bounded losses',()=>{const {w,c,s}=setup();assert.ok(enableRaids(w,s));assert.equal(enableRaids(w,s),false);deposit(s.depot.inventory,'madera',20);s.raids!.nextTick=1;stepSpatial(w,s,c);assert.ok(s.raids!.active);const snap=captureSnapshot(w,s,c),r=restoreSnapshot(importBackup(exportBackup(snap)),grid);assert.deepEqual(captureSnapshot(r.world,r.spatial,r.chief),snap);for(let i=0;i<30;i++)stepSpatial(r.world,r.spatial,r.chief);assert.equal(r.spatial.raids!.breached,1);assert.equal(quantity(r.spatial.depot.inventory,'madera'),16);assert.equal(r.spatial.raids!.active,null);});
test('guard at frontier responds physically and repels before deadline',()=>{const {w,c,s}=setup();assert.ok(enableRaids(w,s));s.raids!.nextTick=1;stepSpatial(w,s,c);const raid=s.raids!.active!;const a=s.agents.get(w.villagers[0]!.id)!;a.position={...raid.position};a.previous={...raid.position};a.destination={...raid.position};a.route=null;w.villagers[0]!.job='guardia';for(let i=0;i<8&&s.raids!.active;i++)stepSpatial(w,s,c);assert.equal(s.raids!.repelled,1);assert.equal(s.raids!.breached,0);});
