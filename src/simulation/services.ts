import {builtExpansionLevel,localExpansionCells,localCell} from './footprint.ts';
import {completed,type Building,type BuildingKind} from './construction.ts';
import {createKitchen,PLATE_CAPACITY} from './kitchen.ts';
import {enableTableService} from './table-service.ts';
import {createArcheryRange,type ArcheryLane} from './archery.ts';
import {createMaceField,type MaceStation} from './mace.ts';
import type {Point} from '../world/navigation.ts';
import type {SpatialWorld} from './spatial.ts';
import type {World} from './world.ts';
export const MAX_PRACTICE_FIELDS=4;
export const isPracticeBuilding=(kind:BuildingKind)=>kind==='campo de tiro'||kind==='campo de mazo';
export const isServiceBuilding=(kind:BuildingKind)=>kind==='cocina'||isPracticeBuilding(kind);
export function canPlaceService(buildings:readonly Building[],kind:BuildingKind):boolean{return isServiceBuilding(kind)&&buildings.filter(b=>b.kind===kind).length<(kind==='cocina'?1:MAX_PRACTICE_FIELDS);}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function kitchenSeats(b:Building):Point[]{
 const dx=(b.access.x-b.center.x)/2,dz=(b.access.z-b.center.z)/2;
 const offsets=[[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
 const expanded=builtExpansionLevel(b),count=expanded>=2?Math.min(12,4+2*(expanded-1)):3+b.level;
 const original=offsets.map(([x,z])=>({x:b.center.x+x!*dz+z!*dx,z:b.center.z-x!*dx+z!*dz}));
 return [...original,...localExpansionCells(b,expanded).map(p=>localCell(b.center,b.rotation,p.x,p.z))].slice(0,count);
}
export function kitchenCapacity(_b:Building):number{return PLATE_CAPACITY;}
export function practiceLane(b:Building):ArcheryLane{return {id:'built-lane-'+b.id,stand:{x:b.center.x+1,z:b.center.z},target:{x:b.center.x-1,z:b.center.z},owner:null,arrows:0};}
export function practiceStation(b:Building):MaceStation{return {id:'built-dummy-'+b.id,stand:{x:b.center.x-1,z:b.center.z},dummy:{x:b.center.x+1,z:b.center.z},owner:null,strikes:0};}
// Keep original station IDs and coordinates for older saves. Additional rows grow away from the entrance.
export function practiceLanes(b:Building):ArcheryLane[]{
 return [practiceLane(b),...Array.from({length:builtExpansionLevel(b)-1},(_,i)=>({id:'built-lane-'+b.id+':'+(i+2),stand:localCell(b.center,b.rotation,1,-2-i),target:localCell(b.center,b.rotation,-1,-2-i),owner:null,arrows:0}))];
}
export function practiceStations(b:Building):MaceStation[]{
 return [practiceStation(b),...Array.from({length:builtExpansionLevel(b)-1},(_,i)=>({id:'built-dummy-'+b.id+':'+(i+2),stand:localCell(b.center,b.rotation,-1,-2-i),dummy:localCell(b.center,b.rotation,1,-2-i),owner:null,strikes:0}))];
}
// Old open-air installations remain useful until the player builds their own.
// Activate completed buildings once; preserve training XP, lane reservations and existing seats during upgrades.
export function reconcileServices(s:SpatialWorld,w?:World):void{
 for(const b of s.buildings){if(!completed(b))continue;
  if(b.kind==='cocina'){
   const seats=kitchenSeats(b),k=s.kitchen;
   if(!k||k.buildingId!==b.id){if(w&&k?.service)w.food+=k.service.carrying.size+k.service.served.size;s.kitchen={...createKitchen(),buildingId:b.id,hearth:{...b.center},seats,capacity:kitchenCapacity(b)};enableTableService(s.kitchen,w?.food??0);}
   else if(k.seats.length!==seats.length){k.seats=seats;k.capacity=kitchenCapacity(b);}
  }else if(b.kind==='campo de tiro'){
   s.archery??=createArcheryRange();for(const lane of practiceLanes(b))if(!s.archery.lanes.some(l=>l.id===lane.id))s.archery.lanes.push(lane);
  }else if(b.kind==='campo de mazo'){
   s.mace??=createMaceField();for(const station of practiceStations(b))if(!s.mace.stations.some(l=>l.id===station.id))s.mace.stations.push(station);
  }
 }
}
export function validServices(s:Pick<SpatialWorld,'buildings'|'kitchen'|'archery'|'mace'>):boolean{
 const kitchen=s.buildings.find(b=>b.kind==='cocina'&&completed(b)),k=s.kitchen;
 if(kitchen){if(!k||k.buildingId!==kitchen.id||!same(k.hearth,kitchen.center)||k.capacity!==kitchenCapacity(kitchen)||k.seats.length!==kitchenSeats(kitchen).length||!k.seats.every((p,i)=>same(p,kitchenSeats(kitchen)[i]!))||[...k.reservations.keys()].some(i=>!Number.isSafeInteger(i)||i<0||i>=k.seats.length))return false;}
 else if(k?.buildingId!==undefined)return false;
 const lanes=s.buildings.filter(b=>b.kind==='campo de tiro'&&completed(b)).flatMap(practiceLanes),stations=s.buildings.filter(b=>b.kind==='campo de mazo'&&completed(b)).flatMap(practiceStations);
 const actualLanes=s.archery?.lanes.filter(l=>l.id.startsWith('built-lane-'))??[],actualStations=s.mace?.stations.filter(l=>l.id.startsWith('built-dummy-'))??[];
 return lanes.length===actualLanes.length&&stations.length===actualStations.length&&lanes.every(l=>actualLanes.filter(a=>a.id===l.id&&same(a.stand,l.stand)&&same(a.target,l.target)).length===1)&&stations.every(l=>actualStations.filter(a=>a.id===l.id&&same(a.stand,l.stand)&&same(a.dummy,l.dummy)).length===1);
}
