import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {generatePlants,plantClear,createVegetation,treeSpecies} from '../src/render/vegetation.ts';
import {generateNature,biomeAt,riverCenter,RIVER_HALF_WIDTH} from '../src/world/terrain.ts';
import {createLandscape} from '../src/render/landscape.ts';
test('deterministic decorative plants preserve clearing and avoid the river',()=>{
 const plants=generatePlants();assert.deepEqual(plants,generatePlants());assert.notDeepEqual(plants,generatePlants(43));assert.ok(plants.length>1500);
 assert.ok(plants.every(p=>Math.hypot(p.x,p.z)>=8.6&&biomeAt(p.x,p.z)!=='agua'&&Math.abs(p.x-riverCenter(p.z))>=RIVER_HALF_WIDTH+.35));
 assert.equal(new Set(plants.map(p=>p.kind)).size,4);
});
test('reserved building cells remove decorative plants and low graphics reduces instance count',()=>{
 const v=createVegetation(),meshes=v.root.children as THREE.InstancedMesh[],count=()=>meshes.reduce((n,m)=>n+m.count,0),full=count();
 const plants=generatePlants(),p=plants[0]!,cell={x:Math.round(p.x),z:Math.round(p.z)};assert.equal(plantClear(p,new Set([cell.x+','+cell.z])),false);
 v.update([cell]);assert.ok(count()<full);v.update([cell],true);assert.ok(count()<full/2);v.update([]);assert.equal(count(),full);assert.ok(meshes.every(m=>!m.castShadow));
});
test('tree species and river detail keep terrain first and use a bounded set of meshes',()=>{
 const nature=generateNature();assert.equal(new Set(nature.filter(p=>p.kind==='tree').map(treeSpecies)).size,3);
 const landscape=createLandscape();assert.ok(landscape.children[0] instanceof THREE.Mesh);assert.ok(landscape.getObjectByName('River'));assert.ok(landscape.getObjectByName('River glints'));assert.ok(landscape.children.filter(m=>m instanceof THREE.InstancedMesh).length<=6);
});
