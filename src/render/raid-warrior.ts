import * as THREE from 'three';
import {createVillagerModel,animateVillager} from './villager.ts';
import {founderIdentity} from '../simulation/identity.ts';
import {createInventory} from '../simulation/inventory.ts';
import {terrainHeight} from '../world/terrain.ts';
import type {Villager} from '../simulation/world.ts';
import type {Raid} from '../simulation/incursions.ts';
import {sameRaidPoint} from '../simulation/raid-warrior.ts';
export function createWarriorModel(){
 const identity=founderIdentity(2);
 const person:Villager={...identity,id:'raid-warrior',name:'Guerrero rival',job:'guardia',activity:'descansar',hunger:0,energy:100,work:0,inventory:createInventory(0)};
 const model=createVillagerModel(person);delete model.root.userData.villagerId;
 const cloth=new THREE.MeshStandardMaterial({color:0x9d5237,flatShading:true});
 const band=new THREE.Mesh(new THREE.CylinderGeometry(.20,.20,.06,8),cloth);band.position.set(0,1.56,0);model.body.add(band);
 const shield=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.09,8),new THREE.MeshStandardMaterial({color:0x80623c,flatShading:true}));shield.rotation.x=Math.PI/2;shield.position.set(0,-.155,.13);model.leftElbow.add(shield);
 const club=new THREE.Mesh(new THREE.CylinderGeometry(.07,.035,.58,6),new THREE.MeshStandardMaterial({color:0x694629,flatShading:true}));club.position.set(0,-.085,.08);club.rotation.x=-.5;model.rightHand.add(club);
 model.root.visible=false;
 return {model,person,cloth};
}
export function updateWarriorModel(item:ReturnType<typeof createWarriorModel>,raid:Raid|null|undefined,fraction:number,time:number){
 const w=raid?.warrior;item.model.root.visible=!!w;if(!w||!raid)return;
 const t=Math.max(0,Math.min(1,fraction)),dx=w.position.x-w.previous.x,dz=w.position.z-w.previous.z,moving=dx!==0||dz!==0;
 const x=w.previous.x+dx*t,z=w.previous.z+dz*t;
 item.cloth.color.setHex(raid.rivalId==='rival-1'?0x526f94:0x9d5237);
 item.model.root.position.set(x,terrainHeight(x,z),z);if(moving)item.model.root.rotation.y=Math.atan2(dx,dz);
 animateVillager(item.model,item.person,moving,time);
 if(!moving&&sameRaidPoint(w.position,raid.position)){item.model.leftArm.rotation.x=-.6;item.model.rightArm.rotation.x=-.8+Math.sin(time*6)*.35;}
}
