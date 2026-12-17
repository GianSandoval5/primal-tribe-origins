import * as THREE from 'three';
import type {Sector,Territory} from '../simulation/territory.ts';
import type {DiscoveryState} from '../simulation/discovery.ts';
import {terrainHeight} from '../world/terrain.ts';
// Sector-sized cloud blankets sit above foliage and terrain. Rounded alpha edges avoid hard rectangular borders.
export function fogDensity(u:number,v:number){
 const x=Math.min(u,1-u),z=Math.min(v,1-v),edge=Math.min(1,Math.max(0,Math.min(x,z)*12));
 return (.45+.55*edge)*(.88+.12*Math.cos(u*15+v*9)*Math.sin(v*17-u*8));
}
export function fogGeometry(s:Sector){
 const vertices:number[]=[],uvs:number[]=[],indices:number[]=[];
 const nx=Math.ceil((s.maxX-s.minX+1)/3),nz=Math.ceil((s.maxZ-s.minZ+1)/3);
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/nz,x=s.minX-.5+u*(s.maxX-s.minX+1),z=s.minZ-.5+v*(s.maxZ-s.minZ+1);
  vertices.push(x,terrainHeight(x,z)+6.4,z);uvs.push(u,v);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;indices.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeBoundingSphere();return g;
}
export function createDiscoveryFog(){
 const root=new THREE.Group();root.name='Fog of exploration';
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{time:{value:0},opacity:{value:.92}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`varying vec2 vUv;uniform float time;uniform float opacity;void main(){vec2 p=vUv;float e=clamp(min(min(p.x,1.0-p.x),min(p.y,1.0-p.y))*12.0,0.0,1.0);float cloud=.5+.5*sin(p.x*15.0+cos(p.y*9.0+time*.18))*cos(p.y*17.0-p.x*8.0+time*.12);vec3 c=mix(vec3(.32,.43,.45),vec3(.67,.76,.75),cloud);gl_FragColor=vec4(c,opacity*(.45+.55*e)*(.86+.14*cloud));}`});
 const meshes=new Map<string,THREE.Mesh>();let key='';
 function update(t:Territory|undefined|null,states:ReadonlyMap<string,DiscoveryState>,enabled=true){
  root.visible=enabled&&!!t;if(!t)return;
  const next=t.sectors.map(s=>s.id+':'+s.minX+':'+s.maxX+':'+s.minZ+':'+s.maxZ).join('|');
  if(next!==key){key=next;for(const mesh of meshes.values()){root.remove(mesh);mesh.geometry.dispose();}meshes.clear();for(const s of t.sectors){const mesh=new THREE.Mesh(fogGeometry(s),material);mesh.name=s.id;mesh.renderOrder=10;mesh.castShadow=false;mesh.receiveShadow=false;root.add(mesh);meshes.set(s.id,mesh);}}
  for(const [id,mesh] of meshes)mesh.visible=states.get(id)==='unknown';
 }
 function animate(time:number,reduced=false){material.uniforms.time!.value=reduced?0:time;}
 return {root,update,animate,meshes};
}
