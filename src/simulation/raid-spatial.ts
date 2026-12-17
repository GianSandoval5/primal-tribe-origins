import {createRaids,tickRaids,raidLoss,RAID_DURATION,GUARD_RADIUS,type RaidOutcome} from './incursions.ts';
import {patrolSites} from './patrol-spatial.ts';
import {patrolOwned} from './patrol.ts';
import {towerSupport} from './watchtower.ts';
import {defensePower} from './training-readiness.ts';
import {hostileGrid} from './fortifications.ts';
import {raidSource} from './rivals.ts';
import {relation} from './diplomacy.ts';
import {advanceRaidWarrior,createRaidWarrior,MAX_WARRIOR_TRAVEL} from './raid-warrior.ts';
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
 const enemyGrid=hostileGrid(s.grid,s.buildings);
 const distance=(a:{x:number;z:number},b:{x:number;z:number})=>{const route=findPath(enemyGrid,a,b);return route&&route.length>1&&route.length-1<=MAX_WARRIOR_TRAVEL?route.length-1:null;};
 const camps=t.rivals?.filter(c=>relation(c,w.tick)==='hostile');
 const sites=s.raids.active||w.tick<s.raids.nextTick?[]:patrolSites(s).filter(p=>findPath(grid,s.depot.position,p)!==null&&(!camps||raidSource(camps,p,distance)!==undefined));
 const wasActive=s.raids.active!==null;
 const guards=w.villagers.flatMap(v=>{const a=s.agents.get(v.id);return defensePower(v,s)>0&&a?.patrolAction&&patrolOwned(t,a.position)?[a.position]:[];});
 const watching=w.villagers.flatMap(v=>{const a=s.agents.get(v.id);return defensePower(v,s)>0&&a?.patrolAction==='watching'&&a.executing&&patrolOwned(t,a.position)?[a.position]:[];});
 const bonus=s.raids.active?towerSupport(s.buildings,s.raids.active.position,watching):0;
 const active=s.raids.active;if(active?.warrior&&w.tick<active.deadline)advanceRaidWarrior(active.warrior,active.position,(a,b)=>findPath(enemyGrid,a,b));
 const skillBonus=active?w.villagers.reduce((sum,v)=>{const a=s.agents.get(v.id);return sum+(a?.patrolAction==='watching'&&a.executing&&patrolOwned(t,a.position)&&Math.abs(a.position.x-active.position.x)+Math.abs(a.position.z-active.position.z)<=GUARD_RADIUS?Math.max(0,defensePower(v,s)-1):0);},0):0;
 const result=tickRaids(s.raids,w.tick,sites,guards,bonus+skillBonus);
 if(!wasActive&&s.raids.active&&camps){const source=raidSource(camps,s.raids.active.position,distance);if(source){const steps=distance(source.position,s.raids.active.position);if(steps!==null){s.raids.active.rivalId=source.id;s.raids.active.warrior=createRaidWarrior(source.position,steps);s.raids.active.deadline=s.raids.active.started+steps+RAID_DURATION;}}}
 if(result==='breached'){const loss=raidLoss(quantity(s.depot.inventory,'madera'),w.food,w.villagers.length);if(loss.wood>0)withdraw(s.depot.inventory,'madera',loss.wood);w.food-=loss.food;}
 return result;
}
