import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import type {Territory} from '../simulation/territory.ts';
import type {Point} from '../world/navigation.ts';
import {boundaryEdges} from './territory-view.ts';
export function createTerritoryModel(){
 const root=new THREE.Group();root.name='Territory borders';
 return {root,key:''};
}
export function updateTerritoryModel(m:ReturnType<typeof createTerritoryModel>,t:Territory,selected:string|null){
 const key=t.owned.join('|')+';'+selected;if(key===m.key)return;m.key=key;
 for(const child of [...m.root.children]){if(child instanceof THREE.Mesh){child.geometry.dispose();if(child.material instanceof THREE.Material)child.material.dispose();}m.root.remove(child);}
 const edges=boundaryEdges(t,selected);
 for(const kind of ['owned','selected'] as const){
  const segments:{from:THREE.Vector3;to:THREE.Vector3}[]=[];
  for(const e of edges.filter(e=>e.kind===kind)){
   const length=Math.hypot(e.to.x-e.from.x,e.to.z-e.from.z),steps=Math.ceil(length);
   for(let i=0;i<steps;i++){
    const point=(f:number)=>{const x=e.from.x+(e.to.x-e.from.x)*f,z=e.from.z+(e.to.z-e.from.z)*f;return new THREE.Vector3(x,terrainHeight(x,z)+.19,z);};
    segments.push({from:point(i/steps),to:point((i+1)/steps)});
   }
  }
  if(!segments.length)continue;
  const beams=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,.14,1),new THREE.MeshBasicMaterial({color:kind==='owned'?0x7dbd85:0xf3c56a}),segments.length);
  const dummy=new THREE.Object3D(),axis=new THREE.Vector3(0,0,1);
  segments.forEach((s,i)=>{const dir=s.to.clone().sub(s.from);dummy.position.copy(s.from).addScaledVector(dir,.5);dummy.scale.set(1,1,dir.length()+.025);dummy.quaternion.setFromUnitVectors(axis,dir.normalize());dummy.updateMatrix();beams.setMatrixAt(i,dummy.matrix);});
  beams.instanceMatrix.needsUpdate=true;beams.computeBoundingSphere();m.root.add(beams);
 }
}
export function createAltarModel(p:Point){
 const root=new THREE.Group();root.name='Altar de la Madre Tierra';root.position.set(p.x,terrainHeight(p.x,p.z),p.z);
 const stone=new THREE.MeshStandardMaterial({color:0x8f8c79,flatShading:true}),light=new THREE.MeshStandardMaterial({color:0xb7ac8b,flatShading:true});
 function part(geometry:THREE.BufferGeometry,material:THREE.Material,x:number,y:number,z:number){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);root.add(mesh);return mesh;}
 part(new THREE.CylinderGeometry(.40,.46,.15,8),stone,0,.075,0);
 part(new THREE.CylinderGeometry(.24,.32,.40,6),stone,0,.34,0);
 part(new THREE.CylinderGeometry(.39,.29,.12,8),light,0,.60,0);
 part(new THREE.CylinderGeometry(.24,.20,.07,10),new THREE.MeshStandardMaterial({color:0x6e5337}),0,.695,0);
 for(const x of [-.29,.29]){const pillar=part(new THREE.DodecahedronGeometry(.13),light,x,.20,-.24);pillar.scale.set(.7,1.6,.8);}
 return root;
}
