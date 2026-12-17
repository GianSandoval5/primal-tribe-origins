import * as THREE from 'three';
import type {Building} from '../simulation/construction.ts';
import {constructionView,roofVisible} from './construction-view.ts';
import {terrainHeight} from '../world/terrain.ts';

const wood=0x8d633e,stone=0x8e8d80,wall=0xc1a077,thatch=0xbea064;
function box(group:THREE.Group,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,flatShading:true}));
 mesh.position.set(x,y,z);group.add(mesh);return mesh;
}
export interface HutModel {root:THREE.Group;stages:THREE.Group[];woodStock:THREE.Group;stoneStock:THREE.Group;outline:THREE.Mesh; improvements:THREE.Group[];singleBed:THREE.Group;familyBeds:THREE.Group;singleCover:THREE.Mesh;cradle:THREE.Group}
export function createHutModel(b:Building):HutModel {
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const outline=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({color:0xe6cb7a,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));outline.rotation.x=-Math.PI/2;outline.position.y=.06;root.add(outline);
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 const [mark,base,posts,walls,roof,finish]=stages;
 const chiefHouse=b.kind==='casa del jefe',wallColor=chiefHouse?0xad7650:wall,roofColor=chiefHouse?0x9d5238:thatch;
 for(const x of [-1.4,1.4])for(const z of [-1.4,1.4])box(mark!,wood,x,.25,z,.1,.5,.1);
 box(base!,stone,0,.12,0,2.8,.24,2.8);
 for(const x of [-1.25,1.25])for(const z of [-1.25,1.25])box(posts!,wood,x,1.25,z,.16,2.3,.16);
 for(const x of [-1.28,1.28])box(walls!,wallColor,x,1.15,0,.14,1.9,2.5);
 box(walls!,wallColor,0,1.15,-1.28,2.5,1.9,.14);
 for(const x of [-.91,.91])box(walls!,wallColor,x,1.15,1.28,.68,1.9,.14);
 box(walls!,wood,0,2.1,1.28,2.5,.2,.2);
 for(const sign of [-1,1]){
  const panel=box(roof!,roofColor,sign*.83,2.7,0,2.02,.26,3.15);
  panel.rotation.z=-sign*.48;
 }
 const gableShape=new THREE.Shape();gableShape.moveTo(-1.35,2.10);gableShape.lineTo(1.35,2.10);gableShape.lineTo(1.35,2.36);gableShape.lineTo(0,3.08);gableShape.lineTo(-1.35,2.36);gableShape.closePath();
 for(const z of [-1.28,1.14]){const gable=new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape,{depth:.14,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:wallColor,flatShading:true}));gable.position.z=z;roof!.add(gable);}
 box(roof!,wood,0,3.16,0,.18,.18,3.25);
 for(const sign of [-1,1])for(const z of [-1.15,-.55,.05,.65,1.25]){const rib=box(roof!,0xa98449,sign*.83,2.83,z,1.98,.045,.055);rib.rotation.z=-sign*.48;}
 const singleBed=new THREE.Group(),familyBeds=new THREE.Group();finish!.add(singleBed,familyBeds);
 function bed(parent:THREE.Group,x:number){
  box(parent,wood,x,.32,0,.85,.16,1.9);
  box(parent,0xc9bc91,x,.43,0,.8,.06,1.84);
  box(parent,0xe6d6af,x,.49,.68,.66,.06,.28);
 }
 bed(singleBed,0);
 bed(familyBeds,-.63);bed(familyBeds,.63);
 for(const x of [-.63,.63])box(familyBeds,0x9d8a61,x,.48,-.15,.77,.06,1.05);
 const cradle=new THREE.Group();finish!.add(cradle);
 box(cradle,wood,0,.38,-.94,.38,.12,.58);
 box(cradle,0xe5d5b3,0,.46,-.94,.34,.04,.52);
 for(const x of [-.185,.185])box(cradle,wood,x,.53,-.94,.035,.16,.58);
 for(const z of [-1.21,-.67])box(cradle,wood,0,.53,z,.35,.16,.035);
 cradle.visible=false;
 box(finish!,0xb7a07a,0,.13,1.48,.9,.12,.46);
 if(chiefHouse){
 // A compact private suite: carved rocker, hammock, stone-lined bathing basin and brazier.
 const rocker=new THREE.Group();rocker.position.set(.96,.18,0);finish!.add(rocker);box(rocker,wood,0,.27,0,.42,.09,.43);box(rocker,0x9b6942,0,.54,-.20,.42,.49,.07);for(const x of [-.21,.21]){box(rocker,wood,x,.42,0,.05,.05,.49);const runner=new THREE.Mesh(new THREE.TorusGeometry(.31,.035,6,14,Math.PI*.68),new THREE.MeshStandardMaterial({color:wood}));runner.rotation.set(0,Math.PI/2,Math.PI*1.16);runner.position.set(x,.28,0);rocker.add(runner);}
 const hammock=new THREE.Group();hammock.position.set(-.91,0,0);finish!.add(hammock);for(const z of [-.85,.85])box(hammock,wood,0,.72,z,.09,1.44,.09);for(let i=0;i<7;i++){const z=(i-3)*.22;const seat=box(hammock,0xd3b577,0,.51+.36*(z*z),z,.47,.065,.25);seat.rotation.x=z*.5;}
 const pool=new THREE.Group();pool.position.set(.87,.10,-.94);finish!.add(pool);box(pool,0x668e83,0,.12,0,.72,.22,.72);for(const z of [-.38,.38])box(pool,stone,0,.26,z,.86,.3,.13);for(const x of [-.38,.38])box(pool,stone,x,.26,0,.13,.3,.64);box(pool,0x3c9fa5,0,.29,0,.64,.04,.64);
 const brazier=new THREE.Group();brazier.position.set(-.88,0,.95);finish!.add(brazier);for(let i=0;i<8;i++){const a=i*Math.PI/4;box(brazier,stone,Math.cos(a)*.24,.16,Math.sin(a)*.24,.16,.20,.16);}const flame=new THREE.Mesh(new THREE.ConeGeometry(.18,.41,7),new THREE.MeshStandardMaterial({color:0xe99c3d,emissive:0xc04b16,emissiveIntensity:.8}));flame.position.y=.37;brazier.add(flame);
 box(finish!,wood,-1.16,1.65,1.49,.12,3.3,.12);box(finish!,0xb24b32,-.79,2.53,1.49,.72,.75,.07);box(finish!,0xe2ba61,-.79,2.53,1.54,.2,.24,.035);box(finish!,0xe2ba61,1.1,.9,1.37,.13,1.5,.08);}
 const woodStock=new THREE.Group(),stoneStock=new THREE.Group();root.add(woodStock,stoneStock);
 for(let i=0;i<4;i++)box(woodStock,wood,-1.05+i*.18,.18,1.63,.14,.15,.65);
 for(let i=0;i<4;i++)box(stoneStock,stone,.75+(i%2)*.26,.13,1.6+Math.floor(i/2)*.25,.23,.25,.22);
 const improvements=Array.from({length:4},()=>{const g=new THREE.Group();root.add(g);return g;});
 for(const x of [-1.33,1.33])box(improvements[0]!,wood,x,.62,0,.12,.16,2.7);
 box(improvements[0]!,wood,0,.62,-1.33,2.7,.16,.12);
 for(const x of [-1.37,1.37])for(const z of [-1.25,1.25])box(improvements[1]!,stone,x,.32,z,.24,.36,.24);
 for(const x of [-1.34,1.34])box(improvements[2]!,wood,x,1.55,0,.13,.18,2.76);
 box(improvements[2]!,wood,0,1.55,-1.34,2.7,.18,.13);
 for(const x of [-1.31,1.31])for(const z of [-1.31,1.31])box(improvements[3]!,wood,x,1.32,z,.22,2.2,.22);
 const singleCover=box(improvements[3]!,0xc0a56a,0,.48,0,.77,.08,1.7);
 const model={root,stages,woodStock,stoneStock,outline,improvements,singleBed,familyBeds,singleCover,cradle};updateHutModel(model,b);return model;
}
export function updateHutModel(model:HutModel,b:Building,opened=false,occupied=false,family=false,nursery=false){
 const v=constructionView(b);
 [v.marked,v.base,v.posts,v.walls,roofVisible(b,opened,occupied),v.finished].forEach((visible,i)=>{model.stages[i]!.visible=visible;});
 model.improvements.forEach((g,i)=>{g.visible=v.finished&&b.level>=i+2;});
 model.singleBed.visible=!family;model.familyBeds.visible=family;model.singleCover.visible=!family;model.cradle.visible=v.finished&&nursery&&b.level>=3;
 model.outline.visible=!v.finished||b.upgrade!==null;model.woodStock.visible=v.wood>0;model.stoneStock.visible=v.stone>0;
 model.woodStock.children.forEach((m,i)=>{m.visible=i<v.wood;});model.stoneStock.children.forEach((m,i)=>{m.visible=i<v.stone;});
}
export function createDepotModel(position:{x:number;z:number}){
 const root=new THREE.Group();root.position.set(position.x,terrainHeight(position.x,position.z),position.z);
 box(root,wood,0,.035,0,2.4,.07,2.4);
 // Circular stockade with open entry, preserving the existing walkable delivery cell.
 for(let i=0;i<18;i++){if(i===4||i===5)continue;const a=i*Math.PI/9,x=Math.cos(a)*1.43,z=Math.sin(a)*1.43;box(root,0x78583b,x,.42,z,.13,.84,.13);const rail=box(root,wood,x,.23,z,.50,.08,.09);rail.rotation.y=-a-Math.PI/2;}
 const woodPile=new THREE.Group(),stonePile=new THREE.Group();root.add(woodPile,stonePile);
 for(let i=0;i<6;i++){box(woodPile,wood,-.83+(i%3)*.23,.17+Math.floor(i/3)*.23,0,.2,.2,.9);box(stonePile,stone,.38+(i%3)*.23,.16+Math.floor(i/3)*.23,0,.2,.22,.62);}
 return {root,woodPile,stonePile};
}
