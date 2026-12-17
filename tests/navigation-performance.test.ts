import {test} from 'node:test';
import assert from 'node:assert/strict';
import {findPath,reachableCells,type Grid,type Point} from '../src/world/navigation.ts';
// Reference implementation of the former stable linear frontier.
function reference(g:Grid,start:Point,goal:Point):Point[]|null{
 const key=(p:Point)=>p.x+','+p.z,dist=(p:Point)=>Math.abs(p.x-goal.x)+Math.abs(p.z-goal.z);
 const valid=(p:Point)=>p.x>=g.min&&p.x<=g.max&&p.z>=g.min&&p.z<=g.max&&g.walkable(p);
 if(!valid(start)||!valid(goal))return null;
 const open=[{p:start,cost:0,score:dist(start)}],best=new Map([[key(start),0]]),prev=new Map<string,Point>();
 while(open.length){let i=0;for(let j=1;j<open.length;j++)if(open[j]!.score<open[i]!.score)i=j;
  const a=open.splice(i,1)[0]!,k=key(a.p);if(best.get(k)!==a.cost)continue;
  if(k===key(goal)){const route=[a.p];while(key(route.at(-1)!)!==key(start))route.push(prev.get(key(route.at(-1)!))!);return route.reverse();}
  for(const d of [{x:1,z:0},{x:0,z:1},{x:-1,z:0},{x:0,z:-1}]){const p={x:a.p.x+d.x,z:a.p.z+d.z},n=key(p),cost=a.cost+1;if(!valid(p)||g.canStep?.(a.p,p)===false||cost>=(best.get(n)??Infinity))continue;best.set(n,cost);prev.set(n,a.p);open.push({p,cost,score:cost+dist(p)});}
 }
 return null;
}
test('heap preserves exact deterministic routes for varied obstacle maps and directional gates',()=>{for(let seed=0;seed<18;seed++){const g:Grid={min:-7,max:7,walkable:p=>Math.abs((p.x*31+p.z*17+seed*13)%11)>1||p.x===-7||p.z===7,canStep:(a,b)=>seed%3!==0||a.x!==0||b.x!==-1};for(const goal of [{x:7,z:7},{x:4,z:-3},{x:-6,z:2},{x:-7,z:-7}])assert.deepEqual(findPath(g,{x:-7,z:-7},goal),reference(g,{x:-7,z:-7},goal));}});
test('reachability matches directed paths and reverse graph, including blocked start',()=>{const g:Grid={min:0,max:4,walkable:p=>p.z!==2||p.x===3,canStep:(a,b)=>!(a.x===2&&b.x===1)};const start={x:0,z:0},out=reachableCells(g,start),back=reachableCells(g,start,true);for(let x=0;x<=4;x++)for(let z=0;z<=4;z++){const p={x,z},key=x+','+z;assert.equal(out.has(key),!!findPath(g,start,p));assert.equal(back.has(key),!!findPath(g,p,start));}assert.equal(reachableCells(g,{x:0,z:2}).size,0);});
