import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {createWorld,jobs,type Job,type Villager} from './simulation/world.ts';
import './style.css';
import {createVillagerModel,animateVillager} from './render/villager.ts';
import {isSelectionTap} from './render/pose.ts';
import {assignJob} from './simulation/orders.ts';
import {lifeStage} from './simulation/identity.ts';
import {createLandscape} from './render/landscape.ts';
import {terrainHeight,WORLD_SIZE} from './world/terrain.ts';
import {createSpatialWorld,stepSpatial,displayPosition} from './simulation/spatial.ts';
const world=createWorld();
const spatial=createSpatialWorld(world);
function activityLabel(v:Villager):string {
 const a=spatial.agents.get(v.id);
 if(!a)return 'Sin destino';
 if(a.blocked)return 'Ruta bloqueada: '+v.activity;
 if(!a.executing)return 'En camino: '+v.activity;
 return v.activity;
}
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML='<main id="view"></main><header><strong>PRIMAL TRIBE: Origins</strong><span id="stats"></span><button id="reset-camera">Centrar aldea</button><button id="pause">Pausar</button></header><aside><h2>Tribu fundadora</h2><p>Toca a un habitante o selecciónalo de la lista.</p><section id="detail" aria-label="Habitante seleccionado" hidden><strong id="detail-name"></strong><p id="detail-status"></p><button id="follow" aria-pressed="false">Seguir con cámara</button><button id="clear-selection">Cerrar ficha</button></section><div id="people"></div></aside>';
const view=document.querySelector<HTMLElement>('#view')!;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xaecbd2);scene.fog=new THREE.Fog(0xaecbd2,65,140);
const camera=new THREE.PerspectiveCamera(50,1,.1,200);camera.position.set(26,25,30);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));view.append(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;controls.minDistance=7;controls.maxDistance=85;controls.maxPolarAngle=Math.PI/2-.12;controls.saveState();
const resetCamera=document.querySelector<HTMLButtonElement>('#reset-camera')!;resetCamera.onclick=()=>{setFollowing(false);controls.reset();};
scene.add(new THREE.HemisphereLight(0xfff6d4,0x617452,2));
const sun=new THREE.DirectionalLight(0xffe3b1,2);sun.position.set(18,30,10);scene.add(sun);
function mesh(geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number,parent:THREE.Object3D=scene){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color}));m.position.set(x,y,z);parent.add(m);return m;}
scene.add(createLandscape());
mesh(new THREE.CylinderGeometry(8,8,.04,32),0xb6a17b,0,.02,0);
mesh(new THREE.CylinderGeometry(1,1,.2,10),0x66635a,0,.1,0);const fire=mesh(new THREE.ConeGeometry(.5,1.2,7),0xff8a36,0,.7,0);
const avatars=world.villagers.map(v=>{
 const model=createVillagerModel(v);scene.add(model.root);
 const p=spatial.agents.get(v.id)!.position;
 model.root.position.set(p.x,terrainHeight(p.x,p.z),p.z);
 return model;
});
const people=document.querySelector<HTMLElement>('#people')!;
const detail=document.querySelector<HTMLElement>('#detail')!;
const detailName=document.querySelector<HTMLElement>('#detail-name')!;
const detailStatus=document.querySelector<HTMLElement>('#detail-status')!;
const followButton=document.querySelector<HTMLButtonElement>('#follow')!;
let selectedId:string|null=null,following=false;
function setFollowing(value:boolean){following=value;followButton.textContent=value?'Dejar de seguir':'Seguir con cámara';followButton.setAttribute('aria-pressed',String(value));}
function selectVillager(id:string|null){
 selectedId=id;setFollowing(false);
 avatars.forEach(m=>{m.ring.visible=m.root.userData.villagerId===id;});
 labels.forEach(l=>{const active=l.id===id;l.row.classList.toggle('selected',active);l.name.setAttribute('aria-pressed',String(active));});
 updateDetail();
}
function updateDetail(){
 const v=world.villagers.find(v=>v.id===selectedId);detail.hidden=!v;
 if(!v)return;
 detailName.textContent=v.name+' · '+v.ageYears+' años';
 detailStatus.textContent=v.sex+' · '+lifeStage(v.ageYears)+' · '+v.job+' · '+activityLabel(v)+' · Hambre '+v.hunger+' · Energía '+v.energy;
}
const labels=world.villagers.map(v=>{
 const row=document.createElement('div');row.className='person';
 const name=document.createElement('button');name.type='button';name.className='person-name';name.textContent=v.name+' · '+v.ageYears+' años';name.setAttribute('aria-pressed','false');name.onclick=()=>selectVillager(v.id);
 const select=document.createElement('select');select.setAttribute('aria-label','Profesión de '+v.name);
 for(const job of jobs){const option=document.createElement('option');option.value=job;option.textContent=job;select.append(option);}
 select.value=v.job;select.addEventListener('change',()=>{assignJob(world,[v.id],select.value as Job);select.value=v.job;updateDetail();});
 const status=document.createElement('small');row.append(name,select,status);people.append(row);
 return {id:v.id,row,name,status};
});
followButton.onclick=()=>setFollowing(!following);
document.querySelector<HTMLButtonElement>('#clear-selection')!.onclick=()=>selectVillager(null);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const activePointers=new Set<number>();let tap:{id:number;x:number;y:number}|null=null;
renderer.domElement.addEventListener('pointerdown',e=>{
 activePointers.add(e.pointerId);
 tap=activePointers.size===1&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
});
renderer.domElement.addEventListener('pointermove',e=>{if(tap?.id===e.pointerId&&!isSelectionTap(e.clientX-tap.x,e.clientY-tap.y))tap=null;});
renderer.domElement.addEventListener('pointercancel',e=>{activePointers.delete(e.pointerId);tap=null;});
renderer.domElement.addEventListener('lostpointercapture',e=>{activePointers.delete(e.pointerId);if(tap?.id===e.pointerId)tap=null;});
renderer.domElement.addEventListener('pointerup',e=>{
 activePointers.delete(e.pointerId);const candidate=tap;tap=null;
 if(!candidate||candidate.id!==e.pointerId||!isSelectionTap(e.clientX-candidate.x,e.clientY-candidate.y))return;
 const rect=renderer.domElement.getBoundingClientRect();
 pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
 raycaster.setFromCamera(pointer,camera);
 const hits=raycaster.intersectObjects(avatars.map(m=>m.body),true);
 let node:THREE.Object3D|null=hits[0]?.object??null;
 while(node&&!node.userData.villagerId)node=node.parent;
 selectVillager(node?.userData.villagerId??null);
});
let paused=false;const pause=document.querySelector<HTMLButtonElement>('#pause')!;pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Continuar':'Pausar';};
function resize(){const w=view.clientWidth,h=view.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(view);resize();
const stats=document.querySelector<HTMLElement>('#stats')!;
function hud(){stats.textContent='Habitantes: '+world.villagers.length+' · Alimento: '+world.food+' · Tiempo: '+world.tick;world.villagers.forEach((v,i)=>{labels[i]!.status.textContent=activityLabel(v)+' · Hambre '+v.hunger+' · Energía '+v.energy+' · Trabajo '+v.work;});updateDetail();}hud();
let last=performance.now(),acc=0,elapsed=0;
renderer.setAnimationLoop(now=>{const delta=Math.min((now-last)/1000,.25);last=now;if(!paused){acc+=delta;elapsed+=delta;while(acc>=1){stepSpatial(world,spatial);acc-=1;hud();}avatars.forEach((m,i)=>{
 const v=world.villagers[i]!,g=m.root,a=spatial.agents.get(v.id)!;
 const p=displayPosition(a,acc);
 const dx=a.position.x-a.previous.x,dz=a.position.z-a.previous.z;
 const moving=dx!==0||dz!==0;
 g.position.set(p.x,terrainHeight(p.x,p.z),p.z);
 if(moving)g.rotation.y=Math.atan2(dx,dz);
 else if(a.executing&&v.activity==='comer')g.rotation.y=Math.atan2(-p.x,-p.z);
 animateVillager(m,a.executing?v:{...v,activity:'descansar'},moving,elapsed+i*.25);
});fire.scale.y=1+Math.sin(elapsed*10)*.1;}if(following){const m=avatars.find(a=>a.root.userData.villagerId===selectedId);if(m){const shift=m.root.position.clone().add(new THREE.Vector3(0,.8,0)).sub(controls.target);shift.multiplyScalar(Math.min(1,delta*5));controls.target.add(shift);camera.position.add(shift);}}controls.update();const half=WORLD_SIZE/2;const dx=Math.max(-half,Math.min(half,controls.target.x))-controls.target.x;const dz=Math.max(-half,Math.min(half,controls.target.z))-controls.target.z;if(dx||dz){controls.target.x+=dx;controls.target.z+=dz;camera.position.x+=dx;camera.position.z+=dz;}renderer.render(scene,camera);});
