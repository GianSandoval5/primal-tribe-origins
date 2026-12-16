import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,enableKitchen,enableFauna,stepSpatial,placeSpatialHut} from '../src/simulation/spatial.ts';
import {quantity} from '../src/simulation/inventory.ts';
const grid={min:-20,max:20,walkable:(p:{x:number;z:number})=>Math.abs(p.x)<=20&&Math.abs(p.z)<=20};
test('hunters deliver only collected finite meat to the depot',()=>{
 const w=createWorld();w.villagers=[w.villagers[2]!];const v=w.villagers[0]!,s=createSpatialWorld(w,grid,[]);
 assert.equal(enableFauna(s),false);assert.ok(enableKitchen(s));assert.ok(enableFauna(s));assert.equal(enableFauna(s),false);
 const f=s.fauna!,initial=f.animals.reduce((n,a)=>n+a.meat,0);let captured=false,collected=false;
 for(let i=0;i<400&&quantity(s.depot.inventory,'carne')===0;i++){w.food=60;stepSpatial(w,s);const action=s.agents.get(v.id)!.huntAction;if(action==='capture')captured=true;if(action==='collect')collected=true;}
 assert.ok(captured&&collected);assert.ok(quantity(s.depot.inventory,'carne')>0);
 assert.equal(f.animals.reduce((n,a)=>n+a.meat,0)+quantity(v.inventory,'carne')+quantity(s.depot.inventory,'carne'),initial);
});
test('needs release animal reservation and depleted wildlife cannot produce fallback meat',()=>{
 const w=createWorld();w.villagers=[w.villagers[2]!];const v=w.villagers[0]!,s=createSpatialWorld(w,grid,[]);
 enableKitchen(s);enableFauna(s);stepSpatial(w,s);assert.ok(s.fauna!.animals.some(a=>a.owner===v.id));
 v.hunger=95;stepSpatial(w,s);assert.ok(s.fauna!.animals.every(a=>a.owner!==v.id));
 for(const a of s.fauna!.animals){a.alive=false;a.meat=0;}
 v.hunger=0;v.energy=100;v.activity='trabajar';
 for(let i=0;i<50;i++){w.food=60;stepSpatial(w,s);}
 assert.equal(quantity(s.depot.inventory,'carne'),0);assert.equal(quantity(v.inventory,'carne'),0);
});
test('building placement protects wildlife positions',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);enableKitchen(s);enableFauna(s);
 const a=s.fauna!.animals[0]!;assert.equal(placeSpatialHut(s,'over-animal',a.position,0),null);
});
