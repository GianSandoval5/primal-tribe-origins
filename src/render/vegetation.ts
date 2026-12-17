import * as THREE from 'three';
import {biomeAt,riverCenter,terrainHeight,RIVER_HALF_WIDTH,WORLD_SIZE,type Nature} from '../world/terrain.ts';
import type {Point} from '../world/navigation.ts';
export type PlantKind='grass'|'fern'|'flower'|'reed';
export interface Plant {kind:PlantKind;x:number;z:number;scale:number;rotation:number;tint:number}
export function treeSpecies(p:Nature):'palm'|'broadleaf'|'conifer'{
 const d=Math.abs(p.x-riverCenter(p.z));return d<13?'palm':Math.sin(p.x*.23+p.z*.17)>.1?'broadleaf':'conifer';
}
export function generatePlants(seed=42):Plant[]{
 let state=(seed^0x9e3779b9)>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const result:Plant[]=[];
 for(let z=-WORLD_SIZE/2+1;z<WORLD_SIZE/2-1;z+=1.15)for(let x=-WORLD_SIZE/2+1;x<WORLD_SIZE/2-1;x+=1.15){
  const px=x+(rand()-.5)*.95,pz=z+(rand()-.5)*.95,choice=rand(),biome=biomeAt(px,pz),distance=Math.hypot(px,pz),river=Math.abs(px-riverCenter(pz));
  if(distance<8.6||biome==='agua'||river<RIVER_HALF_WIDTH+.35||biome==='montaña'&&choice>.16)continue;
  if(biome==='pradera'&&choice>.77||biome==='bosque'&&choice>.86||biome==='orilla'&&choice>.48)continue;
  const kind:PlantKind=biome==='orilla'?'reed':choice<.10?'flower':choice<.24&&biome==='bosque'?'fern':'grass';
  result.push({kind,x:px,z:pz,scale:.65+rand()*.65,rotation:rand()*Math.PI*2,tint:.76+rand()*.34});
 }
 return result;
}
export function plantClear(p:Plant,cells:ReadonlySet<string>){return !cells.has(Math.round(p.x)+','+Math.round(p.z));}
function blades(kind:PlantKind){
 const vertices:number[]=[],colors:number[]=[];const base=new THREE.Color(kind==='reed'?0x738d45:kind==='fern'?0x406d36:0x5f893a),tip=new THREE.Color(kind==='reed'?0xc6be78:0xa4be68);
 const triangle=(a:number[],b:number[],c:number[],flower=false)=>{vertices.push(...a,...b,...c);for(const t of [0,0,1]){const color=flower?new THREE.Color(0xf1d88b):t?tip:base;colors.push(color.r,color.g,color.b);}};
 const count=kind==='fern'?7:kind==='reed'?5:4;
 for(let i=0;i<count;i++){const angle=i*2.399963,dx=Math.cos(angle),dz=Math.sin(angle),h=kind==='reed'?.66+i%2*.15:kind==='fern'?.30+i%3*.07:.24+i%3*.10,r=kind==='fern'?.38:.16;
  triangle([-.045*dz,0,.045*dx],[.045*dz,0,-.045*dx],[dx*r,h,dz*r]);
 }
 if(kind==='flower'){for(let i=0;i<3;i++){const a=i*2.094;triangle([0,.26,0],[Math.cos(a)*.09,.37,Math.sin(a)*.09],[Math.cos(a+.9)*.09,.37,Math.sin(a+.9)*.09],true);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
export function createVegetation(seed=42){
 const root=new THREE.Group();root.name='Ground vegetation';const plants=generatePlants(seed),dummy=new THREE.Object3D(),color=new THREE.Color();
 const batches=(['grass','fern','flower','reed'] as const).map(kind=>{
  const items=plants.filter(p=>p.kind===kind),mesh=new THREE.InstancedMesh(blades(kind),new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide,roughness:1}),items.length);
  mesh.name='Seasonal foliage';mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;root.add(mesh);return {items,mesh};
 });
 let last='';
 function update(blocked:readonly Point[],low=false){
  const cells=new Set(blocked.map(p=>Math.round(p.x)+','+Math.round(p.z))),key=Number(low)+':'+[...cells].sort().join(';');
  for(const {mesh} of batches)mesh.castShadow=false;
  if(key===last)return;last=key;
  for(const {items,mesh} of batches){let n=0;
   for(let i=0;i<items.length;i++){const p=items[i]!;if(low&&i%3!==0||!plantClear(p,cells))continue;
    dummy.position.set(p.x,terrainHeight(p.x,p.z)+.018,p.z);dummy.rotation.set(0,p.rotation,0);dummy.scale.setScalar(p.scale);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);color.setRGB(p.tint,p.tint,p.tint);mesh.setColorAt(n++,color);
   }mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
 }
 update([]);return {root,update};
}
