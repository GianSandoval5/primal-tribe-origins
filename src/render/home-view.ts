import {assignedLodging,bedCapacity,type BedIndex} from '../simulation/bed-slots.ts';
import {localCell} from '../simulation/footprint.ts';
import {bedPose} from './construction-view.ts';
import type {Building} from '../simulation/construction.ts';
import {familyBedPoints} from '../simulation/interiors.ts';
import {homeOf,type Homes} from '../simulation/homes.ts';
import type {Point} from '../world/navigation.ts';
export function familyBedPose(b:Building,index:0|1){
 const dx=(b.access.x-b.center.x)/2,dz=(b.access.z-b.center.z)/2;
 const side=index===0?-.63:.63;
 return {x:b.center.x+dz*side-dx*.83,z:b.center.z-dx*side-dz*.83,yaw:b.rotation*Math.PI/2};
}
export function familySleeping(homes:Homes|null,buildings:readonly Building[],id:string,position:Point){
 const h=homes?homeOf(homes,id):undefined,b=buildings.find(b=>b.id===h?.buildingId);if(!h||!b)return null;
 const index=h.members[0]===id?0:1,p=familyBedPoints(b)[index];
 return p.x===position.x&&p.z===position.z?{building:b,pose:familyBedPose(b,index)}:null;
}

// Match the two original lateral beds and the new outer wing beds.
export function lodgingPose(b:Building,index:BedIndex){
 if(bedCapacity(b)===1)return bedPose(b);
 if(index===0||index===1)return familyBedPose(b,index);
 const point=localCell(b.center,b.rotation,index===2?-1.76:1.76,-.83);
 return {...point,yaw:b.rotation*Math.PI/2};
}
export function lodgingSleeping(buildings:readonly Building[],beds:ReadonlyMap<string,string>,id:string,position:Point){
 const slot=assignedLodging(buildings,beds,id);
 if(!slot||slot.point.x!==position.x||slot.point.z!==position.z)return null;
 return {building:slot.building,pose:lodgingPose(slot.building,slot.index)};
}
