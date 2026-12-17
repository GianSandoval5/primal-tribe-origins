import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {placeBuilding,requestUpgrade,type HutLevel} from '../src/simulation/construction.ts';
import {buildingFootprint} from '../src/simulation/footprint.ts';
import {buildingGrid} from '../src/simulation/interiors.ts';
import {clubSlots,clubOpen,canParty,canDJ,selectClub,staffedClub,recordClubRest,type ClubAgent} from '../src/simulation/nightclub.ts';
import {createNightclubModel,animateNightclub} from '../src/render/nightclub.ts';
import {findPath} from '../src/world/navigation.ts';
const grid={min:-47,max:47,walkable:()=>true};
function make(level:HutLevel=1){const b=placeBuilding([],grid,'club','discoteca',{x:10,z:0},0)!;b.stage=6;b.level=level;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,level);return b;}
test('club capacity follows completed expansion and dance and pool positions are distinct and reachable',()=>{
 const b=make(),nav=buildingGrid(grid,[b]);assert.equal(clubSlots(b).length,5);assert.ok(requestUpgrade(b));b.previousFootprint=b.footprint;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,2);assert.equal(clubSlots(b).length,5);
 b.level=5;b.upgrade=null;delete b.previousFootprint;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,5);const slots=clubSlots(b);assert.equal(slots.length,16);assert.equal(new Set(slots.map(s=>s.point.x+','+s.point.z)).size,16);assert.ok(slots.every(s=>findPath(nav,b.access,s.point)));
});
test('nightlife requires adult participants with sufficient energy and a physical DJ',()=>{
 const w=createWorld(),b=make(),dj=w.villagers[0]!,v=w.villagers[1]!;w.tick=135;dj.job='DJ';dj.activity='trabajar';v.activity='descansar';assert.ok(clubOpen(w.tick));assert.ok(canDJ(dj,w));assert.ok(canParty(v,w));v.ageYears=17;assert.equal(canParty(v,w),false);v.ageYears=25;v.energy=39;assert.equal(canParty(v,w),false);v.energy=60;
 const nav=buildingGrid(grid,[b]),p=clubSlots(b)[0]!.point,agents=new Map<string,ClubAgent>([[dj.id,{position:b.access,destination:b.center,executing:false,clubAction:'to-dj'}],[v.id,{position:p,destination:p,executing:true,clubAction:'dancing'}]]);
 assert.equal(staffedClub(b,w,agents),false);assert.equal(selectClub([b],nav,b.access,[],false,false,x=>staffedClub(x,w,agents)),null);recordClubRest(w,[b],agents);assert.equal(v.energy,60);
 agents.set(dj.id,{position:b.center,destination:b.center,executing:true,clubAction:'mixing'});assert.ok(staffedClub(b,w,agents));recordClubRest(w,[b],agents);assert.equal(v.energy,61);
 w.tick=30;assert.equal(clubOpen(w.tick),false);assert.equal(canDJ(dj,w),false);
});
test('club renderer includes pool surfaces, DJ decks and non-flashing color lighting',()=>{
 const b=make(5),m=createNightclubModel(b);assert.equal(m.water.length,8);assert.equal(m.records.length,2);animateNightclub(m,1,true);assert.ok(m.lights.every(x=>x.emissiveIntensity>0));animateNightclub(m,2,false);assert.ok(m.lights.every(x=>x.emissiveIntensity===0));
});
