import * as THREE from 'three';
import {isPracticeBuilding} from '../simulation/services.ts';
import type {Building} from '../simulation/construction.ts';
import {createServiceAnnex,updateServiceAnnex} from './service-annex.ts';
import {terrainHeight} from '../world/terrain.ts';
export function createServiceModel(b:Building){
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 function box(i:number,color:number,x:number,y:number,z:number,w:number,h:number,d:number){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,flatShading:true}));mesh.position.set(x,y,z);stages[i]!.add(mesh);return mesh;}
 for(const x of [-1.35,1.35])for(const z of [-1.35,1.35])box(0,0xbca66c,x,.12,z,.10,.24,.10);
 box(1,0x8a8471,0,.05,0,2.85,.10,2.85);
 if(b.kind==='armería'){
  for(const x of [-1.25,1.25])for(const z of [-1.25,1.25])box(2,0x795334,x,1.05,z,.18,2.1,.18);
  box(3,0x685e4d,0,.50,-.84,1.35,.9,.65);box(3,0x92918a,0,1.02,-.84,.84,.16,.39);box(3,0xe6a64c,-1,.23,-.7,.45,.35,.45);
  for(const sign of [-1,1]){const roof=box(4,0x9e7950,sign*.75,2.26,0,1.75,.17,3.08);roof.rotation.z=-sign*.35;}
  for(const x of [-.62,-.3,.02,.34,.66]){box(5,0x976e45,x,.68,-1.28,.055,1.15,.055);box(5,0xb6b2a3,x,1.29,-1.28,.13,.26,.07);}
 }else if(b.kind==='cocina'){
  for(const x of [-1.36,1.36])for(const z of [-1.36,1.36])box(2,0x795334,x,1.1,z,.16,2.2,.16);
  for(const x of [-1.2,1.2])box(3,0x896646,x,.18,-1.25,.35,.30,.20);
  for(const sign of [-1,1]){const roof=box(4,0xbea26d,sign*.75,2.36,0,1.75,.16,3.08);roof.rotation.z=-sign*.35;}
  box(5,0x815b3c,0,2.65,-1.34,.68,.28,.06);
 }else{
  for(const z of [-1.32,1.32]){for(const x of [-1.32,1.32])box(2,0x7b5839,x,.38,z,.10,.75,.10);box(3,0x98774e,0,.35,z,2.78,.12,.10);}
  box(4,b.kind==='campo de tiro'?0x80543a:0x8a7461,-1.32,.65,-1.32,.12,1.2,.12);
  box(5,b.kind==='campo de tiro'?0x9d583a:0x698266,-1.32,1.18,-1.32,.06,.35,.55);
 }
 if(b.kind==='cocina'||b.kind==='armería')root.rotation.y=b.rotation*Math.PI/2;
 const annex=createServiceAnnex(root,b);if(isPracticeBuilding(b.kind))annex.annex.rotation.y=annex.mark.rotation.y=b.rotation*Math.PI/2;
 const model={root,stages,annex};updateServiceModel(model,b,false);return model;
}
export function updateServiceModel(m:ReturnType<typeof createServiceModel>,b:Building,occupied:boolean){m.stages.forEach((g,i)=>{g.visible=b.stage>i&&!((b.kind==='cocina'||b.kind==='armería')&&i===4&&occupied);});updateServiceAnnex(m.annex,b,occupied);}
