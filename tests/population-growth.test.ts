import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,createFoundingWorld} from '../src/simulation/world.ts';
import {placeHut,type HutLevel} from '../src/simulation/construction.ts';
import {homeFootprint} from '../src/simulation/footprint.ts';
import {buildingGrid,familyBedPoints} from '../src/simulation/interiors.ts';
import {createFamilies,tickFamilies,familyFoodTarget,dependentCapacity,canPlanFamily,familyVisitGoal,inheritedAppearance,GESTATION_TICKS} from '../src/simulation/families.ts';
import type {Homes} from '../src/simulation/homes.ts';
const grid={min:-47,max:47,walkable:()=>true};
function setup(level:HutLevel=3){
 const w=createFoundingWorld();
 const a=placeHut([],grid,'a',{x:10,z:0},0)!,b=placeHut([],grid,'b',{x:-10,z:0},0)!;
 for(const h of [a,b]){h.stage=6;h.level=level;h.footprint=homeFootprint(h.center,h.rotation,level);}
 const houses=[a,b],homes:Homes=new Map(),positions=new Map<string,{x:number;z:number}>();
 for(const [i,h] of houses.entries()){const p=w.villagers[i*2]!,q=w.villagers[i*2+1]!;p.partnerId=q.id;q.partnerId=p.id;homes.set(h.id,{buildingId:h.id,members:[p.id,q.id]});positions.set(p.id,familyBedPoints(h)[0]);positions.set(q.id,familyBedPoints(h)[1]);}
 return {w,houses,homes,positions,f:createFamilies(),nav:buildingGrid(grid,houses,()=>true)};
}
test('founder population can start two concurrent pregnancies with 20 prepared meals',()=>{
 const {w,houses,homes,positions,f,nav}=setup();assert.equal(w.food,20);assert.equal(familyFoodTarget(w.villagers.length),16);
 tickFamilies(f,w,homes,houses,nav,positions);assert.equal(f.pregnancies.size,2);
 for(let i=0;i<GESTATION_TICKS-1;i++)assert.equal(tickFamilies(f,w,homes,houses,nav,positions).length,0);
 const born=tickFamilies(f,w,homes,houses,nav,positions);assert.equal(born.length,2);assert.equal(new Set(born.map(b=>b.child.id)).size,2);assert.equal(f.nurseries.size,2);
});
test('no new pregnancy without ready family, food, age or an available home',()=>{
 const {w,houses,homes,positions,f,nav}=setup();tickFamilies(f,w,homes,houses,nav,positions,undefined,20,false);assert.equal(f.pregnancies.size,0);
 w.food=15;tickFamilies(f,w,homes,houses,nav,positions);assert.equal(f.pregnancies.size,0);
 const parents=homes.get(houses[0]!.id)!.members;w.villagers[1]!.ageYears=17;assert.equal(canPlanFamily(f,w,houses[0]!,parents,undefined,20),false);
});
test('family capacity follows expanded beds and counts children until adulthood',()=>{
 const {w,houses,homes,f}=setup(5),b=houses[0]!,parents=homes.get(b.id)!.members;assert.equal(dependentCapacity(b),2);
 const child={...createWorld().villagers[2]!,id:'older-child',ageYears:8,parentIds:[...parents]};w.villagers.push(child);
 assert.ok(canPlanFamily(f,w,b,parents,undefined,30));
 w.villagers.push({...child,id:'second-child',ageYears:12});assert.equal(canPlanFamily(f,w,b,parents,undefined,30),false);
 child.ageYears=18;assert.ok(canPlanFamily(f,w,b,parents,undefined,30));
});
test('family visit directs both parents to distinct beds and mother returns at term',()=>{
 const {w,houses,homes,f}=setup(),a=w.villagers[0]!,b=w.villagers[1]!,house=houses[0]!;
 assert.deepEqual(familyVisitGoal(f,w,homes,houses,a),familyBedPoints(house)[0]);assert.deepEqual(familyVisitGoal(f,w,homes,houses,b),familyBedPoints(house)[1]);
 f.pregnancies.set(house.id,{buildingId:house.id,parents:[a.id,b.id],motherId:b.id,progress:GESTATION_TICKS});
 assert.equal(familyVisitGoal(f,w,homes,houses,a),null);assert.deepEqual(familyVisitGoal(f,w,homes,houses,b),familyBedPoints(house)[1]);
});
test('inherited appearance is deterministic and blends parental skin and clothing',()=>{
 const [a,b]=createWorld().villagers;const child=inheritedAppearance(a!,b!,'child-0');assert.deepEqual(child,inheritedAppearance(a!,b!,'child-0'));assert.notEqual(child.skin,a!.appearance.skin);assert.notEqual(child.skin,b!.appearance.skin);assert.ok([a!.appearance.hair,b!.appearance.hair].includes(child.hair));assert.equal(child.height,.52);
});
