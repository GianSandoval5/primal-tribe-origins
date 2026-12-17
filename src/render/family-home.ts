import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {Building} from '../simulation/construction.ts';
import {builtHomeLevel,homeDimensions} from '../simulation/footprint.ts';
import {completed} from '../simulation/construction.ts';
import {roofVisible} from './construction-view.ts';
import {chiefCutaway} from './chief-premium.ts';
export interface FamilyHomeVisual {
 upperWalls:THREE.Group;upperPosts:THREE.Group;roof:THREE.Group;levels:THREE.Group[];
 upperLevels:THREE.Group[];familyDecor:THREE.Group;singleDecor:THREE.Group;
 nurseryDecor:THREE.Group;opened:boolean;occupied:boolean;finished:boolean;hasRoof:boolean;
}
const timber=0x795339,stone=0x89877a,clay=0xb58b61,reed=0xc2a16a,hide=0xa76244;
function group(parent:THREE.Group,name:string){const g=new THREE.Group();g.name=name;parent.add(g);return g;}
function clear(g:THREE.Group){g.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const mat of Array.isArray(o.material)?o.material:[o.material])mat.dispose();}});g.clear();}
// Bake decorative pieces into one vertex-colored mesh per independent visibility group.
function builder(g:THREE.Group){
 const parts:THREE.BufferGeometry[]=[];
 function add(geometry:THREE.BufferGeometry,c:number,x:number,y:number,z:number,rx=0,ry=0,rz=0){
  geometry.rotateX(rx);geometry.rotateY(ry);geometry.rotateZ(rz);geometry.translate(x,y,z);
  const rgb=new THREE.Color(c),n=geometry.getAttribute('position').count,col=new Float32Array(n*3);
  for(let i=0;i<n;i++)col.set([rgb.r,rgb.g,rgb.b],i*3);
  geometry.setAttribute('color',new THREE.BufferAttribute(col,3));parts.push(geometry);
 }
 return {box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0){add(new THREE.BoxGeometry(w,h,d),c,x,y,z,0,0,rz);},
 log(c:number,x:number,y:number,z:number,r:number,h:number){add(new THREE.CylinderGeometry(r*.9,r,h,7),c,x,y,z);},
 pot(c:number,x:number,y:number,z:number){add(new THREE.SphereGeometry(.105,8,6).scale(1,1.3,1),c,x,y,z);},
 finish(){if(!parts.length)return;const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());if(!geo)throw Error('No se pudo agrupar la vivienda');g.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92})));}};
}
function palette(id:string){let h=0;for(let i=0;i<id.length;i++)h=(Math.imul(h,31)+id.charCodeAt(i))|0;return [0x9b5b40,0x79845a,0x8a7250,0x627c7e][(h>>>0)%4]!;}
export function createFamilyHomeVisual(b:Building,stages:THREE.Group[],singleBed:THREE.Group,familyBeds:THREE.Group,cradle:THREE.Group,improvements:THREE.Group[]):FamilyHomeVisual{
 const [,base,posts,walls,roof,finish]=stages as [THREE.Group,THREE.Group,THREE.Group,THREE.Group,THREE.Group,THREE.Group];
 const accent=palette(b.id),dim=homeDimensions[builtHomeLevel(b)],left=dim.minX-.28,right=dim.maxX+.28,back=dim.minZ-.28,front=1.28,cx=(left+right)/2,cz=(back+front)/2,width=right-left,depth=front-back;
 for(const g of [base,posts,walls,roof])clear(g);
 const floor=builder(base);floor.box(stone,cx,.10,cz,width+.24,.20,depth+.24);
 const count=Math.ceil(width/.25);for(let i=0;i<count;i++)floor.box(i%2?0xb68c59:0xa77d50,left+(i+.5)*width/count,.22,cz,width/count-.008,.048,depth+.14);
 floor.finish();
 const upperPosts=group(posts,'upper timber frame'),upperWalls=group(walls,'upper woven walls');
 const lowP=builder(posts),highP=builder(upperPosts),lowW=builder(walls),highW=builder(upperWalls),top=builder(roof);
 for(const x of [left,right])for(const z of [back,front]){lowP.log(timber,x,.42,z,.085,.38);highP.log(timber,x,1.31,z,.085,1.42);}
 function wall(x:number,z:number,w:number,d:number){
  lowW.box(clay,x,.38,z,w,.29,d);lowW.box(timber,x,.54,z,w,.055,d+.02);
  highW.box(reed,x,1.24,z,w,1.35,d);
  const along=w>d,length=along?w:d;
  for(let i=0;i<Math.floor(length/.20);i++){const o=(i+.5)*.20-length/2;highW.box(i%2?0xa68450:0xb79763,x+(along?o:0),1.24,z+(along?0:o),along?.035:d+.015,1.34,along?d+.015:.035);}
  highW.box(timber,x,1.95,z,w,.11,d+.025);
 }
 for(const x of [left,right])wall(x,cz,.12,depth);wall(cx,back,width,.12);
 for(const [a,b] of [[left,-.64],[.64,right]] as const)wall((a+b)/2,front,b-a,.12);
 highW.box(timber,cx,1.98,front,width+.04,.14,.16);
 const slope=.48,run=width/2+.20,ridge=2.14+run*Math.tan(slope),roofLength=run/Math.cos(slope),courses=Math.ceil(roofLength/.23);
 for(const side of [-1,1]){
  for(let i=0;i<courses;i++){const u=(i+.5)*run/courses;top.box(i%2?0xb39150:0xc3a161,cx+side*u,ridge-u*Math.tan(slope),cz,roofLength/courses+.045,.15,depth+.47,-side*slope);}
  for(let z=back;z<=front+.01;z+=.65)top.box(0x8b6d40,cx+side*run/2,ridge-run*Math.tan(slope)/2+.1,z,roofLength,.035,.045,-side*slope);
 }
 top.box(timber,cx,ridge+.10,cz,.17,.15,depth+.52);
 lowP.finish();highP.finish();lowW.finish();highW.finish();top.finish();
 const singleDecor=group(singleBed,'personal bedding'),familyDecor=group(familyBeds,'paired bedding'),nurseryDecor=group(cradle,'woven cradle lining');
 const s=builder(singleDecor),f=builder(familyDecor),n=builder(nurseryDecor);
 function blanket(a:ReturnType<typeof builder>,x:number){a.box(accent,x,.485,-.18,.75,.055,1.04);for(const z of [-.60,-.38,.02,.24])a.box(0xe0c49a,x,.52,z,.72,.009,.055);}
 blanket(s,0);blanket(f,-.63);blanket(f,.63);s.finish();f.finish();
 n.box(0xd8b879,0,.49,-.94,.30,.025,.46);for(let i=0;i<5;i++)n.box(accent,0,.505,-1.10+i*.08,.28,.012,.026);n.finish();
 const common=group(finish,'household furnishings'),c=builder(common);
 c.box(hide,0,.258,.77,.65,.025,.71);
 for(let i=0;i<5;i++)c.box(i%2?accent:0xe1bf83,-.24+i*.12,.275,.77,.06,.01,.65);
 for(const x of [-1.08,1.08])c.pot(x<0?0xa76a46:0x8f7455,x,.37,1.05);
 c.finish();
 // Retain the existing level groups but replace their generic beams with readable upgrades.
 // The caller creates the groups; the single-cover reference remains intact at level five.
 const levels=improvements.map((parent,i)=>group(parent,'home level '+(i+2)));
 const upperLevels=levels.map((parent,i)=>group(parent,'upper upgrade '+(i+2)));
 const l2=builder(levels[0]!);for(const x of [-1.32,1.32])l2.box(timber,x,.40,0,.09,.22,2.55);l2.box(timber,0,.40,-1.32,2.55,.22,.09);l2.finish();
 const l3=builder(levels[1]!);for(const x of [-1.32,1.32])for(const z of [-1.21,1.21])l3.box(stone,x,.34,z,.20,.27,.20);l3.finish();
 const l4=builder(levels[2]!);for(const x of [-1.03,1.03]){l4.box(timber,x,.34,-1.10,.32,.22,.24);l4.box(0xb58b61,x,.47,-1.10,.35,.055,.27);}l4.finish();
 const l4u=builder(upperLevels[2]!);for(const x of [-1.36,1.36])l4u.box(timber,x,1.56,0,.08,.15,2.65);l4u.finish();
 const l5=builder(levels[3]!);for(const x of [-1.36,1.36])for(const z of [-1.26,1.26])l5.box(stone,x,.39,z,.20,.29,.20);l5.finish();
 const l5u=builder(upperLevels[3]!);for(const x of [-1.35,1.35])for(const z of [-1.24,1.24])l5u.log(0x64452e,x,1.26,z,.09,1.45);l5u.box(accent,0,1.79,1.38,.49,.24,.04);l5u.finish();
 return {upperWalls,upperPosts,roof,levels,upperLevels,familyDecor,singleDecor,nurseryDecor,opened:false,occupied:false,finished:false,hasRoof:false};
}
export function updateFamilyConstruction(model:FamilyHomeVisual,b:Building,opened:boolean,occupied:boolean){
 model.opened=opened;model.occupied=occupied;model.finished=completed(b);model.hasRoof=roofVisible(b,false,false);
 model.levels.forEach((g,i)=>g.visible=model.finished&&b.level>=i+2);
 updateFamilyCutaway(model,0,false);
}
export function updateFamilyCutaway(model:FamilyHomeVisual,elevation:number,selected:boolean){
 const cut=model.finished&&chiefCutaway(elevation,model.opened,model.occupied,selected);
 model.roof.visible=model.hasRoof&&!cut;model.upperWalls.visible=!cut;model.upperPosts.visible=!cut;
 for(const g of model.upperLevels)g.visible=!cut;
}
