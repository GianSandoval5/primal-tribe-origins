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
