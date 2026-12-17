import {completed,type Building} from './construction.ts';
import {nurseryPoint} from './interiors.ts';
import {createInventory} from './inventory.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {availableForMeeting} from './social.ts';
import type {Homes} from './homes.ts';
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
export function tickFamilies(f:Families,w:World,homes:Homes,buildings:readonly Building[],grid:Grid,positions:ReadonlyMap<string,Point>,history?:History,foodReserve=w.food):{child:Villager;position:Point}[]{
 const born:{child:Villager;position:Point}[]=[];
 const residents=(ids:readonly string[])=>ids.map(id=>w.villagers.find(v=>v.id===id));
 const ready=(ids:readonly string[])=>residents(ids).every(v=>adult(v)&&v.hunger<65);
 const foodReady=()=>foodReserve>=Math.max(16,w.villagers.length*2);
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
  const child:Villager={id:childId,name:'Bebé '+f.nextBirth,sex:f.nextBirth%2?'mujer':'hombre',ageYears:0,appearance:{skin:mother.appearance.skin,hair:other.appearance.hair,clothing:0xd4be94,height:.52},parentIds:[...p.parents],partnerId:null,job:'sin asignar',activity:'descansar',hunger:0,energy:100,work:0,inventory:createInventory(0)};
  f.nurseries.set(id,{buildingId:id,childId,parents:[...p.parents],birthTick:w.tick,caregiver:null});f.pregnancies.delete(id);born.push({child,position});
 }
 for(const [id,h] of homes){
  const b=buildings.find(b=>b.id===id);if(!b||!completed(b)||b.level<3||f.pregnancies.has(id)||f.nurseries.has(id)||!foodReady()||!ready(h.members))continue;
  if([...f.pregnancies.values(),...f.nurseries.values()].some(p=>p.parents.some(id=>h.members.includes(id))))continue;
  const [a,c]=residents(h.members);if(!adult(a)||!adult(c)||a.sex===c.sex||closeKin(w,a,c,history)||a.partnerId!==c.id||c.partnerId!==a.id||a.energy<35||c.energy<35||a.hunger>=40||c.hunger>=40||!h.members.every(id=>housed(b,positions.get(id))))continue;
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
