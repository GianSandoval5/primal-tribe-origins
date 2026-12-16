import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import {rivalName,type RivalCamp} from '../simulation/rivals.ts';
import {createVillagerModel} from './villager.ts';
import {founderIdentity} from '../simulation/identity.ts';
import {createInventory} from '../simulation/inventory.ts';
export function createRivalCampModel(c:RivalCamp){
 const root=new THREE.Group();root.name=rivalName(c);root.position.set(c.position.x,terrainHeight(c.position.x,c.position.z),c.position.z);
 const index=Number(c.id.slice(-1)),color=index===0?0x9b5237:0x526f94;
 function part(geometry:THREE.BufferGeometry,tint:number,x:number,y:number,z:number){const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:tint,flatShading:true}));m.position.set(x,y,z);root.add(m);return m;}
 for(const x of [-.83,.83]){part(new THREE.CylinderGeometry(.47,.58,.12,7),0x8d8275,x,.06,-.5);part(new THREE.ConeGeometry(.63,1.25,7),0xa68c65,x,.73,-.5);part(new THREE.BoxGeometry(.22,.48,.08),0x594631,x,.37,.04);}
 for(let i=0;i<6;i++){const a=i*Math.PI/3;part(new THREE.DodecahedronGeometry(.10),0x837c70,Math.cos(a)*.25,.10,.32+Math.sin(a)*.25);}
 part(new THREE.ConeGeometry(.13,.38,5),0xd87c30,0,.21,.32);
 part(new THREE.CylinderGeometry(.045,.055,1.65,6),0x735235,-1.16,.825,.82);part(new THREE.BoxGeometry(.53,.42,.045),color,-.89,1.32,.82);
 // Sentries are fixed inhabitants for now, not player villagers or simulated fighters.
 for(let i=0;i<2;i++){const identity=founderIdentity(index*2+i),v={...identity,id:c.id+'-resident-'+i,name:i===0?'Vigía':'Habitante',appearance:{...identity.appearance,clothing:color},job:'sin asignar' as const,activity:'descansar' as const,hunger:0,energy:100,work:0,inventory:createInventory(0)};
 const model=createVillagerModel(v);delete model.root.userData.villagerId;model.root.position.set(i===0?-.85:.85,0,1.0);model.root.rotation.y=i===0?.35:-.35;root.add(model.root);}
 return root;
}
