import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,stepSpatial} from '../src/simulation/spatial.ts';
import {deposit} from '../src/simulation/inventory.ts';
import {HISTORY_INTERVAL,HISTORY_LIMIT,observeHistory,recordHistory,historySeries,validHistory} from '../src/simulation/history.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {prepareCloudRecord,decodeCloudRecord} from '../src/cloud/record.ts';

test('history samples real resources and age groups, limits records, and displays a current sample',()=>{
 const w=createWorld(),s=createSpatialWorld(w);w.villagers[0]!.ageYears=2;w.villagers[1]!.ageYears=70;recordHistory(w,s);
 assert.deepEqual(w.history![0],{tick:0,prepared:60,raw:0,wood:0,stone:0,population:8,children:1,adults:6,elders:1});
 for(let tick=1;tick<=HISTORY_INTERVAL*(HISTORY_LIMIT+5)+3;tick++){w.tick=tick;w.food=tick;recordHistory(w,s);}
 const samples=w.history!;assert.equal(samples.length,HISTORY_LIMIT);assert.equal(samples.at(-1)!.tick,w.tick-3);assert.equal(samples[1]!.tick-samples[0]!.tick,HISTORY_INTERVAL);
 assert.ok(validHistory(samples,w.tick));
 const current=observeHistory(w,s),series=historySeries(samples,current,60);
 assert.equal(series.at(-1),current);assert.ok(series.every(p=>p.tick>=w.tick-60));assert.equal(series.at(-1)!.prepared,w.tick);
 assert.equal(samples.at(-1)!.tick,w.tick-3);
});
test('history is isolated by world and survives local, JSON and UID-scoped cloud round trips',()=>{
 const w=createWorld(),s=createSpatialWorld(w),c=createChief(w);const legacy=captureSnapshot(w,s,c);
 assert.equal(restoreSnapshot(legacy).world.history,undefined);assert.equal(importBackup(exportBackup(legacy)).world.history,undefined);
 recordHistory(w,s);w.tick=10;w.food=42;deposit(s.depot.inventory,'madera',4);recordHistory(w,s);
 const save=captureSnapshot(w,s,c),restored=restoreSnapshot(save);
 assert.deepEqual(restored.world.history,w.history);assert.deepEqual(importBackup(exportBackup(save)).world.history,w.history);
 const cloud=prepareCloudRecord('history-user','1',save);assert.deepEqual(decodeCloudRecord(cloud,'history-user','1').snapshot.world.history,w.history);assert.throws(()=>decodeCloudRecord(cloud,'another-user','1'));
 restored.world.history![0]!.wood=99;assert.equal(w.history![0]!.wood,0);assert.equal(legacy.world.history,undefined);
 assert.throws(()=>restoreSnapshot({...save,world:{...save.world,history:[{...save.world.history![0]!,tick:11}]}}),/historial/);
 assert.throws(()=>importBackup(exportBackup(save).replace('"adults": 8','"adults": 7')));
});
test('active simulations collect history independently of the dashboard, and resume sampling',()=>{
 const w=createWorld(),s=createSpatialWorld(w),c=createChief(w);recordHistory(w,s);
 for(let i=0;i<10;i++)stepSpatial(w,s,c);
 assert.deepEqual(w.history!.map(p=>p.tick),[0,10]);
 const loaded=restoreSnapshot(captureSnapshot(w,s,c));
 for(let i=0;i<10;i++)stepSpatial(loaded.world,loaded.spatial,loaded.chief);
 assert.deepEqual(loaded.world.history!.map(p=>p.tick),[0,10,20]);
});
test('validation rejects future, duplicate, negative, inconsistent and oversized samples',()=>{
 const w=createWorld(),s=createSpatialWorld(w),sample=observeHistory(w,s);
 assert.ok(validHistory(undefined,0));assert.ok(validHistory([sample],0));assert.equal(validHistory([sample,sample],0),false);
 assert.equal(validHistory([{...sample,tick:1}],0),false);assert.equal(validHistory([{...sample,wood:-1}],0),false);
 assert.equal(validHistory([{...sample,children:4}],0),false);assert.equal(validHistory(Array.from({length:HISTORY_LIMIT+1},(_,i)=>({...sample,tick:i*HISTORY_INTERVAL})),HISTORY_LIMIT*HISTORY_INTERVAL),false);
});
