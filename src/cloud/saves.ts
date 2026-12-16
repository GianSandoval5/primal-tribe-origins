import type {Auth} from 'firebase/auth';
import {cloudSavePath} from './config.ts';
import {decodeCloudRecord,prepareCloudRecord,matchesRevision,type CloudRecord} from './record.ts';
import type {Snapshot} from '../persistence/snapshot.ts';
function session(auth:Auth,uid:string){const user=auth.currentUser;if(!user||user.uid!==uid)throw new Error('La cuenta cambió. Vuelve a consultar la ranura.');return user;}
export async function readCloudSave(auth:Auth,slot:string,uid:string){
 const user=session(auth,uid),sdk=await import('firebase/firestore');
 if(auth.currentUser!==user)throw new Error('La cuenta cambió.');
 const ref=sdk.doc(sdk.getFirestore(auth.app),...cloudSavePath(user.uid,slot));
 const result=await sdk.getDocFromServer(ref);
 if(auth.currentUser!==user)throw new Error('La cuenta cambió.');
 return result.exists()?decodeCloudRecord(result.data(),user.uid,slot):null;
}
export async function writeCloudSave(auth:Auth,slot:string,uid:string,snapshot:Snapshot,expected:string|null):Promise<CloudRecord|null>{
 const user=session(auth,uid),record=prepareCloudRecord(user.uid,slot,snapshot),sdk=await import('firebase/firestore');
 if(auth.currentUser!==user)throw new Error('La cuenta cambió.');
 const db=sdk.getFirestore(auth.app),ref=sdk.doc(db,...cloudSavePath(user.uid,slot));
 return sdk.runTransaction(db,async tx=>{
  if(auth.currentUser!==user)throw new Error('La cuenta cambió.');
  const old=await tx.get(ref);
  if(auth.currentUser!==user)throw new Error('La cuenta cambió.');
  const current=old.exists()?decodeCloudRecord(old.data(),user.uid,slot).record:null;
  if(!matchesRevision(current,expected))return null;
  tx.set(ref,{...record});return record;
 });
}
