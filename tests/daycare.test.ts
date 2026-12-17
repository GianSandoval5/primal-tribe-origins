import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {placeBuilding,requestUpgrade,type HutLevel} from '../src/simulation/construction.ts';
import {buildingFootprint} from '../src/simulation/footprint.ts';
import {buildingGrid} from '../src/simulation/interiors.ts';
import {createLifecycle} from '../src/simulation/lifecycle.ts';
import {canPlay,canSupervise,daycareSlots,recordDaycare,selectDaycare,type DaycareAgent} from '../src/simulation/daycare.ts';
import {findPath} from '../src/world/navigation.ts';
const base={min:-47,max:47,walkable:()=>true};
function make(level:HutLevel=1){const b=placeBuilding([],base,'daycare','guardería',{x:10,z:0},0)!;b.stage=6;b.level=level;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,level);return b;}
test('daycare grows to twelve reachable distinct positions without opening reserved land early',()=>{
 const b=make(),grid=buildingGrid(base,[b]);assert.equal(daycareSlots(b).length,4);assert.ok(requestUpgrade(b));b.previousFootprint=b.footprint;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,2);assert.equal(daycareSlots(b).length,4);
 b.upgrade=null;delete b.previousFootprint;b.level=5;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,5);const slots=daycareSlots(b);assert.equal(slots.length,12);assert.equal(new Set(slots.map(p=>p.x+','+p.z)).size,12);assert.ok(slots.every(p=>findPath(grid,b.access,p)));assert.equal(selectDaycare([b],grid,b.access,slots),null);
});
test('play is age appropriate and alternates with school for older children',()=>{
 const w=createWorld(),v=w.villagers[0]!;v.activity='descansar';v.ageYears=2;assert.equal(canPlay(v,w,false),false);v.ageYears=4;assert.ok(canPlay(v,w,true));v.ageYears=9;w.tick=70;assert.equal(canPlay(v,w,true),false);assert.ok(canPlay(v,w,false));v.ageYears=12;assert.equal(canPlay(v,w,false),false);
});
test('supervised play consumes real meals and adds learning only with physical attendance',()=>{
 const w=createWorld(),life=createLifecycle(),b=make(),child=w.villagers[0]!,care=w.villagers[1]!;child.ageYears=5;child.activity='descansar';child.hunger=40;care.job='cuidador';care.activity='trabajar';w.tick=3;
 const p=daycareSlots(b)[0]!,agents=new Map<string,DaycareAgent>([[child.id,{position:p,destination:p,executing:true,daycareAction:'playing'}],[care.id,{position:b.access,destination:b.center,executing:true,daycareAction:'to-care'}]]);
 assert.ok(canSupervise(care));recordDaycare(life,w,[b],agents);assert.equal(w.food,60);assert.equal(life.learning.get(child.id),undefined);
 agents.set(care.id,{position:b.center,destination:b.center,executing:true,daycareAction:'supervising'});recordDaycare(life,w,[b],agents);assert.equal(w.food,59);assert.equal(child.hunger,5);assert.equal(life.learning.get(child.id),1);
});
