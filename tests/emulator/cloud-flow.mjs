// Integration of production save services, exclusively in local Auth/Firestore emulators.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {initializeApp,deleteApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,deleteDoc,setDoc,terminate} from 'firebase/firestore';
import {readCloudSave,writeCloudSave} from '../../src/cloud/saves.ts';
import {createFoundingWorld} from '../../src/simulation/world.ts';
import {createSpatialWorld,stepSpatial} from '../../src/simulation/spatial.ts';
import {preparePlayableCamp} from '../../src/simulation/settlement.ts';
import {createChief,reconcileChief,renameChief} from '../../src/simulation/chief.ts';
import {captureSnapshot,restoreSnapshot} from '../../src/persistence/snapshot.ts';
import {MemorySaveRepository} from '../../src/persistence/repository.ts';

const config={projectId:'demo-primal-tribe',apiKey:'demo-key',appId:'1:123:web:demo'};
const clients=[];
function client(name){
 const app=initializeApp(config,name),auth=getAuth(app),db=getFirestore(app);
 connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
 connectFirestoreEmulator(db,'127.0.0.1',8080);
 const result={app,auth,db};clients.push(result);return result;
}
function advance(state,cycles){
 for(let i=0;i<cycles;i++){stepSpatial(state.world,state.spatial,state.chief,true);reconcileChief(state.world,state.chief);}
 return captureSnapshot(state.world,state.spatial,state.chief);
}
const ref=(c,owner,slot)=>doc(c.db,'users',owner,'saves',slot);
try{
 const a=client('flow-alice'),b=client('flow-bob'),second=client('flow-alice-second');
 const run=randomUUID(),email='alice-'+run+'@example.test',password=randomUUID();
 const alice=(await createUserWithEmailAndPassword(a.auth,email,password)).user;
 const bob=(await createUserWithEmailAndPassword(b.auth,'bob-'+run+'@example.test',randomUUID())).user;
 assert.notEqual(alice.uid,bob.uid);
 assert.equal((await signInWithEmailAndPassword(second.auth,email,password)).user.uid,alice.uid);
 const world=createFoundingWorld(),spatial=createSpatialWorld(world),chief=createChief(world);
 preparePlayableCamp(world,spatial,true);
 const state={world,spatial,chief},first=advance(state,30);
 assert.ok(first.world.history?.length>=4);
 assert.equal(await readCloudSave(a.auth,'1',alice.uid),null);
 const created=await writeCloudSave(a.auth,'1',alice.uid,first,null);
 assert.ok(created);assert.equal(created.uid,alice.uid);
 assert.deepEqual((await readCloudSave(second.auth,'1',alice.uid)).snapshot,first);

 // Both users may choose slot 1 without sharing a document, history or revision.
 assert.equal(await readCloudSave(b.auth,'1',bob.uid),null);
 const branch=restoreSnapshot(first);assert.ok(renameChief(branch.world,branch.chief,'Bob founder'));
 const other=advance(branch,10);
 const bobCreated=await writeCloudSave(b.auth,'1',bob.uid,other,null);
 assert.ok(bobCreated);
 assert.deepEqual((await readCloudSave(b.auth,'1',bob.uid)).snapshot,other);
 assert.deepEqual((await readCloudSave(a.auth,'1',alice.uid)).snapshot,first);
 await assert.rejects(readCloudSave(b.auth,'1',alice.uid),/cuenta cambió/i);
 await assert.rejects(writeCloudSave(b.auth,'1',alice.uid,other,created.revision),/cuenta cambió/i);

 // Two devices consult the same revision. Only one may commit an updated snapshot.
 const newer=advance(state,10),newest=advance(state,10);
 const [left,right]=await Promise.all([
  writeCloudSave(a.auth,'1',alice.uid,newer,created.revision),
  writeCloudSave(second.auth,'1',alice.uid,newest,created.revision)
 ]);
 assert.equal(Number(!!left)+Number(!!right),1,'exactly one revision wins');
 const winner=left??right,expected=left?newer:newest;
 const read=await readCloudSave(a.auth,'1',alice.uid);
 assert.equal(read.record.revision,winner.revision);
 assert.deepEqual(read.snapshot,expected);
 assert.equal(await writeCloudSave(second.auth,'1',alice.uid,first,created.revision),null);
 assert.deepEqual((await readCloudSave(a.auth,'1',alice.uid)).snapshot,expected);
 assert.deepEqual((await readCloudSave(b.auth,'1',bob.uid)).snapshot,other);

 // Recovery must not overwrite a non-empty local slot. Memory repository tests the
 // same SaveRepository contract; actual browser IndexedDB remains a separate smoke.
 const local=new MemorySaveRepository();await local.save('1',first);
 assert.equal(await local.saveIfEmpty('1',read.snapshot),null);
 assert.deepEqual((await local.load('1')).snapshot,first);
 assert.ok(await local.saveIfEmpty('2',read.snapshot));
 const recovered=restoreSnapshot((await local.load('2')).snapshot);
 assert.deepEqual(captureSnapshot(recovered.world,recovered.spatial,recovered.chief),expected);
 assert.deepEqual(advance(recovered,10),advance(restoreSnapshot(expected),10));

 // Logout invalidates old UID even with cached credentials; re-login restores access.
 await signOut(b.auth);
 await assert.rejects(readCloudSave(b.auth,'1',bob.uid),/cuenta cambió/i);
 await assert.rejects(writeCloudSave(b.auth,'1',bob.uid,other,bobCreated.revision),/cuenta cambió/i);
 await signInWithEmailAndPassword(b.auth,email,password);
 await assert.rejects(readCloudSave(b.auth,'1',bob.uid),/cuenta cambió/i);
 assert.deepEqual((await readCloudSave(b.auth,'1',alice.uid)).snapshot,expected);

 // Stale revision must not recreate a deleted save. Invalid payload is rejected by
 // the client even though owner-scoped rules cannot parse its JSON semantics.
 await deleteDoc(ref(a,alice.uid,'1'));
 assert.equal(await writeCloudSave(second.auth,'1',alice.uid,newer,winner.revision),null);
 assert.equal(await readCloudSave(a.auth,'1',alice.uid),null);
 await setDoc(ref(a,alice.uid,'2'),{...created,slot:'2',payload:'{}'});
 await assert.rejects(readCloudSave(a.auth,'2',alice.uid),/incompatible|dañada/i);
 console.log('PASS: production cloud service, email authentication, UID separation, concurrent revision, history recovery, logout/account switch, stale deletion, invalid JSON');
}finally{for(const c of clients){await terminate(c.db);await deleteApp(c.app);}}
