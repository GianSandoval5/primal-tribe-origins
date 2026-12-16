import * as THREE from 'three';
import {biomeAt,generateNature,riverCenter,terrainHeight,WORLD_SIZE,RIVER_HALF_WIDTH,type Biome} from '../world/terrain.ts';

const COLORS:Record<Biome,number>={agua:0x777958,orilla:0xc6b68b,pradera:0x91a965,bosque:0x617e4d,montaña:0x96948a};

export function createLandscape(seed=42):THREE.Group{
 const group=new THREE.Group();
 group.name='Landscape';
 const geometry=new THREE.PlaneGeometry(WORLD_SIZE,WORLD_SIZE,96,96);
 geometry.rotateX(-Math.PI/2);
 const positions=geometry.getAttribute('position');
 const colors=new Float32Array(positions.count*3);
 const color=new THREE.Color();
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i);
  positions.setY(i,terrainHeight(x,z));
  color.setHex(COLORS[biomeAt(x,z)]);
  const clearing=Math.max(0,Math.min(1,(8.5-Math.hypot(x,z))/1.5));
  color.lerp(new THREE.Color(0xb6a17b),clearing);
  color.multiplyScalar(.94+.09*(.5+.5*Math.sin(x*1.7+z*.8)*Math.cos(z*1.3)));
  color.toArray(colors,i*3);
 }
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const ground=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));
 group.add(ground);
 const waterVertices:number[]=[],indices:number[]=[];
 for(let i=0;i<=96;i++){
  const z=i-WORLD_SIZE/2,x=riverCenter(z);
  waterVertices.push(x-RIVER_HALF_WIDTH,-.16,z,x+RIVER_HALF_WIDTH,-.16,z);
  if(i<96){const n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3);}
 }
 const waterGeometry=new THREE.BufferGeometry();
 waterGeometry.setAttribute('position',new THREE.Float32BufferAttribute(waterVertices,3));
 waterGeometry.setIndex(indices);waterGeometry.computeVertexNormals();
 group.add(new THREE.Mesh(waterGeometry,new THREE.MeshStandardMaterial({color:0x4c9cb1,roughness:.35,metalness:.1,side:THREE.DoubleSide})));
 const nature=generateNature(seed),trees=nature.filter(p=>p.kind==='tree'),rocks=nature.filter(p=>p.kind==='rock');
 const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.24,2,6),new THREE.MeshStandardMaterial({color:0x77553b}),trees.length);
 const crowns=new THREE.InstancedMesh(new THREE.ConeGeometry(1.15,3.1,7),new THREE.MeshStandardMaterial({color:0x3c7049,flatShading:true}),trees.length);
 const upperCrowns=new THREE.InstancedMesh(new THREE.ConeGeometry(.8,2.2,7),new THREE.MeshStandardMaterial({color:0x476f43,flatShading:true}),trees.length);
 const stones=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.62),new THREE.MeshStandardMaterial({color:0x96928a,flatShading:true}),rocks.length);
 crowns.name=upperCrowns.name='Seasonal foliage';
 const dummy=new THREE.Object3D();
 trees.forEach((p,i)=>{
  const y=terrainHeight(p.x,p.z);
  dummy.rotation.set(0,p.rotation,0);dummy.scale.setScalar(p.scale);
  dummy.position.set(p.x,y+p.scale,p.z);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
  dummy.position.y=y+p.scale*2.5;dummy.updateMatrix();crowns.setMatrixAt(i,dummy.matrix);
  dummy.position.y=y+p.scale*3.65;dummy.updateMatrix();upperCrowns.setMatrixAt(i,dummy.matrix);
 });
 rocks.forEach((p,i)=>{
  dummy.rotation.set(.12,p.rotation,.1);dummy.scale.setScalar(p.scale);
  dummy.position.set(p.x,terrainHeight(p.x,p.z)+p.scale*.3,p.z);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix);
 });
 for(const mesh of [trunks,crowns,upperCrowns,stones]){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);}
 return group;
}
