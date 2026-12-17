import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld} from '../src/simulation/spatial.ts';
import {placeBuilding,requestUpgrade,type BuildingKind,type HutLevel} from '../src/simulation/construction.ts';
import {buildingFootprint} from '../src/simulation/footprint.ts';
import {practiceLanes,practiceStations,reconcileServices,validServices} from '../src/simulation/services.ts';
import {createArsenal} from '../src/simulation/arsenal.ts';
import {defensePower} from '../src/simulation/training-readiness.ts';
import {createTerritory} from '../src/simulation/territory.ts';
import {stepRaids} from '../src/simulation/raid-spatial.ts';
import {createRaids} from '../src/simulation/incursions.ts';
import {findPath} from '../src/world/navigation.ts';
const grid={min:-47,max:47,walkable:()=>true};
function make(s:ReturnType<typeof createSpatialWorld>,kind:BuildingKind,level:HutLevel=1,rotation=0 as 0|1|2|3){const b=placeBuilding(s.buildings,s.grid,kind,kind,{x:kind==='campo de tiro'?-8:8,z:0},rotation)!;b.level=level;b.stage=6;b.footprint=buildingFootprint(kind,b.center,b.rotation,level);return b;}
test('expanded training fields unlock five distinct positions and keep original lane and station identities',()=>{
 for(const rotation of [0,1,2,3] as const){const s=createSpatialWorld(createWorld(),grid,[]),a=make(s,'campo de tiro',1,rotation),m=make(s,'campo de mazo',1,rotation);reconcileServices(s);const first=s.archery!.lanes.at(-1)!,old=s.mace!.stations.at(-1)!;first.arrows=2;old.strikes=3;s.archery!.experience.set('v0',20);
 assert.ok(requestUpgrade(a));a.previousFootprint=a.footprint;a.footprint=buildingFootprint(a.kind,a.center,a.rotation,2);reconcileServices(s);assert.equal(practiceLanes(a).length,1);
 for(const b of [a,m]){b.level=5;b.upgrade=null;delete b.previousFootprint;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,5);}
 reconcileServices(s);reconcileServices(s);assert.equal(practiceLanes(a).length,5);assert.equal(practiceStations(m).length,5);assert.equal(s.archery!.lanes.length,7);assert.equal(s.mace!.stations.length,7);assert.equal(first.arrows,2);assert.equal(old.strikes,3);assert.equal(s.archery!.experience.get('v0'),20);
 assert.equal(new Set(practiceLanes(a).flatMap(l=>[l.stand,l.target]).map(p=>p.x+','+p.z)).size,10);assert.ok(practiceLanes(a).every(l=>findPath(s.grid,l.stand,l.target)));assert.ok(practiceStations(m).every(l=>findPath(s.grid,l.stand,l.dummy)));assert.ok(validServices(s));}
});
test('defense points depend on trained adult and compatible assigned equipment',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]),v=w.villagers[0]!;make(s,'campo de tiro');reconcileServices(s);s.arsenal=createArsenal();v.job='arquero';v.activity='trabajar';
 assert.equal(defensePower(v,s),0);s.archery!.experience.set(v.id,80);assert.equal(defensePower(v,s),2);s.arsenal.equipment.set(v.id,'arco de madera');assert.equal(defensePower(v,s),3);s.arsenal.equipment.set(v.id,'red de pesca');assert.equal(defensePower(v,s),2);v.energy=20;assert.equal(defensePower(v,s),0);v.energy=100;v.ageYears=17;assert.equal(defensePower(v,s),0);
});
test('defense bonuses only apply to a physically present defender',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]),v=w.villagers[0]!;w.villagers=[v];make(s,'campo de tiro');reconcileServices(s);s.territory=createTerritory(grid,[])!;s.raids=createRaids(0);s.raids.active={position:{x:10,z:10},started:0,deadline:24,defense:0};w.tick=1;v.job='arquero';v.activity='trabajar';s.archery!.experience.set(v.id,80);s.arsenal=createArsenal();s.arsenal.equipment.set(v.id,'arco de madera');const a=s.agents.get(v.id)!;a.position={x:0,z:1};a.patrolAction='watching';a.executing=true;
 stepRaids(w,s);assert.equal(s.raids.active.defense,0);a.position={x:10,z:10};stepRaids(w,s);assert.equal(s.raids.active.defense,3);w.tick++;assert.equal(stepRaids(w,s),'repelled');
});
