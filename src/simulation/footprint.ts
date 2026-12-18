import type {Building,BuildingKind,HutLevel,Rotation} from './construction.ts';
import type {Point} from '../world/navigation.ts';
export const sameCell=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
// Keep the entrance and original central room fixed. Extend sideways and away from the door.
export const homeDimensions:Record<HutLevel,{minX:number;maxX:number;minZ:number;maxZ:number}>={1:{minX:-1,maxX:1,minZ:-1,maxZ:1},2:{minX:-1,maxX:2,minZ:-1,maxZ:1},3:{minX:-1,maxX:2,minZ:-2,maxZ:1},4:{minX:-2,maxX:2,minZ:-2,maxZ:1},5:{minX:-2,maxX:2,minZ:-3,maxZ:1}};
export function localCell(center:Point,rotation:Rotation,x:number,z:number):Point{
 const offsets=[{x,z},{x:z,z:-x},{x:-x,z:-z},{x:-z,z:x}];const o=offsets[rotation]!;return {x:center.x+o.x,z:center.z+o.z};
}
type Dimensions={minX:number;maxX:number;minZ:number;maxZ:number};
const rect=(minX:number,maxX:number,minZ:number,maxZ:number):Dimensions=>({minX,maxX,minZ,maxZ});
const serviceDimensions:Partial<Record<BuildingKind,Record<HutLevel,Dimensions>>>={
 'casa del jefe':{1:rect(-1,1,-1,1),2:rect(-2,1,-1,1),3:rect(-2,2,-1,1),4:rect(-2,2,-2,1),5:rect(-2,2,-3,1)},
 discoteca:{1:rect(-1,1,-1,1),2:rect(-1,2,-1,1),3:rect(-2,2,-1,1),4:rect(-2,2,-2,1),5:rect(-2,2,-3,1)},
 'guardería':{1:rect(-1,1,-1,1),2:rect(-1,2,-1,1),3:rect(-2,2,-1,1),4:rect(-2,2,-2,1),5:rect(-2,2,-3,1)},
 escuela:{1:rect(-1,1,-1,1),2:rect(-1,2,-1,1),3:rect(-2,2,-1,1),4:rect(-2,2,-2,1),5:rect(-2,2,-3,1)},
 'clínica':{1:rect(-1,1,-1,1),2:rect(-1,2,-1,1),3:rect(-2,2,-1,1),4:rect(-2,2,-2,1),5:rect(-2,2,-3,1)},
 'campo de tiro':{1:rect(-1,1,-1,1),2:rect(-1,1,-2,1),3:rect(-1,1,-3,1),4:rect(-1,1,-4,1),5:rect(-1,1,-5,1)},
 'campo de mazo':{1:rect(-1,1,-1,1),2:rect(-1,1,-2,1),3:rect(-1,1,-3,1),4:rect(-1,1,-4,1),5:rect(-1,1,-5,1)},
 cocina:{1:rect(-1,1,-1,1),2:rect(-2,1,-1,1),3:rect(-2,2,-1,1),4:rect(-2,2,-2,1),5:rect(-2,2,-3,1)},
 'armería':{1:rect(-1,1,-1,1),2:rect(-1,1,-2,1),3:rect(-1,2,-2,1),4:rect(-1,2,-3,1),5:rect(-2,2,-3,1)},
 'almacén':{1:rect(-1,1,-1,1),2:rect(-1,2,-1,1),3:rect(-1,3,-1,1),4:rect(-1,3,-2,1),5:rect(-2,3,-2,1)}
};
export function supportsExpansion(kind:BuildingKind){return kind==='cabaña'||serviceDimensions[kind]!==undefined;}
export function buildingDimensions(kind:BuildingKind,level:HutLevel):Dimensions{return kind==='cabaña'?homeDimensions[level]:serviceDimensions[kind]?.[level]??homeDimensions[1];}
export function buildingFootprint(kind:BuildingKind,center:Point,rotation:Rotation,level:HutLevel):Point[]{
 const d=buildingDimensions(kind,level),cells:Point[]=[];
 for(let x=d.minX;x<=d.maxX;x++)for(let z=d.minZ;z<=d.maxZ;z++)cells.push(localCell(center,rotation,x,z));
 return cells;
}
export function builtExpansionLevel(b:Building):HutLevel{
 for(const l of [5,4,3,2] as const)if(footprintMatches(builtCells(b),buildingFootprint(b.kind,b.center,b.rotation,l)))return l;
 return 1;
}
export function localExpansionCells(b:Building,level:HutLevel):Point[]{
 const cells:Point[]=[];
 for(let l=2;l<=level;l++){const d=buildingDimensions(b.kind,l as HutLevel),p=buildingDimensions(b.kind,(l-1) as HutLevel);
  for(let x=d.minX;x<=d.maxX;x++)for(let z=d.minZ;z<=d.maxZ;z++)if(x<p.minX||x>p.maxX||z<p.minZ||z>p.maxZ)cells.push({x,z});
 }
 return cells;
}
export function homeFootprint(center:Point,rotation:Rotation,level:HutLevel):Point[]{
 const d=homeDimensions[level],cells:Point[]=[];
 for(let x=d.minX;x<=d.maxX;x++)for(let z=d.minZ;z<=d.maxZ;z++)cells.push(localCell(center,rotation,x,z));
 return cells;
}
export function footprintMatches(a:readonly Point[],b:readonly Point[]){return a.length===b.length&&b.every(p=>a.some(q=>sameCell(p,q)));}
export function builtCells(b:Building){return b.previousFootprint??b.footprint;}
export function builtHomeLevel(b:Building):HutLevel{
 const n=builtCells(b).length;return n===25?5:n===20?4:n===16?3:n===12?2:1;
}
export function validFootprint(b:Building){
 const legacy=homeFootprint(b.center,b.rotation,1);
 if(!supportsExpansion(b.kind))return b.previousFootprint===undefined&&footprintMatches(b.footprint,legacy);
 const target=b.upgrade??b.level;
 const exact=footprintMatches(b.footprint,buildingFootprint(b.kind,b.center,b.rotation,target));
 if(b.previousFootprint!==undefined)return b.upgrade!==null&&exact&&[1,b.level].some(level=>footprintMatches(b.previousFootprint!,buildingFootprint(b.kind,b.center,b.rotation,level as HutLevel)))&&b.previousFootprint.length<b.footprint.length;
 return footprintMatches(b.footprint,legacy)||exact||(b.kind==='casa del jefe'&&b.level===1&&b.upgrade===null&&footprintMatches(b.footprint,buildingFootprint(b.kind,b.center,b.rotation,3)));
}
export function footprintBounds(b:Building,built=true){
 const cells=built?builtCells(b):b.footprint;
 const xs=cells.map(p=>p.x),zs=cells.map(p=>p.z);return {minX:Math.min(...xs)-.5,maxX:Math.max(...xs)+.5,minZ:Math.min(...zs)-.5,maxZ:Math.max(...zs)+.5};
}
