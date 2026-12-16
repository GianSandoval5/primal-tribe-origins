import type {Auth} from 'firebase/auth';
import type {Snapshot} from '../persistence/snapshot.ts';
import type {CloudRecord} from './record.ts';
import {readCloudSave,writeCloudSave} from './saves.ts';
export interface CloudLocalActions {capture:()=>Snapshot;recover:(slot:string,snapshot:Snapshot)=>Promise<boolean>}
export function mountCloudPanel(panel:HTMLElement,auth:Auth,local:CloudLocalActions){
 const section=panel.querySelector<HTMLElement>('[data-cloud-saves]')!,slot=section.querySelector<HTMLSelectElement>('[data-cloud-slot]')!,target=section.querySelector<HTMLSelectElement>('[data-cloud-target]')!;
 const status=section.querySelector<HTMLElement>('[data-cloud-status]')!,read=section.querySelector<HTMLButtonElement>('[data-cloud-read]')!,upload=section.querySelector<HTMLButtonElement>('[data-cloud-upload]')!,recover=section.querySelector<HTMLButtonElement>('[data-cloud-recover]')!;
 let uid:string|null=null,epoch=0,busy=false,preview:{record:CloudRecord;snapshot:Snapshot}|null=null,checked=false;
 function controls(){section.hidden=!uid;slot.disabled=target.disabled=busy;read.disabled=!uid||busy;upload.disabled=!uid||busy||!checked;recover.disabled=!uid||busy||!checked||!preview;}
 function clear(){preview=null;checked=false;status.textContent='Consulta una ranura de nube antes de guardar o recuperar.';controls();}
 function describe(){status.textContent=preview?'Nube: tiempo '+preview.record.tick+' · '+preview.record.population+' habitantes.':'Ranura de nube vacía.';}
 function error(e:unknown){status.textContent='No se completó la operación de nube. '+(e instanceof Error?e.message.slice(0,180):'Comprueba conexión y permisos.');}
 slot.onchange=clear;
 read.onclick=async()=>{
  if(!uid||busy)return;const owner=uid,generation=epoch,chosen=slot.value;busy=true;clear();
  try{const value=await readCloudSave(auth,chosen,owner);if(epoch!==generation||auth.currentUser?.uid!==owner)return;preview=value;checked=true;describe();}
  catch(e){if(epoch===generation)error(e);}finally{if(epoch===generation){busy=false;controls();}}
 };
 upload.onclick=async()=>{
  if(!uid||busy||!checked)return;const owner=uid,generation=epoch,chosen=slot.value,expected=preview?.record.revision??null;
  if(!confirm('¿Guardar el mundo actual en la nube, ranura '+chosen+' de tu cuenta? '+(preview?'Se sustituirá la copia consultada.':'Se creará una copia nueva.')+' Las partidas locales de este navegador son compartidas.'))return;
  busy=true;controls();
  try{const result=await writeCloudSave(auth,chosen,owner,local.capture(),expected);if(epoch!==generation||auth.currentUser?.uid!==owner)return;checked=false;preview=null;status.textContent=result?'Copia confirmada en Firebase · Tiempo '+result.tick+'. Consulta de nuevo para otra operación.':'La ranura cambió. No se sobrescribió; consulta de nuevo.';}
  catch(e){if(epoch===generation){checked=false;preview=null;error(e);}}finally{if(epoch===generation){busy=false;controls();}}
 };
 recover.onclick=async()=>{
  if(!uid||busy||!checked||!preview)return;const owner=uid,generation=epoch,chosen=target.value;
  if(!confirm('¿Recuperar la copia consultada en la ranura local '+chosen+'? Debe estar vacía. Esta copia será visible a quienes usen este navegador.'))return;
  if(auth.currentUser?.uid!==owner)return;
  busy=true;controls();
  try{const saved=await local.recover(chosen,preview.snapshot);if(epoch!==generation)return;status.textContent=saved?'Copia recuperada localmente. Abre la ranura desde Partidas locales.':'La ranura local está ocupada. No se sobrescribió.';}
  catch(e){if(epoch===generation)error(e);}finally{if(epoch===generation){busy=false;controls();}}
 };
 controls();
 return (next:string|null)=>{epoch++;uid=next;busy=false;clear();};
}
