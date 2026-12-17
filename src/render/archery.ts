import * as THREE from 'three';
import type {ArcheryRange} from '../simulation/archery.ts';
import {terrainHeight} from '../world/terrain.ts';
function part(parent:THREE.Group,geometry:THREE.BufferGeometry,color:number,x:number,y:number,z:number){
 const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);parent.add(m);return m;
}
export function createPracticeBow(){
 const g=new THREE.Group();
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-.42,0),new THREE.Vector3(0,-.23,.15),new THREE.Vector3(0,0,.2),new THREE.Vector3(0,.23,.15),new THREE.Vector3(0,.42,0)]);
 part(g,new THREE.TubeGeometry(curve,12,.026,5,false),0x95613a,0,0,0);
 part(g,new THREE.CylinderGeometry(.008,.008,.84,5),0xdac9a7,0,0,0);
 return g;
}
export function createArcheryModel(range:ArcheryRange){
 const root=new THREE.Group();
 const lanes=range.lanes.map(l=>{
  const stand=new THREE.Group();stand.position.set(l.stand.x,terrainHeight(l.stand.x,l.stand.z),l.stand.z);root.add(stand);
  const marker=part(stand,new THREE.BoxGeometry(.12,.05,1.1),0xc6b88b,0,.035,0);
  const angle=Math.atan2(l.stand.x-l.target.x,l.stand.z-l.target.z),dx=Math.sin(angle),dz=Math.cos(angle);
  stand.rotation.y=angle-Math.PI/2;const target=new THREE.Group();target.position.set(l.target.x-dx*.40,terrainHeight(l.target.x,l.target.z),l.target.z-dz*.40);root.add(target);
  target.rotation.y=angle;
  for(const x of [-.33,.33])part(target,new THREE.BoxGeometry(.10,1.12,.12),0x80603c,x,.56,0);
  const colors=[0x84613b,0xd4bc80,0xac6048,0xe5cd78];
  [.52,.44,.30,.13].forEach((radius,i)=>{const disc=part(target,new THREE.CylinderGeometry(radius,radius,.045,20),colors[i]!,0,1.12,.03+i*.025);disc.rotation.x=Math.PI/2;});
  const arrows=Array.from({length:3},(_,i)=>{const a=part(target,new THREE.CylinderGeometry(.014,.014,.36,5),0xd4c2a0,(i-1)*.14,1.13+(i%2)*.13,.25);a.rotation.x=Math.PI/2;return a;});
  return {id:l.id,marker,arrows};
 });
 return {root,lanes};
}
export function updateArcheryModel(model:ReturnType<typeof createArcheryModel>,range:ArcheryRange){
 for(const row of model.lanes){const lane=range.lanes.find(l=>l.id===row.id);if(!lane)continue;row.marker.material.color.setHex(lane.owner===null?0xc6b88b:0xe4cf79);row.arrows.forEach((a,i)=>{a.visible=i<lane.arrows;});}
}
