import * as THREE from 'three';
import {treeSpecies} from './vegetation.ts';
import {biomeAt,generateNature,riverCenter,terrainHeight,WORLD_SIZE,RIVER_HALF_WIDTH,type Biome} from '../world/terrain.ts';

const COLORS:Record<Biome,number>={agua:0x6b8970,orilla:0xc9b88c,pradera:0x829e52,bosque:0x57763e,montaña:0x96948a};

export function createLandscape(seed=42):THREE.Group{
 const group=new THREE.Group();
 group.name='Landscape';
 const geometry=new THREE.PlaneGeometry(WORLD_SIZE,WORLD_SIZE,144,144);
 geometry.rotateX(-Math.PI/2);
 const positions=geometry.getAttribute('position');
 const colors=new Float32Array(positions.count*3);
 const color=new THREE.Color(),sand=new THREE.Color(0xb6a17b),green=new THREE.Color(0x537537);
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i);
  positions.setY(i,terrainHeight(x,z));
  color.setHex(COLORS[biomeAt(x,z)]);
  const clearing=Math.max(0,Math.min(1,(8.5-Math.hypot(x,z))/1.5));
  const patch=.5+.5*Math.sin(x*.37+Math.cos(z*.33))*Math.cos(z*.29);if(biomeAt(x,z)==='pradera'||biomeAt(x,z)==='bosque')color.lerp(green,patch*.26);
  color.lerp(sand,clearing);
  color.multiplyScalar(.94+.09*(.5+.5*Math.sin(x*1.7+z*.8)*Math.cos(z*1.3)));
  color.toArray(colors,i*3);
 }
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const ground=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:1}));
 group.add(ground);
 const waterVertices:number[]=[],waterColors:number[]=[],indices:number[]=[];
 const deep=new THREE.Color(0x286f89),shallow=new THREE.Color(0x8ec0b0);
 for(let i=0;i<=192;i++){
  const z=i*.5-WORLD_SIZE/2,x=riverCenter(z);
  for(let j=0;j<=8;j++){const t=j/8;waterVertices.push(x+(t*2-1)*RIVER_HALF_WIDTH,-.16,z);const c=deep.clone().lerp(shallow,Math.pow(Math.abs(t*2-1),2)*.85);c.multiplyScalar(.94+.06*Math.sin(z*.8+j));waterColors.push(c.r,c.g,c.b);}
  if(i<192)for(let j=0;j<8;j++){const n=i*9+j;indices.push(n,n+9,n+1,n+1,n+9,n+10);}
 }
 const waterGeometry=new THREE.BufferGeometry();
 waterGeometry.setAttribute('position',new THREE.Float32BufferAttribute(waterVertices,3));waterGeometry.setAttribute('color',new THREE.Float32BufferAttribute(waterColors,3));
 waterGeometry.setIndex(indices);waterGeometry.computeVertexNormals();
 const water=new THREE.Mesh(waterGeometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.12,side:THREE.DoubleSide}));water.name='River';group.add(water);
 const ripples:number[]=[];for(let i=0;i<120;i++){const z=-46+i*.77,x=riverCenter(z)+Math.sin(i*2.399)*2.3,len=.25+.5*(.5+.5*Math.cos(i*1.8));ripples.push(x-len,-.145,z,x+len,-.145,z+.08);}
 const rippleGeo=new THREE.BufferGeometry();rippleGeo.setAttribute('position',new THREE.Float32BufferAttribute(ripples,3));const ripple=new THREE.LineSegments(rippleGeo,new THREE.LineBasicMaterial({color:0xb8e0dc,transparent:true,opacity:.30,depthWrite:false}));ripple.name='River glints';group.add(ripple);
 const nature=generateNature(seed),trees=nature.filter(p=>p.kind==='tree'),rocks=nature.filter(p=>p.kind==='rock');
 const meshes:THREE.InstancedMesh[]=[];const dummy=new THREE.Object3D(),tint=new THREE.Color();
 function batch(geometry:THREE.BufferGeometry,hex:number,count:number,foliage=false){const mesh=new THREE.InstancedMesh(geometry,new THREE.MeshStandardMaterial({color:hex,roughness:1,flatShading:!foliage,side:foliage?THREE.DoubleSide:THREE.FrontSide}),count);if(foliage)mesh.name='Seasonal foliage';meshes.push(mesh);return mesh;}
 const trunks=batch(new THREE.CylinderGeometry(.13,.24,2,7),0x795739,trees.length);
 const stones=batch(new THREE.DodecahedronGeometry(.62),0x96928a,rocks.length);
 const conifers=trees.filter(p=>treeSpecies(p)==='conifer'),broad=trees.filter(p=>treeSpecies(p)==='broadleaf'),palms=trees.filter(p=>treeSpecies(p)==='palm');
 const cones=batch(new THREE.ConeGeometry(1.12,2.6,8),0x436c3b,conifers.length*3,true);
 const canopy=batch(new THREE.IcosahedronGeometry(1,1),0x508342,broad.length*5,true);
 const palmGeometry=new THREE.BufferGeometry(),pv:number[]=[];
 for(let i=0;i<7;i++){const t=i/7,u=(i+1)/7;const y=(v:number)=>.45*Math.sin(v*Math.PI)-.55*v*v;const width=(v:number)=>.22*Math.sin(v*Math.PI);pv.push(t,y(t),-width(t),u,y(u),-width(u),u,y(u),width(u),t,y(t),-width(t),u,y(u),width(u),t,y(t),width(t));}
 palmGeometry.setAttribute('position',new THREE.Float32BufferAttribute(pv,3));palmGeometry.computeVertexNormals();const fronds=batch(palmGeometry,0x62943c,palms.length*9,true);
 function set(mesh:THREE.InstancedMesh,index:number,x:number,y:number,z:number,sx:number,sy:number,sz:number,rotation:number){dummy.position.set(x,y,z);dummy.rotation.set(0,rotation,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);tint.setScalar(.84+.15*(.5+.5*Math.sin(index*1.7)));mesh.setColorAt(index,tint);}
 trees.forEach((p,i)=>{const tall=treeSpecies(p)==='palm'?1.75:treeSpecies(p)==='broadleaf'?1.25:1;set(trunks,i,p.x,terrainHeight(p.x,p.z)+p.scale*tall,p.z,p.scale,p.scale*tall,p.scale,p.rotation);});
 conifers.forEach((p,i)=>{for(let j=0;j<3;j++){const s=p.scale*(1-j*.22);set(cones,i*3+j,p.x,terrainHeight(p.x,p.z)+p.scale*(2.05+j*.85),p.z,s,s,s,p.rotation+j*.3);}});
 broad.forEach((p,i)=>{for(let j=0;j<5;j++){const a=p.rotation+j*2.399,r=j===0?0:.65*p.scale;set(canopy,i*5+j,p.x+Math.cos(a)*r,terrainHeight(p.x,p.z)+p.scale*(2.65+(j===0?.55:0)),p.z+Math.sin(a)*r,p.scale*(j===0?1.2:.9),p.scale*.85,p.scale,p.rotation);}});
 palms.forEach((p,i)=>{for(let j=0;j<9;j++){set(fronds,i*9+j,p.x,terrainHeight(p.x,p.z)+p.scale*3.45,p.z,p.scale*(1.6+j%2*.35),p.scale,p.scale*1.5,p.rotation+j*Math.PI*2/9);}});
 rocks.forEach((p,i)=>{
  dummy.rotation.set(.12,p.rotation,.1);dummy.scale.setScalar(p.scale);
  dummy.position.set(p.x,terrainHeight(p.x,p.z)+p.scale*.3,p.z);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix);
 });
 for(const mesh of meshes){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);}
 return group;
}
