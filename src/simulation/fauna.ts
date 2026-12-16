import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {deposit,freeCapacity,type Inventory} from './inventory.ts';
import type {AnimalCare} from './husbandry.ts';
export const species={conejo:4,ciervo:12,jabalí:8} as const;
export type Species=keyof typeof species;
export interface Animal {id:string;species:Species;position:Point;previous:Point;alive:boolean;meat:number;owner:string|null;domesticated?:boolean;care?:AnimalCare}
export interface Fauna {animals:Animal[]}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
const directions:Point[]=[{x:1,z:0},{x:0,z:1},{x:-1,z:0},{x:0,z:-1}];
export function createFauna(grid:Grid,origin:Point,protectedCells:readonly Point[]=[]):Fauna {
 const animals:Animal[]=[];
 const types:Species[]=['conejo','ciervo','jabalí'];
 for(let radius=12;radius<=18&&animals.length<12;radius+=2){
  for(const d of [{x:1,z:0},{x:0,z:1},{x:-1,z:0},{x:0,z:-1},{x:1,z:1},{x:-1,z:1},{x:-1,z:-1},{x:1,z:-1}]){
   if(animals.length>=12)break;
   const p={x:radius*d.x,z:radius*d.z};
   if(protectedCells.some(q=>same(p,q))||!findPath(grid,origin,p))continue;
   const kind=types[animals.length%types.length]!;
   animals.push({id:'animal-'+animals.length,species:kind,position:p,previous:{...p},alive:true,meat:species[kind],owner:null});
  }
 }
 return {animals};
}
export function releaseAnimal(f:Fauna,id:string):void {for(const a of f.animals)if(a.owner===id)a.owner=null;}
export function reserveAnimal(f:Fauna,grid:Grid,id:string,from:Point):Animal|null {
 let best:Animal|null=null,length=Infinity;
 for(const a of f.animals){
  if(a.domesticated||a.meat<=0||(a.owner!==null&&a.owner!==id))continue;
  const path=findPath(grid,from,a.position);if(!path)continue;
  if(a.owner===id)return a;
  if(path.length<length){best=a;length=path.length;}
 }
 releaseAnimal(f,id);if(best)best.owner=id;return best;
}
// Abstract game capture and collection. No replenishment or simulated combat.
export function collectMeat(f:Fauna,a:Animal,id:string,position:Point,bag:Inventory):boolean {
 if(a.domesticated||!f.animals.includes(a)||a.owner!==id||a.meat<=0||!same(position,a.position)||freeCapacity(bag)<=0)return false;
 if(a.alive){a.alive=false;return true;}
 const amount=Math.min(4,a.meat,freeCapacity(bag));
 if(!deposit(bag,'carne',amount))return false;
 a.meat-=amount;a.owner=null;return true;
}
export function moveFauna(f:Fauna,grid:Grid,tick:number,protectedCells:readonly Point[]=[]):void {
 f.animals.forEach((a,i)=>{
  a.previous={...a.position};
  if(!a.alive||a.domesticated||a.owner!==null||(tick+i)%3!==0)return;
  for(let n=0;n<4;n++){
   const d=directions[(tick+i+n)%4]!,p={x:a.position.x+d.x,z:a.position.z+d.z};
   if(!grid.walkable(p)||protectedCells.some(q=>same(p,q))||f.animals.some(b=>b!==a&&b.meat>0&&same(p,b.position)))continue;
   a.position=p;break;
  }
 });
}
