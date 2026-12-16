import * as THREE from 'three';
import {environmentAt,environmentLabel,type Season} from '../simulation/environment.ts';
import {ambientView,foliageColor,rainCount,rainDrop} from './environment-view.ts';
import {terrainHeight} from '../world/terrain.ts';

export function createEnvironmentScene(scene:THREE.Scene,sun:THREE.DirectionalLight,landscape:THREE.Group,hearth:THREE.Vector3|null){
 const hemisphere=scene.children.find((o):o is THREE.HemisphereLight=>o instanceof THREE.HemisphereLight);
 const sky=new THREE.Color(),night=new THREE.Color(0x14223b),day=new THREE.Color(0xaecbd2),dusk=new THREE.Color(0xdf9877),storm=new THREE.Color(0x586b7a),sunDay=new THREE.Color(0xffe4bc),sunNight=new THREE.Color(0x91b4ef),white=new THREE.Color(0xffffff);
 scene.background=sky;
 const fog=new THREE.Fog(day,65,140);scene.fog=fog;
 const campLight=new THREE.PointLight(0xffa04d,0,13,2);campLight.position.set(0,1.2,0);scene.add(campLight);
 const kitchenLight=hearth?new THREE.PointLight(0xffb05b,0,10,2):null;
 if(kitchenLight&&hearth){kitchenLight.position.copy(hearth);scene.add(kitchenLight);}
 const cloudGeo=new THREE.IcosahedronGeometry(1,1);
 const cloudMat=new THREE.MeshBasicMaterial({color:0xd7e1e8,transparent:true,depthWrite:false,opacity:.4});
 const cloudRoot=new THREE.Group(),clouds:THREE.Group[]=[];
 for(let i=0;i<12;i++){
  const group=new THREE.Group();cloudRoot.add(group);clouds.push(group);
  for(let j=0;j<4;j++){
   const puff=new THREE.Mesh(cloudGeo,cloudMat);puff.position.set(j*3.1-4.7,Math.sin(i+j)*.8,Math.cos(j)*2);puff.scale.set(4.8,1.8+j%2*.6,3.7);group.add(puff);
  }
 }
 scene.add(cloudRoot);
 const maxRain=rainCount(false),positions=new Float32Array(maxRain*6);
 const attribute=new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage);
 const rainGeometry=new THREE.BufferGeometry();rainGeometry.setAttribute('position',attribute);
 const rainMat=new THREE.LineBasicMaterial({color:0xc3def1,transparent:true,opacity:0,depthWrite:false});
 const drops=new THREE.LineSegments(rainGeometry,rainMat);drops.frustumCulled=false;scene.add(drops);
 const starPositions=new Float32Array(180*3);
 for(let i=0;i<180;i++){const az=i*2.399963,rad=30+(i%17)*3;starPositions.set([Math.cos(az)*rad,42+(i%11)*3,Math.sin(az)*rad],i*3);}
 const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(starPositions,3));
 const starMat=new THREE.PointsMaterial({color:0xdce8ff,size:.22,transparent:true,depthWrite:false,opacity:0});
 const stars=new THREE.Points(starGeo,starMat);scene.add(stars);
 const foliage:Array<{material:THREE.MeshStandardMaterial;base:THREE.Color}>=[];
 landscape.traverse(o=>{if(o instanceof THREE.InstancedMesh&&o.name==='Seasonal foliage'&&o.material instanceof THREE.MeshStandardMaterial)foliage.push({material:o.material,base:o.material.color.clone()});});
 const tint=new THREE.Color(),cloudDay=new THREE.Color(0xe4edf3),cloudStorm=new THREE.Color(0x596370);
 const drop={x:0,y:0,z:0,endX:0,endY:0,endZ:0};
 let previousSeason:Season|null=null,previousLabel='';
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 return {update(tick:number,fraction:number,target:THREE.Vector3,mobile:boolean,label:HTMLElement){
  const e=environmentAt(tick,fraction),v=ambientView(e,reducedMotion.matches),time=tick+fraction;
  sky.copy(night).lerp(day,e.daylight).lerp(dusk,e.twilight*.36).lerp(storm,e.cloud*.47).lerp(white,v.flash*.12);
  fog.color.copy(sky);fog.near=v.fogNear;fog.far=v.fogFar;
  sun.color.copy(sunNight).lerp(sunDay,e.daylight);sun.intensity=v.sunIntensity;
  if(hemisphere)hemisphere.intensity=v.hemisphereIntensity;
  const sx=Math.round(target.x/2)*2,sz=Math.round(target.z/2)*2;
  sun.target.position.set(sx,0,sz);sun.position.set(sx+v.sunOffset[0],v.sunOffset[1],sz+v.sunOffset[2]);
  campLight.intensity=v.fireIntensity*(1+.05*Math.sin(time*8));if(kitchenLight)kitchenLight.intensity=v.fireIntensity*.7;
  cloudMat.color.copy(cloudDay).lerp(cloudStorm,e.cloud*.86).multiplyScalar(.35+.65*e.daylight);cloudMat.opacity=v.cloudOpacity;
  clouds.forEach((g,i)=>{const drift=time*.22*(.3+e.wind),x=((i*23.7+drift+80)%160+160)%160-80,z=((i*37.1+80)%160+160)%160-80;g.position.set(x,19+i%3*4,z);g.visible=i<Math.ceil(3+e.cloud*9);});
  drops.visible=e.rain>.015;rainMat.opacity=v.rainOpacity;const count=rainCount(mobile);
  if(drops.visible){for(let i=0;i<count;i++){rainDrop(i,time,e,target.x,target.z,drop);const k=i*6;positions[k]=drop.x;positions[k+1]=drop.y;positions[k+2]=drop.z;positions[k+3]=drop.endX;positions[k+4]=drop.endY;positions[k+5]=drop.endZ;}rainGeometry.setDrawRange(0,count*2);attribute.needsUpdate=true;}
  stars.visible=v.starOpacity>.02;starMat.opacity=v.starOpacity;
  if(previousSeason!==e.season){previousSeason=e.season;tint.setHex(foliageColor(e.season));for(const f of foliage)f.material.color.copy(f.base).multiply(tint);}
  const text=environmentLabel(e);if(text!==previousLabel){label.textContent=text;previousLabel=text;}
 }};
}
