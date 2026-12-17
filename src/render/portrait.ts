import * as THREE from 'three';
import type {Villager} from '../simulation/world.ts';
import {lifeStage} from '../simulation/identity.ts';
import {animateFace,createPortraitFace,type FaceRig} from './villager.ts';
import type {Expression} from './expression.ts';
const SIZE=144;
// Reuse the world WebGL context. A tiny render target is read only while the detail panel is visible.
export class VillagerPortrait{
 private scene=new THREE.Scene();
 private camera=new THREE.PerspectiveCamera(34,1,.01,4);
 private target:THREE.WebGLRenderTarget|null=null;
 private face:FaceRig|null=null;
 private key='';
 private last=-Infinity;
 private pixels=new Uint8Array(SIZE*SIZE*4);
 private ctx:CanvasRenderingContext2D|null;
 private image:ImageData|null=null;
 constructor(private canvas:HTMLCanvasElement){
  canvas.width=SIZE;canvas.height=SIZE;this.ctx=canvas.getContext('2d');
  this.scene.background=new THREE.Color(0x394936);
  this.scene.add(new THREE.HemisphereLight(0xfff3dc,0x7d786a,2.1));
  const key=new THREE.DirectionalLight(0xffe0b7,2.3);key.position.set(-1,2,2);this.scene.add(key);
  const rim=new THREE.DirectionalLight(0xc5e4ff,1.1);rim.position.set(1,1,-1);this.scene.add(rim);
  this.camera.position.set(.12,.20,.77);this.camera.lookAt(0,.17,0);
 }
 private clearFace(){
  if(!this.face)return;
  const root=this.face.head;this.scene.remove(root);const geo=new Set<THREE.BufferGeometry>(),mat=new Set<THREE.Material>();
  root.traverse(o=>{if(o instanceof THREE.Mesh){geo.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])mat.add(m);}});
  for(const g of geo)g.dispose();for(const m of mat)m.dispose();this.face=null;
 }
 clear(){this.clearFace();this.key='';this.last=-Infinity;this.ctx?.clearRect(0,0,SIZE,SIZE);}
 render(renderer:THREE.WebGLRenderer,v:Villager,expression:Expression,time:number,now:number,interval=125){
  if(!this.ctx)return;
  const key=[v.id,lifeStage(v.ageYears),v.appearance.skin,v.appearance.hair,v.sex].join(':');
  if(key!==this.key){this.clearFace();this.face=createPortraitFace(v);this.scene.add(this.face.head);this.key=key;this.last=-Infinity;}
  if(now-this.last<interval||!this.face)return;this.last=now;
  this.target??=new THREE.WebGLRenderTarget(SIZE,SIZE,{depthBuffer:true,stencilBuffer:false});this.target.texture.colorSpace=THREE.SRGBColorSpace;
  animateFace(this.face,v,expression,time);this.face.head.rotation.y=.06*Math.sin(time*.8);
  const previous=renderer.getRenderTarget();
  try{renderer.setRenderTarget(this.target);renderer.render(this.scene,this.camera);renderer.readRenderTargetPixels(this.target,0,0,SIZE,SIZE,this.pixels);}
  finally{renderer.setRenderTarget(previous);}
  const image=this.image??=this.ctx.createImageData(SIZE,SIZE);
  for(let y=0;y<SIZE;y++)image.data.set(this.pixels.subarray((SIZE-y-1)*SIZE*4,(SIZE-y)*SIZE*4),y*SIZE*4);
  this.ctx.putImageData(image,0,0);
 }
}
