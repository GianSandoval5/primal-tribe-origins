import * as THREE from 'three';
import type {Farm} from '../simulation/farm.ts';
import {terrainHeight} from '../world/terrain.ts';
import {plotView} from './farm-view.ts';
function part(g:THREE.Group,geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number){
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);g.add(m);return m;
}
export function createFarmModel(f:Farm){
 const root=new THREE.Group();
 const plots=f.plots.map(p=>{
  const group=new THREE.Group();group.position.set(p.position.x,terrainHeight(p.position.x,p.position.z),p.position.z);root.add(group);
  part(group,new THREE.BoxGeometry(.94,.08,.94),0x805b39,0,.04,0);
  const marker=part(group,new THREE.BoxGeometry(.94,.035,.07),0xb8a16d,0,.09,-.45);
  const plants:THREE.Group[]=[],seeds:THREE.Mesh[]=[],fruit:THREE.Mesh[]=[];
  for(const x of [-.29,.29])for(const z of [-.29,.29]){
   seeds.push(part(group,new THREE.IcosahedronGeometry(.035,0),0xd9b477,x,.10,z));
   const plant=new THREE.Group();plant.position.set(x,.08,z);group.add(plant);plants.push(plant);
   part(plant,new THREE.CylinderGeometry(.022,.03,.34,5),0x548145,0,.17,0);
   for(const side of [-1,1]){const leaf=part(plant,new THREE.IcosahedronGeometry(.12,0),0x719c49,side*.085,.19+side*.04,0);leaf.scale.set(1,.35,.65);leaf.rotation.z=side*.35;fruit.push(part(plant,new THREE.IcosahedronGeometry(.065,0),0xd4a14c,side*.07,.27,0));}
  }
  return {id:p.id,marker,plants,seeds,fruit};
 });
 const water=new THREE.Group();water.position.set(f.water.x,terrainHeight(f.water.x,f.water.z),f.water.z-.48);root.add(water);
 part(water,new THREE.CylinderGeometry(.29,.34,.28,9),0x8b735a,0,.14,0);
 part(water,new THREE.CylinderGeometry(.25,.25,.025,9),0x5b9da9,0,.29,0);
 return {root,plots};
}
export function updateFarmModel(m:ReturnType<typeof createFarmModel>,f:Farm){
 for(const row of m.plots){const p=f.plots.find(p=>p.id===row.id);if(!p)continue;const view=plotView(p);
  row.marker.material.color.setHex(view.reserved?0xe4c66c:0xb8a16d);
  row.seeds.forEach(s=>s.visible=view.seeds);
  row.plants.forEach(g=>{g.visible=view.scale>0;g.scale.setScalar(Math.max(.01,view.scale));});
  row.fruit.forEach((fruit,i)=>fruit.visible=i<view.fruit);
 }
}
