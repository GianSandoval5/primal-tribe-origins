import {completed,type Building,type BuildingKind} from './construction.ts';
import {quantity,transfer,withdraw,type Inventory} from './inventory.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {Villager} from './world.ts';
export const WELL_CAPACITY=12,MAX_WELLS=10,MAX_CLINICS=10;
export interface Wellbeing {stock:Map<string,number>}
export function isWellbeingBuilding(kind:BuildingKind):boolean{return kind==='pozo'||kind==='clínica';}
export function canPlaceWellbeing(buildings:readonly Building[],kind:BuildingKind):boolean{return isWellbeingBuilding(kind)&&buildings.filter(b=>b.kind===kind).length<(kind==='pozo'?MAX_WELLS:MAX_CLINICS);}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function createWellbeing(buildings:readonly Building[]):Wellbeing|null{
 const wells=buildings.filter(b=>b.kind==='pozo'&&completed(b));return wells.length?{stock:new Map(wells.map(b=>[b.id,WELL_CAPACITY]))}:null;
}
export function refreshWells(w:Wellbeing,buildings:readonly Building[]):void{
 const wells=buildings.filter(b=>b.kind==='pozo'&&completed(b));
 for(const id of w.stock.keys())if(!wells.some(b=>b.id===id))w.stock.delete(id);
 for(const b of wells)w.stock.set(b.id,Math.min(WELL_CAPACITY,(w.stock.get(b.id)??WELL_CAPACITY)+1));
}
export function tickWellbeing(v:Villager):void{
 if(v.ageYears<3)return;
 v.thirst=Math.min(100,(v.thirst??0)+2);v.health=v.health??100;
 if(v.thirst>=90||v.hunger>=90)v.health=Math.max(30,v.health-1);
 else if(v.thirst<40&&v.hunger<40&&v.energy>=50&&v.activity==='descansar')v.health=Math.min(100,v.health+1);
}
export function waterGoal(w:Wellbeing,buildings:readonly Building[],grid:Grid,from:Point):Building|null{
 let best:Building|null=null,length=Infinity;
 for(const b of buildings){if(b.kind!=='pozo'||!completed(b)||(w.stock.get(b.id)??0)<=0)continue;const route=findPath(grid,from,b.access);if(route&&route.length<length){best=b;length=route.length;}}
 return best;
}
export function drink(w:Wellbeing,b:Building,v:Villager,position:Point):boolean{
 const stock=w.stock.get(b.id)??0;
 if(b.kind!=='pozo'||!completed(b)||v.ageYears<3||(v.thirst??0)<60||stock<1||!same(position,b.access))return false;
 w.stock.set(b.id,stock-1);v.thirst=Math.max(0,v.thirst!-50);return true;
}
export function clinicGoal(buildings:readonly Building[],grid:Grid,from:Point,reserved:readonly Point[]):Building|null{
 let best:Building|null=null,length=Infinity;
 for(const b of buildings){if(b.kind!=='clínica'||!completed(b)||reserved.some(p=>same(p,b.center)))continue;const route=findPath(grid,from,b.center);if(route&&route.length<length){best=b;length=route.length;}}
 return best;
}
export function needsCare(v:Villager):boolean{return v.ageYears>=3&&(v.health??100)<70;}
export function pickCareSupply(healer:Villager,depot:Inventory):boolean{return healer.ageYears>=18&&healer.job==='curandero'&&quantity(healer.inventory,'fruta')===0&&quantity(depot,'fruta')>8&&transfer(depot,healer.inventory,'fruta',1);}
export function treatPatient(b:Building,healer:Villager,patient:Villager,healerPosition:Point,patientPosition:Point):boolean{
 if(b.kind!=='clínica'||!completed(b)||healer.id===patient.id||healer.job!=='curandero'||healer.ageYears<18||healer.activity!=='trabajar'||!needsCare(patient)||!same(healerPosition,b.access)||!same(patientPosition,b.center)||!withdraw(healer.inventory,'fruta',1))return false;
 patient.health=Math.min(100,(patient.health??100)+15);return true;
}
export function validWellbeing(w:Wellbeing,buildings:readonly Building[]):boolean{
 return !!w&&w.stock instanceof Map&&w.stock.size<=MAX_WELLS&&[...w.stock].every(([id,n])=>buildings.some(b=>b.id===id&&b.kind==='pozo'&&completed(b))&&Number.isSafeInteger(n)&&n>=0&&n<=WELL_CAPACITY);
}
