import * as THREE from 'three';
import type {Weapon} from '../simulation/arsenal.ts';
export function createWeaponModel(weapon:Weapon):THREE.Group{
 const g=new THREE.Group(),metal=weapon.includes('hierro')?0x8b9299:weapon.includes('bronce')?0xb89350:weapon.includes('cobre')?0xc18458:0x929187;
 function part(geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);g.add(m);return m;}
 if(weapon==='red de pesca'){
  const loop=part(new THREE.TorusGeometry(.27,.025,6,16),0x9d8354,0,0,0);loop.scale.y=1.3;
  for(const i of [-2,-1,0,1,2]){const line=part(new THREE.CylinderGeometry(.009,.009,.45,5),0xc9b27c,i*.09,0,0);line.rotation.z=.55;const line2=part(new THREE.CylinderGeometry(.009,.009,.45,5),0xc9b27c,0,i*.09,0);line2.rotation.z=-.95;}
 }else if(weapon==='arco de madera'){
  const bow=part(new THREE.TorusGeometry(.38,.027,6,20,Math.PI),0x98643c,0,0,0);bow.rotation.z=Math.PI/2;part(new THREE.CylinderGeometry(.008,.008,.76,5),0xe4cda0,0,0,0);
 }else{
  const spear=weapon.startsWith('lanza');part(new THREE.CylinderGeometry(.035,.045,spear?1.24:.84,7),0x98643c,0,0,0);
  if(spear)part(new THREE.ConeGeometry(.12,.35,5),metal,0,.73,0);
  else part(new THREE.DodecahedronGeometry(.20,0),metal,0,.46,0);
  for(const y of [.23,.29,.35])part(new THREE.CylinderGeometry(.055,.055,.04,7),0xd4b885,0,y,0);
 }
 return g;
}
