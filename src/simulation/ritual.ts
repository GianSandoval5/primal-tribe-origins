import {claimSector,quoteExpansion,type Offering,type Territory,type ExpansionReason} from './territory.ts';
import {currentChief,type ChiefState} from './chief.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {quantity,withdraw,deposit,freeCapacity,type Inventory} from './inventory.ts';
import type {World,Villager} from './world.ts';
const materials=['madera','piedra','fruta'] as const;
const empty=():Offering=>({madera:0,piedra:0,fruta:0});
export const offeringTotal=(o:Offering)=>materials.reduce((n,r)=>n+o[r],0);
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export interface Ritual {sectorId:string;chiefId:string;cost:Offering;remaining:Offering;carried:Offering;delivered:Offering;progress:number}
export type RitualAction='pickup'|'deliver'|'ceremony';
type Depot={position:Point;inventory:Inventory};
export function startRitual(t:Territory,grid:Grid,depot:Depot,w:World,chief:ChiefState,id:string):{ok:true}|{ok:false;reason:ExpansionReason|'pending'|'no-altar'}{
 if(t.ritual)return {ok:false,reason:'pending'};
 if(!t.altar||!findPath(grid,depot.position,t.altar))return {ok:false,reason:'no-altar'};
 const q=quoteExpansion(t,grid,depot.position,depot.inventory,w,chief,chief.id??'',id);
 if(!q.ok)return q;
 for(const r of materials)withdraw(depot.inventory,r,q.cost[r]);
 t.ritual={sectorId:id,chiefId:chief.id!,cost:{...q.cost},remaining:{...q.cost},carried:empty(),delivered:empty(),progress:0};return {ok:true};
}
// Cancellation is an atomic refund, not a physical return trip; if full, escrow is preserved.
export function cancelRitual(t:Territory,bag:Inventory):boolean{
 const task=t.ritual;if(!task||freeCapacity(bag)<offeringTotal(task.cost))return false;
 for(const r of materials)if(task.cost[r]>0)deposit(bag,r,task.cost[r]);
 delete t.ritual;return true;
}
export function ritualGoal(t:Territory,depot:Depot):Point|null{
 const task=t.ritual;if(!task||!t.altar)return null;
 return offeringTotal(task.carried)>0||offeringTotal(task.remaining)===0?t.altar:depot.position;
}
export function canPerformRitual(t:Territory,w:World,chief:ChiefState,v:Villager):boolean{
 return t.ritual?.chiefId===v.id&&currentChief(w,chief)?.id===v.id&&(v.activity==='trabajar'||v.activity==='descansar');
}
export function executeRitual(t:Territory,grid:Grid,depot:Depot,w:World,chief:ChiefState,v:Villager,position:Point):RitualAction|null{
 const task=t.ritual,goal=ritualGoal(t,depot);if(!task||!goal||!same(position,goal)||!canPerformRitual(t,w,chief,v))return null;
 if(offeringTotal(task.carried)>0){for(const r of materials){task.delivered[r]+=task.carried[r];task.carried[r]=0;}return 'deliver';}
 if(offeringTotal(task.remaining)>0){let limit=4;for(const r of materials){const n=Math.min(limit,task.remaining[r]);task.remaining[r]-=n;task.carried[r]+=n;limit-=n;}return 'pickup';}
 if(!materials.every(r=>task.delivered[r]===task.cost[r]))return null;
 // Reuse claim validation on a temporary ledger. Actual stock was reserved exactly once at start.
 const ledger:Inventory={capacity:depot.inventory.capacity+offeringTotal(task.cost),items:{...depot.inventory.items}};
 for(const r of materials)ledger.items[r]=quantity(depot.inventory,r)+task.delivered[r];
 // The essential reserve was checked at booking; later consumption cannot invalidate an already paid offering.
 const q=quoteExpansion(t,grid,depot.position,ledger,w,chief,v.id,task.sectorId,true);
 if(!q.ok||!materials.every(r=>q.cost[r]===task.cost[r]))return null;
 task.progress++;
 if(task.progress>=3){const result=claimSector(t,grid,depot.position,ledger,w,chief,v.id,task.sectorId,true);if(!result.ok)return null;delete t.ritual;}
 return 'ceremony';
}
