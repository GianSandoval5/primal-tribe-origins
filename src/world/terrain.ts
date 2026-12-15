export const WORLD_SIZE = 96;
export const RIVER_HALF_WIDTH = 3.2;
export type Biome = 'agua' | 'orilla' | 'pradera' | 'bosque' | 'montaña';
export type NatureKind = 'tree' | 'rock';
export interface Nature { kind: NatureKind; x: number; z: number; scale: number; rotation: number }
export function riverCenter(z: number): number { return 23 + 3 * Math.sin(z * .095); }
export function terrainHeight(x: number, z: number): number {
 const distance = Math.hypot(x,z);
 const clearing = Math.min(1, Math.max(0, (distance-9)/12));
 const hills = 1.4 + .9*Math.sin(x*.13)*Math.cos(z*.11) + .5*Math.cos(z*.19+x*.09);
 const mountain = 7*Math.exp(-((x+32)**2+(z+30)**2)/180);
 const land = (hills+mountain)*clearing;
 const bank = Math.min(1, Math.max(0,(Math.abs(x-riverCenter(z))-RIVER_HALF_WIDTH)/3));
 return land*bank - .65*(1-bank);
}
export function biomeAt(x: number,z: number): Biome {
 const d=Math.abs(x-riverCenter(z));
 if(d<=RIVER_HALF_WIDTH) return 'agua';
 if(d<=RIVER_HALF_WIDTH+3) return 'orilla';
 if(terrainHeight(x,z)>4.5) return 'montaña';
 if(Math.hypot(x,z)>15 && Math.sin(x*.13)+Math.cos(z*.09)>-.2) return 'bosque';
 return 'pradera';
}
export function generateNature(seed=42, attempts=1500): Nature[] {
 let state=seed>>>0;
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const result: Nature[]=[];
 for(let i=0;i<attempts;i++){
  const x=(random()-.5)*(WORLD_SIZE-4), z=(random()-.5)*(WORLD_SIZE-4);
  const scale=.7+random()*.65,rotation=random()*Math.PI*2;
  const biome=biomeAt(x,z);
  if(Math.hypot(x,z)<12 || biome==='agua' || biome==='orilla') continue;
  const kind: NatureKind=biome==='bosque' && random()<.8?'tree':'rock';
  if(biome==='pradera' && random()<.8) continue;
  if(result.some(p=>(p.x-x)**2+(p.z-z)**2<2.2**2)) continue;
  result.push({kind,x,z,scale,rotation});
 }
 return result;
}
