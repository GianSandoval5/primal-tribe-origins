export interface PatrolPoint {x:number;z:number}
export interface PatrolSector {id:string;x:number;z:number;minX:number;maxX:number;minZ:number;maxZ:number}
export interface PatrolTerritory {sectors:readonly PatrolSector[];owned:readonly string[]}
export const samePoint=(a:PatrolPoint,b:PatrolPoint)=>a.x===b.x&&a.z===b.z;
export function frontierPoints(t:PatrolTerritory):PatrolPoint[]{
 const owned=new Set(t.owned),points:PatrolPoint[]=[];
 for(const s of t.sectors){if(!owned.has(s.id))continue;
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]] as const){
   if(!t.sectors.some(q=>q.x===s.x+dx&&q.z===s.z+dz&&!owned.has(q.id)))continue;
   for(const fraction of [.5,.25,.75]){
    const p={x:dx===0?Math.round(s.minX+(s.maxX-s.minX)*fraction):dx>0?s.maxX-1:s.minX+1,z:dz===0?Math.round(s.minZ+(s.maxZ-s.minZ)*fraction):dz>0?s.maxZ-1:s.minZ+1};
    // Math.round(-0.5) produces -0, which JSON restores as +0. Canonicalize world coordinates.
    p.x+=0;p.z+=0;
    if(p.x>=s.minX&&p.x<=s.maxX&&p.z>=s.minZ&&p.z<=s.maxZ&&!points.some(q=>samePoint(p,q)))points.push(p);
   }
  }
 }
 return points;
}
export function patrolOwned(t:PatrolTerritory,p:PatrolPoint):boolean{return t.sectors.some(s=>t.owned.includes(s.id)&&p.x>=s.minX&&p.x<=s.maxX&&p.z>=s.minZ&&p.z<=s.maxZ);}
export type PatrolPlan={goal:PatrolPoint;route:PatrolPoint[]};
// Keep a reachable destination until inspected; then cycle to the next reachable frontier point.
export function planPatrol(points:readonly PatrolPoint[],from:PatrolPoint,slot:number,previous:PatrolPoint|null,inspected:boolean,path:(from:PatrolPoint,to:PatrolPoint)=>PatrolPoint[]|null):PatrolPlan|null {
 if(!points.length)return null;
 const prior=previous?points.findIndex(p=>samePoint(p,previous)):-1;
 const start=prior>=0?(prior+(inspected?1:0))%points.length:slot%points.length;
 for(let i=0;i<points.length;i++){const goal=points[(start+i)%points.length]!;const route=path(from,goal);if(route?.length)return {goal,route};}
 return null;
}
