import {createRaids,tickRaids,raidLoss,type RaidOutcome} from './incursions.ts';
import {patrolSites} from './patrol-spatial.ts';
import {patrolOwned} from './patrol.ts';
import {towerSupport} from './watchtower.ts';
import {findPath} from '../world/navigation.ts';
import {quantity,withdraw} from './inventory.ts';
import type {World} from './world.ts';
import type {SpatialWorld} from './spatial.ts';
export function enableRaids(w:World,s:SpatialWorld):boolean {
 if(!s.territory||s.raids)return false;
 s.raids=createRaids(w.tick);return true;
}
export function stepRaids(w:World,s:SpatialWorld):RaidOutcome|null {
 if(!s.raids||!s.territory)return null;
 const t=s.territory,grid={...s.grid,walkable:(p:{x:number;z:number})=>s.grid.walkable(p)&&patrolOwned(t,p)};
 const sites=s.raids.active||w.tick<s.raids.nextTick?[]:patrolSites(s).filter(p=>findPath(grid,s.depot.position,p)!==null);
 const guards=w.villagers.flatMap(v=>{const a=s.agents.get(v.id);return v.ageYears>=18&&v.job==='guardia'&&v.activity==='trabajar'&&a?.patrolAction&&patrolOwned(t,a.position)?[a.position]:[];});
 const watching=w.villagers.flatMap(v=>{const a=s.agents.get(v.id);return v.ageYears>=18&&v.job==='guardia'&&v.activity==='trabajar'&&a?.patrolAction==='watching'&&a.executing&&patrolOwned(t,a.position)?[a.position]:[];});
 const bonus=s.raids.active?towerSupport(s.buildings,s.raids.active.position,watching):0;
 const result=tickRaids(s.raids,w.tick,sites,guards,bonus);
 if(result==='breached'){const loss=raidLoss(quantity(s.depot.inventory,'madera'),w.food,w.villagers.length);if(loss.wood>0)withdraw(s.depot.inventory,'madera',loss.wood);w.food-=loss.food;}
 return result;
}
