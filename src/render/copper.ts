import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import type {CopperWorks} from '../simulation/copper.ts';
export function createCopperModel(c:CopperWorks){
 const root=new THREE.Group(),vein=new THREE.Group(),furnace=new THREE.Group();root.add(vein,furnace);
 vein.position.set(c.vein.x,terrainHeight(c.vein.x,c.vein.z),c.vein.z);
 furnace.position.set(c.furnace.x,terrainHeight(c.furnace.x,c.furnace.z),c.furnace.z);
 function part(g:THREE.Group,geometry:THREE.BufferGeometry,color:number,x:number,y:number,z:number){const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);g.add(m);return m;}
 const rocks=new THREE.Group();vein.add(rocks);for(let i=0;i<5;i++){const x=Math.cos(i*1.256)*.46,z=Math.sin(i*1.256)*.46;part(rocks,new THREE.DodecahedronGeometry(.25),0x777b6d,x,.22,z);part(rocks,new THREE.DodecahedronGeometry(.11),0x4b9a83,x,.39,z);}
 part(furnace,new THREE.CylinderGeometry(.44,.65,.87,10),0xa77959,0,.44,0);
 part(furnace,new THREE.CylinderGeometry(.23,.31,.42,8),0x956b4b,0,1.03,0);
 part(furnace,new THREE.BoxGeometry(.30,.23,.08),0x332b23,0,.27,.58);
 const fire=part(furnace,new THREE.ConeGeometry(.17,.28,6),0xe88b32,0,.28,.64);fire.visible=false;
 return {root,rocks,fire,tinRocks:undefined as THREE.Group|undefined,ironRocks:undefined as THREE.Group|undefined};
}
export function updateCopperModel(m:ReturnType<typeof createCopperModel>,c:CopperWorks){m.rocks.children.forEach((part,i)=>{part.visible=i<Math.ceil(c.remaining/48*10);});m.fire.visible=c.progress>0||(c.bronzeProgress??0)>0||(c.ironProgress??0)>0;if(c.tin&&!m.tinRocks){const group=new THREE.Group();group.position.set(c.tin.position.x,terrainHeight(c.tin.position.x,c.tin.position.z),c.tin.position.z);for(let i=0;i<8;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.16+(i%2)*.08),new THREE.MeshStandardMaterial({color:i%2?0xaab6c1:0x646c75,flatShading:true}));rock.position.set(Math.cos(i*Math.PI/4)*.48,.21,Math.sin(i*Math.PI/4)*.48);rock.castShadow=true;rock.receiveShadow=true;group.add(rock);}m.root.add(group);m.tinRocks=group;}if(c.tin&&m.tinRocks)m.tinRocks.children.forEach((rock,i)=>{rock.visible=i<Math.ceil(c.tin!.remaining/32*8);});if(c.iron&&!m.ironRocks){const group=new THREE.Group();group.position.set(c.iron.position.x,terrainHeight(c.iron.position.x,c.iron.position.z),c.iron.position.z);for(let i=0;i<10;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.16+(i%2)*.10),new THREE.MeshStandardMaterial({color:i%2?0x7c5141:0x434b52,flatShading:true}));rock.position.set(Math.cos(i*Math.PI/5)*.48,.22,Math.sin(i*Math.PI/5)*.48);rock.castShadow=true;rock.receiveShadow=true;group.add(rock);}m.root.add(group);m.ironRocks=group;}if(c.iron&&m.ironRocks)m.ironRocks.children.forEach((rock,i)=>{rock.visible=i<Math.ceil(c.iron!.remaining/40*10);});}
