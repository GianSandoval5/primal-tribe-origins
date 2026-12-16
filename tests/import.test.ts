import {test} from 'node:test';
import assert from 'node:assert/strict';
import {importBackup,MAX_BACKUP_BYTES} from '../src/persistence/import.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {createWorld} from '../src/simulation/world.ts';
import {createChief,reconcileChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,enableKitchen,enableWorkshop,enableArchery,enableMace,enableFauna,enableFarm,enablePen,enableTerritory,enableSocial,enableHomes,enableFamilies,enableLifecycle,stepSpatial} from '../src/simulation/spatial.ts';
import {enableHusbandry} from '../src/simulation/husbandry.ts';
import {MemorySaveRepository} from '../src/persistence/repository.ts';
function setup(){const w=createWorld(),s=createSpatialWorld(w),c=createChief(w);for(const e of [enableKitchen,enableWorkshop,enableArchery,enableMace,enableFauna,enableFarm,enablePen,enableTerritory,enableSocial,enableHomes,enableFamilies,enableLifecycle])assert.ok(e(s));enableHusbandry(s.pen!);return {w,s,c};}
test('export/import round trip full facilities and 100 ticks of simulation',()=>{const {w,s,c}=setup();for(let i=0;i<100;i++){w.food=60;stepSpatial(w,s,c);reconcileChief(w,c);}const snap=captureSnapshot(w,s,c);const restored=importBackup(exportBackup(snap));assert.deepEqual(restored,snap);const data=restoreSnapshot(restored);assert.deepEqual(captureSnapshot(data.world,data.spatial,data.chief),snap);});
test('reject malformed, oversized and unsupported backups',()=>{for(const text of ['{','null','[]','{"format":"primal-tribe-origins-backup","version":2,"snapshot":{}}'])assert.throws(()=>importBackup(text),/dañada/);assert.throws(()=>importBackup(' '.repeat(MAX_BACKUP_BYTES+1)),/límite/);});
test('reject duplicate map keys, unexpected properties, invalid nested fields and references',()=>{const {w,s,c}=setup(),raw=exportBackup(captureSnapshot(w,s,c));for(const change of [(x:any)=>x.spatial.agents.entries.push(x.spatial.agents.entries[0]),(x:any)=>Object.defineProperty(x.spatial,'__proto__',{value:{evil:true},enumerable:true}),(x:any)=>x.spatial.farm.plots[0].stage='invalid',(x:any)=>x.spatial.kitchen.reservations.entries.push([0,'missing']),(x:any)=>x.world.villagers[0].inventory.items.madera=-1,(x:any)=>delete x.spatial.pen.slots]){const e=JSON.parse(raw);change(e.snapshot);assert.throws(()=>importBackup(JSON.stringify(e)),/dañada/);}});
test('import into empty slot never replaces existing save',async()=>{const {w,s,c}=setup(),repo=new MemorySaveRepository();const snapshot=importBackup(exportBackup(captureSnapshot(w,s,c)));assert.ok(await repo.saveIfEmpty('1',snapshot));w.tick=5;assert.equal(await repo.saveIfEmpty('1',captureSnapshot(w,s,c)),null);assert.equal((await repo.load('1'))!.tick,0);assert.ok(await repo.saveIfEmpty('2',snapshot));});
