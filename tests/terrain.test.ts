import {test} from 'node:test';
import assert from 'node:assert/strict';
import {biomeAt,generateNature,riverCenter,terrainHeight,WORLD_SIZE,RIVER_HALF_WIDTH} from '../src/world/terrain.ts';
test('founders have flat dry clearing',()=>{for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){assert.equal(terrainHeight(x,z),0);assert.equal(biomeAt(x,z),'pradera');}});
test('river meanders and has a recessed bed and shore',()=>{assert.notEqual(riverCenter(0),riverCenter(20));for(let z=-48;z<=48;z++){const x=riverCenter(z);assert.equal(biomeAt(x,z),'agua');assert.equal(terrainHeight(x,z),-.65);assert.equal(biomeAt(x+RIVER_HALF_WIDTH+1,z),'orilla');}});
test('mountains and forest are present',()=>{assert.equal(biomeAt(-32,-30),'montaña');assert.ok(terrainHeight(-32,-30)>4.5);assert.ok(generateNature().some(p=>p.kind==='tree'));});
test('same seed gives identical nature; another changes it',()=>{assert.deepEqual(generateNature(42),generateNature(42));assert.notDeepEqual(generateNature(42),generateNature(43));});
test('nature stays within bounds, off water and outside settlement',()=>{const objects=generateNature();assert.ok(objects.length>100);for(const p of objects){assert.ok(Math.abs(p.x)<WORLD_SIZE/2&&Math.abs(p.z)<WORLD_SIZE/2);assert.ok(Math.hypot(p.x,p.z)>=12);assert.notEqual(biomeAt(p.x,p.z),'agua');assert.notEqual(biomeAt(p.x,p.z),'orilla');assert.ok(Number.isFinite(terrainHeight(p.x,p.z)));}for(let i=0;i<objects.length;i++)for(let j=i+1;j<objects.length;j++)assert.ok(Math.hypot(objects[i]!.x-objects[j]!.x,objects[i]!.z-objects[j]!.z)>=2.2-1e-9);});
test('zero generation attempts gives empty nature',()=>{assert.deepEqual(generateNature(42,0),[]);});
