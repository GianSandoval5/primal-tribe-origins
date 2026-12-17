import * as THREE from 'three';
import type {Building} from '../simulation/construction.ts';
import type {ChiefLeisure} from '../simulation/chief-residence.ts';
import {completed} from '../simulation/construction.ts';
import {roofVisible} from './construction-view.ts';
const colors={wood:0x795033,light:0xb38b57,dark:0x4d3428,stone:0x89877d,plaster:0xab835c,thatch:0xb18a46,cloth:0xa24b32,gold:0xe1bd75};
export interface ChiefVisual {upperWalls:THREE.Group;upperPosts:THREE.Group;roof:THREE.Group;finish:THREE.Group;rocker:THREE.Group;hammock:THREE.Group;water:THREE.Mesh;waves:THREE.Mesh[];flames:THREE.Mesh[];light:THREE.PointLight;opened:boolean;occupied:boolean;finished:boolean;hasRoof:boolean}
function part(g:THREE.Group,geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number,extra:THREE.MeshStandardMaterialParameters={}){
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.9,...extra}));m.position.set(x,y,z);g.add(m);return m;
}
const box=(g:THREE.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>part(g,new THREE.BoxGeometry(w,h,d),c,x,y,z);
function group(parent:THREE.Group,name:string,x=0,y=0,z=0){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;}
function clear(g:THREE.Group){g.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const mat of Array.isArray(o.material)?o.material:[o.material])mat.dispose();}});g.clear();}
function log(g:THREE.Group,x:number,y:number,z:number,r:number,h:number,c=colors.wood){return part(g,new THREE.CylinderGeometry(r*.88,r,h,7),c,x,y,z);}
function weave(g:THREE.Group,x:number,y:number,z:number,width:number,depth:number){
 box(g,0xa56a42,x,y,z,width,.025,depth);
 for(let i=0;i<7;i++)box(g,i%2?colors.gold:0x68432e,x-width/2+(i+.5)*width/7,y+.015,z,width/13,.012,depth*.91);
}
export function createChiefVisual(stages:THREE.Group[]):ChiefVisual{
 const [,base,posts,walls,roof,finish]=stages as [THREE.Group,THREE.Group,THREE.Group,THREE.Group,THREE.Group,THREE.Group];
 // Preserve the same 3 x 3 simulation footprint, floor height and door direction.
 for(const g of [base,posts,walls,roof])clear(g);
 base.name='stone foundation and plank floor';box(base,colors.stone,0,.10,0,2.84,.20,2.84);
 for(let i=0;i<11;i++)box(base,i%2?0xa77c4e:0xb28a59,-1.25+i*.25,.22,0,.242,.055,2.68);
 for(const side of [-1,1])for(let i=0;i<7;i++){
  const z=-1.23+i*.41;box(base,i%2?0x969287:0x74766d,side*1.39,.13,z,.15,.22,.37);
  box(base,i%2?0x74766d:0x969287,z,.13,side*1.39,.37,.22,.15);
 }
 const upperPosts=group(posts,'upper posts'),upperWalls=group(walls,'upper walls');
 for(const x of [-1.26,1.26])for(const z of [-1.26,1.26]){
  log(posts,x,.53,z,.105,.60);log(upperPosts,x,1.42,z,.105,1.18);
  for(const y of [.38,.65])log(posts,x,y,z,.119,.045,colors.gold);
 }
 function wallSegment(x:number,z:number,w:number,d:number){
  box(walls,colors.stone,x,.40,z,w,.32,d);
  box(walls,colors.wood,x,.57,z,w,.075,d+.015);
  box(upperWalls,colors.plaster,x,1.28,z,w,1.34,d);
  box(upperWalls,colors.dark,x,1.97,z,w,.12,d+.02);
  const alongX=w>d;
  for(let n=0;n<Math.floor((alongX?w:d)/.22);n++){
   const offset=(n+.5)*.22-(alongX?w:d)/2;
   box(upperWalls,colors.light,x+(alongX?offset:0),1.25,z+(alongX?0:offset),alongX?.045:d+.018,1.26,alongX?d+.018:.045);
  }
 }
 for(const x of [-1.28,1.28])wallSegment(x,0,.12,2.45);
 wallSegment(0,-1.28,2.45,.12);
 for(const x of [-.96,.96])wallSegment(x,1.28,.57,.12);
 box(upperWalls,colors.dark,0,1.98,1.28,2.55,.17,.18);
 // Stepped thatch courses, ridge beam and layered eaves.
 for(const side of [-1,1]){
  const panel=group(roof,'woven thatch roof',side*.79,2.55,0);panel.rotation.z=-side*.53;
  box(panel,colors.dark,0,-.07,0,1.85,.13,2.98);
  for(let i=0;i<7;i++)box(panel,i%2?colors.thatch:0xc29c57,-.78+i*.26,.045,0,.30,.16,2.98);
  for(let i=0;i<8;i++)box(panel,0x967139,0,.14,-1.32+i*.37,1.83,.032,.038);
 }
 box(roof,colors.wood,0,3.08,0,.19,.19,3.02);
 for(const z of [-1.35,1.35]){const shape=new THREE.Shape();shape.moveTo(-1.32,1.98);shape.lineTo(1.32,1.98);shape.lineTo(0,3.04);shape.closePath();part(roof,new THREE.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:false}),colors.plaster,0,0,z);}
 // Furniture sits on the existing leisure goal cells; center remains the bed.
 const suite=group(finish,'chief private interior');
 weave(suite,0,.263,.72,.68,.82);
 box(suite,colors.cloth,0,.48,-.18,.77,.055,1.15);
 for(const x of [-.31,.31])box(suite,colors.gold,x,.515,-.18,.035,.012,1.12);
 const chest=group(suite,'storage chest',.01,0,-1.16);
 box(chest,colors.dark,0,.42,0,.62,.29,.31);box(chest,colors.light,0,.58,0,.65,.09,.34);box(chest,colors.gold,0,.47,.17,.085,.085,.025);
 const rocker=group(suite,'rocking chair',.98,.24,0);
 box(rocker,colors.wood,0,.26,0,.44,.07,.44);box(rocker,colors.cloth,0,.31,0,.39,.065,.36);
 for(const x of [-.2,.2]){log(rocker,x,.26,-.19,.026,.49);log(rocker,x,.17,.17,.026,.29);box(rocker,colors.wood,x,.46,0,.065,.055,.46);const runner=part(rocker,new THREE.TorusGeometry(.32,.034,5,12,Math.PI*.74),colors.dark,x,.27,0);runner.rotation.set(0,Math.PI/2,Math.PI*1.13);}
 for(let i=0;i<4;i++)box(rocker,colors.light,-.15+i*.10,.55,-.20,.07,.43,.045);
 const hammockFrame=group(suite,'hammock posts',-1,0,0);
 for(const z of [-.80,.80]){log(hammockFrame,0,.75,z,.054,1.02);log(hammockFrame,0,1.10,z,.071,.06,colors.gold);}
 const hammock=group(hammockFrame,'woven hammock',0,.52,0);
 for(let i=0;i<9;i++){const z=(i-4)*.16;const slat=box(hammock,i%2?0xc9a66c:0xe2c88b,0,.38*z*z,z,.43,.048,.18);slat.rotation.x=z*.58;}
 const pool=group(suite,'private stone pool',.98,0,-.98);
 box(pool,0x5f736b,0,.28,0,.73,.13,.73);
 for(const z of [-.36,.36])box(pool,colors.stone,0,.40,z,.84,.32,.105);
 for(const x of [-.36,.36])box(pool,colors.stone,x,.40,0,.105,.32,.64);
 const water=part(pool,new THREE.PlaneGeometry(.61,.61),0x369f9e,0,.49,0,{roughness:.24,metalness:.15});water.rotation.x=-Math.PI/2;
 const waves:THREE.Mesh[]=[];
 for(let i=0;i<3;i++){const ripple=part(pool,new THREE.RingGeometry(.10,.115,20),0xa3e4dd,0,.496+i*.001,0,{transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide});ripple.rotation.x=-Math.PI/2;waves.push(ripple);}
 const brazier=group(suite,'private hearth',-1,0,.98);
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;part(brazier,new THREE.DodecahedronGeometry(.088),colors.stone,Math.cos(a)*.20,.32,Math.sin(a)*.20);}
 for(const a of [-.65,.65]){const stick=box(brazier,colors.dark,0,.35,0,.065,.065,.33);stick.rotation.y=a;}
 const flames=[part(brazier,new THREE.ConeGeometry(.14,.34,7),0xf0a343,0,.53,0,{emissive:0xde581a,emissiveIntensity:1}),part(brazier,new THREE.ConeGeometry(.075,.23,6),0xffdc75,.045,.50,.01,{emissive:0xffad32,emissiveIntensity:.9})];
 const light=new THREE.PointLight(0xffae62,0,5,2);light.position.set(-.8,1.05,.8);suite.add(light);
 // Low decorations remain readable in the cutaway.
 for(const side of [-1,1]){const pot=part(suite,new THREE.SphereGeometry(.13,10,7),side<0?0xb16a43:0x9b7959,side*1.13,.38,1.04);pot.scale.y=1.12;}
 const emblem=group(upperPosts,'chief carved entry emblem',-.97,1.56,1.38);
 box(emblem,colors.cloth,0,0,0,.38,.66,.045);
 const mark=part(emblem,new THREE.OctahedronGeometry(.135),colors.gold,0,.04,.055);mark.scale.y=1.4;
 return {upperWalls,upperPosts,roof,finish,rocker,hammock,water,waves,flames,light,opened:false,occupied:false,finished:false,hasRoof:false};
}
export function chiefCutaway(elevation:number,opened:boolean,occupied:boolean,selected=false){return opened||occupied||selected||elevation>=.60;}
export function updateChiefConstruction(model:ChiefVisual,b:Building,opened:boolean,occupied:boolean){
 model.opened=opened;model.occupied=occupied;model.finished=completed(b);model.hasRoof=roofVisible(b,false,false);
 updateChiefCutaway(model,0,false);
}
export function updateChiefCutaway(model:ChiefVisual,elevation:number,selected:boolean){
 const cut=model.finished&&chiefCutaway(elevation,model.opened,model.occupied,selected);
 model.roof.visible=model.hasRoof&&!cut;model.upperPosts.visible=!cut;model.upperWalls.visible=!cut;
}
export function animateChiefVisual(model:ChiefVisual,time:number,daylight:number,activity?:ChiefLeisure|null){
 if(!model.finished){model.light.intensity=0;return;}
 model.rocker.rotation.x=activity==='rocking'?Math.sin(time*2.2)*.09:0;
 model.hammock.rotation.z=activity==='hammock'?Math.sin(time*1.7)*.10:0;
 model.flames.forEach((f,i)=>{f.scale.y=1+.14*Math.sin(time*8+i*2);});
 model.light.intensity=(1-Math.max(0,Math.min(1,daylight)))*5*(1+.06*Math.sin(time*7));
 for(let i=0;i<model.waves.length;i++){const r=model.waves[i]!,phase=(time*.5+i/3)%1;r.scale.setScalar(.6+phase*1.9);(r.material as THREE.MeshStandardMaterial).opacity=(1-phase)*(activity==='pool'?.48:.20);}
}
