import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recordTrails,visibleTrails,trailKey,validTrails,TRAIL_MAX,type Trails} from '../src/simulation/trails.ts';
import {createTrailModel} from '../src/render/trails.ts';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld} from '../src/simulation/spatial.ts';
import {createChief} from '../src/simulation/chief.ts';
import {captureSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {createTerritory} from '../src/simulation/territory.ts';
import {createProgress,autoDispatchExpedition} from '../src/simulation/progress.ts';
const grid={min:-47,max:47,walkable:()=>true};
test('actual repeated adjacent movement forms persistent bidirectional paths, capped wear',()=>{
 const t:Trails=new Map(),a={x:3,z:3},b={x:4,z:3},blocked=new Set<string>();
 recordTrails(t,[{position:b,previous:a}],blocked);assert.equal(visibleTrails(t).length,0);
 for(let i=0;i<20;i++)recordTrails(t,[{position:a,previous:b},{position:b,previous:a}],blocked);
 assert.equal(t.size,1);assert.equal(t.get(trailKey(a,b)),TRAIL_MAX);assert.equal(visibleTrails(t).length,1);assert.ok(validTrails(t));
 recordTrails(t,[{position:b,previous:b},{position:{x:7,z:7},previous:a}],blocked);assert.equal(t.size,1);
 const model=createTrailModel();model.update(t,blocked);assert.ok(model.root.visible);assert.ok(model.root.geometry.getAttribute('position').count>0);
 blocked.add('3,3');recordTrails(t,[],blocked);model.update(t,blocked);assert.equal(t.size,0);assert.equal(model.root.visible,false);
});
test('trails roundtrip in a backup and reject malformed edges',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);s.trails=new Map([[trailKey({x:3,z:3},{x:4,z:3}),6]]);
 const snap=captureSnapshot(w,s,createChief(w));assert.deepEqual(importBackup(exportBackup(snap)),snap);
 assert.equal(validTrails(new Map([['3,3|8,8',3]])),false);
});
test('auto exploration is opt-in and only dispatches a ready explorer to a reachable new sector',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);s.territory=createTerritory(grid,[])!;s.progress=createProgress();const v=w.villagers[0]!;v.job='explorador';
 assert.equal(autoDispatchExpedition(w,s),false);s.progress.autoExplore=true;v.hunger=90;assert.equal(autoDispatchExpedition(w,s),false);v.hunger=0;
 assert.ok(autoDispatchExpedition(w,s));assert.equal(s.progress.expedition?.actorId,v.id);assert.equal(autoDispatchExpedition(w,s),false);
 const trip=s.progress.expedition!;s.progress.explored.push(trip.sectorId);s.progress.expedition=null;assert.ok(autoDispatchExpedition(w,s));assert.notEqual((s.progress as ReturnType<typeof createProgress>).expedition?.sectorId,trip.sectorId);
});
