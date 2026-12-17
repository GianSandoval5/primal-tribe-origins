import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,createFoundingWorld,step,FOUNDING_GRACE_TICKS} from '../src/simulation/world.ts';
import {createSpatialWorld,enableKitchen,enableFauna,enableFarm,placeSpatialBuilding,hasStaffedKitchen,stepSpatial,type SpatialWorld} from '../src/simulation/spatial.ts';
import {preparePlayableCamp} from '../src/simulation/settlement.ts';
import {createChief} from '../src/simulation/chief.ts';
import {createTerritory} from '../src/simulation/territory.ts';
import {buildingStages} from '../src/simulation/construction.ts';
import {enableTableService,totalPlates} from '../src/simulation/table-service.ts';
import {deposit,quantity} from '../src/simulation/inventory.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
const grid={min:-47,max:47,walkable:()=>true};
const activeKitchen=(s:SpatialWorld)=>s.kitchen;

test('playable 14-founder camp begins without kitchen, prepared food or automatic cook and retains essential facilities',()=>{
 const w=createFoundingWorld(),s=createSpatialWorld(w),chief=createChief(w);
 preparePlayableCamp(w,s,true);
 assert.equal(w.villagers.length,14);
 assert.equal(s.kitchen,null);
 assert.equal(w.food,0);
 assert.ok(w.villagers.every(v=>v.job!=='cocinero'));
 assert.ok(s.workshop&&s.archery&&s.mace&&s.fauna&&s.farm&&s.pen&&s.territory&&s.fishing);
 assert.ok(s.buildings.some(b=>b.kind==='casa del jefe'));
 for(let i=0;i<80;i++)stepSpatial(w,s,chief,true);
 assert.ok(w.villagers.every(v=>v.hunger===0&&v.energy===100&&v.activity!=='comer'&&v.activity!=='dormir'));
 assert.equal(w.food,0);
 assert.ok(quantity(s.depot.inventory,'fruta')>0,'fruit is collected before constructing a kitchen');
 const snap=captureSnapshot(w,s,chief);
 const restored=restoreSnapshot(importBackup(exportBackup(snap)));
 assert.deepEqual(captureSnapshot(restored.world,restored.spatial,restored.chief),snap);
});

test('first full simulation day is free of hunger and fatigue, then needs increase slowly without blocking work',()=>{
 const w=createFoundingWorld();w.food=0;let calls=0;
 const policy={canDine:()=>{calls++;return false;}};
 for(let i=0;i<FOUNDING_GRACE_TICKS;i++)step(w,()=>true,false,undefined,policy);
 assert.ok(w.villagers.every(v=>v.hunger===0&&v.energy===100));
 assert.ok(w.villagers.some(v=>v.work>0));
 for(let i=0;i<12;i++)step(w,()=>true,false,undefined,policy);
 assert.ok(w.villagers.every(v=>v.hunger===3&&v.energy>=96));
 assert.equal(calls,0);
 const worker=w.villagers[1]!;worker.hunger=100;worker.energy=100;
 step(w,()=>true,false,undefined,policy);
 assert.equal(worker.activity,'trabajar');
 assert.equal(w.food,0);
});

test('wildlife and cultivation activate independently of kitchen',()=>{
 const w=createWorld(),s=createSpatialWorld(w);
 assert.ok(enableFauna(s));assert.ok(enableFarm(s));
 assert.equal(s.kitchen,null);
 assert.equal(enableFauna(s),false);assert.equal(enableFarm(s),false);
});

test('only a finished staffed kitchen admits diners and partial batches serve without freezing other workers',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);
 w.tick=FOUNDING_GRACE_TICKS;
 w.food=5;
 w.villagers.forEach(v=>{v.job='constructor';v.hunger=70;});
 const cook=w.villagers[0]!;cook.hunger=0;
 s.territory=createTerritory(s.grid,[])!;
 stepSpatial(w,s,undefined,true);
 assert.equal(w.food,5);
 assert.ok(w.villagers.every(v=>v.activity!=='comer'));
 let b:ReturnType<typeof placeSpatialBuilding>=null;
 site:for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++)for(const r of [0,1,2,3] as const){
  b=placeSpatialBuilding(s,'kitchen','cocina',{x,z},r);
  if(b)break site;
 }
 assert.ok(b);
 stepSpatial(w,s,undefined,true);
 assert.equal(activeKitchen(s),null);
 b.stage=buildingStages(b.kind).length;
 stepSpatial(w,s,undefined,true);
 const k=activeKitchen(s)!;assert.ok(k);assert.equal(k.buildingId,b.id);
 assert.equal(hasStaffedKitchen(w,s),false);
 stepSpatial(w,s,undefined,true);
 assert.equal(k.reservations.size,0);
 assert.equal(w.food,5);
 cook.job='cocinero';
 deposit(s.depot.inventory,'fruta',5);
 assert.equal(hasStaffedKitchen(w,s),true);
 stepSpatial(w,s,undefined,true);
 assert.equal(k.reservations.size,4);
 assert.ok(w.villagers.some(v=>v!==cook&&v.activity==='trabajar'&&v.hunger>=65));
 assert.equal(k.service!.phase,'filling');
 // Keep a partial batch available while diners walk to their seats.
 let ate=false;
 for(let i=0;i<120&&!ate;i++){
  stepSpatial(w,s,undefined,true);
  ate=w.villagers.some(v=>v!==cook&&v.hunger<65);
  assert.ok(k.reservations.size<=k.seats.length);
 }
 assert.ok(ate,'a seated villager is served before the twenty-plate batch fills');
});

test('old open-air kitchens retire once and refund reserved food without deleting villagers or materials',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);assert.ok(enableKitchen(s));
 const k=s.kitchen!;w.food=3;enableTableService(k,w.food);
 const cook=w.villagers[3]!,diner=w.villagers[0]!;
 k.reservations.set(0,diner.id);k.service!.carrying.set(cook.id,diner.id);
 deposit(s.depot.inventory,'peces',4);
 const count=w.villagers.length;
 preparePlayableCamp(w,s,false);
 assert.equal(s.kitchen,null);assert.equal(w.food,4);
 assert.equal(w.villagers.length,count);assert.equal(quantity(s.depot.inventory,'peces'),4);
 preparePlayableCamp(w,s,false);
 assert.equal(w.food,4);
});
