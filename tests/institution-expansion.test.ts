import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildingFootprint,validFootprint} from '../src/simulation/footprint.ts';
import {placeBuilding,requestUpgrade,sleepBonus,type BuildingKind,type HutLevel} from '../src/simulation/construction.ts';
import {institutionSlots,selectInstitutionSlot} from '../src/simulation/institution-slots.ts';
import {buildingGrid} from '../src/simulation/interiors.ts';
import {findPath} from '../src/world/navigation.ts';
import {createWorld} from '../src/simulation/world.ts';
import {createLifecycle} from '../src/simulation/lifecycle.ts';
import {recordLessons,type LessonParticipant} from '../src/simulation/education.ts';
import {treatPatient} from '../src/simulation/wellbeing.ts';
import {deposit} from '../src/simulation/inventory.ts';
const base={min:-47,max:47,walkable:()=>true};
function make(kind:BuildingKind,level:HutLevel=5){const b=placeBuilding([],base,'b',kind,{x:10,z:0},0)!;b.stage=6;b.level=level;b.footprint=buildingFootprint(kind,b.center,b.rotation,level);return b;}
test('school and clinic slots unlock only on completed footprint and are reachable',()=>{
 for(const kind of ['escuela','clínica'] as const){const b=make(kind,1),grid=buildingGrid(base,[b]);assert.ok(requestUpgrade(b));b.previousFootprint=b.footprint;b.footprint=buildingFootprint(kind,b.center,b.rotation,2);assert.equal(institutionSlots(b).length,1);assert.ok(validFootprint(b));
 b.level=5;b.upgrade=null;delete b.previousFootprint;b.footprint=buildingFootprint(kind,b.center,b.rotation,5);const slots=institutionSlots(b);assert.equal(slots.length,kind==='escuela'?8:5);assert.ok(slots.every(p=>findPath(grid,b.access,p)));assert.equal(selectInstitutionSlot([b],kind,grid,b.access,slots),null);}
});
test('teacher provides lessons to multiple pupils in separate assigned positions',()=>{
 const b=make('escuela'),w=createWorld(),life=createLifecycle(),teacher=w.villagers[0]!;teacher.job='maestro';teacher.activity='trabajar';const agents=new Map<string,LessonParticipant>([[teacher.id,{position:b.access,educationAction:'teaching',executing:true}]]);
 for(const [i,p] of w.villagers.slice(1,4).entries()){p.ageYears=10;p.job='sin asignar';p.activity='descansar';agents.set(p.id,{position:institutionSlots(b)[i]!,educationAction:'studying',executing:true});}
 recordLessons(life,w,[b],agents);for(const p of w.villagers.slice(1,4))assert.ok((life.learning.get(p.id)??0)>0);
});
test('healer treats a patient in an annex bed only with actual supplies',()=>{
 const b=make('clínica'),w=createWorld(),healer=w.villagers[0]!,patient=w.villagers[1]!;healer.job='curandero';healer.activity='trabajar';patient.health=50;deposit(healer.inventory,'fruta',1);
 assert.ok(treatPatient(b,healer,patient,b.access,institutionSlots(b)[4]!));assert.equal(patient.health,65);assert.equal(treatPatient(b,healer,patient,b.access,institutionSlots(b)[4]!),false);
});
test('chief residence is private, large from the start, and never requests an upgrade',()=>{const b=placeBuilding([],base,'chief','casa del jefe',{x:10,z:0},0)!;b.stage=6;assert.equal(sleepBonus(b),6);assert.equal(requestUpgrade(b),false);assert.equal(b.footprint.length,15);assert.ok(validFootprint(b));b.level=5;b.footprint=buildingFootprint(b.kind,b.center,b.rotation,5);assert.ok(validFootprint(b),'legacy estate remains readable');assert.equal(sleepBonus(b),6);});

