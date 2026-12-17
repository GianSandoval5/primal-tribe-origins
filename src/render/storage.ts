import * as THREE from 'three';
import type {Building} from '../simulation/construction.ts';
import {constructionView,roofVisible} from './construction-view.ts';
import {createServiceAnnex,updateServiceAnnex} from './service-annex.ts';
import {builtExpansionLevel} from '../simulation/footprint.ts';
import {terrainHeight} from '../world/terrain.ts';
function box(g:THREE.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,flatShading:true}));mesh.position.set(x,y,z);g.add(mesh);return mesh;}
export function createStorageModel(b:Building){
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 const [mark,base,posts,walls,roof,shelves]=stages,wood=0x8d633e,stone=0x8e8d80;
 const outline=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({color:0xe6cb7a,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));outline.rotation.x=-Math.PI/2;outline.position.y=.06;root.add(outline);
 for(const x of [-1.35,1.35])for(const z of [-1.35,1.35]){box(mark!,wood,x,.2,z,.1,.4,.1);box(posts!,wood,x,1.1,z,.17,2.2,.17);}
 box(base!,stone,0,.12,0,2.8,.24,2.8);
 for(const x of [-1.3,1.3])box(walls!,0x9a7850,x,1.12,0,.14,1.8,2.6);
 box(walls!,0x9a7850,0,1.12,-1.3,2.6,1.8,.14);
 for(const x of [-1.0,1.0])box(walls!,0x9a7850,x,1.1,1.3,.58,1.76,.14);
 box(walls!,wood,0,2.05,1.3,2.7,.22,.2);
 for(const sign of [-1,1]){const panel=box(roof!,0x88714a,sign*.82,2.52,0,1.98,.24,3.18);panel.rotation.z=-sign*.4;}
 for(const x of [-.98,.98]){for(const y of [.48,1.15,1.75])box(shelves!,wood,x,y,-.18,.55,.09,1.95);for(const z of [-1.05,.75])box(shelves!,wood,x,1,z,.08,1.75,.08);}
 box(shelves!,0xbb9c69,0,.13,1.53,.85,.13,.42);
 const upgrades=Array.from({length:4},(_,i)=>{const g=new THREE.Group();root.add(g);box(g,stone,i%2?-1.4:1.4,.25, i<2?-.95:.95,.22,.5,.28);box(g,wood,i%2?-.98:.98,.77+i*.23,-.18,.56,.075,1.95);return g;});
 const woodStock=new THREE.Group(),stoneStock=new THREE.Group();root.add(woodStock,stoneStock);
 for(let i=0;i<6;i++){box(woodStock,wood,-1.1+i*.14,.13,1.72,.12,.14,.42);box(stoneStock,stone,.76+(i%3)*.17,.11,1.7+Math.floor(i/3)*.19,.16,.2,.15);}
 const annex=createServiceAnnex(root,b);
 const model={root,stages,outline,upgrades,woodStock,stoneStock,annex};updateStorageModel(model,b);return model;
}
export function updateStorageModel(m:ReturnType<typeof createStorageModel>,b:Building,opened=false,occupied=false){
 const v=constructionView(b);m.stages.forEach((g,i)=>{g.visible=i===4?roofVisible(b,opened,occupied):b.stage>i;});m.outline.visible=!v.finished||b.upgrade!==null;updateServiceAnnex(m.annex,b,opened||occupied);if(builtExpansionLevel(b)>1)m.stages[3]!.visible=false;
 m.upgrades.forEach((g,i)=>{g.visible=v.finished&&b.level>=i+2;});
 m.woodStock.children.forEach((o,i)=>{o.visible=i<v.wood;});m.stoneStock.children.forEach((o,i)=>{o.visible=i<v.stone;});
}
