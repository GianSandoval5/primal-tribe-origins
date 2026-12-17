import * as THREE from 'three';
import type {MaceField} from '../simulation/mace.ts';
import {terrainHeight} from '../world/terrain.ts';
function part(g:THREE.Group,geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number){
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);g.add(m);return m;
}
export function createPracticeMace(){
 const g=new THREE.Group();
 part(g,new THREE.CylinderGeometry(.045,.045,.48,7),0x976d43,0,-.12,0);
 part(g,new THREE.DodecahedronGeometry(.16),0x898b80,0,.16,0);return g;
}
export function createMaceModel(field:MaceField){
 const root=new THREE.Group();
 const stations=field.stations.map(s=>{
  const angle=Math.atan2(s.dummy.x-s.stand.x,s.dummy.z-s.stand.z);const base=new THREE.Group();base.position.set(s.dummy.x+Math.sin(angle)*.35,terrainHeight(s.dummy.x,s.dummy.z),s.dummy.z+Math.cos(angle)*.35);base.rotation.y=angle;root.add(base);
  part(base,new THREE.CylinderGeometry(.35,.4,.12,8),0x76634b,0,.06,0);
  const dummy=new THREE.Group();dummy.position.y=.12;base.add(dummy);
  part(dummy,new THREE.CylinderGeometry(.075,.09,1.3,7),0x805d39,0,.65,0);
  part(dummy,new THREE.CylinderGeometry(.25,.29,.52,8),0xc1a16a,0,.92,0);
  part(dummy,new THREE.IcosahedronGeometry(.17,0),0xb69b70,0,1.35,0);
  const marker=part(root,new THREE.BoxGeometry(.8,.05,.8),0xbda574,s.stand.x,terrainHeight(s.stand.x,s.stand.z)+.035,s.stand.z);
  return {id:s.id,dummy,marker};
 });
 return {root,stations};
}
export function updateMaceModel(model:ReturnType<typeof createMaceModel>,field:MaceField){
 for(const item of model.stations){const s=field.stations.find(s=>s.id===item.id);if(!s)continue;item.dummy.rotation.z=s.strikes*.035;item.marker.material.color.setHex(s.owner===null?0xbda574:0xe6cf7d);}
}
