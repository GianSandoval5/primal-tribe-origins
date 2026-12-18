import {buildingFootprint,supportsExpansion} from './footprint.ts';
import {createInventory,freeCapacity,quantity,transfer,withdraw,type Inventory} from './inventory.ts';
import {terrainHeight} from '../world/terrain.ts';
import type {Grid,Point} from '../world/navigation.ts';
export type Rotation=0|1|2|3;
export type Material='madera'|'piedra';
const materials=['madera','piedra'] as const;
export const hutStages=[
 {name:'marcado',madera:0,piedra:0,work:1},
 {name:'base',madera:2,piedra:4,work:3},
 {name:'postes',madera:4,piedra:0,work:4},
 {name:'paredes',madera:4,piedra:2,work:4},
 {name:'techo',madera:2,piedra:0,work:3},
 {name:'acabados',madera:0,piedra:0,work:2}
] as const;
export const chiefHouseStages=[
 {name:'marcado',madera:0,piedra:0,work:1},
 {name:'base',madera:4,piedra:6,work:4},
 {name:'postes',madera:6,piedra:0,work:5},
 {name:'paredes',madera:6,piedra:4,work:6},
 {name:'techo',madera:4,piedra:0,work:5},
 {name:'acabados',madera:0,piedra:2,work:4}
] as const;
export const penStages=[
 {name:'marcado',madera:0,piedra:0,work:1},
 {name:'base',madera:0,piedra:2,work:2},
 {name:'postes',madera:4,piedra:0,work:3},
 {name:'cercado',madera:6,piedra:0,work:4},
 {name:'acceso',madera:2,piedra:0,work:2},
 {name:'bebedero',madera:2,piedra:2,work:2}
] as const;
export const storageStages=[
 {name:'marcado',madera:0,piedra:0,work:1},
 {name:'base',madera:2,piedra:4,work:3},
 {name:'postes',madera:4,piedra:0,work:4},
 {name:'paredes',madera:4,piedra:2,work:5},
 {name:'techo',madera:4,piedra:0,work:4},
 {name:'estantes',madera:2,piedra:2,work:3}
] as const;
export const watchtowerStages=[
 {name:'marcado',madera:0,piedra:0,work:1},
 {name:'cimientos',madera:2,piedra:4,work:3},
 {name:'estructura',madera:6,piedra:0,work:5},
 {name:'plataforma',madera:4,piedra:0,work:4},
 {name:'cubierta',madera:4,piedra:0,work:3},
 {name:'acceso',madera:2,piedra:2,work:3}
] as const;
export const wallStages=[
 {name:'marcado',madera:0,piedra:0,work:1},{name:'cimiento',madera:0,piedra:4,work:3},{name:'base',madera:0,piedra:4,work:3},{name:'muro',madera:2,piedra:4,work:4},{name:'coronación',madera:2,piedra:2,work:3},{name:'acabado',madera:0,piedra:0,work:2}
] as const;
export const gateStages=[
 {name:'marcado',madera:0,piedra:0,work:1},{name:'cimiento',madera:0,piedra:4,work:3},{name:'pilares',madera:4,piedra:4,work:4},{name:'travesaño',madera:4,piedra:0,work:3},{name:'portón',madera:4,piedra:0,work:4},{name:'cerrojo',madera:2,piedra:2,work:2}
] as const;
export const refugeStages=[
 {name:'marcado',madera:0,piedra:0,work:1},{name:'base',madera:2,piedra:4,work:3},{name:'postes',madera:4,piedra:0,work:4},{name:'paredes',madera:4,piedra:4,work:4},{name:'techo',madera:4,piedra:0,work:3},{name:'banco',madera:2,piedra:0,work:2}
] as const;
export const wellStages=[
 {name:'marcado',madera:0,piedra:0,work:1},{name:'excavación',madera:0,piedra:2,work:3},{name:'brocal',madera:0,piedra:6,work:4},{name:'postes',madera:4,piedra:0,work:3},{name:'cubierta',madera:4,piedra:0,work:3},{name:'cubo',madera:2,piedra:0,work:2}
] as const;
export const clinicStages=[
 {name:'marcado',madera:0,piedra:0,work:1},{name:'base',madera:2,piedra:4,work:3},{name:'postes',madera:4,piedra:0,work:4},{name:'paredes',madera:4,piedra:2,work:4},{name:'techo',madera:4,piedra:0,work:3},{name:'lecho',madera:2,piedra:0,work:2}
] as const;
export const schoolStages=[
 {name:'marcado',madera:0,piedra:0,work:1},{name:'base',madera:2,piedra:4,work:3},{name:'postes',madera:4,piedra:0,work:4},{name:'paredes',madera:4,piedra:2,work:4},{name:'cubierta',madera:4,piedra:0,work:3},{name:'aula',madera:2,piedra:0,work:2}
] as const;
export const kitchenStages=[
 {name:'marcado',madera:0,piedra:0,work:1},{name:'base',madera:2,piedra:4,work:3},{name:'postes',madera:4,piedra:0,work:4},{name:'fogón',madera:2,piedra:4,work:3},{name:'cubierta',madera:4,piedra:0,work:4},{name:'asientos',madera:4,piedra:0,work:3}
] as const;
export const practiceStages=[
 {name:'marcado',madera:0,piedra:0,work:1},{name:'base',madera:0,piedra:2,work:2},{name:'postes',madera:2,piedra:0,work:3},{name:'puesto',madera:3,piedra:0,work:3},{name:'objetivo',madera:3,piedra:2,work:3},{name:'acabado',madera:2,piedra:0,work:2}
] as const;
export type BuildingKind='cabaña'|'casa del jefe'|'corral'|'almacén'|'torre de vigilancia'|'muralla'|'puerta defensiva'|'refugio'|'pozo'|'clínica'|'escuela'|'cocina'|'campo de tiro'|'campo de mazo'|'armería'|'guardería'|'discoteca';
export function buildingStages(kind:BuildingKind){return kind==='armería'?kitchenStages:kind==='cocina'?kitchenStages:kind==='campo de tiro'||kind==='campo de mazo'?practiceStages:kind==='escuela'||kind==='guardería'||kind==='discoteca'?schoolStages:kind==='pozo'?wellStages:kind==='clínica'?clinicStages:kind==='muralla'?wallStages:kind==='puerta defensiva'?gateStages:kind==='refugio'?refugeStages:kind==='torre de vigilancia'?watchtowerStages:kind==='almacén'?storageStages:kind==='corral'?penStages:kind==='casa del jefe'?chiefHouseStages:hutStages;}
export function buildingCost(kind:BuildingKind){return buildingStages(kind).reduce((total,s)=>({madera:total.madera+s.madera,piedra:total.piedra+s.piedra,work:total.work+s.work}),{madera:0,piedra:0,work:0});}
export type HutLevel=1|2|3|4|5;
export const hutUpgrades={2:{madera:4,piedra:2,work:4},3:{madera:6,piedra:3,work:6},4:{madera:8,piedra:4,work:8},5:{madera:12,piedra:6,work:10}} as const;
export interface Building {level:HutLevel; upgrade:2|3|4|5|null;id:string;kind:BuildingKind;center:Point;rotation:Rotation;footprint:Point[];access:Point;stage:number;work:number;materials:Inventory;previousFootprint?:Point[]}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function completed(b:Building):boolean {return b.stage>=buildingStages(b.kind).length;}
export function placeHut(buildings:Building[],grid:Grid,id:string,center:Point,rotation:Rotation,protectedCells:readonly Point[]=[]):Building|null {
 return placeBuilding(buildings,grid,id,'cabaña',center,rotation,protectedCells);
}
export function placeBuilding(buildings:Building[],grid:Grid,id:string,kind:BuildingKind,center:Point,rotation:Rotation,protectedCells:readonly Point[]=[]):Building|null {
 if(kind!=='cabaña'&&kind!=='casa del jefe'&&kind!=='corral'&&kind!=='almacén'&&kind!=='torre de vigilancia'&&kind!=='muralla'&&kind!=='puerta defensiva'&&kind!=='refugio'&&kind!=='pozo'&&kind!=='clínica'&&kind!=='escuela'&&kind!=='cocina'&&kind!=='campo de tiro'&&kind!=='campo de mazo'&&kind!=='armería'&&kind!=='guardería'&&kind!=='discoteca')return null;
 if((kind==='casa del jefe'||kind==='cocina'||kind==='armería')&&buildings.some(b=>b.kind===kind))return null;
 if(!id||buildings.some(b=>b.id===id)||!Number.isInteger(center.x)||!Number.isInteger(center.z)||![0,1,2,3].includes(rotation))return null;
 const footprint:Point[]=kind==='casa del jefe'?buildingFootprint(kind,center,rotation,3):[];
 if(kind!=='casa del jefe')for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)footprint.push({x:center.x+dx,z:center.z+dz});
 const d=[{x:0,z:2},{x:2,z:0},{x:0,z:-2},{x:-2,z:0}][rotation]!;
 const access={x:center.x+d.x,z:center.z+d.z};
 const cells=[...footprint,access];
 const occupied=[...protectedCells,...buildings.flatMap(b=>[...b.footprint,b.access])];
 if(cells.some(p=>p.x<grid.min||p.x>grid.max||p.z<grid.min||p.z>grid.max||!grid.walkable(p)||occupied.some(q=>same(p,q))||Math.abs(terrainHeight(p.x,p.z)-terrainHeight(center.x,center.z))>.5))return null;
 const b:Building={id,kind,center:{...center},rotation,footprint,access,level:1,upgrade:null,stage:0,work:0,materials:createInventory(18)};
 buildings.push(b);return b;
}
export function requestUpgrade(b:Building):boolean {
 if(b.kind==='casa del jefe'||!supportsExpansion(b.kind)||!completed(b)||b.upgrade!==null||b.level===5)return false;
 b.upgrade=(b.level+1) as 2|3|4|5;b.work=0;return true;
}
export function needsConstruction(b:Building):boolean {return !completed(b)||b.upgrade!==null;}
export function workRequirement(b:Building):{madera:number;piedra:number;work:number}|null {
 return !completed(b)?buildingStages(b.kind)[b.stage]!:b.upgrade===null?null:hutUpgrades[b.upgrade];
}
export function missing(b:Building,r:Material):number {const requirement=workRequirement(b);return requirement?Math.max(0,requirement[r]-quantity(b.materials,r)):0;}
export function sleepBonus(b:Building):number {return completed(b)&&(b.kind==='cabaña'||b.kind==='casa del jefe')?(b.kind==='casa del jefe'?6:(b.level-1)*3):0;}
export type BuildAction={kind:'pickup'|'deliver';resource:Material;amount:number;goal:Point}|{kind:'work';goal:Point}|{kind:'wait'};
export function planBuild(b:Building,bag:Inventory,depot:{position:Point;inventory:Inventory},site:Point=b.access):BuildAction {
 if(!needsConstruction(b))return {kind:'wait'};
 for(const r of materials){const amount=Math.min(missing(b,r),quantity(bag,r));if(amount>0)return {kind:'deliver',resource:r,amount,goal:site};}
 for(const r of materials){const amount=Math.min(missing(b,r),quantity(depot.inventory,r),freeCapacity(bag));if(amount>0)return {kind:'pickup',resource:r,amount,goal:depot.position};}
 if(materials.some(r=>missing(b,r)>0))return {kind:'wait'};
 return {kind:'work',goal:site};
}
// Recheck the action against current stock and position: simultaneous builders cannot overdeliver or double-consume.
export function executeBuild(b:Building,bag:Inventory,depot:{position:Point;inventory:Inventory},position:Point,action:BuildAction,workRate=1,site:Point=b.access):boolean {
 const stage=workRequirement(b);
 if(!stage||action.kind==='wait'||!Number.isSafeInteger(workRate)||workRate<=0)return false;
 if(action.kind==='pickup'||action.kind==='deliver'){
  const goal=action.kind==='pickup'?depot.position:site;
  if(!same(position,goal))return false;
  const amount=Math.min(action.amount,missing(b,action.resource));
  if(amount<=0)return false;
  return action.kind==='pickup'?transfer(depot.inventory,bag,action.resource,amount):transfer(bag,b.materials,action.resource,amount);
 }
 if(!same(position,site)||materials.some(r=>missing(b,r)>0))return false;
 b.work+=workRate;
 if(b.work>=stage.work){
  for(const r of materials)if(stage[r]>0)withdraw(b.materials,r,stage[r]);
  if(b.upgrade!==null){b.level=b.upgrade;b.upgrade=null;delete b.previousFootprint;}else b.stage++;
  b.work=0;
 }
 return true;
}
