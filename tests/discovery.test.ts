import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTerritory,adjacentSectors} from '../src/simulation/territory.ts';
import {createProgress,arriveExpedition} from '../src/simulation/progress.ts';
import {discoveryMap,discoveryCount,discoveryState} from '../src/simulation/discovery.ts';
import {createDiscoveryFog,fogGeometry,fogDensity} from '../src/render/discovery-fog.ts';
const grid={min:-47,max:47,walkable:()=>true};
test('existing owned and reported sectors stay discovered without changing old save format',()=>{
 const t=createTerritory(grid,[])!,p=createProgress(),s=adjacentSectors(t)[0]!;
 assert.equal(discoveryCount(discoveryMap(t)),1);assert.equal(discoveryState(t,p,s),'unknown');
 p.explored.push(s.id);assert.equal(discoveryState(t,p,s),'known');assert.equal(discoveryCount(discoveryMap(t,p)),2);
 t.owned.push(s.id);assert.equal(discoveryState(t,p,s),'owned');assert.equal(discoveryCount(discoveryMap(t,p)),2);
});
test('an expedition reveals a sector temporarily before returning and permanently only after report',()=>{
 const t=createTerritory(grid,[])!,p=createProgress(),s=adjacentSectors(t)[0]!,goal={x:s.minX,z:s.minZ},depot={x:0,z:0};p.expedition={actorId:'v1',sectorId:s.id,goal,phase:'outbound'};
 assert.equal(discoveryState(t,p,s,depot),'unknown');assert.equal(discoveryState(t,p,s,goal),'surveying');assert.equal(discoveryCount(discoveryMap(t,p,goal)),1);
 arriveExpedition(p,goal,depot);assert.equal(discoveryState(t,p,s,depot),'surveying');arriveExpedition(p,depot,depot);assert.equal(discoveryState(t,p,s),'known');
});
test('fog mesh tracks unknown sectors and can be disabled without losing discoveries',()=>{
 const t=createTerritory(grid,[])!,p=createProgress(),s=adjacentSectors(t)[0]!,fog=createDiscoveryFog();fog.update(t,discoveryMap(t,p));
 assert.equal(fog.meshes.size,t.sectors.length);assert.equal(fog.meshes.get(t.founderId)!.visible,false);assert.equal(fog.meshes.get(s.id)!.visible,true);
 p.explored.push(s.id);fog.update(t,discoveryMap(t,p));assert.equal(fog.meshes.get(s.id)!.visible,false);fog.update(t,discoveryMap(t,p),false);assert.equal(fog.root.visible,false);fog.update(t,discoveryMap(t,p),true);assert.equal(fog.root.visible,true);assert.equal(fog.meshes.get(s.id)!.visible,false);
 assert.ok(fogGeometry(s).getAttribute('position').count>0);assert.ok(fogDensity(.5,.5)>fogDensity(0,0));
});
