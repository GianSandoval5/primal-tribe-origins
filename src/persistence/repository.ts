import {validateSnapshot,type Snapshot} from './snapshot.ts';
export interface SaveSummary {slot:string; savedAt:number; tick:number; population:number; revision?:string}
export interface SaveRecord extends SaveSummary {snapshot:Snapshot}
export interface SaveRepository {
 list():Promise<SaveSummary[]>;
 load(slot:string):Promise<SaveRecord|null>;
 save(slot:string,snapshot:Snapshot):Promise<SaveSummary>;
 saveIfUnchanged(slot:string,snapshot:Snapshot,expected:SaveSummary):Promise<SaveSummary|null>;
 saveIfEmpty(slot:string,snapshot:Snapshot):Promise<SaveSummary|null>;
 delete(slot:string):Promise<void>;
}
export const SAVE_SLOTS=['1','2','3'] as const;
export function validSlot(slot:string):boolean{return (SAVE_SLOTS as readonly string[]).includes(slot);}
function requireSlot(slot:string){if(!validSlot(slot))throw new Error('Ranura de partida inválida');}
function summary(record:SaveRecord):SaveSummary{const {slot,savedAt,tick,population,revision}=record;return {slot,savedAt,tick,population,revision};}
function prepare(slot:string,snapshot:Snapshot,now:()=>number):SaveRecord{
 requireSlot(slot);const copy=structuredClone(snapshot);validateSnapshot(copy);
 return {slot,savedAt:now(),tick:copy.world.tick,population:copy.world.villagers.length,snapshot:copy,revision:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')};
}
function unchanged(record:SaveRecord|undefined,expected:SaveSummary){return !!record&&record.slot===expected.slot&&record.savedAt===expected.savedAt&&record.tick===expected.tick&&record.population===expected.population&&record.revision===expected.revision;}
function newer(record:SaveRecord,previous:SaveRecord|undefined){if(previous)record.savedAt=Math.max(record.savedAt,previous.savedAt+1);return record;}
function checked(record:SaveRecord,slot:string):SaveRecord{
 if(!record||record.slot!==slot||!Number.isSafeInteger(record.savedAt)||record.savedAt<0)throw new Error('Registro de partida inválido');
 validateSnapshot(record.snapshot);
 if(record.tick!==record.snapshot.world.tick||record.population!==record.snapshot.world.villagers.length)throw new Error('Metadatos de partida inválidos');
 return record;
}
export class MemorySaveRepository implements SaveRepository {
 private records=new Map<string,SaveRecord>();
 private readonly now:()=>number;
 constructor(now:()=>number=Date.now){this.now=now;}
 async list(){return [...this.records.values()].map(summary).sort((a,b)=>a.slot.localeCompare(b.slot));}
 async load(slot:string){requireSlot(slot);const record=this.records.get(slot);return record?structuredClone(checked(record,slot)):null;}
 async save(slot:string,snapshot:Snapshot){const record=prepare(slot,snapshot,this.now);newer(record,this.records.get(slot));this.records.set(slot,record);return summary(record);}
 async saveIfUnchanged(slot:string,snapshot:Snapshot,expected:SaveSummary){const record=prepare(slot,snapshot,this.now),previous=this.records.get(slot);if(!unchanged(previous,expected))return null;newer(record,previous);this.records.set(slot,record);return summary(record);}
 async saveIfEmpty(slot:string,snapshot:Snapshot){const record=prepare(slot,snapshot,this.now);if(this.records.has(slot))return null;this.records.set(slot,record);return summary(record);}
 async delete(slot:string){requireSlot(slot);this.records.delete(slot);}
}
export class IndexedDbSaveRepository implements SaveRepository {
 private readonly factory:IDBFactory|undefined;private readonly name:string;private readonly now:()=>number;
 constructor(factory:IDBFactory|undefined=globalThis.indexedDB,name='primal-tribe-origins-saves',now:()=>number=Date.now){this.factory=factory;this.name=name;this.now=now;}
 private open():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
  if(!this.factory){reject(new Error('IndexedDB no disponible'));return;}
  const req=this.factory.open(this.name,1);let blocked=false;
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('saves'))req.result.createObjectStore('saves',{keyPath:'slot'});};
  req.onerror=()=>reject(req.error??new Error('No se pudo abrir IndexedDB'));
  req.onblocked=()=>{blocked=true;reject(new Error('Cierra las otras pestañas del juego e inténtalo de nuevo'));};
  req.onsuccess=()=>{const db=req.result;if(blocked){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};
 });}
 private async transaction<T>(mode:IDBTransactionMode,operation:(store:IDBObjectStore)=>IDBRequest<T>):Promise<T>{
  const db=await this.open();try{return await new Promise<T>((resolve,reject)=>{
   const tx=db.transaction('saves',mode);const req=operation(tx.objectStore('saves'));
   tx.oncomplete=()=>resolve(req.result);
   tx.onabort=()=>reject(tx.error??req.error??new Error('Transacción de guardado cancelada'));
   tx.onerror=()=>reject(tx.error??req.error??new Error('Error de almacenamiento'));
  });}finally{db.close();}
 }
 async list(){const records=await this.transaction('readonly',store=>store.getAll() as IDBRequest<SaveRecord[]>);return records.map(summary).sort((a,b)=>a.slot.localeCompare(b.slot));}
 async load(slot:string){requireSlot(slot);const record=await this.transaction('readonly',store=>store.get(slot) as IDBRequest<SaveRecord|undefined>);return record===undefined?null:checked(record,slot);}
 private async write(record:SaveRecord,expected?:SaveSummary|null):Promise<SaveSummary|null>{
  const db=await this.open();try{return await new Promise<SaveSummary|null>((resolve,reject)=>{
   const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves'),read=store.get(record.slot) as IDBRequest<SaveRecord|undefined>;
   let result:SaveSummary|null=null;
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(tx.error??new Error('Transacción de guardado cancelada'));
   tx.onerror=()=>reject(tx.error??new Error('Error de almacenamiento'));
   read.onsuccess=()=>{const previous=read.result;if(expected===null?!!previous:expected&&!unchanged(previous,expected))return;newer(record,previous);store.put(record);result=summary(record);};
  });}finally{db.close();}
 }
 async save(slot:string,snapshot:Snapshot){return (await this.write(prepare(slot,snapshot,this.now)))!;}
 async saveIfUnchanged(slot:string,snapshot:Snapshot,expected:SaveSummary){return this.write(prepare(slot,snapshot,this.now),expected);}
 async saveIfEmpty(slot:string,snapshot:Snapshot){return this.write(prepare(slot,snapshot,this.now),null);}
 async delete(slot:string){requireSlot(slot);await this.transaction('readwrite',store=>store.delete(slot));}
}
