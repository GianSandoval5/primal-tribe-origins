import {completed,type Building} from './construction.ts';
import {bedCapacity} from './bed-slots.ts';
import {PLATE_CAPACITY} from './kitchen.ts';
import {familyBedPoints,nurseryPoint} from './interiors.ts';
import {createInventory} from './inventory.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {availableForMeeting} from './social.ts';
import {homeOf,type Homes} from './homes.ts';
import type {World,Villager} from './world.ts';
import {closeKin,type History} from './genealogy.ts';
export const GESTATION_TICKS=30,INFANT_HUNGER=25;
export interface Pregnancy {buildingId:string;parents:[string,string];motherId:string;progress:number}
export interface Nursery {buildingId:string;childId:string;parents:[string,string];birthTick:number;caregiver:string|null}
export interface Families {pregnancies:Map<string,Pregnancy>;nurseries:Map<string,Nursery>;nextBirth:number}
export const createFamilies=():Families=>({pregnancies:new Map(),nurseries:new Map(),nextBirth:0});
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
const adult=(v:Villager|undefined):v is Villager=>!!v&&Number.isFinite(v.ageYears)&&v.ageYears>=18;
export function nurseryFor(f:Families,id:string){return [...f.nurseries.values()].find(n=>n.childId===id);}
function housed(b:Building,p:Point|undefined){return !!p&&b.footprint.some(q=>same(p,q));}
// Prepared food has a fixed capacity. Do not require more prepared meals than the kitchen can hold.
export function familyFoodTarget(population:number){return Math.min(PLATE_CAPACITY,Math.max(16,population));}
export function dependentCapacity(b:Building){return b.kind==='cabaña'&&completed(b)&&b.level>=3?Math.max(1,bedCapacity(b)-2):0;}
export function dependentChildren(w:World,parents:readonly string[]){return w.villagers.filter(v=>v.ageYears<18&&v.parentIds.some(id=>parents.includes(id))).length;}
export function canPlanFamily(f:Families,w:World,b:Building,parents:readonly [string,string],history?:History,foodReserve=w.food){
 if(!dependentCapacity(b)||f.pregnancies.has(b.id)||f.nurseries.has(b.id)||dependentChildren(w,parents)>=dependentCapacity(b)||foodReserve<familyFoodTarget(w.villagers.length)+4*f.pregnancies.size)return false;
 if([...f.pregnancies.values(),...f.nurseries.values()].some(p=>p.parents.some(id=>parents.includes(id))))return false;
 const [a,c]=parents.map(id=>w.villagers.find(v=>v.id===id));
 return adult(a)&&adult(c)&&a.sex!==c.sex&&!closeKin(w,a,c,history)&&a.partnerId===c.id&&c.partnerId===a.id&&[a,c].every(v=>v.energy>=35&&v.hunger<40&&(v.health??100)>=70&&(v.thirst??0)<60);
}
export function familyVisitGoal(f:Families,w:World,homes:Homes,buildings:readonly Building[],v:Villager,history?:History,foodReserve=w.food,allowNew=true):Point|null{
 const h=homeOf(homes,v.id),b=buildings.find(b=>b.id===h?.buildingId);if(!h||!b||!completed(b)||!adult(v))return null;
 const p=f.pregnancies.get(b.id);
 // At term, return to the assigned bed, not the cradle reserved for the newborn.
 if(p?.motherId===v.id&&p.progress>=GESTATION_TICKS&&foodReserve>=familyFoodTarget(w.villagers.length))return familyBedPoints(b)[h.members[0]===v.id?0:1];
 if(!allowNew||!canPlanFamily(f,w,b,h.members,history,foodReserve))return null;
 return familyBedPoints(b)[h.members[0]===v.id?0:1];
}
function mixColor(a:number,b:number,weight:number){
 let color=0;for(const shift of [0,8,16])color|=Math.round(((a>>shift)&255)*weight+((b>>shift)&255)*(1-weight))<<shift;return color;
}
export function inheritedAppearance(mother:Villager,father:Villager,id:string):Villager['appearance']{
 let h=2166136261;for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619);
 const seed=h>>>0,weight=[.35,.5,.65][seed%3]!;
 return {skin:mixColor(mother.appearance.skin,father.appearance.skin,weight),hair:seed%2?mother.appearance.hair:father.appearance.hair,clothing:mixColor(mother.appearance.clothing,father.appearance.clothing,.5),height:.52};
}
export function tickFamilies(f:Families,w:World,homes:Homes,buildings:readonly Building[],grid:Grid,positions:ReadonlyMap<string,Point>,history?:History,foodReserve=w.food,allowNew=true):{child:Villager;position:Point}[]{
 const born:{child:Villager;position:Point}[]=[];
 const residents=(ids:readonly string[])=>ids.map(id=>w.villagers.find(v=>v.id===id));
 const ready=(ids:readonly string[])=>residents(ids).every(v=>adult(v)&&v.hunger<65);
 const foodReady=()=>foodReserve>=familyFoodTarget(w.villagers.length);
 for(const [id,p] of f.pregnancies){
  const h=homes.get(id),b=buildings.find(b=>b.id===id),mother=w.villagers.find(v=>v.id===p.motherId);
  // Keep the pregnancy paused if a home or resources are unavailable; never discard it silently.
  if(!h||!b||!completed(b)||b.level<3||!p.parents.every(id=>h.members.includes(id))||!adult(mother)||f.nurseries.has(id)||!foodReady()||!ready(p.parents))continue;
  const father=w.villagers.find(v=>v.id===p.parents.find(id=>id!==mother.id));if(!adult(father)||closeKin(w,mother,father,history))continue;
  p.progress=Math.min(GESTATION_TICKS,p.progress+1);
  const position=nurseryPoint(b);
  if(p.progress<GESTATION_TICKS||!housed(b,positions.get(mother.id))||!grid.walkable(position)||[...positions.values()].some(q=>same(q,position)))continue;
  let childId:string;do{childId='child-'+f.nextBirth++;}while(w.villagers.some(v=>v.id===childId)||born.some(v=>v.child.id===childId)||history?.has(childId));
  const other=w.villagers.find(v=>v.id===p.parents.find(id=>id!==mother.id))!;
  const child:Villager={id:childId,name:'Bebé '+f.nextBirth,sex:f.nextBirth%2?'mujer':'hombre',ageYears:0,appearance:inheritedAppearance(mother,other,childId),parentIds:[...p.parents],partnerId:null,job:'sin asignar',activity:'descansar',hunger:0,energy:100,work:0,inventory:createInventory(0)};
  f.nurseries.set(id,{buildingId:id,childId,parents:[...p.parents],birthTick:w.tick,caregiver:null});f.pregnancies.delete(id);born.push({child,position});
 }
 for(const [id,h] of homes){
  const b=buildings.find(b=>b.id===id);if(!allowNew||!b||!canPlanFamily(f,w,b,h.members,history,foodReserve-4*born.length)||!h.members.every(id=>housed(b,positions.get(id))))continue;
  const [a,c]=residents(h.members);if(!adult(a)||!adult(c))continue;
  f.pregnancies.set(id,{buildingId:id,parents:[...h.members],motherId:a.sex==='mujer'?a.id:c.id,progress:0});
 }
 return born;
}
export function planInfantCare(f:Families,w:World,buildings:readonly Building[],grid:Grid,positions:ReadonlyMap<string,Point>,kitchen:boolean,busy:string|null){
 const claimed=new Set<string>();
 for(const n of f.nurseries.values()){
  const child=w.villagers.find(v=>v.id===n.childId),b=buildings.find(b=>b.id===n.buildingId);
  if(!child||child.ageYears>=3||child.hunger<INFANT_HUNGER||!b||!completed(b)||w.food<=0){n.caregiver=null;continue;}
  const candidates=n.parents.flatMap(id=>{const v=w.villagers.find(v=>v.id===id),p=positions.get(id);if(!adult(v)||!p||id===busy||claimed.has(id)||!availableForMeeting(w,v,kitchen))return [];const path=findPath(grid,p,b.center);return path?[{id,length:path.length}]:[];});
  const chosen=candidates.find(c=>c.id===n.caregiver)??candidates.sort((a,b)=>a.length-b.length)[0];n.caregiver=chosen?.id??null;if(chosen)claimed.add(chosen.id);
 }
}
export function careDuty(f:Families,w:World,buildings:readonly Building[],id:string){
 const n=[...f.nurseries.values()].find(n=>n.caregiver===id&&w.villagers.some(v=>v.id===n.childId&&v.hunger>=INFANT_HUNGER&&v.ageYears<3));const b=buildings.find(b=>b.id===n?.buildingId);return n&&b&&completed(b)?{nursery:n,goal:b.center}:null;
}
export function feedInfant(f:Families,w:World,buildings:readonly Building[],id:string,position:Point){
 const task=careDuty(f,w,buildings,id),parent=w.villagers.find(v=>v.id===id);if(!task||!adult(parent)||!task.nursery.parents.includes(id)||!same(position,task.goal)||w.food<=0||parent.activity!=='descansar')return false;
 const child=w.villagers.find(v=>v.id===task.nursery.childId)!;w.food--;child.hunger=Math.max(0,child.hunger-35);child.energy=Math.min(100,child.energy+10);task.nursery.caregiver=null;return true;
}
