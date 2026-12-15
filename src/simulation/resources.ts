import {deposit,freeCapacity,type Inventory} from './inventory.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {generateNature,type Nature} from '../world/terrain.ts';
export type HarvestResource = 'madera'|'piedra';
export interface ResourceNode { id:string; resource:HarvestResource; position:Point; remaining:number; reservedBy:string|null }
export interface HarvestTarget { nodeId:string; approach:Point; path:Point[] }
export function createResourceNodes(nature:readonly Nature[]=generateNature()):ResourceNode[] {
 return nature.map((p,i)=>({id:`nature-${i}`,resource:p.kind==='tree'?'madera':'piedra',position:{x:p.x,z:p.z},remaining:Math.max(1,Math.round((p.kind==='tree'?24:16)*p.scale)),reservedBy:null}));
}
export function releaseReservation(nodes:readonly ResourceNode[],agentId:string):void {
 for(const n of nodes)if(n.reservedBy===agentId)n.reservedBy=null;
}
const range=3;
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
// Pick a reachable, adjacent standing cell; never require stepping inside the tree or rock.
export function reserveHarvest(nodes:readonly ResourceNode[],grid:Grid,agentId:string,from:Point,resource:HarvestResource):HarvestTarget|null {
 const candidates=nodes.filter(n=>n.resource===resource&&n.remaining>0&&(n.reservedBy===null||n.reservedBy===agentId)).sort((a,b)=>dist(a.position,from)-dist(b.position,from)||a.id.localeCompare(b.id));
 for(const n of candidates){
  let best:HarvestTarget|null=null;
  for(let x=Math.ceil(n.position.x-range);x<=Math.floor(n.position.x+range);x++)for(let z=Math.ceil(n.position.z-range);z<=Math.floor(n.position.z+range);z++){
   const approach={x,z};if(dist(n.position,approach)>range||!grid.walkable(approach))continue;
   const path=findPath(grid,from,approach);if(path&&(!best||path.length<best.path.length))best={nodeId:n.id,approach,path};
  }
  if(best){releaseReservation(nodes,agentId);n.reservedBy=agentId;return best;}
 }
 releaseReservation(nodes,agentId);return null;
}
// Harvest is atomic and limited by remaining stock and carrying capacity.
export function harvest(node:ResourceNode,agentId:string,position:Point,bag:Inventory,requested=1):number {
 if(node.reservedBy!==agentId||!Number.isSafeInteger(requested)||requested<=0||dist(node.position,position)>range)return 0;
 const amount=Math.min(requested,node.remaining,freeCapacity(bag));
 if(amount<=0||!deposit(bag,node.resource,amount))return 0;
 node.remaining-=amount;
 if(node.remaining===0)node.reservedBy=null;
 return amount;
}
