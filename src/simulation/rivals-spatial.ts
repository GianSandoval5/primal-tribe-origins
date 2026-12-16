import {discoverRivals} from './rivals.ts';
import {createResidents,residentArea,tickResidents} from './rival-residents.ts';
import {findPath,type Point} from '../world/navigation.ts';
import type {SpatialWorld} from './spatial.ts';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function enableRivals(s:SpatialWorld):boolean {
 const t=s.territory;if(!t||t.rivals)return false;
 const excluded=[s.depot.position,...s.buildings.flatMap(b=>[...b.footprint,b.access]),...[...s.agents.values()].map(a=>a.position),...(s.fishing?.sites.map(p=>p.position)??[]),...(s.fauna?.animals.filter(a=>a.meat>0).map(a=>a.position)??[])];
 const camps=discoverRivals(t,p=>s.grid.walkable(p)&&!excluded.some(q=>same(p,q)),p=>findPath(s.grid,s.depot.position,p)!==null);
 if(!camps.length)return false;
 for(const camp of camps)camp.residents=createResidents(camp);
 t.rivals=camps;return true;
}

// Old camps without residents initialize on the next simulation tick, not during import.
export function stepRivalResidents(s:SpatialWorld):void {
 const t=s.territory;if(!t?.rivals)return;
 for(const c of t.rivals){const sector=t.sectors.find(q=>q.id===c.sectorId);if(!sector)continue;
  tickResidents(c,sector,(from,to,occupied)=>findPath({...s.grid,walkable:p=>s.grid.walkable(p)&&residentArea(c,sector,p)&&!occupied.some(q=>same(p,q))},from,to));
 }
}
