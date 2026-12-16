import * as THREE from 'three';
import type {Building} from '../simulation/construction.ts';
import {terrainHeight} from '../world/terrain.ts';
import {constructionView} from './construction-view.ts';
function box(g:THREE.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,flatShading:true}));m.position.set(x,y,z);g.add(m);return m;}
export function createWatchtowerModel(b:Building){
 const root=new THREE.Group();root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 const [mark,base,posts,platform,roof,access]=stages,wood=0x86613d,light=0xb08b53;
 for(const x of [-1.1,1.1])for(const z of [-1.1,1.1]){box(mark!,light,x,.14,z,.12,.28,.12);box(base!,0x85847b,x,.17,z,.55,.34,.55);box(posts!,wood,x,1.8,z,.23,3.4,.23);}
 for(const x of [-1.1,1.1]){const beam=box(posts!,wood,x,1.65,0,.16,3.4,.16);beam.rotation.x=.59;}
 box(platform!,light,0,3.28,0,2.65,.24,2.65);
 for(const x of [-1.22,1.22])box(platform!,wood,x,3.72,0,.14,.15,2.55);
 for(const z of [-1.22,1.22])box(platform!,wood,0,3.72,z,2.55,.15,.14);
 for(const x of [-1.1,1.1])for(const z of [-1.1,1.1])box(roof!,wood,x,4.07,z,.14,1.45,.14);
 for(const sign of [-1,1]){const r=box(roof!,0xb79a5f,sign*.76,4.77,0,1.74,.18,2.95);r.rotation.z=-sign*.47;}
 for(const x of [-.34,.34]){const rail=box(access!,wood,x,1.57,1.58,.1,3.3,.1);rail.rotation.x=-.15;}
 for(let i=0;i<10;i++)box(access!,light,0,.24+i*.3,1.78-i*.045,.76,.085,.12);
 box(access!,0x9e4c35,1.1,4.08,1.18,.64,.7,.07);
 const outline=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({color:0xe6cb7a,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));outline.rotation.x=-Math.PI/2;outline.position.y=.06;root.add(outline);
 const model={root,stages,outline};updateWatchtowerModel(model,b);return model;
}
export function updateWatchtowerModel(m:ReturnType<typeof createWatchtowerModel>,b:Building){m.stages.forEach((g,i)=>{g.visible=b.stage>i;});m.outline.visible=!constructionView(b).finished;}
