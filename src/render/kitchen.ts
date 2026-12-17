import * as THREE from 'three';
import type {Kitchen} from '../simulation/kitchen.ts';
import {terrainHeight} from '../world/terrain.ts';
import {diningYaw} from './kitchen-view.ts';
function part(parent:THREE.Group,geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number){
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);parent.add(m);return m;
}
export function createKitchenModel(k:Kitchen){
 const root=new THREE.Group();
 const hearth=new THREE.Group();hearth.position.set(k.hearth.x,terrainHeight(k.hearth.x,k.hearth.z),k.hearth.z);root.add(hearth);
 // Cooking station is offset from the worker's standing point.
 const potZ=k.buildingId?-.36:-.72;
 if(k.buildingId)hearth.scale.setScalar(.72);
 part(hearth,new THREE.CylinderGeometry(.38,.42,.12,9),0x77766b,0,.06,potZ);
 const flame=part(hearth,new THREE.ConeGeometry(.20,.37,7),0xff8a36,0,.29,potZ);
 for(const x of [-.32,.32])part(hearth,new THREE.BoxGeometry(.1,.57,.1),0x796148,x,.36,potZ);
 part(hearth,new THREE.CylinderGeometry(.29,.21,.32,10),0x49473b,0,.66,potZ);
 const stew=part(hearth,new THREE.CylinderGeometry(.26,.26,.025,10),0x9c663e,0,.83,potZ);
 const plates:THREE.Mesh[]=[];
 const seats=k.seats.map(p=>{
  const group=new THREE.Group();group.position.set(p.x,terrainHeight(p.x,p.z),p.z);group.rotation.y=k.buildingId?Math.atan2(k.hearth.x-p.x,k.hearth.z-p.z):diningYaw(p);root.add(group);
  part(group,new THREE.BoxGeometry(.60,.33,.52),0x8d6343,0,.165,0);
  const marker=part(group,new THREE.BoxGeometry(.60,.045,.52),0xc9a26c,0,.35,0);
  if(k.service){part(group,new THREE.BoxGeometry(.46,.07,.33),0x906b43,0,.61,.48);part(group,new THREE.BoxGeometry(.10,.57,.10),0x795536,0,.285,.48);const plate=part(group,new THREE.CylinderGeometry(.16,.12,.06,12),0xd9bc82,0,.68,.48);plate.visible=false;plates.push(plate);}
  return marker;
 });
 return {root,flame,stew,seats,plates};
}
export function updateKitchenModel(model:ReturnType<typeof createKitchenModel>,k:Kitchen,food:number,cooking:boolean,time:number){
 model.flame.scale.y=cooking?1+.15*Math.sin(time*9):.55;
 model.stew.visible=food>0||cooking;
 model.seats.forEach((m,i)=>m.material.color.setHex(k.reservations.has(i)?0xd6bd78:0xa98a5e));
 model.plates.forEach((m,i)=>{const diner=k.reservations.get(i);m.visible=!!diner&&k.service?.served.get(diner)===i;});
}
