import {frontierPoints,patrolOwned,planPatrol,samePoint} from './patrol.ts';
import {supportingTowers} from './watchtower.ts';
import {findPath,advanceRoute,type Grid,type Point} from '../world/navigation.ts';
import type {AgentTravel,SpatialWorld} from './spatial.ts';
export function patrolSites(s:SpatialWorld):Point[]{
 if(!s.territory)return [];
 const excluded=[s.depot.position,...s.buildings.flatMap(b=>[...b.footprint,b.access]),...(s.kitchen?[s.kitchen.hearth,...s.kitchen.seats]:[]),...(s.workshop?[s.workshop.position]:[]),...(s.archery?.lanes.flatMap(l=>[l.stand,l.target])??[]),...(s.mace?.stations.flatMap(l=>[l.stand,l.dummy])??[]),...(s.farm?[s.farm.water,...s.farm.plots.map(p=>p.position)]:[]),...(s.pen?.cells??[]),...(s.fishing?.sites.map(p=>p.position)??[]),...(s.territory.altar?[s.territory.altar]:[])];
 return frontierPoints(s.territory).filter(p=>s.grid.walkable(p)&&!excluded.some(q=>samePoint(p,q)));
}
export function tickPatrol(s:SpatialWorld,a:AgentTravel,slot:number,previous:AgentTravel['patrolAction']):boolean{
 const territory=s.territory;if(!territory)return false;
 const incident=s.raids?.active?.position;
 const towers=incident?supportingTowers(s.buildings,incident).filter(b=>patrolOwned(territory,b.access)&&s.grid.walkable(b.access)):[];
 const points=incident&&patrolOwned(territory,incident)&&s.grid.walkable(incident)?[...towers.map(b=>b.access),incident]:patrolSites(s);
 // A guard returning from outside may use the ordinary grid until back inside.
 const grid:Grid=patrolOwned(territory,a.position)?{...s.grid,walkable:p=>s.grid.walkable(p)&&patrolOwned(territory,p)}:s.grid;
 const goal=a.destination,next=a.route?.[a.nextIndex]??goal;
 const keep=previous==='walking'&&points.some(p=>samePoint(p,goal))&&a.route!==null&&grid.walkable(next)&&(samePoint(a.position,next)||grid.canStep?.(a.position,next)!==false);
 if(!keep){
  const plan=planPatrol(points,a.position,incident?0:slot,incident?null:previous?a.destination:null,!incident&&previous==='watching',(from,to)=>findPath(grid,from,to));
  if(!plan){a.route=null;a.blocked=true;a.patrolAction=null;return false;}
  a.destination={...plan.goal};a.route=plan.route;a.nextIndex=1;
 }
 a.blocked=false;
 if(samePoint(a.position,a.destination)){a.patrolAction='watching';a.executing=true;return true;}
 const travel=advanceRoute(a.position,a.route!,a.nextIndex,1);
 a.position=travel.position;a.nextIndex=travel.nextIndex;a.patrolAction='walking';return false;
}
