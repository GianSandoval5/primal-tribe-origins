import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import type {Building} from '../simulation/construction.ts';
import {buildingDimensions,builtExpansionLevel,localExpansionCells} from '../simulation/footprint.ts';
import {clubLocalSlots} from '../simulation/nightclub.ts';
export function createNightclubModel(b:Building){
 const root=new THREE.Group();root.name='Discoteca tribal';root.position.set(b.center.x,terrainHeight(b.center.x,b.center.z),b.center.z);root.rotation.y=b.rotation*Math.PI/2;
 const stages=Array.from({length:6},()=>{const g=new THREE.Group();root.add(g);return g;});
 const lights:THREE.MeshStandardMaterial[]=[],water:THREE.MeshStandardMaterial[]=[],records:THREE.Mesh[]=[];
 function box(stage:number,hex:number,x:number,y:number,z:number,w:number,h:number,d:number){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:hex,roughness:.8}));mesh.position.set(x,y,z);stages[stage]!.add(mesh);return mesh;}
 const dim=buildingDimensions(b.kind,builtExpansionLevel(b)),cx=(dim.minX+dim.maxX)/2,cz=(dim.minZ+dim.maxZ)/2,width=dim.maxX-dim.minX+1,depth=dim.maxZ-dim.minZ+1;
 for(const x of [dim.minX-.4,dim.maxX+.4])for(const z of [dim.minZ-.4,1.4]){box(0,0xba9864,x,.12,z,.12,.24,.12);box(2,0x6b4933,x,1.02,z,.16,1.8,.16);}
 box(1,0x877153,cx,.10,cz,width,.20,depth);
 for(const x of [dim.minX-.42,dim.maxX+.42])box(3,0x8a6445,x,.35,cz,.12,.42,depth);
 box(3,0x8a6445,cx,.35,dim.minZ-.42,width,.42,.12);
 box(4,0x9d8051,cx,1.92,dim.minZ-.38,width,.16,.45);
 for(const x of [dim.minX-.3,dim.maxX+.3])for(const z of [dim.minZ-.30,1.30]){
  const lamp=box(5,0x6b7395,x,1.73,z,.25,.19,.25);const mat=lamp.material as THREE.MeshStandardMaterial;mat.emissive.setHex(0x7251aa);lights.push(mat);
 }
 for(const slot of clubLocalSlots(b)){
  const {x,z}=slot.point;
  if(slot.kind==='dance'){
   const tile=box(5,0x916f52,x,.22,z,.89,.045,.89);const mat=tile.material as THREE.MeshStandardMaterial;mat.emissive.setHex(0x513379);lights.push(mat);
  }else{
   box(5,0xc2b196,x,.25,z,.98,.10,.98);const surface=box(5,0x3198aa,x,.30,z,.85,.03,.85);const mat=surface.material as THREE.MeshStandardMaterial;mat.roughness=.22;mat.metalness=.12;water.push(mat);
  }
 }
 box(5,0x714f39,0,.58,-.38,.88,.62,.38);box(5,0x3a3530,0,.92,-.38,.92,.08,.43);
 for(const x of [-.23,.23]){const disc=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.035,16),new THREE.MeshStandardMaterial({color:0x28262c}));disc.position.set(x,.98,-.38);stages[5]!.add(disc);records.push(disc);box(5,0xc8a56e,x,.999,-.38,.045,.02,.045);}
 for(const x of [-.80,.80]){box(5,0x3d332b,x,.68,-.60,.32,.91,.30);box(5,0x5f6667,x,.72,-.435,.20,.28,.02);}
 const reserved=new THREE.Group();root.add(reserved);
 if(b.previousFootprint){const completedLevel=builtExpansionLevel(b),old=localExpansionCells(b,completedLevel);for(const p of localExpansionCells(b,b.upgrade??b.level)){if(old.some(q=>q.x===p.x&&q.z===p.z))continue;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(.96,.96),new THREE.MeshBasicMaterial({color:0xd8be7c,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false}));mesh.rotation.x=-Math.PI/2;mesh.position.set(p.x,.045,p.z);reserved.add(mesh);}}
 const model={root,stages,lights,water,records,reserved};updateNightclubModel(model,b);return model;
}
export function updateNightclubModel(m:ReturnType<typeof createNightclubModel>,b:Building){m.stages.forEach((g,i)=>g.visible=b.stage>i);m.reserved.visible=!!b.previousFootprint;}
export function animateNightclub(m:ReturnType<typeof createNightclubModel>,time:number,active:boolean,reduced=false){
 m.lights.forEach((mat,i)=>{mat.emissive.setHSL((i*.14+(active&&!reduced?time*.08:0))%1,.55,.36);mat.emissiveIntensity=active?.9:0;});
 m.water.forEach((mat,i)=>mat.color.setHSL(.53,.46,.42+(reduced?0:.025*Math.sin(time*2+i))));
 if(active&&!reduced)for(const disc of m.records)disc.rotation.y=time*2;
}
