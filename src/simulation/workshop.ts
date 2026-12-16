import {createInventory,freeCapacity,quantity,transfer,withdraw,type Inventory} from './inventory.ts';
import type {Job} from './world.ts';
import {hasTechnology,type TechnologyWorld} from './technology.ts';
import type {Point} from '../world/navigation.ts';
export type ToolTier='piedra'|'cobre'|'bronce'|'hierro';
export const recipes={
 hacha:{madera:2,piedra:2,cobre:0,bronce:0,hierro:0,work:3,job:'leñador',tier:'piedra',base:'hacha'},
 pico:{madera:2,piedra:3,cobre:0,bronce:0,hierro:0,work:4,job:'cantero',tier:'piedra',base:'pico'},
 martillo:{madera:2,piedra:1,cobre:0,bronce:0,hierro:0,work:3,job:'constructor',tier:'piedra',base:'martillo'},
 'hacha de cobre':{madera:2,piedra:0,cobre:2,bronce:0,hierro:0,work:4,job:'leñador',tier:'cobre',base:'hacha'},
 'pico de cobre':{madera:2,piedra:0,cobre:3,bronce:0,hierro:0,work:5,job:'cantero',tier:'cobre',base:'pico'},
 'martillo de cobre':{madera:2,piedra:0,cobre:2,bronce:0,hierro:0,work:4,job:'constructor',tier:'cobre',base:'martillo'},
 'hacha de bronce':{madera:2,piedra:0,cobre:0,bronce:2,hierro:0,work:5,job:'leñador',tier:'bronce',base:'hacha'},
 'pico de bronce':{madera:2,piedra:0,cobre:0,bronce:3,hierro:0,work:6,job:'cantero',tier:'bronce',base:'pico'},
 'martillo de bronce':{madera:2,piedra:0,cobre:0,bronce:2,hierro:0,work:5,job:'constructor',tier:'bronce',base:'martillo'},
 'hacha de hierro':{madera:2,piedra:0,cobre:0,bronce:0,hierro:2,work:6,job:'leñador',tier:'hierro',base:'hacha'},
 'pico de hierro':{madera:2,piedra:0,cobre:0,bronce:0,hierro:3,work:7,job:'cantero',tier:'hierro',base:'pico'},
 'martillo de hierro':{madera:2,piedra:0,cobre:0,bronce:0,hierro:2,work:6,job:'constructor',tier:'hierro',base:'martillo'}
} as const;
export function tierAvailable(tier:ToolTier,world:TechnologyWorld={}):boolean{return tier==='piedra'||hasTechnology(world,tier==='cobre'?'metalurgia':tier);}
export function toolPower(w:Workshop|null,id:string,job:Job):number{
 const tools=w?.equipment.get(id)??[];return Math.max(1,...tools.filter(t=>recipes[t].job===job).map(t=>recipes[t].tier==='hierro'?5:recipes[t].tier==='bronce'?4:recipes[t].tier==='cobre'?3:2));
}
export type Tool=keyof typeof recipes;
export interface ToolOrder {id:string;recipient:string;tool:Tool;progress:number;materials:Inventory;status:'pending'|'ready'|'collected'}
export interface Workshop {position:Point;orders:ToolOrder[];equipment:Map<string,Tool[]>}
export function createWorkshop(position:Point={x:4,z:-2}):Workshop{return {position:{...position},orders:[],equipment:new Map()};}
export function hasTool(w:Workshop|null,id:string,tool:Tool):boolean{return w?.equipment.get(id)?.includes(tool)??false;}
export function orderTool(w:Workshop,id:string,recipient:string,tool:Tool,world:TechnologyWorld={}):boolean{
 if(!id||!recipient||!Object.hasOwn(recipes,tool)||!tierAvailable(recipes[tool].tier,world)||hasTool(w,recipient,tool)||w.orders.some(o=>o.id===id||(o.recipient===recipient&&o.tool===tool)))return false;
 w.orders.push({id,recipient,tool,progress:0,materials:createInventory(5),status:'pending'});return true;
}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
type Material='madera'|'piedra'|'cobre'|'bronce'|'hierro';
const materials=['madera','piedra','cobre','bronce','hierro'] as const;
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
 if(o.progress>=recipes[o.tool].work){for(const r of materials)if(recipes[o.tool][r]>0)withdraw(o.materials,r,recipes[o.tool][r]);o.status='ready';}
 return true;
}
export function readyTool(w:Workshop,id:string,job:Job):ToolOrder|undefined{return w.orders.find(o=>o.status==='ready'&&o.recipient===id&&recipes[o.tool].job===job);}
export function collectTool(w:Workshop,id:string,job:Job,position:Point):boolean{
 const o=readyTool(w,id,job);if(!o||!same(position,w.position)||hasTool(w,id,o.tool))return false;
 w.equipment.set(id,[...(w.equipment.get(id)??[]),o.tool]);o.status='collected';return true;
}
