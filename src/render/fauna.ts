import * as THREE from 'three';
import type {Animal,Fauna} from '../simulation/fauna.ts';
import {terrainHeight} from '../world/terrain.ts';
import {animalView,animalGait} from './fauna-view.ts';
import {escortedPosition} from './pen-view.ts';
import type {Pen} from '../simulation/pen.ts';
import {growthView,missingAnimalIds} from './husbandry-view.ts';
import {enableModelShadows} from './lighting.ts';
function part(g:THREE.Group,geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number){
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);g.add(m);return m;
}
function ellipsoid(g:THREE.Group,color:number,x:number,y:number,z:number,sx:number,sy:number,sz:number){
 const m=part(g,new THREE.IcosahedronGeometry(1,0),color,x,y,z);m.scale.set(sx,sy,sz);return m;
}
export function createAnimalModel(a:Animal){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);root.name=a.id;
 const rabbit=a.species==='conejo',deer=a.species==='ciervo';
 const color=rabbit?0xb6ad96:deer?0xad7950:0x65513f;
 const height=rabbit?.21:deer?.88:.48,width=rabbit?.14:deer?.21:.28,length=rabbit?.25:deer?.51:.48;
 const torsoY=height+(rabbit?.08:.15);
 ellipsoid(body,color,0,torsoY,0,width,rabbit?.18:.27,length);
 const headY=torsoY+(deer?.42:rabbit?.10:.04),headZ=length+(deer?.10:.03);
 if(deer){const neck=part(body,new THREE.CylinderGeometry(.11,.15,.53,6),color,0,torsoY+.19,length*.72);neck.rotation.x=.48;}
 ellipsoid(body,color,0,headY,headZ,rabbit?.11:.16,rabbit?.12:.17,rabbit?.13:.23);
 if(!deer&&!rabbit)ellipsoid(body,0x8d7160,0,headY-.03,headZ+.17,.15,.11,.16);
 for(const sign of [-1,1]){
  ellipsoid(body,0x302b26,sign*(rabbit?.08:.12),headY+.025,headZ+.06,.021,.025,.023);
  const ear=ellipsoid(body,color,sign*.07,headY+(rabbit?.18:.17),headZ-.04,rabbit?.045:.085,rabbit?.17:.10,.05);ear.rotation.z=-sign*.16;
  if(deer){const antler=part(body,new THREE.CylinderGeometry(.022,.029,.30,5),0xcdbb96,sign*.12,headY+.30,headZ-.06);antler.rotation.z=-sign*.26;const tine=part(body,new THREE.CylinderGeometry(.015,.021,.15,5),0xcdbb96,sign*.17,headY+.34,headZ-.02);tine.rotation.x=.65;}
 }
 ellipsoid(body,rabbit?0xe3dfd0:color,0,torsoY,-length,rabbit?.09:.065,rabbit?.09:.085,.10);
 const legs:THREE.Group[]=[];
 for(const z of [-length*.53,length*.53])for(const x of [-width*.55,width*.55]){
  const leg=new THREE.Group();leg.position.set(x,height,z);body.add(leg);
  const thickness=rabbit?.055:deer?.045:.085;
  part(leg,new THREE.CylinderGeometry(thickness*.7,thickness,height,6),color,0,-height/2,0);
  ellipsoid(leg,0x504237,0,-height+.035,.03,thickness,.04,thickness*1.4);legs.push(leg);
 }
 const bundle=ellipsoid(root,0x987651,0,.15,0,.27,.17,.35);
 const ring=new THREE.Mesh(new THREE.RingGeometry(length+.12,length+.19,20),new THREE.MeshBasicMaterial({color:0xe5cb77,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.045;root.add(ring);
 return {root,body,legs,bundle,ring};
}
export function createFaunaModel(f:Fauna){
 const root=new THREE.Group();
 const models=new Map(f.animals.map(a=>{const m=createAnimalModel(a);root.add(m.root);return [a.id,m] as const;}));
 return {root,models};
}
export function updateFaunaModel(model:ReturnType<typeof createFaunaModel>,f:Fauna,fraction:number,time:number,pen:Pen|null=null){
 const missing=new Set(missingAnimalIds(f,new Set(model.models.keys())));
 for(const a of f.animals){if(missing.has(a.id)){const m=createAnimalModel(a);enableModelShadows(m.root);model.root.add(m.root);model.models.set(a.id,m);}}
 for(const a of f.animals){const m=model.models.get(a.id);if(!m)continue;const v=animalView(a,fraction),gait=animalGait(a.species,v.moving,time);
  const pos=escortedPosition(a,pen,fraction);m.root.visible=v.alive||v.remains;m.root.position.set(pos.x,terrainHeight(pos.x,pos.z),pos.z);
  if(v.yaw!==null)m.root.rotation.y=v.yaw;
  const growth=growthView(a);m.body.visible=v.alive;m.body.scale.setScalar(growth.scale);m.body.position.y=gait.bounce*growth.scale;
  m.ring.scale.setScalar(growth.scale);
  m.legs.forEach((leg,i)=>{leg.rotation.x=gait.stride*(i===0||i===3?1:-1);});
  m.bundle.visible=v.remains;m.bundle.scale.set(.27*Math.max(.25,v.stock),.17,.35*Math.max(.25,v.stock));
  m.ring.visible=(v.reserved||!!a.domesticated)&&(v.alive||v.remains);m.ring.material.color.setHex(a.domesticated?(growth.hungry?0xd49b56:0x65b887):0xe5cb77);
 }
}
