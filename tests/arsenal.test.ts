import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,createFoundingWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,enableFounderResidence,placeSpatialBuilding,enableKitchen,enableWorkshop,enableArchery,enableMace,enableFauna,enableFarm,enablePen,enableTerritory,enableFishing,stepSpatial} from '../src/simulation/spatial.ts';
import {createTerritory} from '../src/simulation/territory.ts';
import {createChief,chooseChief} from '../src/simulation/chief.ts';
import {createArsenal,arsenalTurn,assignWeapon,weaponAvailable,selectProduction,equippedWeapon,canFishWith,canHuntWith,captureWithWeapon,validArsenal} from '../src/simulation/arsenal.ts';
import {privateResidenceGrid,chiefLeisureGoal} from '../src/simulation/chief-residence.ts';
import {findPath} from '../src/world/navigation.ts';
import {deposit,quantity} from '../src/simulation/inventory.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {prepareCloudRecord,decodeCloudRecord} from '../src/cloud/record.ts';
import type {Animal} from '../src/simulation/fauna.ts';
const grid={min:-47,max:47,walkable:()=>true};
function readyArmory(){
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);
 assert.ok(enableKitchen(s));
 s.territory=createTerritory(s.grid,[])!;
 s.arsenal=createArsenal();
 // The old east-facing entrance (-6,-6) overlaps a reserved sleeping cell.
 assert.equal(placeSpatialBuilding(s,'forge','armería',{x:-8,z:-6},1),null);
 // Find a legal site through the production placement API, including its access.
 for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++)for(const rotation of [0,1,2,3] as const){
  const b=placeSpatialBuilding(s,'forge','armería',{x,z},rotation);
  if(!b)continue;
  b.stage=6;
  assert.ok(findPath(s.grid,s.depot.position,b.center));
  return {w,s,b,a:s.arsenal};
 }
 return assert.fail('No legal armory site in the founding territory');
}
test('new real camp has one completed free chief residence and exclusive access after election',()=>{const w=createFoundingWorld(),s=createSpatialWorld(w),chief=createChief(w);for(const enable of [enableKitchen,enableWorkshop,enableArchery,enableMace,enableFauna,enableFarm,enablePen,enableTerritory])assert.ok(enable(s),enable.name);enableFishing(s);const b=enableFounderResidence(s);assert.ok(b);assert.equal(b.stage,6);assert.equal(w.villagers.length,14);assert.equal(enableFounderResidence(s),b);assert.equal(s.buildings.filter(b=>b.kind==='casa del jefe').length,1);assert.ok(findPath(privateResidenceGrid(s.grid,s.buildings,true),b.access,b.center));assert.equal(findPath(privateResidenceGrid(s.grid,s.buildings,false),b.access,b.center),null);assert.ok(findPath(privateResidenceGrid(s.grid,s.buildings,false),b.center,b.access));for(const tick of [0,14,28,42])assert.ok(findPath(s.grid,b.access,chiefLeisureGoal(b,tick).point));assert.ok(chooseChief(w,chief,w.villagers[1]!.id));assert.equal(findPath(privateResidenceGrid(s.grid,s.buildings,chief.id===w.villagers[0]!.id),b.access,b.center),null);});
test('weapon production consumes exact materials, requires travel, deposits once, assigns only unequipped adults',()=>{const {w,s,b,a}=readyArmory(),v=w.villagers[0]!,recipient=w.villagers[1]!;v.job='armero';v.activity='trabajar';const agent=s.agents.get(v.id)!;agent.position={...s.depot.position};deposit(s.depot.inventory,'madera',2);deposit(s.depot.inventory,'piedra',1);assert.equal(weaponAvailable(w,b,'lanza de cobre'),false);assert.equal(selectProduction(a,w,b,'mazo de hierro'),false);assert.equal(arsenalTurn(w,s,v,agent),true);assert.equal(quantity(s.depot.inventory,'madera'),0);assert.equal(quantity(v.inventory,'madera'),2);assert.equal(arsenalTurn(w,s,v,agent),false);assert.equal(a.order!.progress,0);agent.position={...b.center};for(let i=0;i<3;i++)assert.equal(arsenalTurn(w,s,v,agent),true);assert.equal(quantity(v.inventory,'madera'),0);assert.equal(quantity(v.inventory,'piedra'),0);assert.equal(a.order!.carrier,v.id);assert.equal(a.stock.size,0);agent.position={...s.depot.position};assert.equal(arsenalTurn(w,s,v,agent),true);assert.equal(a.stock.get('lanza de piedra'),1);assert.equal(a.order,null);assert.ok(assignWeapon(a,recipient,'lanza de piedra'));assert.equal(assignWeapon(a,recipient,'lanza de piedra'),false);const ra=s.agents.get(recipient.id)!;ra.position={...s.depot.position};recipient.activity='trabajar';assert.equal(arsenalTurn(w,s,recipient,ra),true);assert.equal(equippedWeapon(s,recipient.id),'lanza de piedra');assert.equal(a.pending.size,0);assert.ok(validArsenal(a,w,s));});
test('fishing requires spear or net and hunting uses the equipped game weapon',()=>{const {w,s,a}=readyArmory(),v=w.villagers[0]!;assert.equal(canFishWith(undefined),false);assert.equal(canFishWith('mazo de piedra'),false);assert.ok(canFishWith('lanza de piedra'));assert.ok(canFishWith('red de pesca'));assert.equal(canHuntWith('red de pesca'),false);assert.ok(enableFishing(s));v.job='pescador';v.activity='trabajar';stepSpatial(w,s);assert.equal(s.agents.get(v.id)!.weaponAction,'no-weapon');assert.ok(s.fishing!.sites.every(p=>p.owner!==v.id));a.equipment.set(v.id,'lanza de piedra');stepSpatial(w,s);assert.notEqual(s.agents.get(v.id)!.weaponAction,'no-weapon');const animal:Animal={id:'prey',species:'conejo',position:{x:4,z:10},previous:{x:4,z:10},alive:true,meat:4,owner:v.id};assert.equal(captureWithWeapon({animals:[animal]},animal,v,{x:0,z:10},'lanza de piedra',grid),false);assert.equal(captureWithWeapon({animals:[animal]},animal,v,{x:2,z:10},'mazo de piedra',grid),false);assert.ok(captureWithWeapon({animals:[animal]},animal,v,{x:2,z:10},'lanza de piedra',grid));assert.equal(animal.alive,false);assert.equal(animal.meat,4);});
test('Firebase payload round trip preserves stock, assigned equipment, active order and residence',()=>{const {w,s,b,a}=readyArmory(),chief=createChief(w);assert.ok(enableFounderResidence(s));a.stock.set('lanza de piedra',2);a.equipment.set(w.villagers[0]!.id,'mazo de piedra');assert.ok(assignWeapon(a,w.villagers[1]!,'lanza de piedra'));a.order={weapon:'lanza de piedra',progress:2,carrier:null};const snap=captureSnapshot(w,s,chief),record=prepareCloudRecord('test-owner','1',snap),restored=restoreSnapshot(decodeCloudRecord(record,'test-owner','1').snapshot,grid);assert.deepEqual(captureSnapshot(restored.world,restored.spatial,restored.chief),snap);assert.equal(restored.spatial.arsenal!.stock.get('lanza de piedra'),1);assert.throws(()=>decodeCloudRecord(record,'other-owner','1'));const invalid=structuredClone(snap);invalid.spatial.arsenal!.equipment.set('ghost','lanza de piedra');assert.throws(()=>prepareCloudRecord('test-owner','1',invalid));assert.equal(b.level,1);});
