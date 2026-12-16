export const councilModes=['manual','asistido','delegado'] as const;
export const councilPriorities=['alimento','construcción','defensa','bienestar'] as const;
export type CouncilMode=typeof councilModes[number];
export type CouncilPriority=typeof councilPriorities[number];
export interface CouncilSettings {mode:CouncilMode;priority:CouncilPriority}
export interface CouncilPerson {id:string;name:string;ageYears:number;job:string;activity:string;hunger:number;energy:number;work:number}
export interface CouncilWorld {tick:number;food:number;villagers:readonly CouncilPerson[];council?:CouncilSettings}
export interface CouncilNeeds {kitchen:boolean;rawFood:number;farm:boolean;construction:number;woodMissing:number;stoneMissing:number;woodAvailable:boolean;stoneAvailable:boolean;archery:boolean;territorialDefense?:boolean;busy:readonly string[]}
export type CouncilJob='recolector'|'cocinero'|'agricultor'|'constructor'|'leñador'|'cantero'|'arquero'|'guardia';
export interface CouncilAdvice {id:string;job:CouncilJob;reason:string}
import {BASE_COUNCIL_INTERVAL} from './leadership.ts';
export const COUNCIL_INTERVAL=BASE_COUNCIL_INTERVAL;
const adult=(v:CouncilPerson)=>Number.isFinite(v.ageYears)&&v.ageYears>=18;
export function validCouncil(value:unknown):boolean {
 if(value===undefined)return true;
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const v=value as Record<string,unknown>;
 return Object.keys(v).length===2&&Object.hasOwn(v,'mode')&&Object.hasOwn(v,'priority')&&(councilModes as readonly unknown[]).includes(v.mode)&&(councilPriorities as readonly unknown[]).includes(v.priority);
}
export function councilSettings(world:CouncilWorld):CouncilSettings{return world.council??{mode:'manual',priority:'alimento'};}
export function setCouncil(world:CouncilWorld,mode:CouncilMode,priority:CouncilPriority):boolean {
 if(!validCouncil({mode,priority}))return false;
 world.council={mode,priority};return true;
}
export function councilMembers(world:CouncilWorld,chiefId:string|null):CouncilPerson[]{
 if(!world.villagers.some(v=>v.id===chiefId&&adult(v)))return [];
 return world.villagers.filter(v=>adult(v)&&v.id!==chiefId).sort((a,b)=>b.work-a.work||b.ageYears-a.ageYears||a.id.localeCompare(b.id)).slice(0,3);
}
export function recommendCouncil(world:CouncilWorld,chiefId:string|null,needs:CouncilNeeds):CouncilAdvice|null {
 if(!validCouncil(world.council)||!councilMembers(world,chiefId).length)return null;
 const idle=world.villagers.filter(v=>adult(v)&&v.id!==chiefId&&v.job==='sin asignar'&&v.activity==='descansar'&&v.hunger<65&&v.energy>20&&!needs.busy.includes(v.id)).sort((a,b)=>b.energy-a.energy||a.hunger-b.hunger||a.id.localeCompare(b.id))[0];
 if(!idle)return null;
 const workers=(job:string)=>world.villagers.filter(v=>adult(v)&&v.job===job).length;
 const advice=(job:CouncilJob,reason:string):CouncilAdvice=>({id:idle.id,job,reason});
 const food=():CouncilAdvice|null=>{
  if(needs.kitchen&&workers('cocinero')===0&&(needs.rawFood>0||workers('recolector')+workers('cazador')+workers('agricultor')+workers('pescador')>0))return advice('cocinero','Preparar alimento en la cocina comunal');
  if(workers('recolector')+workers('cazador')+workers('agricultor')+workers('pescador')<Math.max(1,Math.ceil(world.villagers.length/4)))return advice('recolector','Reforzar el suministro de alimentos');
  if(needs.farm&&workers('agricultor')===0)return advice('agricultor','Aprovechar las parcelas existentes');
  return null;
 };
 const construction=():CouncilAdvice|null=>{
  if(needs.construction<=0)return null;
  if(needs.woodMissing>0&&needs.woodAvailable&&workers('leñador')===0)return advice('leñador','Obras con falta de madera');
  if(needs.stoneMissing>0&&needs.stoneAvailable&&workers('cantero')===0)return advice('cantero','Obras con falta de piedra');
  if(workers('constructor')<Math.min(2,needs.construction))return advice('constructor','Atender las obras pendientes');
  return null;
 };
 // Emergency nutrition precedes every policy. No forced reassignment of existing workers.
 if(world.food<Math.max(4,world.villagers.length*2)){const urgent=food();if(urgent)return urgent;}
 const priority=councilSettings(world).priority;
 if(priority==='alimento')return food()??construction();
 if(priority==='construcción')return construction()??food();
 if(priority==='defensa')return needs.territorialDefense&&workers('guardia')===0?advice('guardia','Vigilar las fronteras del territorio'):needs.archery&&workers('arquero')===0?advice('arquero','Entrenar en el campo de arquería'):food()??construction();
 // Wellbeing avoids assigning nonessential work while provisions are adequate.
 return null;
}
export function runCouncil(world:CouncilWorld,chiefId:string|null,needs:CouncilNeeds,assign:(id:string,job:CouncilJob)=>boolean,automatic:boolean,interval=COUNCIL_INTERVAL):boolean {
 const mode=councilSettings(world).mode;
 if(automatic?(mode!=='delegado'||world.tick%interval!==0):mode!=='asistido')return false;
 const advice=recommendCouncil(world,chiefId,needs);
 return advice!==null&&assign(advice.id,advice.job);
}
