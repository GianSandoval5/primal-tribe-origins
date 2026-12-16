import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createInventory,deposit} from '../src/simulation/inventory.ts';
import {mountTechnologyPanel} from '../src/render/technology-panel.ts';
import type {TechnologyWorld} from '../src/simulation/technology.ts';
// Minimal DOM harness: verifies updates and handlers, not browser layout.
class Element {
 id='';className='';textContent='';type='';disabled=false;onclick:(()=>void)|null=null;children:Element[]=[];
 tag:string; constructor(tag:string){this.tag=tag;}
 setAttribute(_key:string,_value:string){}
 append(...items:Element[]){this.children.push(...items);}
 insertBefore(child:Element,before:Element|null){const i=before?this.children.indexOf(before):-1;if(i<0)this.children.push(child);else this.children.splice(i,0,child);}
 querySelector(selector:string):Element|null {return this.children.find(c=>c.id===selector.slice(1))??null;}
}
test('research panel refreshes costs, disabled actions, era and storage without rebuilding the rows',()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'document');Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:(tag:string)=>new Element(tag)}});
 try{const container=new Element('aside'),chief=new Element('section');chief.id='chief-panel';container.append(chief);const world:TechnologyWorld={},bag=createInventory(240);let notifications=0;
  const refresh=mountTechnologyPanel(container as unknown as HTMLElement,world,bag,()=>{notifications++;});const panel=container.children[0]!;assert.equal(panel.id,'technology-panel');assert.equal(container.children[1],chief);const [storage,tools,farm]=panel.children.slice(4,7).map(row=>row.children[5]!);assert.ok(storage!.disabled&&tools!.disabled&&farm!.disabled);
  for(const r of ['madera','piedra','fruta'] as const)deposit(bag,r,40);refresh();assert.equal(storage!.disabled,false);assert.equal(tools!.disabled,false);assert.equal(farm!.disabled,true);
  storage!.onclick!();assert.equal(bag.capacity,300);assert.equal(storage!.disabled,true);assert.equal(notifications,1);tools!.onclick!();assert.equal(farm!.disabled,false);farm!.onclick!();assert.equal(panel.children[1]!.textContent,'Era actual: Agricultura');assert.equal(notifications,3);assert.equal(farm!.disabled,true);farm!.onclick!();assert.equal(notifications,3);assert.equal(panel.children[4]!.children[5],storage);
 }finally{if(previous)Object.defineProperty(globalThis,'document',previous);else Reflect.deleteProperty(globalThis,'document');}
});
