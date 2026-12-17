import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {Villager} from '../simulation/world.ts';
import {lifeStage} from '../simulation/identity.ts';
import {expressionFor,facialPose,type Expression} from './expression.ts';
import {jointPose,motionAction,type MotionAction} from './motion.ts';
import {villagerPose} from './pose.ts';
import {diningPose,cookingPose,type KitchenAction} from './kitchen-view.ts';

export interface FaceRig {head:THREE.Group;eyes:THREE.Group[];brows:THREE.Group[];mouth:THREE.Group;opening:THREE.Mesh;corners:THREE.Mesh[];lip:THREE.Mesh}
export interface VillagerModel {face:FaceRig;root:THREE.Group;body:THREE.Group;head:THREE.Group;eyes:THREE.Group[];leftArm:THREE.Group;rightArm:THREE.Group;leftElbow:THREE.Group;rightElbow:THREE.Group;leftHand:THREE.Group;rightHand:THREE.Group;leftLeg:THREE.Group;rightLeg:THREE.Group;leftKnee:THREE.Group;rightKnee:THREE.Group;leftAnkle:THREE.Group;rightAnkle:THREE.Group;bowl:THREE.Mesh;ladle:THREE.Mesh;ring:THREE.Mesh}
const color=(value:number,light:number)=>new THREE.Color(value).multiplyScalar(light);
const material=(value:THREE.Color|number,roughness=.88)=>new THREE.MeshStandardMaterial({color:value,roughness});
function hash(id:string){let n=2166136261;for(let i=0;i<id.length;i++)n=Math.imul(n^id.charCodeAt(i),16777619);return n>>>0;}
export function facialProfile(v:Villager){
 const h=hash(v.id),stage=lifeStage(v.ageYears);
 return {stage,faceWidth:.92+(h%7)*.026,nose:.85+((h>>>4)%7)*.055,eyes:.90+((h>>>8)%5)*.05,style:(h>>>12)%4,beard:v.sex==='hombre'&&v.ageYears>=18&&(h>>>17)%3!==0,elder:v.ageYears>=60};
}
function mesh(parent:THREE.Group,geometry:THREE.BufferGeometry,mat:THREE.Material,x:number,y:number,z:number,sx=1,sy=1,sz=1){
 const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;
}
function ellipsoid(parent:THREE.Group,mat:THREE.Material,x:number,y:number,z:number,rx:number,ry:number,rz:number){
 return mesh(parent,new THREE.SphereGeometry(1,10,8),mat,x,y,z,rx,ry,rz);
}
// Merge only static meshes belonging to a single pivot/material. No shared GPU resources across villagers.
function compact(group:THREE.Group){
 const batches=new Map<THREE.Material,THREE.Mesh[]>();
 for(const item of group.children)if(item instanceof THREE.Mesh&&!Array.isArray(item.material)){const list=batches.get(item.material)??[];list.push(item);batches.set(item.material,list);}
 for(const [mat,items] of batches){if(items.length<2)continue;const parts=items.map(m=>{m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix);});const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());if(!geometry)continue;for(const m of items){group.remove(m);m.geometry.dispose();}group.add(new THREE.Mesh(geometry,mat));}
}
function makeHead(parent:THREE.Group,v:Villager,skin:THREE.Material,hair:THREE.Material,detail:THREE.Material,lip:THREE.Material){
 const profile=facialProfile(v),head=new THREE.Group(),eyes:THREE.Group[]=[],brows:THREE.Group[]=[];head.name='head';parent.add(head);
 const w=profile.faceWidth;
 ellipsoid(head,skin,0,.16,0,.158*w,.205,.156);
 ellipsoid(head,skin,0,.083,.025,.122*w,.112,.13);
 for(const side of [-1,1]){
  ellipsoid(head,skin,side*.154*w,.145,-.008,.035,.052,.027);
  ellipsoid(head,detail,side*.164*w,.145,.008,.014,.027,.012);
  ellipsoid(head,skin,side*.084*w,.12,.105,.067,.058,.056);
 }
 ellipsoid(head,skin,0,.144,.15,.031*profile.nose,.051,.039*profile.nose);
 ellipsoid(head,skin,0,.111,.177,.041*profile.nose,.025,.03);
 const mouth=new THREE.Group();mouth.name='mouth';mouth.position.set(0,.067,.148);head.add(mouth);
 const opening=ellipsoid(mouth,material(0x38201b),0,0,.006,.043,.018,.008);
 const upper=ellipsoid(mouth,lip,0,.004,.009,.044,.008,.011);
 const corners=[-1,1].map(side=>ellipsoid(mouth,lip,side*.038,0,.002,.019,.008,.009));
 const white=material(0xf3e7d4),iris=material(0x67442d),pupil=material(0x211713);
 for(const side of [-1,1]){
  const eye=new THREE.Group();eye.name=side<0?'left-eye':'right-eye';eye.position.set(side*.067*w,.185,.139);head.add(eye);eyes.push(eye);
  ellipsoid(eye,white,0,0,0,.037*profile.eyes,.022,.019);
  ellipsoid(eye,iris,0,0,.016,.017,.019,.009);
  ellipsoid(eye,pupil,0,0,.024,.009,.012,.006);
  const brow=new THREE.Group();brow.position.set(side*.067*w,.222,.135);head.add(brow);brows.push(brow);ellipsoid(brow,hair,0,0,0,.041,.009,.013);
 }
 const cap=mesh(head,new THREE.SphereGeometry(.168,12,8,0,Math.PI*2,0,Math.PI*.56),hair,0,.185,-.015,1.04*w,1.12,1.02);cap.rotation.x=-.13;
 if(profile.style===0){ellipsoid(head,hair,-.045,.315,.035,.095,.065,.117);ellipsoid(head,hair,.074,.303,.028,.071,.06,.10);}
 if(profile.style===1){ellipsoid(head,hair,0,.318,-.057,.098,.09,.091);}
 if(profile.style===2){for(const side of [-1,1])ellipsoid(head,hair,side*.126*w,.17,-.065,.046,.145,.072);}
 if(profile.style===3){ellipsoid(head,hair,0,.30,-.09,.137,.082,.086);}
 if(v.sex==='mujer'&&v.ageYears>=3){
  if(profile.style%2===0){ellipsoid(head,hair,0,.095,-.121,.123,.184,.057);for(const side of [-1,1])ellipsoid(head,hair,side*.122,.035,-.065,.031,.102,.044);}
  else {ellipsoid(head,hair,0,.22,-.167,.077,.086,.076);ellipsoid(head,hair,0,.107,-.166,.048,.105,.044);}
 }
 if(profile.beard){ellipsoid(head,hair,0,.021,.089,.088,.061,.064);for(const side of [-1,1])ellipsoid(head,hair,side*.086,.061,.105,.032,.063,.037);}
 if(profile.elder){for(const side of [-1,1])ellipsoid(head,detail,side*.077,.157,.152,.028,.006,.009);ellipsoid(head,detail,0,.25,.144,.055,.005,.007);}
 compact(head);
 return {head,eyes,brows,mouth,opening,corners,lip:upper};
}
export function createVillagerModel(v:Villager):VillagerModel {
 const root=new THREE.Group();root.name=v.name;root.userData.villagerId=v.id;
 const body=new THREE.Group();root.add(body);
 const skin=material(v.appearance.skin,.78),hair=material(v.ageYears>=60?0xb7b2a3:v.appearance.hair);
 const cloth=material(v.appearance.clothing),leather=material(0x68472f),trim=material(color(v.appearance.clothing,1.24)),bone=material(0xd8c49b);
 const detail=material(color(v.appearance.skin,.65)),lip=material(color(v.appearance.skin,.49));
 const profile=facialProfile(v),young=v.ageYears<12;
 const shoulder=(v.sex==='hombre'?.225:.195)*(young?.88:1),waist=young?.145:v.sex==='hombre'?.165:.155;
 // Rounded shoulders, tapered chest and pelvis rather than box limbs or cylindrical body.
 ellipsoid(body,cloth,0,1.075,0,shoulder,.245,.127);
 ellipsoid(body,cloth,0,.83,0,waist,.18,.117);
 ellipsoid(body,cloth,0,.66,0,.19,.145,.124);
 for(const side of [-1,1])ellipsoid(body,skin,side*(shoulder-.015),1.215,0,.085,.078,.079);
 mesh(body,new THREE.CylinderGeometry(waist+.012,waist+.014,.065,12),leather,0,.795,0,1,1,.81);
 mesh(body,new THREE.BoxGeometry(.063,.055,.025),bone,0,.795,.144);
 // Overlapping hide panels and woven shoulder strap.
 for(let i=0;i<8;i++){const angle=i*Math.PI/4,panel=mesh(body,new THREE.BoxGeometry(.106,.205,.026),i%2?cloth:trim,Math.sin(angle)*.177,.637,Math.cos(angle)*.125);panel.rotation.y=angle;panel.rotation.x=.09;}
 const strap=mesh(body,new THREE.BoxGeometry(.075,.43,.023),leather,.025,1.08,.124);strap.rotation.z=-.43;
 for(let i=0;i<5;i++)ellipsoid(body,bone,-.10+i*.05,1.225-Math.abs(2-i)*-.012,.119,.015,.022,.015);
 ellipsoid(body,skin,0,1.31,0,.065,.095,.063);
 compact(body);
 let face=makeHead(body,v,skin,hair,detail,lip);const {head,eyes}=face;head.position.y=1.35;head.scale.setScalar(young?1.10:1);
 function arm(x:number){
  const pivot=new THREE.Group();pivot.position.set(x,1.23,0);body.add(pivot);
  const side=x<0?-1:1;
  ellipsoid(pivot,skin,0,-.105,0,.073,.145,.073);
  const elbow=new THREE.Group();elbow.name='elbow';elbow.position.y=-.245;pivot.add(elbow);
  ellipsoid(elbow,skin,side*.004,0,0,.052,.078,.053);
  ellipsoid(elbow,skin,side*.006,-.14,.009,.054,.145,.051);
  mesh(elbow,new THREE.CylinderGeometry(.057,.052,.065,10),leather,side*.006,-.22,.01);
  const hand=new THREE.Group();hand.name='wrist';hand.position.set(0,-.27,0);elbow.add(hand);
  ellipsoid(hand,skin,side*.008,-.02,.012,.048,.073,.036);
  ellipsoid(hand,skin,-side*.032,-.002,.033,.019,.035,.020);
  // Group the fingers into a curved grasp, while keeping the hand an independent joint.
  for(let i=0;i<4;i++)ellipsoid(hand,skin,side*(.012+i*.011),-.048,.030,.009,.026,.013);
  pivot.rotation.z=side*.075;compact(pivot);compact(elbow);compact(hand);return {pivot,elbow,hand};
 }
 const la=arm(-shoulder-.025),ra=arm(shoulder+.025),leftArm=la.pivot,rightArm=ra.pivot;
 function leg(x:number){
  const hip=new THREE.Group();hip.position.set(x,.65,0);body.add(hip);
  ellipsoid(hip,skin,0,-.13,0,.087,.18,.084);
  const knee=new THREE.Group();knee.position.y=-.30;hip.add(knee);
  ellipsoid(knee,skin,0,0,.008,.063,.064,.064);
  ellipsoid(knee,skin,0,-.139,-.007,.065,.146,.067);
  const ankle=new THREE.Group();ankle.name='ankle';ankle.position.y=-.266;knee.add(ankle);
  ellipsoid(ankle,skin,0,0,.012,.052,.068,.056);
  ellipsoid(ankle,leather,0,-.024,.055,.075,.038,.117);
  mesh(ankle,new THREE.BoxGeometry(.129,.029,.17),leather,0,-.047,.055);
  mesh(ankle,new THREE.BoxGeometry(.137,.027,.041),trim,0,.010,.062);
  compact(hip);compact(knee);compact(ankle);return {hip,knee,ankle};
 }
 const l=leg(-.103),r=leg(.103);
 const bowl=mesh(la.hand,new THREE.CylinderGeometry(.13,.095,.085,8),leather,0,-.035,.08);
 const ladle=mesh(ra.hand,new THREE.CapsuleGeometry(.028,.26,3,6),leather,0,-.165,.05);
 bowl.visible=false;ladle.visible=false;body.scale.setScalar(v.appearance.height/1.75);
 if(profile.stage==='bebé'){
  for(const child of body.children)child.visible=false;
  body.scale.setScalar(1);const infant=new THREE.Group();body.add(infant);
  const wrap=mesh(infant,new THREE.CapsuleGeometry(.115,.20,5,10),cloth,0,.12,-.065);wrap.rotation.x=Math.PI/2;
  for(const z of [-.13,-.05,.03])mesh(infant,new THREE.BoxGeometry(.19,.026,.046),trim,0,.205,z);
  const babyFace=makeHead(infant,v,skin,hair,detail,lip);babyFace.head.position.set(0,.14,.075);babyFace.head.scale.setScalar(.56);babyFace.head.rotation.x=-Math.PI/2;face=babyFace;
  compact(infant);
 }
 const ring=new THREE.Mesh(new THREE.RingGeometry(.42,.49,32),new THREE.MeshBasicMaterial({color:0xfad66c,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.045;ring.visible=false;root.add(ring);
 return {root,body,head,eyes,face,leftArm,rightArm,leftElbow:la.elbow,rightElbow:ra.elbow,leftHand:la.hand,rightHand:ra.hand,leftLeg:l.hip,rightLeg:r.hip,leftKnee:l.knee,rightKnee:r.knee,leftAnkle:l.ankle,rightAnkle:r.ankle,bowl,ladle,ring};
}
export function createPortraitFace(v:Villager):FaceRig{
 const parent=new THREE.Group(),skin=material(v.appearance.skin,.78),hair=material(v.ageYears>=60?0xb7b2a3:v.appearance.hair);
 return makeHead(parent,v,skin,hair,material(color(v.appearance.skin,.65)),material(color(v.appearance.skin,.49)));
}
export function animateFace(face:FaceRig,v:Villager,state:Expression,time:number){
 const p=facialPose(state,time,hash(v.id));
 for(const eye of face.eyes)eye.scale.y=p.eyes;
 face.brows.forEach((b,i)=>{b.position.y=.222+p.brow;b.rotation.z=(i===0?-1:1)*(-.12+p.angle);});
 face.opening.scale.y=.018*Math.max(.08,p.mouth);face.lip.position.y=.004+p.mouth*.012;
 face.corners.forEach((c,i)=>{c.position.y=p.smile;c.rotation.z=(i===0?-1:1)*p.smile*18;});
}
export function applyJointMotion(model:VillagerModel,action:MotionAction,time:number){
 const pose=jointPose(action,time);
 // Forward elbow flexion is negative X, matching the existing shoulder convention.
 model.leftElbow.rotation.x=-pose.leftElbow;model.rightElbow.rotation.x=-pose.rightElbow;
 model.leftHand.rotation.x=pose.leftWrist;model.rightHand.rotation.x=pose.rightWrist;
 model.leftAnkle.rotation.x=pose.leftAnkle;model.rightAnkle.rotation.x=pose.rightAnkle;
 model.leftArm.rotation.z=pose.leftSpread;model.rightArm.rotation.z=pose.rightSpread;
}
export function animateVillager(model:VillagerModel,v:Villager,moving:boolean,time:number,kitchen:KitchenAction='none',expression?:Expression){
 const p=villagerPose(v.activity,moving,time);
 applyJointMotion(model,motionAction(v.activity,moving,kitchen),time);
 model.leftArm.rotation.x=p.leftArm;model.rightArm.rotation.x=p.rightArm;
 model.leftLeg.rotation.x=p.leftLeg;model.rightLeg.rotation.x=p.rightLeg;
 model.body.rotation.x=p.tilt;model.body.rotation.z=moving?Math.sin(time*8)*.025:0;
 model.body.position.y=p.lift+(moving?Math.abs(Math.sin(time*8))*.035:0);
 model.leftKnee.rotation.x=moving?Math.max(0,-p.leftLeg)*.64:0;model.rightKnee.rotation.x=moving?Math.max(0,-p.rightLeg)*.64:0;
 model.head.rotation.x=!moving&&v.activity==='dormir'?0:moving?Math.sin(time*8)*.025:Math.sin(time*2)*.045;
 model.head.rotation.y=moving?0:Math.sin(time*.85)*.075;
 const state=expression??expressionFor(v);animateFace(model.face,v,moving&&state.emotion==='dormido'?{...state,emotion:'sereno'}:state,time);
 model.bowl.visible=kitchen==='serving'||!moving&&kitchen==='dining';model.ladle.visible=!moving&&kitchen==='cooking';
 if(!moving&&kitchen==='dining'){const d=diningPose(time);model.leftArm.rotation.x=d.leftArm;model.rightArm.rotation.x=d.rightArm;model.leftLeg.rotation.x=d.hip;model.rightLeg.rotation.x=d.hip;model.leftKnee.rotation.x=d.knee;model.rightKnee.rotation.x=d.knee;model.body.position.y=d.lift-.27;}
 if(!moving&&kitchen==='waiting'){const d=diningPose(time);model.leftArm.rotation.x=-.4;model.rightArm.rotation.x=-.4;model.leftLeg.rotation.x=d.hip;model.rightLeg.rotation.x=d.hip;model.leftKnee.rotation.x=d.knee;model.rightKnee.rotation.x=d.knee;model.body.position.y=d.lift-.27;}
 if(kitchen==='serving'){model.leftArm.rotation.x=-.9;model.rightArm.rotation.x=-1.15;}
 if(!moving&&kitchen==='cooking'){const c=cookingPose(time);model.leftArm.rotation.x=c.leftArm;model.rightArm.rotation.x=c.rightArm;model.body.rotation.x=c.tilt;}
}
