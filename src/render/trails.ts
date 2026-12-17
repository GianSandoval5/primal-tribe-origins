import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import {visibleTrails,type Trails} from '../simulation/trails.ts';
export function createTrailModel(){
 const geometry=new THREE.BufferGeometry(),material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const root=new THREE.Mesh(geometry,material);root.name='Natural footpaths';root.castShadow=false;root.receiveShadow=true;let key='';
 function update(trails:Trails|undefined,blocked:ReadonlySet<string>){
  root.castShadow=false;const edges=visibleTrails(trails,blocked),next=edges.map(e=>e.a.x+','+e.a.z+'|'+e.b.x+','+e.b.z+':'+e.wear).join(';');if(next===key)return;key=next;
  const vertices:number[]=[],colors:number[]=[];const earth=new THREE.Color(0x9d8357),light=new THREE.Color(0xc3ac7c);
  for(const {a,b,wear} of edges){
   const dx=b.x-a.x,dz=b.z-a.z,width=.16+wear*.027;
   function v(t:number,side:number){const x=a.x+dx*t-dz*width*side,z=a.z+dz*t+dx*width*side;vertices.push(x,terrainHeight(x,z)+.065,z);const c=earth.clone().lerp(light,wear/12*.65+(side===0?.1:0));colors.push(c.r,c.g,c.b);}
   for(let j=0;j<4;j++){const t=j/4,u=(j+1)/4;for(const side of [-1,1]){v(t,0);v(u,0);v(u,side);v(t,0);v(u,side);v(t,side);}}
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();if(vertices.length)geometry.computeBoundingSphere();root.visible=vertices.length>0;
 }
 root.visible=false;return {root,update};
}
