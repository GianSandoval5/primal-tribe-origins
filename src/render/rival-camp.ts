import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import {rivalName,type RivalCamp} from '../simulation/rivals.ts';
import {createVillagerModel,animateVillager} from './villager.ts';
import {founderIdentity} from '../simulation/identity.ts';
import {createInventory} from '../simulation/inventory.ts';
import {createResidents} from '../simulation/rival-residents.ts';
import type {Villager} from '../simulation/world.ts';
export function createRivalCampModel(c:RivalCamp){
 const root=new THREE.Group();root.name=rivalName(c);root.position.set(c.position.x,terrainHeight(c.position.x,c.position.z),c.position.z);
 const index=Number(c.id.slice(-1)),color=index===0?0x9b5237:0x526f94;
 function part(geometry:THREE.BufferGeometry,tint:number,x:number,y:number,z:number){const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:tint,flatShading:true}));m.position.set(x,y,z);root.add(m);return m;}
 for(const x of [-.83,.83]){part(new THREE.CylinderGeometry(.47,.58,.12,7),0x8d8275,x,.06,-.5);part(new THREE.ConeGeometry(.63,1.25,7),0xa68c65,x,.73,-.5);part(new THREE.BoxGeometry(.22,.48,.08),0x594631,x,.37,.04);}
 for(let i=0;i<6;i++){const a=i*Math.PI/3;part(new THREE.DodecahedronGeometry(.10),0x837c70,Math.cos(a)*.25,.10,.32+Math.sin(a)*.25);}
 part(new THREE.ConeGeometry(.13,.38,5),0xd87c30,0,.21,.32);
 part(new THREE.CylinderGeometry(.045,.055,1.65,6),0x735235,-1.16,.825,.82);part(new THREE.BoxGeometry(.53,.42,.045),color,-.89,1.32,.82);
 return root;
}
export function createRivalResidentModels(c:RivalCamp){
 const index=Number(c.id.slice(-1)),color=index===0?0x9b5237:0x526f94;
 return (c.residents??createResidents(c)).map((r,i)=>{
  const identity=founderIdentity(index*2+i);
  const person:Villager={...identity,id:r.id,name:i===0?'Vigía':'Habitante',appearance:{...identity.appearance,clothing:color},job:'sin asignar',activity:'descansar',hunger:0,energy:100,work:0,inventory:createInventory(0)};
  const model=createVillagerModel(person);delete model.root.userData.villagerId;
  model.root.position.set(r.position.x,terrainHeight(r.position.x,r.position.z),r.position.z);
  return {person,model};
 });
}
export function updateRivalResidents(models:ReturnType<typeof createRivalResidentModels>,c:RivalCamp,fraction:number,time:number){
 const residents=c.residents??createResidents(c),t=Math.max(0,Math.min(1,fraction));
 for(const [i,r] of residents.entries()){const item=models.find(m=>m.person.id===r.id);if(!item)continue;
  const dx=r.position.x-r.previous.x,dz=r.position.z-r.previous.z,moving=dx!==0||dz!==0,x=r.previous.x+dx*t,z=r.previous.z+dz*t;
  item.model.root.position.set(x,terrainHeight(x,z),z);if(moving)item.model.root.rotation.y=Math.atan2(dx,dz);
  animateVillager(item.model,item.person,moving,time+i*.25);
 }
}
