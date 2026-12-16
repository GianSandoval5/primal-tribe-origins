import {species,type Animal,type Fauna,type Species} from '../simulation/fauna.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
import type {Villager} from '../simulation/world.ts';
export function animalView(a:Animal,fraction:number){
 const t=Math.max(0,Math.min(1,fraction)),dx=a.position.x-a.previous.x,dz=a.position.z-a.previous.z;
 const moving=a.alive&&(dx!==0||dz!==0);
 return {x:a.alive?a.previous.x+dx*t:a.position.x,z:a.alive?a.previous.z+dz*t:a.position.z,yaw:moving?Math.atan2(dx,dz):null,moving,alive:a.alive,remains:!a.alive&&a.meat>0,reserved:a.owner!==null,stock:a.meat/species[a.species]};
}
export function faunaSummary(f:Fauna){
 const living:Record<Species,number>={conejo:0,ciervo:0,'jabalí':0};let remaining=0,reserved=0;
 for(const a of f.animals){if(a.domesticated)continue;if(a.alive)living[a.species]++;remaining+=a.meat;if(a.owner!==null&&a.meat>0)reserved++;}
 return {living,total:living.conejo+living.ciervo+living.jabalí,remaining,reserved};
}
export function huntView(v:Villager,a:AgentTravel,moving:boolean){
 return v.job==='cazador'&&v.activity==='trabajar'&&a.executing&&!moving?a.huntAction??null:null;
}
export function animalGait(kind:Species,moving:boolean,time:number){
 if(!moving)return {stride:0,bounce:0};
 const wave=Math.sin(time*(kind==='conejo'?12:8));
 return {stride:wave*.45,bounce:kind==='conejo'?Math.abs(wave)*.12:Math.abs(wave)*.025};
}
