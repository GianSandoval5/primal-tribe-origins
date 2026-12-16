// Only local emulators, never a production Firebase project.
import assert from 'node:assert/strict';
import {initializeApp,deleteApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,signInAnonymously} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,setDoc,getDocFromServer,deleteDoc,terminate} from 'firebase/firestore';
const config={projectId:'demo-primal-tribe',apiKey:'demo-key',appId:'1:123:web:demo'};
const clients=[];
function client(name){
 const app=initializeApp(config,name),auth=getAuth(app),db=getFirestore(app);
 connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
 connectFirestoreEmulator(db,'127.0.0.1',8080);const c={app,auth,db};clients.push(c);return c;
}
async function denied(operation){await assert.rejects(operation,e=>e?.code==='permission-denied');}
try{
 const a=client('alice'),b=client('bob'),guest=client('guest');
 const uid=(await signInAnonymously(a.auth)).user.uid,other=(await signInAnonymously(b.auth)).user.uid;
 const ref=(c,owner,slot)=>doc(c.db,'users',owner,'saves',slot);
 const record={uid,slot:'1',version:1,revision:'a'.repeat(32),tick:5,population:8,payload:'{}'};
 await setDoc(ref(a,uid,'1'),record);
 assert.equal((await getDocFromServer(ref(a,uid,'1'))).data().uid,uid);
 await denied(getDocFromServer(ref(b,uid,'1')));
 await denied(getDocFromServer(ref(guest,uid,'1')));
 await denied(setDoc(ref(b,uid,'1'),{...record,revision:'b'.repeat(32)}));
 await denied(deleteDoc(ref(b,uid,'1')));
 await denied(setDoc(ref(a,uid,'4'),{...record,slot:'4'}));
 await denied(setDoc(ref(a,uid,'2'),{...record,slot:'2',uid:other}));
 await denied(setDoc(ref(a,uid,'2'),{...record,slot:'2',population:-1}));
 await denied(setDoc(ref(a,uid,'2'),{...record,slot:'2',unexpected:true}));
 await denied(setDoc(ref(guest,uid,'2'),{...record,slot:'2'}));
 await denied(setDoc(ref(a,uid,'2'),{...record,slot:'2',revision:'bad'}));
 await denied(setDoc(ref(a,uid,'2'),{...record,slot:'2',version:2}));
 await denied(setDoc(ref(a,uid,'2'),{...record,slot:'2',tick:-1}));
 await denied(setDoc(ref(a,uid,'2'),{...record,slot:'2',payload:''}));
 const {payload,...missing}=record;
 await denied(setDoc(ref(a,uid,'2'),{...missing,slot:'2'}));
 await denied(setDoc(ref(a,uid,'1'),{...record,tick:6}));
 await setDoc(ref(a,uid,'1'),{...record,revision:'b'.repeat(32),tick:6});
 assert.equal((await getDocFromServer(ref(a,uid,'1'))).data().tick,6);
 await deleteDoc(ref(a,uid,'1'));
 assert.equal((await getDocFromServer(ref(a,uid,'1'))).exists(),false);
 console.log('PASS: owner CRUD, guest/cross-UID denial, slot, schema, revision');
}finally{for(const c of clients){await terminate(c.db);await deleteApp(c.app);}}
