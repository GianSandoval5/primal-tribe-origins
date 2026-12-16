export interface ResidentPoint {x:number;z:number}
export interface ResidentCamp {id:string;position:ResidentPoint;residents?:RivalResident[]}
export interface ResidentSector {minX:number;maxX:number;minZ:number;maxZ:number}
export interface RivalResident {id:string;position:ResidentPoint;previous:ResidentPoint;waypoint:number;rest:number}
const same=(a:ResidentPoint,b:ResidentPoint)=>a.x===b.x&&a.z===b.z;
const distance=(a:ResidentPoint,b:ResidentPoint)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
const offsets=[{x:3,z:1},{x:3,z:-3},{x:1,z:-3},{x:3,z:3},{x:1,z:1}] as const;
export const RESIDENT_COUNT=2,RESIDENT_RADIUS=5;
export function residentArea(c:ResidentCamp,s:ResidentSector,p:ResidentPoint):boolean {
 const dx=p.x-c.position.x,dz=p.z-c.position.z;
 return Number.isSafeInteger(p.x)&&Number.isSafeInteger(p.z)&&p.x>=s.minX&&p.x<=s.maxX&&p.z>=s.minZ&&p.z<=s.maxZ&&Math.abs(dx)<=RESIDENT_RADIUS&&Math.abs(dz)<=RESIDENT_RADIUS&&!(Math.abs(dx)<=1&&dz>=-1&&dz<=0);
}
export function createResidents(c:ResidentCamp):RivalResident[]{return Array.from({length:RESIDENT_COUNT},(_,i)=>{const p={x:c.position.x+(i===0?-1:1),z:c.position.z+1};return {id:c.id+'-resident-'+i,position:p,previous:{...p},waypoint:0,rest:0};});}
export function residentGoal(c:ResidentCamp,index:number,waypoint:number):ResidentPoint {const p=offsets[waypoint]!;return {x:c.position.x+(index===0?-p.x:p.x),z:c.position.z+p.z};}
// A single adjacent step per tick. Failed routes never teleport a resident.
export function tickResidents(c:ResidentCamp,s:ResidentSector,path:(from:ResidentPoint,to:ResidentPoint,occupied:readonly ResidentPoint[])=>ResidentPoint[]|null):void {
 const residents=c.residents??(c.residents=createResidents(c));
 for(const [i,r] of residents.entries()){
  r.previous={...r.position};if(r.rest>0){r.rest--;continue;}
  const occupied=residents.filter(other=>other!==r).map(other=>other.position);
  for(let n=0;n<offsets.length;n++){
   const index=(r.waypoint+n)%offsets.length,goal=residentGoal(c,i,index);
   if(!residentArea(c,s,goal)||occupied.some(p=>same(p,goal))||same(r.position,goal))continue;
   const route=path(r.position,goal,occupied),next=route?.[1];
   if(!next||!residentArea(c,s,next)||distance(r.position,next)!==1||occupied.some(p=>same(p,next)))continue;
   r.position={...next};r.waypoint=index;
   if(same(next,goal)){r.waypoint=(index+1)%offsets.length;r.rest=2;}
   break;
  }
 }
}
export function validResidents(c:ResidentCamp,s:ResidentSector):boolean {
 if(c.residents===undefined)return true;
 if(!Array.isArray(c.residents)||c.residents.length!==RESIDENT_COUNT)return false;
 const occupied=new Set<string>();
 for(const [i,r] of c.residents.entries()){
  if(!r||r.id!==c.id+'-resident-'+i||!r.position||!r.previous||!residentArea(c,s,r.position)||!residentArea(c,s,r.previous)||distance(r.position,r.previous)>1||!Number.isSafeInteger(r.waypoint)||r.waypoint<0||r.waypoint>=offsets.length||!Number.isSafeInteger(r.rest)||r.rest<0||r.rest>2)return false;
  const key=r.position.x+','+r.position.z;if(occupied.has(key))return false;occupied.add(key);
 }
 return true;
}
