import {step,type Villager,type World,type Activity,type Job} from './world.ts';
import {createWorldGrid,findPath,advanceRoute,type Grid,type Point} from '../world/navigation.ts';
import {createDepot,createHaulState,interruptHaul,tickHaul,type Depot,type HaulState} from './haul.ts';
import {createResourceNodes,type ResourceNode,type HarvestResource} from './resources.ts';
import {placeHut,completed,planBuild,executeBuild,type Building,type Rotation} from './construction.ts';
export interface AgentTravel { position:Point; previous:Point; destination:Point; route:Point[]|null; nextIndex:number; blocked:boolean; executing:boolean }
export interface SpatialWorld { grid:Grid; agents:Map<string,AgentTravel>; slots:Map<string,number>; nodes:ResourceNode[]; depot:Depot; hauling:Map<string,HaulState>; buildings:Building[] }
const directions:Point[]=[{x:1,z:0},{x:1,z:1},{x:0,z:1},{x:-1,z:1},{x:-1,z:0},{x:-1,z:-1},{x:0,z:-1},{x:1,z:-1}];
const radii:Record<Job,number>={recolector:8,cazador:7,constructor:5,cocinero:4,guardia:6,'sin asignar':3,leñador:8,cantero:8};
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function destinationFor(activity:Activity,job:Job,slot:number):Point {
 const d=directions[slot%directions.length]!;
 const r=activity==='comer'?2:activity==='dormir'?6:activity==='trabajar'?radii[job]:3;
 return {x:d.x*r,z:d.z*r};
}
export function createSpatialWorld(world:World,base:Grid=createWorldGrid(),nodes:ResourceNode[]=createResourceNodes(),depot:Depot=createDepot()):SpatialWorld {
 const grid:Grid={...base,walkable:p=>!(p.x===0&&p.z===0)&&base.walkable(p)};
 const agents=new Map<string,AgentTravel>(),slots=new Map<string,number>();
 world.villagers.forEach((v,i)=>{
  slots.set(v.id,i);const position=destinationFor('descansar',v.job,i);
  agents.set(v.id,{position,previous:{...position},destination:{...position},route:null,nextIndex:0,blocked:false,executing:false});
 });
 return {grid,agents,slots,nodes,depot,hauling:new Map(),buildings:[]};
}
export function placeSpatialHut(spatial:SpatialWorld,id:string,center:Point,rotation:Rotation):Building|null {
 const protectedCells=[spatial.depot.position,...[...spatial.agents.values()].map(a=>a.position)];
 for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)protectedCells.push(destinationFor(activity,'sin asignar',slot));
 return placeHut(spatial.buildings,spatial.grid,id,center,rotation,protectedCells);
}
function harvestJob(job:Job):HarvestResource|null {return job==='leñador'?'madera':job==='cantero'?'piedra':null;}
function arrive(spatial:SpatialWorld,v:Villager):boolean {
 const a=spatial.agents.get(v.id),slot=spatial.slots.get(v.id);
 if(!a||slot===undefined)return false;
 a.previous={...a.position};a.executing=false;
 const resource=harvestJob(v.job);
 let state=spatial.hauling.get(v.id);
 if(resource && v.activity==='trabajar'){
  if(!state){state=createHaulState();spatial.hauling.set(v.id,state);}
  const agent={id:v.id,position:a.position,inventory:v.inventory};
  const amount=tickHaul(state,agent,spatial.grid,spatial.nodes,spatial.depot,resource);
  a.position=agent.position;a.route=null;a.nextIndex=0;
  a.destination=state.destination??state.target?.approach??a.position;
  a.blocked=state.phase==='blocked'||state.phase==='storage-full';a.executing=amount>0;
  return a.executing;
 }
 if(state && state.phase!=='idle'){interruptHaul(state,v.id,spatial.nodes);a.route=null;}
 const building=v.job==='constructor'&&v.activity==='trabajar'?spatial.buildings.find(b=>!completed(b)):undefined;
 const action=building?planBuild(building,v.inventory,spatial.depot):null;
 if(action?.kind==='wait'){a.blocked=true;a.route=null;return false;}
 const goal=action?action.goal:destinationFor(v.activity,v.job,slot);
 if(!same(a.destination,goal)||a.route===null){
  a.destination=goal;a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;
 }
 a.blocked=a.route===null;
 if(a.blocked)return false;
 if(same(a.position,goal)){a.executing=building&&action?executeBuild(building,v.inventory,spatial.depot,a.position,action):true;return a.executing;}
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
