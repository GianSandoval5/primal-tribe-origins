import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {createWorld,step,jobs,type Job} from './simulation/world.ts';
import './style.css';
const world=createWorld();
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML='<main id="view"></main><header><strong>PRIMAL TRIBE: Origins</strong><span id="stats"></span><button id="pause">Pausar</button></header><aside><h2>Tribu fundadora</h2><p>Selecciona una profesión. Prototipo de simulación.</p><div id="people"></div></aside>';
const view=document.querySelector<HTMLElement>('#view')!;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xaecbd2);scene.fog=new THREE.Fog(0xaecbd2,65,140);
const camera=new THREE.PerspectiveCamera(50,1,.1,200);camera.position.set(26,25,30);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));view.append(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;controls.minDistance=7;controls.maxDistance=85;controls.maxPolarAngle=Math.PI/2-.08;
scene.add(new THREE.HemisphereLight(0xfff6d4,0x617452,2));
const sun=new THREE.DirectionalLight(0xffe3b1,2);sun.position.set(18,30,10);scene.add(sun);
function mesh(geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number,parent:THREE.Object3D=scene){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color}));m.position.set(x,y,z);parent.add(m);return m;}
mesh(new THREE.BoxGeometry(75,1,75),0x799657,0,-.5,0);
mesh(new THREE.BoxGeometry(9,.04,75),0x579caf,22,.025,0);
mesh(new THREE.CylinderGeometry(8,8,.04,32),0xb6a17b,0,.02,0);
for(let i=0;i<65;i++){const x=Math.sin(i*13.7)*34,z=Math.cos(i*8.3)*34;if(Math.hypot(x,z)<12||Math.abs(x-22)<6)continue;mesh(new THREE.CylinderGeometry(.16,.24,2,6),0x765038,x,1,z);mesh(new THREE.ConeGeometry(1.1,3,6),0x3d7544,x,2.9,z);}
for(let i=0;i<20;i++){const x=Math.sin(i*9.1)*17,z=Math.cos(i*5.9)*17;if(Math.abs(x-22)<6)continue;mesh(new THREE.DodecahedronGeometry(.5),0x8c8b79,x,.3,z);}
mesh(new THREE.CylinderGeometry(1,1,.2,10),0x66635a,0,.1,0);const fire=mesh(new THREE.ConeGeometry(.5,1.2,7),0xff8a36,0,.7,0);
const avatars=world.villagers.map((v,i)=>{const g=new THREE.Group();scene.add(g);g.position.set(Math.cos(i*Math.PI/4)*4,0,Math.sin(i*Math.PI/4)*4);mesh(new THREE.CapsuleGeometry(.25,.55,4,8),[0x976442,0x536d82,0x9c754e,0x8b5261][i%4]!,0,.66,0,g);mesh(new THREE.SphereGeometry(.23,8,6),0xc89462,0,1.25,0,g);return g;});
const people=document.querySelector<HTMLElement>('#people')!;
const labels=world.villagers.map(v=>{const row=document.createElement('div');row.className='person';const name=document.createElement('strong');name.textContent=v.name;const select=document.createElement('select');select.setAttribute('aria-label','Profesión de '+v.name);for(const job of jobs){const option=document.createElement('option');option.value=job;option.textContent=job;select.append(option);}select.value=v.job;select.addEventListener('change',()=>{v.job=select.value as Job;});const status=document.createElement('small');row.append(name,select,status);people.append(row);return status;});
let paused=false;const pause=document.querySelector<HTMLButtonElement>('#pause')!;pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Continuar':'Pausar';};
function resize(){const w=view.clientWidth,h=view.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(view);resize();
const stats=document.querySelector<HTMLElement>('#stats')!;
function hud(){stats.textContent='Habitantes: '+world.villagers.length+' · Alimento: '+world.food+' · Tiempo: '+world.tick;world.villagers.forEach((v,i)=>{labels[i]!.textContent=v.activity+' · Hambre '+v.hunger+' · Energía '+v.energy+' · Trabajo '+v.work;});}hud();
let last=performance.now(),acc=0,elapsed=0;
renderer.setAnimationLoop(now=>{const delta=Math.min((now-last)/1000,.25);last=now;if(!paused){acc+=delta;elapsed+=delta;while(acc>=1){step(world);acc-=1;hud();}avatars.forEach((g,i)=>{const v=world.villagers[i]!;const a=i*Math.PI/4+elapsed*.2;const radius=v.activity==='comer'?1.7:v.activity==='dormir'?7:4+(i%3)*2;const target=new THREE.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius);g.position.lerp(target,Math.min(1,delta*2));});fire.scale.y=1+Math.sin(elapsed*10)*.1;}controls.update();renderer.render(scene,camera);});
