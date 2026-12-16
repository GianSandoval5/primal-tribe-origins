import {createInventory,freeCapacity,quantity,transfer,type Inventory} from './inventory.ts';
import {harvest,reserveHarvest,releaseReservation,type HarvestResource,type ResourceNode,type HarvestTarget} from './resources.ts';
import {findPath,advanceRoute,type Grid,type Point} from '../world/navigation.ts';
import {chooseDeliveryPoint} from './storage.ts';
export type HaulPhase='idle'|'to-resource'|'harvesting'|'to-depot'|'depositing'|'blocked'|'storage-full';
export interface HaulState { phase:HaulPhase; target:HarvestTarget|null; delivering:boolean; route:Point[]|null; destination:Point|null; nextIndex:number }
export interface HaulAgent { id:string; position:Point; inventory:Inventory }
export interface Depot { position:Point; inventory:Inventory }
export function createDepot(position:Point={x:0,z:8},capacity=240):Depot {return {position:{...position},inventory:createInventory(capacity)};}
export function createHaulState():HaulState {return {phase:'idle',target:null,delivering:false,route:null,destination:null,nextIndex:0};}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
const cargo=(agent:HaulAgent)=>quantity(agent.inventory,'madera')+quantity(agent.inventory,'piedra');
function resetRoute(state:HaulState){state.route=null;state.destination=null;state.nextIndex=0;}
export function interruptHaul(state:HaulState,agentId:string,nodes:readonly ResourceNode[]):void {
 releaseReservation(nodes,agentId);state.target=null;resetRoute(state);state.phase='idle';
}
function move(state:HaulState,agent:HaulAgent,grid:Grid,goal:Point):'arrived'|'moving'|'blocked' {
 if(same(agent.position,goal))return grid.walkable(goal)?'arrived':'blocked';
 if(!state.route||!state.destination||!same(state.destination,goal)||!grid.walkable(state.route[state.nextIndex]??goal)){
  state.route=findPath(grid,agent.position,goal);state.destination={...goal};state.nextIndex=1;
 }
 if(!state.route)return 'blocked';
 const travel=advanceRoute(agent.position,state.route,state.nextIndex,1);
 agent.position=travel.position;state.nextIndex=travel.nextIndex;return 'moving';
}
// A tick moves one cell or performs one material operation, never both.
export function tickHaul(state:HaulState,agent:HaulAgent,grid:Grid,nodes:readonly ResourceNode[],depot:Depot,resource:HarvestResource,batch=4,harvestRate=1,additionalDepots:readonly Point[]=[]):number {
 if(!Number.isSafeInteger(harvestRate)||harvestRate<=0||!Number.isSafeInteger(batch)||batch<=0)throw new RangeError('Invalid haul batch');
 if(cargo(agent)===0)state.delivering=false;
 if(cargo(agent)>=batch||(cargo(agent)>0&&freeCapacity(agent.inventory)===0)||quantity(agent.inventory,resource==='madera'?'piedra':'madera')>0)state.delivering=true;
 if(state.target){const n=nodes.find(n=>n.id===state.target!.nodeId);if(!n||n.remaining===0||n.reservedBy!==agent.id||n.resource!==resource){interruptHaul(state,agent.id,nodes);if(cargo(agent)>0)state.delivering=true;}}
 if(!state.delivering&&freeCapacity(agent.inventory)>0&&!state.target){state.target=reserveHarvest(nodes,grid,agent.id,agent.position,resource);if(!state.target&&cargo(agent)>0)state.delivering=true;}
 if(state.delivering){
  releaseReservation(nodes,agent.id);state.target=null;
  const previous=state.phase==='to-depot'||state.phase==='storage-full'?state.destination:null;
  const result=move(state,agent,grid,chooseDeliveryPoint(grid,agent.position,depot.position,additionalDepots,previous));
  if(result!=='arrived'){state.phase=result==='blocked'?'blocked':'to-depot';return 0;}
  let moved=0;
  for(const r of ['madera','piedra'] as const){const amount=Math.min(quantity(agent.inventory,r),freeCapacity(depot.inventory));if(amount>0&&transfer(agent.inventory,depot.inventory,r,amount))moved+=amount;}
  state.phase=moved>0?'depositing':'storage-full';
  if(cargo(agent)===0){state.delivering=false;resetRoute(state);}
  return moved;
 }
 if(!state.target||freeCapacity(agent.inventory)<=0){state.phase='blocked';return 0;}
 const result=move(state,agent,grid,state.target.approach);
 if(result!=='arrived'){state.phase=result==='blocked'?'blocked':'to-resource';if(result==='blocked')interruptHaul(state,agent.id,nodes),state.phase='blocked';return 0;}
 const n=nodes.find(n=>n.id===state.target!.nodeId)!;
 const amount=harvest(n,agent.id,agent.position,agent.inventory,Math.min(harvestRate,batch-cargo(agent)));state.phase=amount>0?'harvesting':'blocked';
 if(n.remaining===0||cargo(agent)>=batch||freeCapacity(agent.inventory)===0){releaseReservation(nodes,agent.id);state.target=null;state.delivering=cargo(agent)>0;resetRoute(state);}
 return amount;
}
