import * as THREE from 'three';
import {daycareLocalSlots} from '../simulation/daycare.ts';
import {createServiceAnnex,updateServiceAnnex} from './service-annex.ts';
import {terrainHeight} from '../world/terrain.ts';
import type {Building} from '../simulation/construction.ts';
export function createSchoolModel(b:Building){
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 function box(i:number,color:number,x:number,y:number,z:number,w:number,h:number,d:number){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);stages[i]!.add(m);return m;}
 for(const x of [-1.25,1.25])for(const z of [-1.25,1.25])box(0,0xb8a36c,x,.13,z,.12,.26,.12);
 box(1,0x8a8474,0,.12,0,2.9,.24,2.9);
 for(const x of [-1.22,1.22])for(const z of [-1.22,1.22])box(2,0x775536,x,.95,z,.18,1.65,.18);
 box(3,0xb38a5a,0,.94,-1.25,2.75,1.55,.15);for(const x of [-1.25,1.25])box(3,0xb38a5a,x,.94,0,.15,1.55,2.65);
 for(const sign of [-1,1]){const roof=box(4,0xc0a46a,sign*.74,1.94,0,1.75,.19,2.95);roof.rotation.z=-sign*.4;}
 box(5,0x765238,0,.47,-.82,1.8,.12,.50);for(const x of [-.72,.72])box(5,0x765238,x,.26,-.82,.12,.42,.12);
 box(5,0xb7a178,0,.58,-.82,.80,.10,.35);for(const x of [-.25,0,.25])box(5,0x806247,x,.65,-.82,.13,.08,.17);
 box(5,0x976844,0,.95,-1.13,1.5,.62,.08);for(const x of [-.4,0,.4])box(5,0xe6cb7a,x,.94,-1.075,.08,.27,.025);
 if(b.kind==='guardería'){
  for(const g of [stages[3]!,stages[5]!]){g.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});g.clear();}
  for(const x of [-1.32,1.32])box(3,0x9c7648,x,.38,0,.12,.42,2.62);box(3,0x9c7648,0,.38,-1.32,2.62,.42,.12);
  for(const p of daycareLocalSlots(b).filter(p=>Math.abs(p.x)<=1&&Math.abs(p.z)<=1)){box(5,0xc8b17c,p.x,.25,p.z,.72,.045,.72);box(5,0xa36847,p.x+.25,.33,p.z+.25,.17,.15,.17);}
  box(5,0x876346,0,.42,-.8,.8,.25,.44);
 }
 const annex=createServiceAnnex(root,b);const model={root,stages,annex};updateSchoolModel(model,b,false);return model;
}
export function updateSchoolModel(m:ReturnType<typeof createSchoolModel>,b:Building,occupied:boolean){m.stages.forEach((g,i)=>{g.visible=b.stage>i&&!(i===4&&occupied);});updateServiceAnnex(m.annex,b,occupied);}
