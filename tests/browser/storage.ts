import {IndexedDbSaveRepository} from '../../src/persistence/repository.ts';
import {captureSnapshot,restoreSnapshot} from '../../src/persistence/snapshot.ts';
import {createWorld} from '../../src/simulation/world.ts';
import {createSpatialWorld,stepSpatial} from '../../src/simulation/spatial.ts';
import {createChief} from '../../src/simulation/chief.ts';
const output=document.querySelector<HTMLElement>('#result')!;
const check=(condition:unknown,label:string)=>{if(!condition)throw new Error(label);};
async function run(){
 const db='primal-tribe-storage-smoke-test';const repo=new IndexedDbSaveRepository(indexedDB,db,()=>1000);
 const phase=new URL(location.href).searchParams.get('phase');
 if(phase==='restore'){
  const saved=await repo.load('1');check(saved?.tick===2,'tick restored across reload');check(saved?.snapshot.spatial.agents instanceof Map,'native maps');
  const loaded=restoreSnapshot(saved!.snapshot);check(loaded.world.tick===2&&loaded.spatial.agents.size===8,'engine restored');
  check((await repo.load('2'))?.tick===0,'independent second slot');
  const invalid=captureSnapshot(loaded.world,loaded.spatial,loaded.chief);invalid.world.food=-1;
  let rejected=false;try{await repo.save('1',invalid);}catch{rejected=true;}check(rejected,'invalid save rejected');check((await repo.load('1'))?.tick===2,'previous save retained');
  await repo.delete('2');check(await repo.load('2')===null,'deleted slot');check((await repo.list()).length===1,'list after delete');
  await repo.delete('1');output.textContent='PASS: IndexedDB save, reload, native maps, restore, separate slots, invalid overwrite rejection, list and delete';return;
 }
 await repo.delete('1');await repo.delete('2');await repo.delete('3');
 const w=createWorld(),s=createSpatialWorld(w),c=createChief(w);await repo.save('2',captureSnapshot(w,s,c));
 stepSpatial(w,s,c);stepSpatial(w,s,c);await repo.save('1',captureSnapshot(w,s,c));check((await repo.list()).length===2,'two committed slots');
 const url=new URL(location.href);url.searchParams.set('phase','restore');location.replace(url);
}
run().catch(error=>{output.textContent='FAIL: '+String(error);});
