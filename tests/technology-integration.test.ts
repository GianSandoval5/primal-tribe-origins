import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,stepSpatial} from '../src/simulation/spatial.ts';
import {createDepot} from '../src/simulation/haul.ts';
import {deposit,quantity} from '../src/simulation/inventory.ts';
import {technologyIds,currentEra,researchTechnology} from '../src/simulation/technology.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {DAY_TICKS,SEASON_DAYS} from '../src/simulation/environment.ts';
import type {Tool} from '../src/simulation/workshop.ts';
import type {ResourceNode} from '../src/simulation/resources.ts';
test('legacy backups and researched worlds round trip without charging twice',()=>{
 const w=createWorld(),s=createSpatialWorld(w),c=createChief(w);
 const old=captureSnapshot(w,s,c);assert.deepEqual(importBackup(exportBackup(old)),old);
 for(const r of ['madera','piedra','fruta'] as const)assert.ok(deposit(s.depot.inventory,r,40));
 for(const id of ['almacenaje','herramientas','irrigacion'] as const)assert.ok(researchTechnology(w,s.depot.inventory,id));
 const snap=captureSnapshot(w,s,c),loaded=restoreSnapshot(importBackup(exportBackup(snap)));
 assert.deepEqual(captureSnapshot(loaded.world,loaded.spatial,loaded.chief),snap);
 assert.equal(currentEra(loaded.world),'Agricultura');assert.equal(loaded.spatial.depot.inventory.capacity,300);
 assert.equal(researchTechnology(loaded.world,loaded.spatial.depot.inventory,'almacenaje'),false);
 assert.deepEqual(captureSnapshot(loaded.world,loaded.spatial,loaded.chief),snap);
 for(const ids of [['irrigacion'],['almacenaje','almacenaje'],['unknown']]){const e=JSON.parse(exportBackup(snap));e.snapshot.world.technologies=ids;assert.throws(()=>importBackup(JSON.stringify(e)),/dañada/);}
});
test('the spatial farm applies research only during growth-permitting weather',()=>{
 const w=createWorld();w.villagers=[];const s=createSpatialWorld(w,{min:-20,max:20,walkable:()=>true},[]);
 s.farm={water:{x:0,z:-7},plots:[{id:'p',position:{x:4,z:7},owner:null,stage:'growing',growth:0,fruit:0,seed:false}]};
 stepSpatial(w,s);assert.equal(s.farm.plots[0]!.growth,1);
 w.technologies=[...technologyIds];stepSpatial(w,s);assert.equal(s.farm.plots[0]!.growth,3);
 w.tick=DAY_TICKS*SEASON_DAYS*3+1;stepSpatial(w,s);assert.equal(s.farm.plots[0]!.growth,3);
});
test('equipped resource workers receive research benefit without changing baseline extraction',()=>{
 function run(researched:boolean,equipped:boolean){const w=createWorld();w.villagers=w.villagers.slice(0,1);const v=w.villagers[0]!;v.job='leñador';if(researched)w.technologies=['herramientas'];const nodes:ResourceNode[]=[{id:'tree',resource:'madera',position:{x:8,z:0},remaining:12,reservedBy:null}];const s=createSpatialWorld(w,{min:-12,max:12,walkable:p=>p.x!==8},nodes,createDepot({x:3,z:0},40));if(equipped)s.workshop={position:{x:0,z:4},orders:[],equipment:new Map<string,Tool[]>([[v.id,['hacha']]])};for(let i=0;i<3;i++)stepSpatial(w,s);const amount=quantity(v.inventory,'madera');assert.equal(nodes[0]!.remaining+amount,12);return amount;}
 assert.equal(run(false,false),1);assert.equal(run(true,false),1);assert.equal(run(false,true),2);assert.equal(run(true,true),3);
});
