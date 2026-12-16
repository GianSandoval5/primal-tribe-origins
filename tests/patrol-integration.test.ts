import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createChief} from '../src/simulation/chief.ts';
import {createSpatialWorld,stepSpatial} from '../src/simulation/spatial.ts';
import {createTerritory,owns} from '../src/simulation/territory.ts';
import {patrolSites} from '../src/simulation/patrol-spatial.ts';
import {captureSnapshot,restoreSnapshot} from '../src/persistence/snapshot.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {recommendCouncil,setCouncil} from '../src/simulation/council.ts';
import {councilNeeds} from '../src/simulation/council-spatial.ts';
const grid={min:-47,max:47,walkable:()=>true};
test('guard walks within owned land, watches different frontier points, saves and stops on reassignment',()=>{
 const w=createWorld();w.villagers=w.villagers.slice(0,1);const v=w.villagers[0]!,c=createChief(w),s=createSpatialWorld(w,grid,[]);v.job='guardia';s.territory=createTerritory(s.grid,[])!;
 const a=s.agents.get(v.id)!,visited=new Set<string>();
 for(let i=0;i<180&&visited.size<2;i++){w.food=60;stepSpatial(w,s,c);assert.ok(owns(s.territory,a.position));if(a.patrolAction==='watching'){assert.ok(a.executing);assert.ok(patrolSites(s).some(p=>p.x===a.position.x&&p.z===a.position.z));visited.add(a.position.x+','+a.position.z);}}
 assert.equal(visited.size,2);const saved=captureSnapshot(w,s,c),r=restoreSnapshot(importBackup(exportBackup(saved)),grid);assert.deepEqual(captureSnapshot(r.world,r.spatial,r.chief),saved);
 v.job='sin asignar';stepSpatial(w,s,c);assert.equal(a.patrolAction,null);
});
test('council defense recommends a guard in owned territory without overriding professions',()=>{
 const w=createWorld();w.villagers=w.villagers.slice(0,3);w.villagers[0]!.job='recolector';w.villagers[1]!.job='sin asignar';w.villagers[2]!.job='constructor';const c=createChief(w),s=createSpatialWorld(w,grid,[]);s.territory=createTerritory(s.grid,[])!;
 setCouncil(w,'asistido','defensa');assert.equal(recommendCouncil(w,c.id,councilNeeds(s))?.job,'guardia');assert.equal(w.villagers[1]!.job,'sin asignar');
});
