import {completed,type Building} from './construction.ts';
import {GUARD_RADIUS,type RaidPoint} from './incursions.ts';
export const MAX_WATCHTOWERS=10;
const near=(a:RaidPoint,b:RaidPoint)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z)<=GUARD_RADIUS;
const same=(a:RaidPoint,b:RaidPoint)=>a.x===b.x&&a.z===b.z;
export function canPlaceWatchtower(buildings:readonly Building[]):boolean{return buildings.filter(b=>b.kind==='torre de vigilancia').length<MAX_WATCHTOWERS;}
export function supportingTowers(buildings:readonly Building[],incident:RaidPoint):Building[]{
 return buildings.filter(b=>b.kind==='torre de vigilancia'&&completed(b)&&near(b.access,incident));
}
// One bonus per occupied tower; walking guards and unbuilt towers cannot supply a bonus.
export function towerSupport(buildings:readonly Building[],incident:RaidPoint,watching:readonly RaidPoint[]):number {
 return supportingTowers(buildings,incident).filter(b=>watching.some(p=>same(p,b.access))).length;
}
