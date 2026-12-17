import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {placeBuilding,type HutLevel} from '../src/simulation/construction.ts';
import {createHutModel,updateHutModel} from '../src/render/building.ts';
import {updateFamilyCutaway} from '../src/render/family-home.ts';
const grid={min:-12,max:12,walkable:()=>true};
const hut=()=>placeBuilding([],grid,'family','cabaña',{x:4,z:0},0)!;
test('family cutaway reveals low walls and furniture only after construction is complete',()=>{
 const b=hut(),m=createHutModel(b),f=m.familyVisual!;
 b.stage=5;updateHutModel(m,b);updateFamilyCutaway(f,1,true);assert.equal(f.roof.visible,true);assert.equal(m.stages[5]!.visible,false);
 b.stage=6;updateHutModel(m,b);updateFamilyCutaway(f,.9,false);assert.equal(f.roof.visible,false);assert.equal(f.upperWalls.visible,false);assert.equal(m.stages[3]!.visible,true);assert.equal(m.stages[5]!.visible,true);
 updateFamilyCutaway(f,.2,false);assert.equal(f.roof.visible,true);
 updateFamilyCutaway(f,.2,true);assert.equal(f.roof.visible,false);
 updateHutModel(m,b,false,true);updateFamilyCutaway(f,.2,false);assert.equal(f.upperPosts.visible,false);
});
test('levels reveal progressive upgrades without obscuring overhead interiors',()=>{
 const b=hut(),m=createHutModel(b),f=m.familyVisual!;b.stage=6;
 for(let i=1;i<=5;i++){b.level=i as HutLevel;updateHutModel(m,b);assert.deepEqual(f.levels.map(g=>g.visible),[2,3,4,5].map(n=>n<=i));}
 updateFamilyCutaway(f,.8,false);assert.ok(f.upperLevels.every(g=>!g.visible));assert.ok(f.levels.every(g=>g.visible));
});
test('family beds and nursery reflect real household assignment without changing footprint',()=>{
 const b=hut(),before=structuredClone(b.footprint),m=createHutModel(b);b.stage=6;b.level=2;updateHutModel(m,b,false,false,true,false);
 assert.equal(m.singleBed.visible,false);assert.equal(m.familyBeds.visible,true);assert.equal(m.cradle.visible,false);
 b.level=3;updateHutModel(m,b,false,false,true,true);assert.equal(m.cradle.visible,true);
 updateHutModel(m,b,false,false,false,false);assert.equal(m.singleBed.visible,true);assert.equal(m.familyBeds.visible,false);assert.equal(m.cradle.visible,false);
 assert.deepEqual(b.footprint,before);assert.equal(b.access.z,2);
});
test('decorative geometry is batched and chief residence retains its distinct renderer',()=>{
 const m=createHutModel(hut()),f=m.familyVisual!;let meshes=0;f.roof.traverse(o=>{if(o instanceof THREE.Mesh)meshes++;});assert.equal(meshes,1);
 const chief=placeBuilding([],grid,'chief','casa del jefe',{x:4,z:0},0)!;const c=createHutModel(chief);assert.ok(c.chiefVisual);assert.equal(c.familyVisual,undefined);
});
