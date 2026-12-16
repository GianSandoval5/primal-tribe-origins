import * as THREE from 'three';
import type {Pen} from '../simulation/pen.ts';
import type {Fauna} from '../simulation/fauna.ts';
import {terrainHeight} from '../world/terrain.ts';
import {penSlots} from './pen-view.ts';
import type {Point} from '../world/navigation.ts';
function box(g:THREE.Group,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);g.add(m);return m;
}
export function createPenModel(p:Pen){
 const root=new THREE.Group();root.position.set(p.center.x,terrainHeight(p.center.x,p.center.z),p.center.z);
 const wood=0x946944,rail=0xb18b58;
 // Short fence sections leave access gaps on each side; this is presentation, not a collision grid.
 for(const side of [-1,1])for(const offset of [-1,1]){
  for(const y of [.28,.65]){
   box(root,rail,offset*.99,y,side*1.48,1.02,.11,.11);
   box(root,rail,side*1.48,y,offset*.99,.11,.11,1.02);
  }
  for(const x of [offset*.48,offset*1.48]){
   box(root,wood,x,.48,side*1.48,.14,.96,.14);
   if(Math.abs(x)<1)box(root,wood,side*1.48,.48,x,.14,.96,.14);
  }
 }
 // Raised wooden feeding trough with an empty basin; feeding mechanics are deferred.
 const trough=new THREE.Group();trough.position.set(.64,.06,-.65);root.add(trough);
 for(const x of [-.29,.29])box(trough,wood,x,.11,0,.12,.22,.3);
 box(trough,rail,0,.23,0,.8,.12,.42);
 for(const z of [-.19,.19])box(trough,wood,0,.35,z,.8,.22,.07);
 for(const x of [-.37,.37])box(trough,wood,x,.35,0,.07,.22,.35);
 const markers=p.slots.map(s=>createMarker(root,p.center,s));
 return {root,markers};
}
function createMarker(root:THREE.Group,center:Point,s:Point){const m=new THREE.Mesh(new THREE.RingGeometry(.34,.4,20),new THREE.MeshBasicMaterial({color:0xa8ba86,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(s.x-center.x,terrainHeight(s.x,s.z)-root.position.y+.035,s.z-center.z);root.add(m);return m;}
export function updatePenModel(m:ReturnType<typeof createPenModel>,p:Pen,f:Fauna){
 while(m.markers.length<p.slots.length)m.markers.push(createMarker(m.root,p.center,p.slots[m.markers.length]!));
 const colors={free:0xa8ba86,reserved:0xe3bf65,occupied:0x65b887,blocked:0xb08770};
 for(const slot of penSlots(p,f))m.markers[slot.index]?.material.color.setHex(colors[slot.state]);
}
