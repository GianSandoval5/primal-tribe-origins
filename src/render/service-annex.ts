import * as THREE from 'three';
import {isPracticeBuilding} from '../simulation/services.ts';
import type {Building} from '../simulation/construction.ts';
import {daycareLocalSlots} from '../simulation/daycare.ts';
import {institutionLocalSlots} from '../simulation/institution-slots.ts';
import {builtExpansionLevel,buildingDimensions,localExpansionCells} from '../simulation/footprint.ts';
export function createServiceAnnex(root:THREE.Group,b:Building){
 const annex=new THREE.Group(),roof=new THREE.Group(),mark=new THREE.Group();root.add(annex,roof,mark);
 const built=builtExpansionLevel(b),reserved=b.upgrade??b.level;
 function box(g:THREE.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.9}));mesh.position.set(x,y,z);g.add(mesh);return mesh;}
 const dim=buildingDimensions(b.kind,built),slots=institutionLocalSlots(b);
 for(const p of localExpansionCells(b,built)){
  const {x,z}=p;box(annex,b.kind==='almacén'?0x8e8d80:0x9c8969,x,.10,z,.98,.20,.98);
  if(b.kind==='almacén'&&(x===dim.minX||x===dim.maxX||z===dim.minZ)){box(annex,0x896344,x,.62,z,.62,.08,.68);for(const dx of [-.27,.27])box(annex,0x705036,x+dx,.38,z,.065,.50,.065);}
  if(b.kind==='armería'&&(x===dim.minX||x===dim.maxX||z===dim.minZ)){box(annex,0x76563d,x,.57,z,.70,.13,.58);for(const dx of [-.27,.27])box(annex,0x61452e,x+dx,.32,z,.08,.48,.08);box(annex,0x87847a,x,.68,z,.35,.12,.25);}
  if(b.kind==='guardería'&&daycareLocalSlots(b).some(p=>p.x===x&&p.z===z)){box(annex,0xc8b17c,x,.22,z,.76,.045,.76);box(annex,0xa36847,x+.24,.31,z+.24,.17,.15,.17);}
  if(b.kind==='escuela'&&slots.some(p=>p.x===x&&p.z===z)){box(annex,0x926844,x,.35,z,.54,.23,.48);box(annex,0xc4a477,x,.50,z-.32,.72,.08,.28);}
  if(b.kind==='clínica'&&slots.some(p=>p.x===x&&p.z===z)){box(annex,0x795339,x,.30,z,.70,.18,.86);box(annex,0xa4b69a,x,.43,z,.66,.10,.81);box(annex,0xe6d5ad,x,.51,z-.29,.54,.10,.20);}
  if(b.kind==='casa del jefe'){box(roof,0x9d5238,x,2.32,z,1.04,.14,1.04);box(annex,0xa9a276,x,.22,z,.92,.04,.92);if(x===dim.minX||x===dim.maxX){box(annex,0x9b7954,x,.36,z,.74,.27,.68);box(annex,0x708e55,x,.52,z,.62,.11,.56);}}
  if(b.kind!=='casa del jefe'&&!isPracticeBuilding(b.kind))box(roof,b.kind==='almacén'?0x88714a:b.kind==='clínica'?0x839b78:0xb29862,x,2.32,z,1.04,.13,1.04);
 }
 if(built>1)for(const x of [dim.minX-.38,dim.maxX+.38])for(const z of [dim.minZ-.38,1.38])box(annex,0x795334,x,1.15,z,.12,2.30,.12);
 if(b.previousFootprint)for(const {x,z} of localExpansionCells(b,reserved)){const was=localExpansionCells(b,built).some(p=>p.x===x&&p.z===z);if(!was){const tile=box(mark,0xd7bd73,x,.045,z,.94,.025,.94);const mat=tile.material as THREE.MeshStandardMaterial;mat.transparent=true;mat.opacity=.32;mat.depthWrite=false;}}
 return {annex,roof,mark};
}
export function updateServiceAnnex(a:ReturnType<typeof createServiceAnnex>,b:Building,opened:boolean){a.annex.visible=b.stage===6;a.roof.visible=b.stage===6&&!opened;a.mark.visible=b.upgrade!==null&&!!b.previousFootprint;}
