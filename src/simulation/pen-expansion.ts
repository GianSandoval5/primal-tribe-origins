import {completed,type Building} from './construction.ts';
import type {Point} from '../world/navigation.ts';
export interface PenGeometry {cells:Point[];slots:Point[]}
export const MAX_PEN_SLOTS=99,MAX_PEN_CELLS=99;
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
// The same three physical slots as the founding pen, rotated with the blueprint.
export function extensionGeometry(b:Building):PenGeometry {
 const dx=(b.access.x-b.center.x)/2,dz=(b.access.z-b.center.z)/2;
 return {cells:b.footprint.map(p=>({...p})),slots:[{x:b.center.x-dz,z:b.center.z+dx},{x:b.center.x+dz,z:b.center.z-dx},{x:b.center.x+dx,z:b.center.z+dz}]};
}
// Append only: existing slot indices are referenced by active taming tasks and must never change.
export function activatePenExtension(pen:PenGeometry,b:Building):boolean {
 if(b.kind!=='corral'||!completed(b))return false;
 const extra=extensionGeometry(b);
 if(pen.cells.length+extra.cells.length>MAX_PEN_CELLS||pen.slots.length+extra.slots.length>MAX_PEN_SLOTS)return false;
 if(extra.cells.some(p=>pen.cells.some(q=>same(p,q)))||extra.slots.some(p=>pen.slots.some(q=>same(p,q))))return false;
 pen.cells.push(...extra.cells);pen.slots.push(...extra.slots);return true;
}
// Count pending as well as completed construction: never sell a blueprint that cannot be activated.
export function canPlacePenExtension(pen:PenGeometry|null,buildings:readonly Building[]):boolean {
 if(!pen)return false;
 const pending=buildings.filter(b=>b.kind==='corral'&&!completed(b)).length+1;
 return pen.cells.length+pending*9<=MAX_PEN_CELLS&&pen.slots.length+pending*3<=MAX_PEN_SLOTS;
}
export function validExpandedPen(pen:(PenGeometry&{center:Point})|null,buildings:readonly Building[]):boolean {
 const extensions=buildings.filter(b=>b.kind==='corral');
 if(!extensions.length)return true; // Preserve legacy snapshots.
 if(!pen||!Array.isArray(pen.cells)||!Array.isArray(pen.slots))return false;
 const done=extensions.filter(completed),pending=extensions.length-done.length;
 if(pen.cells.length!==9+done.length*9||pen.slots.length!==3+done.length*3||pen.cells.length+pending*9>MAX_PEN_CELLS||pen.slots.length+pending*3>MAX_PEN_SLOTS)return false;
 const baseCells:Point[]=[];for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)baseCells.push({x:pen.center.x+x,z:pen.center.z+z});
 const baseSlots=[{x:pen.center.x-1,z:pen.center.z},{x:pen.center.x+1,z:pen.center.z},{x:pen.center.x,z:pen.center.z+1}];
 const equal=(a:readonly Point[],b:readonly Point[])=>a.length===b.length&&a.every((p,i)=>!!b[i]&&same(p,b[i]!));
 if(!equal(baseCells,pen.cells.slice(0,9))||!equal(baseSlots,pen.slots.slice(0,3)))return false;
 const remaining=done.map(extensionGeometry);
 for(let i=0;i<done.length;i++){
  const cells=pen.cells.slice(9+i*9,18+i*9),slots=pen.slots.slice(3+i*3,6+i*3);
  const index=remaining.findIndex(g=>equal(g.cells,cells)&&equal(g.slots,slots));
  if(index<0)return false;remaining.splice(index,1);
 }
 const unique=(points:readonly Point[])=>new Set(points.map(p=>p.x+','+p.z)).size===points.length;
 return unique(pen.cells)&&unique(pen.slots)&&extensions.every(b=>!baseCells.some(p=>b.footprint.some(q=>same(p,q))||same(p,b.access)));
}
