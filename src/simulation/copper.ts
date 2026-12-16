import {deposit,withdraw,transfer,quantity,freeCapacity,type Inventory} from './inventory.ts';
import type {Point} from '../world/navigation.ts';
export const VEIN_STOCK=48,SMELT_WORK=3,TIN_STOCK=32,BRONZE_WORK=4,IRON_STOCK=40,IRON_WORK=5;
export interface CopperWorks {vein:Point;furnace:Point;remaining:number;progress:number;tin?:{position:Point;remaining:number};bronzeProgress?:number;mode?:MetalMode;iron?:{position:Point;remaining:number};ironProgress?:number}
export type MetalMode='cobre'|'bronce'|'hierro';
type CopperResource='minerales'|'madera'|'cobre'|'estaño'|'bronce'|'mineral de hierro'|'hierro';
export type CopperAction={kind:'mine'|'smelt';goal:Point}|{kind:'pickup'|'store';resource:CopperResource;amount:number;goal:Point};
type Depot={position:Point;inventory:Inventory};
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function createCopperWorks(vein:Point,furnace:Point):CopperWorks{return {vein:{...vein},furnace:{...furnace},remaining:VEIN_STOCK,progress:0};}
export function planCopper(c:CopperWorks,job:'minero'|'fundidor',bag:Inventory,depot:Depot):CopperAction|null {
 const store=(resource:CopperResource):CopperAction|null=>{const amount=Math.min(quantity(bag,resource),freeCapacity(depot.inventory));return amount>0?{kind:'store',resource,amount,goal:depot.position}:null;};
 if(job==='minero'){if(quantity(bag,'minerales')>=4||freeCapacity(bag)===0||c.remaining===0)return store('minerales');return {kind:'mine',goal:c.vein};}
 if(quantity(bag,'cobre')>0)return store('cobre');
 if(c.progress>0)return freeCapacity(bag)>0?{kind:'smelt',goal:c.furnace}:null;
 for(const [resource,needed,reserve] of [['minerales',2,0],['madera',1,12]] as const){
  const missing=needed-quantity(bag,resource);if(missing>0){const amount=Math.min(missing,Math.max(0,quantity(depot.inventory,resource)-reserve),freeCapacity(bag));return amount>0?{kind:'pickup',resource,amount,goal:depot.position}:null;}
 }
 return {kind:'smelt',goal:c.furnace};
}
export function executeCopper(c:CopperWorks,job:'minero'|'fundidor',bag:Inventory,depot:Depot,position:Point,action:CopperAction):boolean {
 const current=planCopper(c,job,bag,depot);if(!current||current.kind!==action.kind||!same(position,current.goal))return false;
 if(current.kind==='pickup'||current.kind==='store'){
  if(action.kind!==current.kind||action.resource!==current.resource)return false;
  const amount=Math.min(current.amount,action.amount);
  return current.kind==='pickup'?transfer(depot.inventory,bag,current.resource,amount):transfer(bag,depot.inventory,current.resource,amount);
 }
 if(current.kind==='mine'){if(c.remaining<=0||!deposit(bag,'minerales',1))return false;c.remaining--;return true;}
 if(c.progress===0){if(quantity(bag,'minerales')<2||quantity(bag,'madera')<1)return false;withdraw(bag,'minerales',2);withdraw(bag,'madera',1);}
 if(c.progress+1>=SMELT_WORK){if(!deposit(bag,'cobre',1))return false;c.progress=0;}else c.progress++;
 return true;
}
export function validCopper(c:CopperWorks):boolean{
 const point=(p:Point)=>!!p&&Number.isSafeInteger(p.x)&&Number.isSafeInteger(p.z)&&Math.abs(p.x)<=47&&Math.abs(p.z)<=47;
 const bounded=(n:number,max:number)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(!c||!point(c.vein)||!point(c.furnace)||same(c.vein,c.furnace)||!bounded(c.remaining,VEIN_STOCK)||!bounded(c.progress,SMELT_WORK-1))return false;
 const mode=c.mode??'cobre';if(!['cobre','bronce','hierro'].includes(mode))return false;
 const validVein=(v:{position:Point;remaining:number},max:number)=>point(v.position)&&!same(v.position,c.vein)&&!same(v.position,c.furnace)&&bounded(v.remaining,max);
 if(c.tin!==undefined&&!validVein(c.tin,TIN_STOCK))return false;
 if(c.iron!==undefined&&(!validVein(c.iron,IRON_STOCK)||!!c.tin&&same(c.iron.position,c.tin.position)))return false;
 if(c.bronzeProgress!==undefined&&(!c.tin||!bounded(c.bronzeProgress,BRONZE_WORK-1)))return false;
 if(c.ironProgress!==undefined&&(!c.iron||!bounded(c.ironProgress,IRON_WORK-1)))return false;
 return (mode!=='bronce'||!!c.tin)&&(mode!=='hierro'||!!c.iron)&&(!c.progress||mode==='cobre')&&(!(c.bronzeProgress??0)||mode==='bronce')&&(!(c.ironProgress??0)||mode==='hierro');
}
export function metalBusy(c:CopperWorks):boolean{return c.progress>0||(c.bronzeProgress??0)>0||(c.ironProgress??0)>0;}
export function setMetalMode(c:CopperWorks,mode:MetalMode):boolean{
 if((c.mode??'cobre')===mode)return true;
 if(metalBusy(c)||mode==='bronce'&&!c.tin||mode==='hierro'&&!c.iron)return false;
 c.mode=mode;return true;
}
function storeResource(bag:Inventory,depot:Depot,resource:CopperResource):CopperAction|null{
 const amount=Math.min(quantity(bag,resource),freeCapacity(depot.inventory));return amount>0?{kind:'store',resource,amount,goal:depot.position}:null;
}
export function planMetals(c:CopperWorks,job:'minero'|'fundidor',bag:Inventory,depot:Depot):CopperAction|null{
 // Unload cargo that belongs to a different production mode before accepting new work.
 const bronze=c.mode==='bronce'&&!!c.tin,iron=c.mode==='hierro'&&!!c.iron;
 const surplus:CopperResource[]=iron?['minerales','cobre','estaño','bronce','hierro']:bronze?(job==='minero'?['minerales','cobre','bronce','mineral de hierro','hierro']:['minerales','bronce','mineral de hierro','hierro']):['estaño','bronce','mineral de hierro','hierro'];
 for(const resource of surplus)if(quantity(bag,resource)>0)return storeResource(bag,depot,resource);
 if(iron){
  const vein=c.iron!;
  if(job==='minero'){if(quantity(bag,'mineral de hierro')>=4||freeCapacity(bag)===0||vein.remaining===0)return storeResource(bag,depot,'mineral de hierro');return {kind:'mine',goal:vein.position};}
  if((c.ironProgress??0)>0)return freeCapacity(bag)>0?{kind:'smelt',goal:c.furnace}:null;
  for(const [resource,needed,reserve] of [['mineral de hierro',2,0],['madera',2,12]] as const){
   const missing=needed-quantity(bag,resource);if(missing>0){const amount=Math.min(missing,Math.max(0,quantity(depot.inventory,resource)-reserve),freeCapacity(bag));return amount>0?{kind:'pickup',resource,amount,goal:depot.position}:null;}
  }
  return {kind:'smelt',goal:c.furnace};
 }
 if(!bronze)return planCopper(c,job,bag,depot);
 const tin=c.tin!;
 if(job==='minero'){if(quantity(bag,'estaño')>=4||freeCapacity(bag)===0||tin.remaining===0)return storeResource(bag,depot,'estaño');return {kind:'mine',goal:tin.position};}
 if((c.bronzeProgress??0)>0)return freeCapacity(bag)>0?{kind:'smelt',goal:c.furnace}:null;
 for(const [resource,needed,reserve] of [['cobre',1,0],['estaño',1,0],['madera',1,12]] as const){
  const missing=needed-quantity(bag,resource);if(missing>0){const amount=Math.min(missing,Math.max(0,quantity(depot.inventory,resource)-reserve),freeCapacity(bag));return amount>0?{kind:'pickup',resource,amount,goal:depot.position}:null;}
 }
 return {kind:'smelt',goal:c.furnace};
}
export function executeMetals(c:CopperWorks,job:'minero'|'fundidor',bag:Inventory,depot:Depot,position:Point,action:CopperAction):boolean{
 const current=planMetals(c,job,bag,depot);if(!current||current.kind!==action.kind||!same(position,current.goal))return false;
 if(current.kind==='pickup'||current.kind==='store'){
  if(action.kind!==current.kind||action.resource!==current.resource)return false;
  const amount=Math.min(current.amount,action.amount);
  return current.kind==='pickup'?transfer(depot.inventory,bag,current.resource,amount):transfer(bag,depot.inventory,current.resource,amount);
 }
 if(c.mode==='hierro'&&c.iron){
  if(current.kind==='mine'){if(c.iron.remaining<=0||!deposit(bag,'mineral de hierro',1))return false;c.iron.remaining--;return true;}
  if(!(c.ironProgress??0)){if(quantity(bag,'mineral de hierro')<2||quantity(bag,'madera')<2)return false;withdraw(bag,'mineral de hierro',2);withdraw(bag,'madera',2);}
  const progress=(c.ironProgress??0)+1;
  if(progress>=IRON_WORK){if(!deposit(bag,'hierro',1))return false;c.ironProgress=0;}else c.ironProgress=progress;
  return true;
 }
 if(c.mode!=='bronce'||!c.tin)return executeCopper(c,job,bag,depot,position,action);
 if(current.kind==='mine'){if(c.tin.remaining<=0||!deposit(bag,'estaño',1))return false;c.tin.remaining--;return true;}
 if(!(c.bronzeProgress??0)){if(quantity(bag,'cobre')<1||quantity(bag,'estaño')<1||quantity(bag,'madera')<1)return false;withdraw(bag,'cobre',1);withdraw(bag,'estaño',1);withdraw(bag,'madera',1);}
 const progress=(c.bronzeProgress??0)+1;
 if(progress>=BRONZE_WORK){if(!deposit(bag,'bronce',1))return false;c.bronzeProgress=0;}else c.bronzeProgress=progress;
 return true;
}
