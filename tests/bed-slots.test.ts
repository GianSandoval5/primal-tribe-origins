import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,stepSpatial} from '../src/simulation/spatial.ts';
import {placeHut,type HutLevel} from '../src/simulation/construction.ts';
import {homeFootprint} from '../src/simulation/footprint.ts';
import {bedCapacity,lodgingSlots,reserveLodging,assignedLodging} from '../src/simulation/bed-slots.ts';
import {buildingGrid,releaseBed} from '../src/simulation/interiors.ts';
import {lodgingSleeping} from '../src/render/home-view.ts';
import {createHutModel} from '../src/render/building.ts';
import {createChief} from '../src/simulation/chief.ts';
import {captureSnapshot} from '../src/persistence/snapshot.ts';
import {importBackup} from '../src/persistence/import.ts';
import {exportBackup} from '../src/persistence/backup.ts';
const grid={min:-47,max:47,walkable:()=>true};
const make=(level:HutLevel=5)=>{const b=placeHut([],grid,'large',{x:10,z:0},0)!;b.level=level;b.stage=6;b.footprint=homeFootprint(b.center,b.rotation,level);return b;};
test('completed expanded homes have one to four physical beds by level; reserved land grants no early beds',()=>{
 for(const [level,count] of [[1,1],[2,2],[3,2],[4,3],[5,4]] as const)assert.equal(bedCapacity(make(level)),count);
 const b=make(5);b.level=4;b.upgrade=5;b.previousFootprint=homeFootprint(b.center,b.rotation,4);assert.equal(bedCapacity(b),3);
});
test('four residents reserve distinct reachable beds and fifth waits for an available slot',()=>{
 const w=createWorld(),b=make(),g=buildingGrid(grid,[b]),beds=new Map<string,string>();
 for(const v of w.villagers.slice(0,4))assert.ok(reserveLodging([b],beds,null,v,g,{x:5,z:3},[]));
 assert.equal(beds.size,4);assert.equal(new Set(w.villagers.slice(0,4).map(v=>JSON.stringify(assignedLodging([b],beds,v.id)?.point))).size,4);
 assert.equal(reserveLodging([b],beds,null,w.villagers[4]!,g,{x:5,z:3},[]),null);
 releaseBed(beds,w.villagers[0]!.id);assert.ok(reserveLodging([b],beds,null,w.villagers[4]!,g,{x:5,z:3},[]));
});
test('family extra beds are reserved for children, parents and strangers cannot occupy them',()=>{
 const w=createWorld(),b=make(),g=buildingGrid(grid,[b],()=>true),beds=new Map<string,string>(),parents:[string,string]=[w.villagers[0]!.id,w.villagers[1]!.id],homes=new Map([[b.id,{buildingId:b.id,members:parents}]]);
 const child=w.villagers[2]!;child.parentIds=parents;child.ageYears=8;
 assert.equal(reserveLodging([b],beds,homes,w.villagers[3]!,g,{x:5,z:3},[]),null);
 const slot=reserveLodging([b],beds,homes,child,g,{x:5,z:3},[])!;assert.ok(slot.index>=2);assert.ok(lodgingSleeping([b],beds,child.id,slot.point));
 const model=createHutModel(b);assert.equal(model.familyBeds.visible,true);assert.equal(model.extraBeds.children.length,2);
});
test('four simultaneous reservations survive backup and restore',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]),b=make();s.buildings.push(b);
 for(const v of w.villagers.slice(0,4))assert.ok(reserveLodging(s.buildings,s.beds,null,v,s.grid,s.agents.get(v.id)!.position,[]));
 const snapshot=captureSnapshot(w,s,createChief(w));assert.deepEqual(importBackup(exportBackup(snapshot)),snapshot);
 assert.equal(lodgingSlots(b).length,4);
});
test('four exhausted inhabitants can reach distinct beds in the simulation',()=>{
 const w=createWorld();w.villagers=w.villagers.slice(0,4);const s=createSpatialWorld(w,grid,[]),b=make();s.buildings.push(b);
 for(const v of w.villagers){v.energy=0;v.job='sin asignar';}
 let four=false;for(let tick=0;tick<25;tick++){w.food=60;for(const v of w.villagers){v.energy=0;v.hunger=0;}stepSpatial(w,s);if(w.villagers.every(v=>{const a=s.agents.get(v.id)!;return a.executing&&!!lodgingSleeping([b],s.beds,v.id,a.position);})){four=true;break;}}
 assert.ok(four);
});
