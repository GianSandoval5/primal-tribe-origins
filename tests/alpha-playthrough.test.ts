import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFoundingWorld,FOUNDING_GRACE_TICKS} from '../src/simulation/world.ts';
import {createSpatialWorld,stepSpatial,placeSpatialBuilding} from '../src/simulation/spatial.ts';
import {preparePlayableCamp} from '../src/simulation/settlement.ts';
import {createChief,reconcileChief} from '../src/simulation/chief.ts';
import {assignJob} from '../src/simulation/orders.ts';
import {captureSnapshot,restoreSnapshot,validateSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {quantity} from '../src/simulation/inventory.ts';
import {rawFood} from '../src/simulation/kitchen.ts';
import {completed,type Building,type Rotation} from '../src/simulation/construction.ts';
import {HISTORY_INTERVAL} from '../src/simulation/history.ts';

test('Alpha playthrough: fourteen founders build and staff a kitchen, eat after grace and resume deterministically from a portable save',()=>{
 const world=createFoundingWorld(),spatial=createSpatialWorld(world),chief=createChief(world);
 preparePlayableCamp(world,spatial,true);
 for(const [ids,job] of [[['v3','v7'],'cantero'],[['v4','v12'],'leñador'],[['v1','v11'],'constructor'],[['v2','v8','v13'],'recolector'],[['v9','v5'],'cocinero']] as const)assert.ok(assignJob(world,ids,job).ok);
 const candidates=[];for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++)candidates.push({x,z});
 candidates.sort((a,b)=>Math.hypot(a.x-spatial.depot.position.x,a.z-spatial.depot.position.z)-Math.hypot(b.x-spatial.depot.position.x,b.z-spatial.depot.position.z));
 let kitchen:Building|null=null;
 site:for(const p of candidates)for(const rotation of [0,1,2,3] as Rotation[]){kitchen=placeSpatialBuilding(spatial,'alpha-kitchen','cocina',p,rotation);if(kitchen)break site;}
 assert.ok(kitchen,'valid kitchen site');assert.equal(({...spatial}).kitchen,null);
 const advance=(state:{world:typeof world;spatial:typeof spatial;chief:typeof chief})=>{stepSpatial(state.world,state.spatial,state.chief,true);reconcileChief(state.world,state.chief);};
 const original={world,spatial,chief};let resumed:ReturnType<typeof restoreSnapshot>|undefined;let meals=0,peakHunger=0,completedAt=0;
 for(let i=0;i<720;i++){
  const before=new Map(world.villagers.map(v=>[v.id,v.hunger]));
  advance(original);
  if(!completedAt&&completed(kitchen))completedAt=world.tick;
  meals+=world.villagers.filter(v=>(before.get(v.id)??0)>=65&&v.hunger<(before.get(v.id)??0)).length;
  peakHunger=Math.max(peakHunger,...world.villagers.map(v=>v.hunger));
  if(world.tick===120){
   assert.ok(!completed(kitchen)&&kitchen.stage>0,'save a kitchen during real construction');
   const snapshot=captureSnapshot(world,spatial,chief);
   resumed=restoreSnapshot(importBackup(exportBackup(snapshot)));
   assert.deepEqual(captureSnapshot(resumed.world,resumed.spatial,resumed.chief),snapshot);
  }else if(resumed)advance(resumed);
  if(world.tick===FOUNDING_GRACE_TICKS&&resumed){assert.deepEqual(captureSnapshot(resumed.world,resumed.spatial,resumed.chief),captureSnapshot(world,spatial,chief));resumed=undefined;}
  if(world.tick%60===0){
   const snapshot=captureSnapshot(world,spatial,chief);validateSnapshot(snapshot);
   assert.deepEqual(importBackup(exportBackup(snapshot)),snapshot);
   assert.ok(world.food>=0&&world.food<=(spatial.kitchen?.capacity??0));
   assert.ok((spatial.kitchen?.reservations.size??0)<=(spatial.kitchen?.seats.length??0));
   assert.ok(world.villagers.every(v=>v.hunger>=0&&v.hunger<=100&&v.energy>=0&&v.energy<=100));
  }
 }
 assert.ok(completedAt>0&&completedAt<=FOUNDING_GRACE_TICKS,'staffed kitchen is achievable before grace ends with this layout');
 assert.ok(spatial.kitchen&&completed(kitchen));assert.ok(meals>=14,'actual hunger reductions after eating');
 assert.ok(peakHunger<90,'this specific two-cook founding strategy avoids critical hunger');
 assert.ok(quantity(spatial.depot.inventory,'madera')>0&&quantity(spatial.depot.inventory,'piedra')>0&&rawFood(spatial.depot.inventory)>0);
 assert.equal(world.history!.length,720/HISTORY_INTERVAL+1);
 assert.equal(world.villagers.length,14);
 console.log('Alpha balance sample:',{completedAt,meals,peakHunger,wood:quantity(spatial.depot.inventory,'madera'),stone:quantity(spatial.depot.inventory,'piedra'),raw:rawFood(spatial.depot.inventory),prepared:world.food,history:world.history!.length});
});
