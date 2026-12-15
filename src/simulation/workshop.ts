import {createInventory,freeCapacity,quantity,transfer,withdraw,type Inventory} from './inventory.ts';
import type {Job} from './world.ts';
import type {Point} from '../world/navigation.ts';
export const recipes={hacha:{madera:2,piedra:2,work:3,job:'leñador'},pico:{madera:2,piedra:3,work:4,job:'cantero'},martillo:{madera:2,piedra:1,work:3,job:'constructor'}} as const;
export type Tool=keyof typeof recipes;
export interface ToolOrder {id:string;recipient:string;tool:Tool;progress:number;materials:Inventory;status:'pending'|'ready'|'collected'}
export interface Workshop {position:Point;orders:ToolOrder[];equipment:Map<string,Tool[]>}
export function createWorkshop(position:Point={x:4,z:-2}):Workshop{return {position:{...position},orders:[],equipment:new Map()};}
export function hasTool(w:Workshop|null,id:string,tool:Tool):boolean{return w?.equipment.get(id)?.includes(tool)??false;}
export function orderTool(w:Workshop,id:string,recipient:string,tool:Tool):boolean{
 if(!id||!recipient||!Object.hasOwn(recipes,tool)||hasTool(w,recipient,tool)||w.orders.some(o=>o.id===id||(o.recipient===recipient&&o.tool===tool)))return false;
 w.orders.push({id,recipient,tool,progress:0,materials:createInventory(5),status:'pending'});return true;
}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
type Material='madera'|'piedra';
const materials=['madera','piedra'] as const;
export type CraftAction={kind:'pickup'|'deliver';resource:Material;amount:number;goal:Point}|{kind:'craft';goal:Point};
export function planCraft(w:Workshop,o:ToolOrder,bag:Inventory,depot:{position:Point;inventory:Inventory}):CraftAction|null{
 if(o.status!=='pending')return null;
 const recipe=recipes[o.tool];
 for(const r of materials){const amount=Math.min(recipe[r]-quantity(o.materials,r),quantity(bag,r));if(amount>0)return {kind:'deliver',resource:r,amount,goal:w.position};}
 for(const r of materials){const amount=Math.min(recipe[r]-quantity(o.materials,r),quantity(depot.inventory,r),freeCapacity(bag));if(amount>0)return {kind:'pickup',resource:r,amount,goal:depot.position};}
 if(materials.some(r=>quantity(o.materials,r)<recipe[r]))return null;
 return {kind:'craft',goal:w.position};
}
export function executeCraft(w:Workshop,o:ToolOrder,bag:Inventory,depot:{position:Point;inventory:Inventory},position:Point,a:CraftAction):boolean{
 const current=planCraft(w,o,bag,depot);if(!current||current.kind!==a.kind||!same(position,current.goal))return false;
 if(current.kind!=='craft'){
  if(a.kind==='craft'||a.resource!==current.resource)return false;
  const amount=Math.min(a.amount,current.amount);
  return current.kind==='pickup'?transfer(depot.inventory,bag,current.resource,amount):transfer(bag,o.materials,current.resource,amount);
 }
 o.progress++;
 if(o.progress>=recipes[o.tool].work){for(const r of materials)withdraw(o.materials,r,recipes[o.tool][r]);o.status='ready';}
 return true;
}
export function readyTool(w:Workshop,id:string,job:Job):ToolOrder|undefined{return w.orders.find(o=>o.status==='ready'&&o.recipient===id&&recipes[o.tool].job===job);}
export function collectTool(w:Workshop,id:string,job:Job,position:Point):boolean{
 const o=readyTool(w,id,job);if(!o||!same(position,w.position)||hasTool(w,id,o.tool))return false;
 w.equipment.set(id,[...(w.equipment.get(id)??[]),o.tool]);o.status='collected';return true;
}
