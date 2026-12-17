import {generateNature,riverCenter,RIVER_HALF_WIDTH,WORLD_SIZE,type Nature} from './terrain.ts';
export interface Point { x:number; z:number }
export interface Grid { min:number; max:number; walkable:(p:Point)=>boolean; canStep?:(from:Point,to:Point)=>boolean }
export const gridPoint=(p:Point):Point=>({x:Math.round(p.x),z:Math.round(p.z)});
const key=(p:Point)=>`${p.x},${p.z}`;
const distance=(a:Point,b:Point)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
function inside(grid:Grid,p:Point):boolean {
 return Number.isInteger(p.x)&&Number.isInteger(p.z)&&p.x>=grid.min&&p.x<=grid.max&&p.z>=grid.min&&p.z<=grid.max;
}
export function createWorldGrid(nature:readonly Nature[]=generateNature()):Grid {
 const min=-WORLD_SIZE/2+1,max=WORLD_SIZE/2-1,width=max-min+1;
 const cells=new Uint8Array(width*width);
 for(let z=min;z<=max;z++)for(let x=min;x<=max;x++){
  // Conservative cell padding keeps walking segments away from river and solid objects.
  const water=Math.abs(x-riverCenter(z))<=RIVER_HALF_WIDTH+1.15;
  const obstacle=nature.some(p=>Math.hypot(x-p.x,z-p.z)<(p.kind==='tree'?.24:.62)*p.scale+1.1);
  cells[(z-min)*width+x-min]=water||obstacle?0:1;
 }
 const grid:Grid={min,max,walkable:p=>inside(grid,p)&&cells[(p.z-min)*width+p.x-min]===1};
 return grid;
}
// Stable min-heap: keep insertion order for equal scores so existing deterministic routes remain unchanged.
interface OpenNode {point:Point;g:number;f:number;order:number}
const earlier=(a:OpenNode,b:OpenNode)=>a.f<b.f||a.f===b.f&&a.order<b.order;
function pushOpen(heap:OpenNode[],value:OpenNode):void{
 let i=heap.length;heap.push(value);
 while(i>0){const parent=Math.floor((i-1)/2);if(!earlier(value,heap[parent]!))break;heap[i]=heap[parent]!;i=parent;}
 heap[i]=value;
}
function popOpen(heap:OpenNode[]):OpenNode{
 const first=heap[0]!,last=heap.pop()!;
 if(heap.length){let i=0;while(2*i+1<heap.length){const left=2*i+1,right=left+1,child=right<heap.length&&earlier(heap[right]!,heap[left]!)?right:left;if(!earlier(heap[child]!,last))break;heap[i]=heap[child]!;i=child;}heap[i]=last;}
 return first;
}
const directions:Point[]=[{x:1,z:0},{x:0,z:1},{x:-1,z:0},{x:0,z:-1}];
// Reachability for many destinations, respecting directed canStep constraints.
// reverse=true traverses the reversed graph, so every visited point can reach start.
export function reachableCells(grid:Grid,start:Point,reverse=false):Set<string>{
 const seen=new Set<string>();if(!inside(grid,start)||!grid.walkable(start))return seen;
 const queue=[start];seen.add(key(start));
 for(let i=0;i<queue.length;i++){const p=queue[i]!;for(const d of directions){const q={x:p.x+d.x,z:p.z+d.z},k=key(q);if(seen.has(k)||!inside(grid,q)||!grid.walkable(q)||(reverse?grid.canStep?.(q,p):grid.canStep?.(p,q))===false)continue;seen.add(k);queue.push(q);}}
 return seen;
}
// Four-neighbour A*; no diagonal corner cutting. Route includes both endpoints.
export function findPath(grid:Grid,start:Point,goal:Point):Point[]|null {
 if(!inside(grid,start)||!inside(grid,goal)||!grid.walkable(start)||!grid.walkable(goal))return null;
 const startKey=key(start),goalKey=key(goal);
 const open:OpenNode[]=[{point:start,g:0,f:distance(start,goal),order:0}];let order=1;
 const best=new Map([[startKey,0]]),previous=new Map<string,Point>();
 while(open.length){
  const current=popOpen(open),id=key(current.point);
  if(current.g!==best.get(id))continue;
  if(id===goalKey){
   const route=[current.point];let cursor=current.point;
   while(key(cursor)!==startKey){cursor=previous.get(key(cursor))!;route.push(cursor);}
   return route.reverse();
  }
  for(const d of directions){
   const next={x:current.point.x+d.x,z:current.point.z+d.z},nextKey=key(next),g=current.g+1;
   if(!inside(grid,next)||!grid.walkable(next)||grid.canStep?.(current.point,next)===false||g>=(best.get(nextKey)??Infinity))continue;
   best.set(nextKey,g);previous.set(nextKey,current.point);pushOpen(open,{point:next,g,f:g+distance(next,goal),order:order++});
  }
 }
 return null;
}
export interface Travel { position:Point; nextIndex:number; arrived:boolean }
// Advance along consecutive waypoints by a bounded distance, without cutting corners.
export function advanceRoute(position:Point,route:readonly Point[],nextIndex:number,budget:number):Travel {
 let p={...position},i=nextIndex,remaining=Math.max(0,budget);
 while(i<route.length){
  const target=route[i]!,dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
  if(d<=remaining){p={...target};remaining-=d;i++;continue;}
  if(remaining>0)p={x:p.x+dx/d*remaining,z:p.z+dz/d*remaining};
  break;
 }
 return {position:p,nextIndex:i,arrived:i>=route.length};
}
