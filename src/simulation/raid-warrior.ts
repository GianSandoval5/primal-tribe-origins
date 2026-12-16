import type {RaidPoint} from './incursions.ts';
export interface RaidWarrior {position:RaidPoint;previous:RaidPoint;travelBudget:number}
export const MAX_WARRIOR_TRAVEL=256;
export const sameRaidPoint=(a:RaidPoint,b:RaidPoint)=>a.x===b.x&&a.z===b.z;
const distance=(a:RaidPoint,b:RaidPoint)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
export function createRaidWarrior(origin:RaidPoint,steps:number):RaidWarrior {
 if(!Number.isSafeInteger(steps)||steps<1||steps>MAX_WARRIOR_TRAVEL)throw new RangeError('Invalid travel budget');
 return {position:{...origin},previous:{...origin},travelBudget:steps};
}
export function advanceRaidWarrior(w:RaidWarrior,target:RaidPoint,path:(from:RaidPoint,to:RaidPoint)=>RaidPoint[]|null):void {
 w.previous={...w.position};if(sameRaidPoint(w.position,target))return;
 const next=path(w.position,target)?.[1];
 if(next&&distance(w.position,next)===1&&Number.isSafeInteger(next.x)&&Number.isSafeInteger(next.z))w.position={x:next.x+0,z:next.z+0};
}
export function validRaidWarrior(w:RaidWarrior):boolean {
 const point=(p:RaidPoint)=>!!p&&Number.isSafeInteger(p.x)&&Number.isSafeInteger(p.z)&&Math.abs(p.x)<=47&&Math.abs(p.z)<=47;
 return !!w&&point(w.position)&&point(w.previous)&&distance(w.position,w.previous)<=1&&Number.isSafeInteger(w.travelBudget)&&w.travelBudget>=1&&w.travelBudget<=MAX_WARRIOR_TRAVEL;
}
