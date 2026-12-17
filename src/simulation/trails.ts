import type {Point} from '../world/navigation.ts';
export const TRAIL_THRESHOLD=3,TRAIL_MAX=12,MAX_TRAIL_EDGES=6000;
export type Trails=Map<string,number>;
const cell=(p:Point)=>p.x+','+p.z;
const validPoint=(p:Point)=>Number.isInteger(p.x)&&Number.isInteger(p.z)&&Math.abs(p.x)<=47&&Math.abs(p.z)<=47;
export function trailKey(a:Point,b:Point){return [cell(a),cell(b)].sort().join('|');}
export function trailEndpoints(key:string):[Point,Point]|null{
 if(!/^-?\d+,-?\d+\|-?\d+,-?\d+$/.test(key))return null;
 const points=key.split('|').map(s=>{const [x,z]=s.split(',').map(Number);return {x:x!,z:z!};});
 const a=points[0]!,b=points[1]!;return validPoint(a)&&validPoint(b)&&Math.abs(a.x-b.x)+Math.abs(a.z-b.z)===1&&trailKey(a,b)===key?[a,b]:null;
}
export function recordTrails(t:Trails,agents:Iterable<{position:Point;previous:Point}>,blocked:ReadonlySet<string>){
 for(const a of agents){const p=a.previous,q=a.position;if(!validPoint(p)||!validPoint(q)||Math.abs(p.x-q.x)+Math.abs(p.z-q.z)!==1||blocked.has(cell(p))||blocked.has(cell(q)))continue;
  const k=trailKey(p,q);if(!t.has(k)&&t.size>=MAX_TRAIL_EDGES)continue;t.set(k,Math.min(TRAIL_MAX,(t.get(k)??0)+1));
 }
 for(const k of t.keys()){const endpoints=trailEndpoints(k);if(!endpoints||endpoints.some(p=>blocked.has(cell(p))))t.delete(k);}
}
export function visibleTrails(t:Trails|undefined,blocked:ReadonlySet<string>=new Set()){
 const edges:{a:Point;b:Point;wear:number}[]=[];
 for(const [key,wear] of t??[]){if(wear<TRAIL_THRESHOLD)continue;const ends=trailEndpoints(key);if(ends&&!ends.some(p=>blocked.has(cell(p))))edges.push({a:ends[0],b:ends[1],wear});}
 return edges;
}
export function validTrails(t:Trails){return t instanceof Map&&t.size<=MAX_TRAIL_EDGES&&[...t].every(([key,value])=>!!trailEndpoints(key)&&Number.isInteger(value)&&value>=1&&value<=TRAIL_MAX);}
