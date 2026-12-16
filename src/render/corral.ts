import * as THREE from 'three';
import type {Building} from '../simulation/construction.ts';
import {constructionView} from './construction-view.ts';
import {terrainHeight} from '../world/terrain.ts';
function box(g:THREE.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,flatShading:true}));mesh.position.set(x,y,z);g.add(mesh);return mesh;}
export function createCorralModel(b:Building){
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 const [mark,base,posts,rails,access,trough]=stages,wood=0x946944,rail=0xb18b58;
 const outline=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({color:0xe6cb7a,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));outline.rotation.x=-Math.PI/2;outline.position.y=.06;root.add(outline);
 for(const x of [-1.4,1.4])for(const z of [-1.4,1.4]){box(mark!,wood,x,.12,z,.08,.24,.08);box(base!,0x8e8d80,x,.08,z,.26,.16,.26);box(posts!,wood,x,.5,z,.15,1,.15);}
 for(const side of [-1,1])for(const offset of [-1,1]){for(const y of [.28,.65]){box(rails!,rail,offset*.99,y,side*1.48,1.02,.11,.11);box(rails!,rail,side*1.48,y,offset*.99,.11,.11,1.02);}box(posts!,wood,offset*.48,.48,side*1.48,.14,.96,.14);box(posts!,wood,side*1.48,.48,offset*.48,.14,.96,.14);}
 box(access!,0xd6be85,0,.045,1.45,.9,.09,.55);
 box(trough!,wood,0,.2,0,.76,.2,.4);box(trough!,0x638c95,0,.31,0,.62,.03,.28);
 for(const z of [-.18,.18])box(trough!,rail,0,.37,z,.76,.18,.06);
 for(const x of [-.35,.35])box(trough!,rail,x,.37,0,.06,.18,.4);
 const woodStock=new THREE.Group(),stoneStock=new THREE.Group();root.add(woodStock,stoneStock);
 for(let i=0;i<6;i++){box(woodStock,wood,-1.1+i*.14,.13,1.72,.12,.14,.42);box(stoneStock,0x8e8d80,.76+(i%3)*.17,.11,1.7+Math.floor(i/3)*.19,.16,.2,.15);}
 const model={root,stages,outline,woodStock,stoneStock};updateCorralModel(model,b);return model;
}
export function updateCorralModel(m:ReturnType<typeof createCorralModel>,b:Building){
 const v=constructionView(b);m.stages.forEach((g,i)=>{g.visible=b.stage>i;});m.outline.visible=!v.finished;
 m.woodStock.children.forEach((o,i)=>{o.visible=i<v.wood;});m.stoneStock.children.forEach((o,i)=>{o.visible=i<v.stone;});
}
