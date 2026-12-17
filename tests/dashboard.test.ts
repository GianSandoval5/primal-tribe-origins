import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld} from '../src/simulation/spatial.ts';
import {placeBuilding} from '../src/simulation/construction.ts';
import {buildingFootprint} from '../src/simulation/footprint.ts';
import {dashboardSummary,sampleResources,resourceTrend,type ResourceSample} from '../src/simulation/dashboard.ts';
import {deposit} from '../src/simulation/inventory.ts';
const grid={min:-47,max:47,walkable:()=>true};
test('dashboard counts ages, mutual partners, actual needs, and adult jobs without modifying the world',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);w.villagers[0]!.ageYears=2;w.villagers[1]!.ageYears=8;w.villagers[2]!.ageYears=15;w.villagers[3]!.ageYears=65;w.villagers[4]!.hunger=70;
 const a=w.villagers[5]!,b=w.villagers[6]!;a.partnerId=b.id;b.partnerId=a.id;
 const before=structuredClone(w),d=dashboardSummary(w,s);assert.deepEqual(d.population,{babies:1,children:1,teens:1,adults:4,elders:1});assert.equal(d.families.couples,1);assert.equal(d.needs.hungry,1);assert.equal(d.professions.reduce((n,p)=>n+p.count,0),5);assert.ok(d.alerts.some(a=>a.id==='hunger'&&a.urgent));assert.deepEqual(w,before);
});
test('dashboard counts built capacity but not reserved expansion, actual patients and missing staff',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);const home=placeBuilding(s.buildings,s.grid,'h','cabaña',{x:10,z:0},0)!;home.stage=6;home.level=5;home.footprint=buildingFootprint(home.kind,home.center,0,5);s.homes=new Map([[home.id,{buildingId:home.id,members:[w.villagers[0]!.id,w.villagers[1]!.id]}]]);s.beds.set('h#bed-2',w.villagers[2]!.id);
 const clinic=placeBuilding(s.buildings,s.grid,'c','clínica',{x:-10,z:0},0)!;clinic.stage=6;clinic.upgrade=2;clinic.previousFootprint=clinic.footprint;clinic.footprint=buildingFootprint(clinic.kind,clinic.center,0,2);
 const a=s.agents.get(w.villagers[4]!.id)!;a.position=clinic.center;a.executing=true;a.wellbeingAction='patient';
 const d=dashboardSummary(w,s);assert.deepEqual(d.housing,{houses:1,beds:4,reservedBeds:3,freeBeds:1});assert.equal(d.services.find(s=>s.name==='Clínica')!.capacity,1);assert.equal(d.services.find(s=>s.name==='Clínica')!.occupied,1);assert.ok(d.alerts.some(a=>a.id==='staff-Clínica'));assert.equal(d.construction.upgrading,1);
});
test('resource trends are actual net changes, bounded to sixty cycles and reset on rewind',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]),history:ResourceSample[]=[];s.depot.inventory.unlimited=true;sampleResources(history,0,dashboardSummary(w,s));assert.equal(resourceTrend(history),null);
 for(let i=1;i<=70;i++){deposit(s.depot.inventory,'madera',1);w.food--;sampleResources(history,i,dashboardSummary(w,s));}
 assert.ok(history.length<=61);assert.deepEqual(resourceTrend(history),{ticks:60,prepared:-60,raw:0,wood:60,stone:0,population:0});sampleResources(history,3,dashboardSummary(w,s));assert.equal(resourceTrend(history),null);
});
