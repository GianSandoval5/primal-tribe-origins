import * as THREE from 'three';
import type {Villager} from '../simulation/world.ts';
import {villagerPose} from './pose.ts';
import {diningPose,cookingPose,type KitchenAction} from './kitchen-view.ts';
export interface VillagerModel { root:THREE.Group; body:THREE.Group; leftArm:THREE.Group; rightArm:THREE.Group; leftLeg:THREE.Group; rightLeg:THREE.Group; leftKnee:THREE.Group; rightKnee:THREE.Group; bowl:THREE.Mesh; ladle:THREE.Mesh; ring:THREE.Mesh }
export function createVillagerModel(v:Villager):VillagerModel {
 const root=new THREE.Group();root.name=v.name;root.userData.villagerId=v.id;
 const body=new THREE.Group();root.add(body);
 const skin=new THREE.MeshStandardMaterial({color:v.appearance.skin,flatShading:true});
 const hair=new THREE.MeshStandardMaterial({color:v.appearance.hair,flatShading:true});
 const cloth=new THREE.MeshStandardMaterial({color:v.appearance.clothing,flatShading:true});
 const leather=new THREE.MeshStandardMaterial({color:0x59402c,flatShading:true});
 function part(parent:THREE.Group,geometry:THREE.BufferGeometry,material:THREE.Material,x:number,y:number,z=0){
  const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
 }
 const shoulder=v.sex==='hombre'?.25:.21;
 part(body,new THREE.CylinderGeometry(shoulder,.19,.51,7),cloth,0,1.02);
 part(body,new THREE.CylinderGeometry(.20,.26,.26,7),cloth,0,.67);
 part(body,new THREE.CylinderGeometry(.205,.205,.07,7),leather,0,.81);
 part(body,new THREE.CylinderGeometry(.075,.08,.12,7),skin,0,1.33);
 part(body,new THREE.IcosahedronGeometry(.19,1),skin,0,1.51);
 const cap=part(body,new THREE.SphereGeometry(.197,8,6,0,Math.PI*2,0,Math.PI*.56),hair,0,1.55);
 cap.rotation.x=-.12;
 if(v.sex==='mujer')part(body,new THREE.BoxGeometry(.24,.29,.13),hair,0,1.43,-.15);
 else part(body,new THREE.BoxGeometry(.13,.08,.07),hair,0,1.40,.15);
 for(const side of [-1,1])part(body,new THREE.SphereGeometry(.018,5,4),hair,side*.075,1.54,.17);
 function limb(x:number,y:number,length:number,radius:number,foot:boolean){
  const pivot=new THREE.Group();pivot.position.set(x,y,0);body.add(pivot);
  part(pivot,new THREE.CapsuleGeometry(radius,length-2*radius,3,6),skin,0,-length/2);
  if(foot)part(pivot,new THREE.BoxGeometry(.14,.09,.23),leather,0,-length+.02,.05);
  else part(pivot,new THREE.SphereGeometry(radius*1.05,6,4),skin,0,-length);
  return pivot;
 }
 const leftArm=limb(-shoulder-.035,1.23,.55,.075,false),rightArm=limb(shoulder+.035,1.23,.55,.075,false);
 function leg(x:number){
  const hip=new THREE.Group();hip.position.set(x,.65,0);body.add(hip);
  part(hip,new THREE.CapsuleGeometry(.088,.13,3,6),skin,0,-.15);
  const knee=new THREE.Group();knee.position.y=-.30;hip.add(knee);
  part(knee,new THREE.CapsuleGeometry(.075,.15,3,6),skin,0,-.15);
  part(knee,new THREE.BoxGeometry(.14,.09,.23),leather,0,-.28,.05);
  return {hip,knee};
 }
 const l=leg(-.11),r=leg(.11),leftLeg=l.hip,rightLeg=r.hip;
 const bowl=part(leftArm,new THREE.CylinderGeometry(.13,.095,.085,8),leather,0,-.55,.08);
 const ladle=part(rightArm,new THREE.CapsuleGeometry(.028,.26,3,6),leather,0,-.68,.05);
 bowl.visible=false;ladle.visible=false;
 body.scale.setScalar(v.appearance.height/1.75);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.42,.49,32),new THREE.MeshBasicMaterial({color:0xfad66c,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.045;ring.visible=false;root.add(ring);
 return {root,body,leftArm,rightArm,leftLeg,rightLeg,leftKnee:l.knee,rightKnee:r.knee,bowl,ladle,ring};
}
export function animateVillager(model:VillagerModel,v:Villager,moving:boolean,time:number,kitchen:KitchenAction='none'){
 const p=villagerPose(v.activity,moving,time);
 model.leftArm.rotation.x=p.leftArm;model.rightArm.rotation.x=p.rightArm;
 model.leftLeg.rotation.x=p.leftLeg;model.rightLeg.rotation.x=p.rightLeg;
 model.body.rotation.x=p.tilt;model.body.position.y=p.lift;
 model.leftKnee.rotation.x=0;model.rightKnee.rotation.x=0;
 model.bowl.visible=kitchen==='serving'||!moving&&kitchen==='dining';model.ladle.visible=!moving&&kitchen==='cooking';
 if(!moving&&kitchen==='dining'){const d=diningPose(time);model.leftArm.rotation.x=d.leftArm;model.rightArm.rotation.x=d.rightArm;model.leftLeg.rotation.x=d.hip;model.rightLeg.rotation.x=d.hip;model.leftKnee.rotation.x=d.knee;model.rightKnee.rotation.x=d.knee;model.body.position.y=d.lift-.27;}
 if(!moving&&kitchen==='waiting'){const d=diningPose(time);model.leftArm.rotation.x=-.4;model.rightArm.rotation.x=-.4;model.leftLeg.rotation.x=d.hip;model.rightLeg.rotation.x=d.hip;model.leftKnee.rotation.x=d.knee;model.rightKnee.rotation.x=d.knee;model.body.position.y=d.lift-.27;}
 if(kitchen==='serving'){model.leftArm.rotation.x=-.9;model.rightArm.rotation.x=-1.15;}
 if(!moving&&kitchen==='cooking'){const c=cookingPose(time);model.leftArm.rotation.x=c.leftArm;model.rightArm.rotation.x=c.rightArm;model.body.rotation.x=c.tilt;}
}
