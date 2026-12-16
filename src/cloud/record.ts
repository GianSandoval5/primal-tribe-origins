import {cloudSavePath} from './config.ts';
import {exportBackup} from '../persistence/backup.ts';
import {importBackup} from '../persistence/import.ts';
import type {Snapshot} from '../persistence/snapshot.ts';
export const MAX_CLOUD_BYTES=800_000;
export interface CloudRecord {uid:string;slot:string;version:1;revision:string;tick:number;population:number;payload:string}
const revisionValid=(r:unknown):r is string=>typeof r==='string'&&/^[a-f0-9]{32}$/.test(r);
const count=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const bytes=(s:string)=>new TextEncoder().encode(s).byteLength;
export function prepareCloudRecord(uid:string,slot:string,snapshot:Snapshot):CloudRecord{
 cloudSavePath(uid,slot);if(uid.length>128)throw new Error('Cuenta inválida');
 const payload=JSON.stringify(JSON.parse(exportBackup(snapshot)));
 if(bytes(payload)>MAX_CLOUD_BYTES)throw new Error('La partida supera 800 KB. Conserva una copia JSON local.');
 // Check compatibility before committing a cloud backup.
 importBackup(payload);
 return {uid,slot,version:1,revision:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''),tick:snapshot.world.tick,population:snapshot.world.villagers.length,payload};
}
export function decodeCloudRecord(raw:unknown,uid:string,slot:string):{record:CloudRecord;snapshot:Snapshot}{
 cloudSavePath(uid,slot);const r=raw as CloudRecord;
 if(!r||typeof r!=='object'||Object.keys(r).length!==7||r.uid!==uid||r.slot!==slot||r.version!==1||!revisionValid(r.revision)||!count(r.tick)||!count(r.population)||r.population>1000||typeof r.payload!=='string'||bytes(r.payload)>MAX_CLOUD_BYTES)throw new Error('Copia de nube incompatible');
 const snapshot=importBackup(r.payload);
 if(snapshot.world.tick!==r.tick||snapshot.world.villagers.length!==r.population)throw new Error('Metadatos de nube incompatibles');
 return {record:r,snapshot};
}
export function matchesRevision(current:CloudRecord|null,expected:string|null):boolean{
 return current===null?expected===null:revisionValid(expected)&&current.revision===expected;
}
