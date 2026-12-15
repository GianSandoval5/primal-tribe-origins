import * as THREE from 'three';
import {terrainHeight} from '../world/terrain.ts';
import {quantity} from '../simulation/inventory.ts';
import {type Workshop,type Tool} from '../simulation/workshop.ts';
function box(group:THREE.Group,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);group.add(m);return m;
}
export function createToolModel(tool:Tool){
 const g=new THREE.Group();
 box(g,0x90613b,0,-.12,0,.075,.57,.075);
 if(tool==='hacha')box(g,0x99998e,.09,.14,0,.25,.23,.10);
 if(tool==='pico'){box(g,0x888c86,0,.14,0,.39,.085,.085);for(const sign of [-1,1]){const tip=box(g,0x888c86,sign*.20,.105,0,.12,.07,.07);tip.rotation.z=-sign*.45;}}
 if(tool==='martillo')box(g,0x8d8b81,0,.14,0,.30,.14,.14);
 return g;
}
export function createWorkshopModel(w:Workshop){
 const root=new THREE.Group();root.position.set(w.position.x,terrainHeight(w.position.x,w.position.z),w.position.z);
 // Bench is in front of the worker; the logical station stays clear.
 box(root,0x936640,0,.57,-.82,.94,.14,.52);
 for(const x of [-.35,.35])for(const z of [-.99,-.65])box(root,0x765238,x,.26,z,.10,.52,.10);
 const wood=box(root,0x936640,-.30,.69,-.82,.24,.10,.33);
 const stone=box(root,0x888c86,.28,.70,-.82,.22,.13,.22);
 const tools=(['hacha','pico','martillo'] as Tool[]).map((t,i)=>{const model=createToolModel(t);model.scale.setScalar(.55);model.rotation.x=Math.PI/2;model.position.set(-.28+i*.28,.68,-.84);root.add(model);return {tool:t,model};});
 return {root,wood,stone,tools};
}
export function updateWorkshopModel(m:ReturnType<typeof createWorkshopModel>,w:Workshop){
 const pending=w.orders.find(o=>o.status==='pending');
 m.wood.visible=!!pending&&quantity(pending.materials,'madera')>0;
 m.stone.visible=!!pending&&quantity(pending.materials,'piedra')>0;
 for(const t of m.tools)t.model.visible=w.orders.some(o=>o.tool===t.tool&&o.status==='ready');
}
