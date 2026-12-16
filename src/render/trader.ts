import * as THREE from 'three';
import {createVillagerModel,animateVillager} from './villager.ts';
import {founderIdentity} from '../simulation/identity.ts';
import {createInventory} from '../simulation/inventory.ts';
import {terrainHeight} from '../world/terrain.ts';
import {tradeOffers,type TradeJourney} from '../simulation/trade.ts';
import type {Villager} from '../simulation/world.ts';
export function createTraderModel(){
 const identity=founderIdentity(3),person:Villager={...identity,id:'trade-carrier',name:'Comerciante',job:'sin asignar',activity:'descansar',hunger:0,energy:100,work:0,inventory:createInventory(0),appearance:{...identity.appearance,clothing:0xb8a052}};
 const model=createVillagerModel(person);delete model.root.userData.villagerId;
 const cargoMaterial=new THREE.MeshStandardMaterial({color:0x906139,flatShading:true});
 const cargo=new THREE.Mesh(new THREE.BoxGeometry(.49,.44,.32),cargoMaterial);cargo.position.set(0,1.05,-.34);model.body.add(cargo);
 for(const x of [-.16,.16]){const strap=new THREE.Mesh(new THREE.BoxGeometry(.05,.46,.06),new THREE.MeshStandardMaterial({color:0x59402c}));strap.position.set(x,1.02,.19);model.body.add(strap);}
 model.root.visible=false;return {model,person,cargoMaterial};
}
export function updateTrader(item:ReturnType<typeof createTraderModel>,t:TradeJourney|undefined,fraction:number,time:number){
 item.model.root.visible=!!t;if(!t)return;
 const dx=t.position.x-t.previous.x,dz=t.position.z-t.previous.z,f=Math.max(0,Math.min(1,fraction)),x=t.previous.x+dx*f,z=t.previous.z+dz*f,moving=dx!==0||dz!==0;
 const o=tradeOffers[t.offer],resource=t.phase==='outbound'?o.give:o.receive;
 item.cargoMaterial.color.setHex(resource==='madera'?0x906139:resource==='piedra'?0x96928a:0xc28d44);
 item.model.root.position.set(x,terrainHeight(x,z),z);if(moving)item.model.root.rotation.y=Math.atan2(dx,dz);
 animateVillager(item.model,item.person,moving,time);
}
