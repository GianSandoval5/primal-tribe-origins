import {createInventory,type Inventory} from './inventory.ts';
import type {TechnologyId} from './technology.ts';
import type {CouncilSettings} from './council.ts';
import type {Specialty} from './education.ts';
import type {GatheringJob} from './gathering.ts';
import {founderIdentity,type Identity} from './identity.ts';
import type {HistorySample} from './history.ts';
export type Job = 'recolector' | 'constructor' | 'cazador' | 'cocinero' | 'guardia' | 'sin asignar' | 'leñador' | 'cantero' | 'artesano' | 'arquero' | 'guerrero de mazo' | 'agricultor' | 'domador' | 'pescador' | 'minero' | 'fundidor' | 'curandero' | 'maestro' | 'explorador' | 'armero' | 'cuidador' | 'DJ';
export type Activity = 'trabajar' | 'comer' | 'dormir' | 'descansar' | 'esperar alimento';
export interface Villager extends Identity { id: string; name: string; job: Job; activity: Activity; hunger: number; energy: number; work: number; inventory: Inventory; thirst?:number; health?:number; enrolled?:boolean; specialty?:Specialty; gathering?:Partial<Record<GatheringJob,number>> }
export interface World { tick: number; food: number; villagers: Villager[]; technologies?:TechnologyId[]; council?:CouncilSettings; history?:HistorySample[] }
export const jobs: Job[] = ['recolector','constructor','cazador','cocinero','guardia','sin asignar','leñador','cantero','artesano','arquero','guerrero de mazo','agricultor','domador','pescador','minero','fundidor','curandero','maestro','explorador','armero','cuidador','DJ'];
const clamp = (value: number) => Math.max(0, Math.min(100, value));
const producesFood = (job: Job) => job === 'cazador' || job === 'recolector';
// Keep the historical eight-founder fixture for existing deterministic simulations.
export function createWorld(count:8|14=8): World {
 const names = ['Akar','Naira','Tarek','Amara','Kiran','Luna','Doran','Maya','Rukan','Sira','Ilan','Yara','Kano','Ayla'];
 const foundingJobs:Job[]=[...jobs.slice(0,8),'recolector','cocinero','agricultor','constructor','leñador','pescador'];
 return {tick:0,food:count===14?20:60,villagers:names.slice(0,count).map((name,i)=>({id:'v'+i,name,...founderIdentity(i),job:count===14&&i===0?'sin asignar':foundingJobs[i]!,activity:'descansar',hunger:0,energy:100,work:0,inventory:createInventory(12)}))};
}
export const createFoundingWorld=():World=>createWorld(14);
// Work assignment is persistent; the activity is only the current action.
export function decideActivity(v: Readonly<Villager>, food: number, kitchen=false): Activity {
 if(v.ageYears<3)return 'descansar';
 if(food>0 && (v.hunger>=90 || (v.activity==='comer' && v.hunger>30))) return 'comer';
 if(v.energy<=20 || (v.activity==='dormir' && v.energy<100)) return 'dormir';
 if(food>0 && v.hunger>=65) return 'comer';
 if(v.hunger>=65 && !producesFood(v.job) && !(kitchen && (v.job==='cocinero'||v.job==='agricultor'||v.job==='pescador'))) return 'esperar alimento';
 return v.ageYears<18||v.job==='sin asignar'?'descansar':'trabajar';
}
export const FOUNDING_GRACE_TICKS=240;
export interface SettlementNeeds {canDine:(v:Villager)=>boolean}
export type ArrivalGate = (v: Villager) => boolean;
function settlementTurn(w:World,v:Villager,slot:number,policy:SettlementNeeds,gate?:ArrivalGate,meals?:MealService):void {
 const grace=w.tick<=FOUNDING_GRACE_TICKS;
 if(grace){v.hunger=0;v.energy=100;}
 const normal=v.ageYears<18||v.job==='sin asignar'?'descansar':'trabajar';
 const wantsMeal=!grace&&v.ageYears>=3&&(w.food>0||meals?.reserved(v.id))&&(v.hunger>=65||v.activity==='comer'&&v.hunger>30);
 const needsSleep=!grace&&v.ageYears>=3&&(v.energy<=20||v.activity==='dormir'&&v.energy<100);
 const dine=()=>!!wantsMeal&&policy.canDine(v);
 v.activity=v.ageYears<3?'descansar':v.hunger>=90&&dine()?'comer':needsSleep?'dormir':dine()?'comer':normal;
 const delivered=meals?.delivered(v.id)??false;
 const arrived=gate?.(v)??true;
 if(grace){v.hunger=0;v.energy=100;if(arrived&&v.activity==='trabajar')v.work++;return;}
 // Stagger metabolism by stable population slot; walking or waiting does not consume three energy units per second.
 if(arrived&&v.activity==='comer'){if(!delivered)w.food--;v.hunger=clamp(v.hunger-35);return;}
 if((w.tick+slot)%4===0)v.hunger=clamp(v.hunger+1);
 if(!arrived)return;
 if(v.activity==='trabajar'){v.work++;if((w.tick+slot)%3===0)v.energy=clamp(v.energy-1);}
 else if(v.activity==='dormir')v.energy=clamp(v.energy+4);
 else if((w.tick+slot)%3===0)v.energy=clamp(v.energy+1);
}
export interface MealService {reserved:(id:string)=>boolean;delivered:(id:string)=>boolean}
function performActivity(world: World, v: Villager, gate?: ArrivalGate, kitchen=false,meals?:MealService): void {
 const delivered=meals?.delivered(v.id)??false;
 v.activity=decideActivity(v,meals?.reserved(v.id)?Math.max(1,world.food):world.food,kitchen);
 if(gate && !gate(v)){v.hunger=clamp(v.hunger+1);return;}
 switch(v.activity){
  case 'comer': if(!delivered)world.food--;v.hunger=clamp(v.hunger-35);break;
  case 'dormir': v.energy=clamp(v.energy+12);v.hunger=clamp(v.hunger+1);break;
  case 'trabajar': v.hunger=clamp(v.hunger+2);v.energy=clamp(v.energy-3);v.work++;if(!kitchen&&producesFood(v.job))world.food++;break;
  case 'descansar': case 'esperar alimento': v.hunger=clamp(v.hunger+2);v.energy=clamp(v.energy+2);break;
 }
}
export function step(world: World, gate?: ArrivalGate, kitchen=false,meals?:MealService,settlement?:SettlementNeeds): void {
 // Rotate the first actor so scarce food is not always allocated in founder order.
 const count=world.villagers.length;
 const start=count===0?0:world.tick%count;
 world.tick++;
 for(let i=0;i<count;i++){const slot=(start+i)%count,v=world.villagers[slot]!;if(settlement)settlementTurn(world,v,slot,settlement,gate,meals);else performActivity(world,v,gate,kitchen,meals);}
}
