import * as THREE from 'three';
import type {Building} from '../simulation/construction.ts';
import {constructionView} from './construction-view.ts';
import {terrainHeight} from '../world/terrain.ts';

const wood=0x8d633e,stone=0x8e8d80,wall=0xc1a077,thatch=0xbea064;
function box(group:THREE.Group,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,flatShading:true}));
 mesh.position.set(x,y,z);group.add(mesh);return mesh;
}
export interface HutModel {root:THREE.Group;stages:THREE.Group[];woodStock:THREE.Group;stoneStock:THREE.Group;outline:THREE.Mesh}
export function createHutModel(b:Building):HutModel {
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const outline=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({color:0xe6cb7a,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));outline.rotation.x=-Math.PI/2;outline.position.y=.06;root.add(outline);
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 const [mark,base,posts,walls,roof,finish]=stages;
 for(const x of [-1.4,1.4])for(const z of [-1.4,1.4])box(mark!,wood,x,.25,z,.1,.5,.1);
 box(base!,stone,0,.12,0,2.8,.24,2.8);
 for(const x of [-1.25,1.25])for(const z of [-1.25,1.25])box(posts!,wood,x,1.25,z,.16,2.3,.16);
 for(const x of [-1.28,1.28])box(walls!,wall,x,1.15,0,.14,1.9,2.5);
 box(walls!,wall,0,1.15,-1.28,2.5,1.9,.14);
 for(const x of [-.91,.91])box(walls!,wall,x,1.15,1.28,.68,1.9,.14);
 box(walls!,wood,0,2.1,1.28,2.5,.2,.2);
 for(const sign of [-1,1]){
  const panel=box(roof!,thatch,sign*.83,2.7,0,2.02,.19,3.15);
  panel.rotation.z=-sign*.48;
 }
 box(roof!,wood,0,3.16,0,.14,.14,3.18);
 box(finish!,wood,-.68,.32,-.55,.7,.16,1.1);
 box(finish!,0xb7a07a,0,.13,1.48,.9,.12,.46);
 const woodStock=new THREE.Group(),stoneStock=new THREE.Group();root.add(woodStock,stoneStock);
 for(let i=0;i<4;i++)box(woodStock,wood,-1.05+i*.18,.18,1.63,.14,.15,.65);
 for(let i=0;i<4;i++)box(stoneStock,stone,.75+(i%2)*.26,.13,1.6+Math.floor(i/2)*.25,.23,.25,.22);
 const model={root,stages,woodStock,stoneStock,outline};updateHutModel(model,b);return model;
}
export function updateHutModel(model:HutModel,b:Building){
 const v=constructionView(b);
 [v.marked,v.base,v.posts,v.walls,v.roof,v.finished].forEach((visible,i)=>{model.stages[i]!.visible=visible;});
 model.outline.visible=!v.finished;model.woodStock.visible=v.wood>0;model.stoneStock.visible=v.stone>0;
 model.woodStock.children.forEach((m,i)=>{m.visible=i<v.wood;});model.stoneStock.children.forEach((m,i)=>{m.visible=i<v.stone;});
}
export function createDepotModel(position:{x:number;z:number}){
 const root=new THREE.Group();root.position.set(position.x,terrainHeight(position.x,position.z),position.z);
 box(root,wood,0,.035,0,2.4,.07,2.4);
 // Open platform, no walls to block the existing delivery cell.
 const woodPile=new THREE.Group(),stonePile=new THREE.Group();root.add(woodPile,stonePile);
 for(let i=0;i<6;i++){box(woodPile,wood,-.83+(i%3)*.23,.17+Math.floor(i/3)*.23,0,.2,.2,.9);box(stonePile,stone,.38+(i%3)*.23,.16+Math.floor(i/3)*.23,0,.2,.22,.62);}
 return {root,woodPile,stonePile};
}
