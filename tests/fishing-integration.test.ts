import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,enableKitchen,enableFishing,stepSpatial} from '../src/simulation/spatial.ts';
import {quantity,deposit,createInventory} from '../src/simulation/inventory.ts';
import {planFoodWork,executeFoodWork,createKitchen} from '../src/simulation/kitchen.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
test('fisher travels to accessible riverbank, catches and deposits; save preserves fishery',()=>{
 const w=createWorld();w.villagers=w.villagers.slice(0,1);const v=w.villagers[0]!,c=createChief(w),s=createSpatialWorld(w);assert.ok(enableKitchen(s));assert.ok(enableFishing(s));v.job='pescador';
 const initial=s.fishing!.sites.reduce((n,p)=>n+p.stock,0);
 const actions=new Set<string>();for(let i=0;i<1000&&!actions.has('store');i++){w.food=60;stepSpatial(w,s,c);const a=s.agents.get(v.id)!;if(a.fishingAction)actions.add(a.fishingAction);if(a.fishingAction==='catch')assert.ok(s.fishing!.sites.some(p=>p.position.x===a.position.x&&p.position.z===a.position.z));}
 assert.ok(actions.has('catch')&&actions.has('store'));assert.ok(quantity(s.depot.inventory,'peces')>0);assert.ok(s.fishing!.sites.reduce((n,p)=>n+p.stock,0)<=initial);
 const snap=captureSnapshot(w,s,c),r=restoreSnapshot(importBackup(exportBackup(snap)));assert.deepEqual(captureSnapshot(r.world,r.spatial,r.chief),snap);
});
test('cook converts fish to food only after pickup and arrival at hearth',()=>{
 const w=createWorld(),v=w.villagers[0]!,k=createKitchen(),depot={position:{x:0,z:8},inventory:createInventory(240)};v.job='cocinero';v.activity='trabajar';deposit(depot.inventory,'peces',2);
 const pick=planFoodWork(k,v,k.hearth,depot,w.food)!;assert.equal(pick.resource,'peces');assert.ok(executeFoodWork(k,w,v,k.hearth,depot,depot.position,pick));const cook=planFoodWork(k,v,k.hearth,depot,w.food)!;assert.equal(executeFoodWork(k,w,v,k.hearth,depot,depot.position,cook),false);const food=w.food;assert.ok(executeFoodWork(k,w,v,k.hearth,depot,k.hearth,cook));assert.equal(w.food,food+1);assert.equal(quantity(v.inventory,'peces'),1);
});
