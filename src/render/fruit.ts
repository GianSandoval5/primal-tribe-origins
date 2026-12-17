import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import {fruitCapacity,type FruitSource} from '../simulation/fruit.ts';
export interface FruitModel {root:THREE.Group;fruits:THREE.Mesh[]}
export function createFruitModel(source:FruitSource):FruitModel{
 const root=new THREE.Group();root.position.set(source.position.x+.28,terrainHeight(source.position.x+.28,source.position.z+.22),source.position.z+.22);
 root.userData.fruitId=source.id;
 const tree=source.kind==='frutal',height=tree?1.7:.45,radius=tree?.77:.48;
 const foliage=new THREE.MeshStandardMaterial({color:tree?0x548936:0x387c3c,flatShading:true});
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(tree?.09:.035,tree?.14:.07,height,6),new THREE.MeshStandardMaterial({color:0x785031}));stem.position.y=height/2;root.add(stem);
 const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(radius,1),foliage);crown.position.y=height; crown.scale.set(1,tree?.85:.72,1);root.add(crown);
 const fruits:THREE.Mesh[]=[],geo=new THREE.IcosahedronGeometry(tree?.14:.09,0),mat=new THREE.MeshStandardMaterial({color:tree?0xf3a432:0xde3849,flatShading:true});
 const count=fruitCapacity(source.kind);
 for(let i=0;i<count;i++){
  const angle=i*2.399963,level=(i%3-1)*radius*.45,r=Math.sqrt(Math.max(0,radius**2-level**2))*.95;
  const mesh=new THREE.Mesh(geo,mat);mesh.position.set(Math.cos(angle)*r,height+level,Math.sin(angle)*r);root.add(mesh);fruits.push(mesh);
 }
 updateFruitModel({root,fruits},source);return {root,fruits};
}
export function updateFruitModel(model:FruitModel,source:FruitSource){model.fruits.forEach((fruit,i)=>fruit.visible=i<source.stock);}
