import {step,type Villager,type World,type Activity,type Job} from './world.ts';
import {createWorldGrid,findPath,advanceRoute,type Grid,type Point} from '../world/navigation.ts';
export interface AgentTravel { position:Point; previous:Point; destination:Point; route:Point[]|null; nextIndex:number; blocked:boolean; executing:boolean }
export interface SpatialWorld { grid:Grid; agents:Map<string,AgentTravel>; slots:Map<string,number> }
const directions:Point[]=[{x:1,z:0},{x:1,z:1},{x:0,z:1},{x:-1,z:1},{x:-1,z:0},{x:-1,z:-1},{x:0,z:-1},{x:1,z:-1}];
const radii:Record<Job,number>={recolector:8,cazador:7,constructor:5,cocinero:4,guardia:6,'sin asignar':3};
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function destinationFor(activity:Activity,job:Job,slot:number):Point {
 const d=directions[slot%directions.length]!;
 const r=activity==='comer'?2:activity==='dormir'?6:activity==='trabajar'?radii[job]:3;
 return {x:d.x*r,z:d.z*r};
}
export function createSpatialWorld(world:World,base:Grid=createWorldGrid()):SpatialWorld {
 const grid:Grid={...base,walkable:p=>!(p.x===0&&p.z===0)&&base.walkable(p)};
 const agents=new Map<string,AgentTravel>(),slots=new Map<string,number>();
 world.villagers.forEach((v,i)=>{
  slots.set(v.id,i);const position=destinationFor('descansar',v.job,i);
  agents.set(v.id,{position,previous:{...position},destination:{...position},route:null,nextIndex:0,blocked:false,executing:false});
 });
 return {grid,agents,slots};
}
function arrive(spatial:SpatialWorld,v:Villager):boolean {
 const a=spatial.agents.get(v.id),slot=spatial.slots.get(v.id);
 if(!a||slot===undefined)return false;
 a.previous={...a.position};a.executing=false;
 const goal=destinationFor(v.activity,v.job,slot);
 if(!same(a.destination,goal)||a.route===null){
  a.destination=goal;a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;
 }
 a.blocked=a.route===null;
 if(a.blocked)return false;
 if(same(a.position,goal)){a.executing=true;return true;}
 const travel=advanceRoute(a.position,a.route!,a.nextIndex,1);
 a.position=travel.position;a.nextIndex=travel.nextIndex;
 // Execute only on a later tick, after movement has reached the destination.
 return false;
}
export function stepSpatial(world:World,spatial:SpatialWorld):void {step(world,v=>arrive(spatial,v));}
export function displayPosition(a:AgentTravel,fraction:number):Point {
 const t=Math.max(0,Math.min(1,fraction));
 return {x:a.previous.x+(a.position.x-a.previous.x)*t,z:a.previous.z+(a.position.z-a.previous.z)*t};
}
