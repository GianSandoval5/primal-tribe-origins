import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildingFootprint,builtExpansionLevel,validFootprint} from '../src/simulation/footprint.ts';
import {placeBuilding,executeBuild} from '../src/simulation/construction.ts';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,requestSpatialUpgrade} from '../src/simulation/spatial.ts';
import {kitchenSeats,reconcileServices} from '../src/simulation/services.ts';
import {deposit,createInventory} from '../src/simulation/inventory.ts';
import {findPath} from '../src/world/navigation.ts';
import {createServiceModel} from '../src/render/services.ts';
import {createStorageModel} from '../src/render/storage.ts';
const grid={min:-47,max:47,walkable:()=>true};
const kinds=['cocina','armería','almacén'] as const;
test('service footprints have different nested dimensions and preserve entrances in every rotation',()=>{
 for(const kind of kinds)for(const rotation of [0,1,2,3] as const){const b=placeBuilding([],grid,'b',kind,{x:10,z:0},rotation)!;let old=b.footprint;
 for(const level of [2,3,4,5] as const){b.level=level;b.footprint=buildingFootprint(kind,b.center,rotation,level);assert.ok(b.footprint.length>old.length);assert.ok(old.every(p=>b.footprint.some(q=>q.x===p.x&&q.z===p.z)));assert.ok(validFootprint(b));assert.ok(!b.footprint.some(p=>p.x===b.access.x&&p.z===b.access.z));old=b.footprint;}}
});
test('kitchen upgrade reserves terrain without opening it, keeps reservations and unlocks new seats',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]),b=placeBuilding(s.buildings,s.grid,'k','cocina',{x:10,z:0},0)!;b.stage=6;reconcileServices(s,w);const old=kitchenSeats(b);s.kitchen!.reservations.set(0,w.villagers[0]!.id);
 assert.ok(requestSpatialUpgrade(s,b).ok);assert.equal(builtExpansionLevel(b),1);const extra=b.footprint.find(p=>!b.previousFootprint!.some(q=>p.x===q.x&&p.z===q.z))!;assert.equal(s.grid.walkable(extra),false);assert.deepEqual(kitchenSeats(b),old);
 deposit(b.materials,'madera',4);deposit(b.materials,'piedra',2);assert.ok(executeBuild(b,createInventory(12),s.depot,b.access,{kind:'work',goal:b.access},4));reconcileServices(s,w);
 assert.equal(kitchenSeats(b).length,6);assert.deepEqual(kitchenSeats(b).slice(0,4),old);assert.equal(s.kitchen!.reservations.get(0),w.villagers[0]!.id);assert.ok(findPath(s.grid,s.depot.position,extra));
});
test('expanded kitchen seats are distinct, reachable and keep index order at every level',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]),b=placeBuilding(s.buildings,s.grid,'k','cocina',{x:10,z:0},1)!;b.stage=6;let old=kitchenSeats(b);
 for(const l of [2,3,4,5] as const){b.level=l;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,l);const seats=kitchenSeats(b);assert.deepEqual(seats.slice(0,old.length),old);assert.equal(new Set(seats.map(p=>p.x+','+p.z)).size,seats.length);assert.ok(seats.every(p=>findPath(s.grid,b.access,p)));old=seats;}assert.equal(old.length,12);
});
test('annex models reflect completed footprint and pending expansion markers',()=>{
 for(const kind of kinds){const b=placeBuilding([],grid,'b',kind,{x:10,z:0},0)!;b.stage=6;b.upgrade=2;b.previousFootprint=b.footprint;b.footprint=buildingFootprint(kind,b.center,b.rotation,2);const make=kind==='almacén'?createStorageModel:createServiceModel;let model=make(b);assert.ok(model.annex.mark.children.length>0);assert.equal(model.annex.annex.children.length,0);b.level=2;b.upgrade=null;delete b.previousFootprint;model=make(b);assert.ok(model.annex.annex.children.length>0);assert.equal(model.annex.mark.children.length,0);}
});
