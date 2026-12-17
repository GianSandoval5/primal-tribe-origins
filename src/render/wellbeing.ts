import * as THREE from 'three';
import {createServiceAnnex,updateServiceAnnex} from './service-annex.ts';
import {terrainHeight} from '../world/terrain.ts';
import type {Building} from '../simulation/construction.ts';
import {constructionView} from './construction-view.ts';
export function createWellbeingModel(b:Building){
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 function box(i:number,color:number,x:number,y:number,z:number,w:number,h:number,d:number){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);stages[i]!.add(m);return m;}
 for(const x of [-1.25,1.25])for(const z of [-1.25,1.25])box(0,0xb8a36c,x,.13,z,.12,.26,.12);
 let water:THREE.Mesh|undefined;
 if(b.kind==='pozo'){
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.78,.87,.18,12),new THREE.MeshStandardMaterial({color:0x77756b}));base.position.y=.09;stages[1]!.add(base);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;const stone=box(2,0x8b8c83,Math.cos(a)*.71,.38,Math.sin(a)*.71,.42,.55,.42);stone.rotation.y=-a;}
  water=new THREE.Mesh(new THREE.CylinderGeometry(.49,.49,.035,12),new THREE.MeshStandardMaterial({color:0x397e9f,roughness:.25}));water.position.y=.22;stages[2]!.add(water);
  for(const x of [-.98,.98])box(3,0x795536,x,.95,0,.18,1.8,.18);
  for(const sign of [-1,1]){const roof=box(4,0xb59b64,sign*.63,1.86,0,1.43,.15,1.9);roof.rotation.z=-sign*.36;}
  box(5,0x775536,0,1.24,0,1.75,.12,.12);box(5,0x635044,0,.85,0,.045,.67,.045);box(5,0x90613b,0,.47,0,.28,.26,.28);
 }else{
  box(1,0x858174,0,.12,0,2.9,.24,2.9);
  for(const x of [-1.22,1.22])for(const z of [-1.22,1.22])box(2,0x775536,x,.95,z,.18,1.65,.18);
  box(3,0x9b7951,0,.94,-1.25,2.75,1.55,.15);for(const x of [-1.25,1.25]){box(3,0x9b7951,x,.94,0,.15,1.55,2.65);box(3,0x9b7951,x*.64,.94,1.25,.85,1.55,.15);}
  for(const sign of [-1,1]){const roof=box(4,0x839b78,sign*.74,1.94,0,1.75,.19,2.95);roof.rotation.z=-sign*.4;}
  box(5,0xb4b69a,0,.42,-.65,1.8,.25,.64);box(5,0xe0d3ad,-.58,.60,-.65,.45,.12,.58);box(5,0x528575,.85,1.29,1.36,.34,.42,.05);
 }
 const outline=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({color:0xe6cb7a,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));outline.rotation.x=-Math.PI/2;outline.position.y=.06;root.add(outline);
 const annex=createServiceAnnex(root,b);const model={root,stages,outline,water,annex};updateWellbeingModel(model,b,false,12);return model;
}
export function updateWellbeingModel(m:ReturnType<typeof createWellbeingModel>,b:Building,occupied:boolean,stock:number){m.stages.forEach((g,i)=>{g.visible=b.stage>i&&!(b.kind==='clínica'&&i===4&&occupied);});m.outline.visible=!constructionView(b).finished;if(m.water)m.water.visible=stock>0;updateServiceAnnex(m.annex,b,occupied);}
