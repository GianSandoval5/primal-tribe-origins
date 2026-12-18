import {completed,type Building,type Rotation} from './construction.ts';
import {buildingFootprint,localCell,sameCell} from './footprint.ts';
import {placementProtectedCells,type SpatialWorld} from './spatial.ts';
import {findPath,type Point} from '../world/navigation.ts';
import {terrainHeight} from '../world/terrain.ts';
import {owns} from './territory.ts';
import {extensionGeometry} from './pen-expansion.ts';
import {storageCapacity} from './storage.ts';
import {resources,quantity,transfer,usedCapacity} from './inventory.ts';
import {interruptHaul} from './haul.ts';
import {lodgingSlots} from './bed-slots.ts';
import {weaponRecipes} from './arsenal.ts';
import {practiceLanes,practiceStations,reconcileServices} from './services.ts';
import type {World} from './world.ts';

type Result={ok:true;building:Building}|{ok:false;reason:string};
const fail=(reason:string):Result=>({ok:false,reason});
const occupied=(b:Building,p:Point)=>[...b.footprint,b.access].some(q=>sameCell(p,q));
function penOffset(s:SpatialWorld,b:Building):number{
 const p=s.pen;if(!p)return -1;const g=extensionGeometry(b);
 for(let i=9;i<p.cells.length;i+=9){
  const j=i/3;
  if(g.cells.every((q,n)=>p.cells[i+n]&&sameCell(q,p.cells[i+n]!))&&g.slots.every((q,n)=>p.slots[j+n]&&sameCell(q,p.slots[j+n]!)))return i;
 }
 return -1;
}
export function buildingEditBlock(s:SpatialWorld,b:Building,demolish=false):string|null{
 if(!s.buildings.includes(b))return 'La construcción ya no existe.';
 if(s.families?.nurseries.has(b.id)||s.families?.pregnancies.has(b.id))return 'Espera a que termine la gestación o el cuidado de la cuna.';
 if([...s.agents.values()].some(a=>occupied(b,a.position)||occupied(b,a.previous)))return 'Espera a que los habitantes salgan de la construcción y su acceso.';
 if(b.kind==='corral'&&completed(b)){
  const i=penOffset(s,b);
  if(i<0)return 'No se pudo verificar la geometría del corral.';
  if(s.fauna?.animals.some(a=>a.meat>0&&(occupied(b,a.position)||occupied(b,a.previous)))||[...s.pen!.tasks.values()].some(t=>t.slot>=i/3&&t.slot<i/3+3))return 'El corral tiene animales o plazas reservadas.';
 }
 const bag=s.depot.inventory;
 if(demolish&&(bag.capacity<storageCapacity(b)||!bag.unlimited&&usedCapacity(bag)+usedCapacity(b.materials)>bag.capacity-storageCapacity(b)))return 'Falta espacio en el almacén para recuperar los materiales.';
 return null;
}
function translated(b:Building,center:Point,rotation:Rotation):Building{
 const transform=(p:Point)=>localCell(center,((rotation-b.rotation+4)%4) as Rotation,p.x-b.center.x,p.z-b.center.z);
 // New and relocated legacy level-1 residences use the fixed 5 × 3 estate.
 const footprint=b.kind==='casa del jefe'&&b.upgrade===null&&b.level===1?buildingFootprint(b.kind,center,rotation,3):b.footprint.map(transform);
 return {...b,center:{...center},rotation,footprint,access:transform(b.access),...(b.previousFootprint?{previousFootprint:b.previousFootprint.map(transform)}:{})};
}
export function previewRelocation(s:SpatialWorld,b:Building,center:Point,rotation:Rotation):Result{
 const reason=buildingEditBlock(s,b);if(reason)return fail(reason);
 if(!Number.isInteger(center.x)||!Number.isInteger(center.z)||![0,1,2,3].includes(rotation))return fail('Terreno inválido.');
 const candidate=translated(b,center,rotation);
 const cells=[...candidate.footprint,candidate.access],index=s.buildings.indexOf(b);
 const protectedCells=placementProtectedCells(s);
 const protectedAccess=[...s.buildings.filter(x=>x!==b).map(x=>x.access),...[...s.agents.values()].map(a=>a.position)];
 const reachable=protectedAccess.filter(p=>findPath(s.grid,s.depot.position,p));
 // The grid closes over this array; temporarily remove the original, then always restore it.
 s.buildings.splice(index,1);
 try{
  if(cells.some(p=>p.x<s.grid.min||p.x>s.grid.max||p.z<s.grid.min||p.z>s.grid.max||!s.grid.walkable(p)||protectedCells.some(q=>sameCell(p,q))||s.buildings.some(other=>occupied(other,p))||s.territory&&!owns(s.territory,p)||Math.abs(terrainHeight(p.x,p.z)-terrainHeight(center.x,center.z))>.5))return fail('Elige terreno propio, libre y nivelado.');
  s.buildings.splice(index,0,candidate);
  try{
   if(!findPath(s.grid,s.depot.position,candidate.access)||reachable.some(p=>!findPath(s.grid,s.depot.position,p)))return fail('El traslado bloquearía un acceso.');
  }finally{s.buildings.splice(index,1);}
  return {ok:true,building:candidate};
 }finally{s.buildings.splice(index,0,b);}
}
function releaseRoutes(s:SpatialWorld,b:Building){
 for(const [id,slot] of s.crews)if(slot.buildingId===b.id)s.crews.delete(id);
 for(const [id,a] of s.agents){
  a.route=null;a.nextIndex=0;a.destination={...a.position};a.blocked=false;a.executing=false;
  if(a.buildTarget===b.id){a.buildTarget=null;a.buildAction=null;}
  const haul=s.hauling.get(id);if(haul)interruptHaul(haul,id,s.nodes);
 }
}
function detachServices(w:World,s:SpatialWorld,b:Building){
 if(s.kitchen?.buildingId===b.id){const service=s.kitchen.service;if(service)w.food+=service.carrying.size+service.served.size;s.kitchen=null;}
 if(b.kind==='campo de tiro'&&s.archery){const ids=new Set(practiceLanes(b).map(l=>l.id));s.archery.lanes=s.archery.lanes.filter(l=>!ids.has(l.id));}
 if(b.kind==='campo de mazo'&&s.mace){const ids=new Set(practiceStations(b).map(l=>l.id));s.mace.stations=s.mace.stations.filter(l=>!ids.has(l.id));}
}
export function relocateBuilding(w:World,s:SpatialWorld,b:Building,center:Point,rotation:Rotation):Result{
 const result=previewRelocation(s,b,center,rotation);if(!result.ok)return result;
 const i=b.kind==='corral'&&completed(b)?penOffset(s,b):-1;
 detachServices(w,s,b);releaseRoutes(s,b);
 Object.assign(b,result.building);
 if(i>=0&&s.pen){const g=extensionGeometry(b);s.pen.cells.splice(i,9,...g.cells);s.pen.slots.splice(i/3,3,...g.slots);}
 reconcileServices(s,w);
 return {ok:true,building:b};
}
export function demolishBuilding(w:World,s:SpatialWorld,b:Building):Result{
 const reason=buildingEditBlock(s,b,true);if(reason)return fail(reason);
 const i=b.kind==='corral'&&completed(b)?penOffset(s,b):-1;
 // Finished weapons already exist, even if not yet delivered. Keep them; cancel unfinished work.
 if(b.kind==='armería'&&s.arsenal?.order){const a=s.arsenal,o=a.order!;if(o.progress>=weaponRecipes[o.weapon].work)a.stock.set(o.weapon,(a.stock.get(o.weapon)??0)+1);a.order=null;}
 detachServices(w,s,b);releaseRoutes(s,b);
 if(i>=0&&s.pen){s.pen.cells.splice(i,9);s.pen.slots.splice(i/3,3);for(const t of s.pen.tasks.values())if(t.slot>=i/3+3)t.slot-=3;}
 for(const slot of lodgingSlots(b))s.beds.delete(slot.key);
 s.homes?.delete(b.id);s.wellbeing?.stock.delete(b.id);
 s.depot.inventory.capacity-=storageCapacity(b);
 for(const resource of resources){const n=quantity(b.materials,resource);if(n)transfer(b.materials,s.depot.inventory,resource,n);}
 s.buildings.splice(s.buildings.indexOf(b),1);
 reconcileServices(s,w);
 return {ok:true,building:b};
}
