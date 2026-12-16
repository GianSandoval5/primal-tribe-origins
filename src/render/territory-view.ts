import {adjacentSectors,type Territory,type Sector,type ExpansionReason} from '../simulation/territory.ts';
import type {Point} from '../world/navigation.ts';
export type Boundary={from:Point;to:Point;kind:'owned'|'selected'};
export function sectorRows(t:Territory){
 const zs=[...new Set(t.sectors.map(s=>s.z))].sort((a,b)=>a-b);
 return zs.map(z=>t.sectors.filter(s=>s.z===z).sort((a,b)=>a.x-b.x));
}
export function sectorState(t:Territory,s:Sector){return t.owned.includes(s.id)?'owned':t.rivals?.some(c=>c.sectorId===s.id)?'rival':adjacentSectors(t).some(a=>a.id===s.id)?'available':'locked';}
export function sectorLabel(s:Sector){return `Sector ${s.x}, ${s.z}`;}
export function boundaryEdges(t:Territory,selected:string|null):Boundary[]{
 const edges:Boundary[]=[];
 for(const s of t.sectors){
  const owned=t.owned.includes(s.id),highlight=s.id===selected&&!owned;
  if(!owned&&!highlight)continue;
  const x0=s.minX-.5,x1=s.maxX+.5,z0=s.minZ-.5,z1=s.maxZ+.5;
  const sides=[{dx:-1,dz:0,from:{x:x0,z:z0},to:{x:x0,z:z1}},{dx:1,dz:0,from:{x:x1,z:z0},to:{x:x1,z:z1}},{dx:0,dz:-1,from:{x:x0,z:z0},to:{x:x1,z:z0}},{dx:0,dz:1,from:{x:x0,z:z1},to:{x:x1,z:z1}}];
  for(const side of sides){const neighbor=t.sectors.find(n=>n.x===s.x+side.dx&&n.z===s.z+side.dz);
   if(owned&&neighbor&&(t.owned.includes(neighbor.id)||neighbor.id===selected))continue;
   edges.push({from:side.from,to:side.to,kind:highlight?'selected':'owned'});
  }
 }
 return edges;
}
export const expansionLabels:Record<ExpansionReason,string>={
 'unknown-sector':'Sector desconocido','already-owned':'Ya pertenece a la tribu','rival-occupied':'Sector ocupado por una tribu rival; no se puede reclamar con una ofrenda','not-adjacent':'Primero reclama un sector contiguo','no-chief':'Se necesita un líder adulto vigente','unreachable':'No existe una ruta desde el territorio propio','insufficient-resources':'Recursos insuficientes en el almacén','essential-reserve':'La ofrenda debe preservar las reservas esenciales'
};
