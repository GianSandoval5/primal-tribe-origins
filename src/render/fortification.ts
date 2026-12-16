import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import type {Building} from '../simulation/construction.ts';
import {constructionView} from './construction-view.ts';
export function createFortificationModel(b:Building){
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 function box(i:number,color:number,x:number,y:number,z:number,w:number,h:number,d:number){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);stages[i]!.add(m);return m;}
 for(const x of [-1.3,1.3])for(const z of [-1.3,1.3])box(0,0xb8a36c,x,.14,z,.1,.28,.1);
 if(b.kind==='muralla'){
  box(1,0x77756b,0,.16,0,2.9,.32,2.65);box(2,0x8a887c,0,.55,0,2.85,.55,2.4);box(3,0x989384,0,1.1,0,2.75,.58,2.15);
  for(const x of [-1.0,0,1.0]){box(4,0x77756b,x,1.57,0,.60,.42,1.8);box(5,0x795536,x,1.1,1.08,.10,1.45,.12);}
 }else if(b.kind==='puerta defensiva'){
  for(const x of [-1,1]){box(1,0x858174,x,.17,0,.95,.34,2.7);box(2,0x8b6943,x,1.06,0,.80,1.78,2.35);box(4,0xa17a4c,x,1.1,1.1,.7,1.75,.16);box(5,0x5e503d,x,.95,1.2,.12,.13,.12);}
  box(3,0x785334,0,2.08,0,2.9,.38,.6);box(5,0x9e4c35,0,2.38,0,.7,.35,.07);
 }else{
  box(1,0x858174,0,.12,0,2.9,.24,2.9);
  for(const x of [-1.22,1.22])for(const z of [-1.22,1.22])box(2,0x775536,x,.95,z,.18,1.65,.18);
  box(3,0x9b7951,0,.94,-1.25,2.75,1.55,.15);for(const x of [-1.25,1.25]){box(3,0x9b7951,x,.94,0,.15,1.55,2.65);box(3,0x9b7951,x*.64,.94,1.25,.85,1.55,.15);}
  for(const sign of [-1,1]){const roof=box(4,0xb1a16a,sign*.74,1.94,0,1.75,.19,2.95);roof.rotation.z=-sign*.4;}
  box(5,0x735537,0,.4,-.77,1.8,.2,.43);
 }
 const outline=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({color:0xe6cb7a,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));outline.rotation.x=-Math.PI/2;outline.position.y=.06;root.add(outline);
 const model={root,stages,outline};updateFortificationModel(model,b,false);return model;
}
export function updateFortificationModel(m:ReturnType<typeof createFortificationModel>,b:Building,occupied:boolean){m.stages.forEach((g,i)=>{g.visible=b.stage>i&&!(b.kind==='refugio'&&i===4&&occupied);});m.outline.visible=!constructionView(b).finished;}
