import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,enableFishing,placeSpatialBuilding,stepSpatial} from '../src/simulation/spatial.ts';
import {createArsenal} from '../src/simulation/arsenal.ts';
import {createTerritory} from '../src/simulation/territory.ts';
import {buildingStages} from '../src/simulation/construction.ts';
import {quantity} from '../src/simulation/inventory.ts';

const grid={min:-47,max:47,walkable:()=>true};

test('fishing can be enabled without a kitchen and repeated activation preserves its stock',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);
 assert.equal(s.kitchen,null);
 assert.ok(enableFishing(s));
 const fishery=s.fishing!;
 assert.ok(fishery.sites.length>0);
 fishery.sites[0]!.stock=3;
 assert.equal(enableFishing(s),false);
 assert.equal(s.fishing,fishery);
 assert.equal(fishery.sites[0]!.stock,3);
 assert.equal(s.kitchen,null);
});

test('equipped fisherman automatically catches and stores raw fish before a built kitchen cooks them',()=>{
 const w=createWorld();
 w.villagers=w.villagers.slice(0,2);
 w.food=0;
 const [fisher,cook]=w.villagers;
 fisher!.job='pescador';
 cook!.job='sin asignar';
 const s=createSpatialWorld(w,grid,[]);
 s.territory=createTerritory(s.grid,[])!;
 s.arsenal=createArsenal();
 s.arsenal.equipment.set(fisher!.id,'lanza de piedra');
 assert.equal(s.kitchen,null);
 assert.equal(s.fishing,undefined);
 let carried=false;
 for(let i=0;i<100&&quantity(s.depot.inventory,'peces')===0;i++){
  stepSpatial(w,s);
  assert.equal(s.kitchen,null);
  assert.equal(w.food,0);
  if(quantity(fisher!.inventory,'peces')>0)carried=true;
 }
 assert.ok(s.fishing,'fishing starts automatically without a kitchen');
 assert.ok(carried,'fish must be physically carried before delivery');
 assert.equal(quantity(s.depot.inventory,'peces'),2);
 assert.equal(quantity(fisher!.inventory,'peces'),0);
 // Stop further fishing so the only possible ingredients are the stored catch.
 fisher!.job='sin asignar';
 let kitchen:ReturnType<typeof placeSpatialBuilding>=null;
 site:for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++)for(const rotation of [0,1,2,3] as const){
  kitchen=placeSpatialBuilding(s,'first-kitchen','cocina',{x,z},rotation);
  if(kitchen)break site;
 }
 assert.ok(kitchen);
 stepSpatial(w,s);
 assert.equal(s.kitchen,null,'an unfinished kitchen must not activate');
 assert.equal(quantity(s.depot.inventory,'peces'),2);
 kitchen.stage=buildingStages(kitchen.kind).length;
 cook!.job='cocinero';
 stepSpatial(w,s);
 assert.equal(s.buildings.find(b=>b.id===kitchen.id)?.stage,buildingStages(kitchen.kind).length);
 // Read the mutable state afresh: stepSpatial activates the completed kitchen.
 const activeKitchen=(spatial:ReturnType<typeof createSpatialWorld>)=>spatial.kitchen;
 assert.equal(activeKitchen(s)?.buildingId,kitchen.id);
 for(let i=0;i<100&&w.food===0;i++)stepSpatial(w,s);
 assert.equal(quantity(s.depot.inventory,'peces'),0);
 assert.equal(quantity(cook!.inventory,'peces'),0);
 assert.ok(w.food>0,'the cook prepares the previously stored fish');
});
