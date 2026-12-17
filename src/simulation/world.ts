import {createInventory,type Inventory} from './inventory.ts';
import type {TechnologyId} from './technology.ts';
import type {CouncilSettings} from './council.ts';
import type {Specialty} from './education.ts';
import type {GatheringJob} from './gathering.ts';
import {founderIdentity,type Identity} from './identity.ts';
export type Job = 'recolector' | 'constructor' | 'cazador' | 'cocinero' | 'guardia' | 'sin asignar' | 'leñador' | 'cantero' | 'artesano' | 'arquero' | 'guerrero de mazo' | 'agricultor' | 'domador' | 'pescador' | 'minero' | 'fundidor' | 'curandero' | 'maestro' | 'explorador' | 'armero';
export type Activity = 'trabajar' | 'comer' | 'dormir' | 'descansar' | 'esperar alimento';
export interface Villager extends Identity { id: string; name: string; job: Job; activity: Activity; hunger: number; energy: number; work: number; inventory: Inventory; thirst?:number; health?:number; enrolled?:boolean; specialty?:Specialty; gathering?:Partial<Record<GatheringJob,number>> }
export interface World { tick: number; food: number; villagers: Villager[]; technologies?:TechnologyId[]; council?:CouncilSettings }
export const jobs: Job[] = ['recolector','constructor','cazador','cocinero','guardia','sin asignar','leñador','cantero','artesano','arquero','guerrero de mazo','agricultor','domador','pescador','minero','fundidor','curandero','maestro','explorador','armero'];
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
export type ArrivalGate = (v: Villager) => boolean;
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
export function step(world: World, gate?: ArrivalGate, kitchen=false,meals?:MealService): void {
 // Rotate the first actor so scarce food is not always allocated in founder order.
 const count=world.villagers.length;
 const start=count===0?0:world.tick%count;
 world.tick++;
 for(let i=0;i<count;i++) performActivity(world,world.villagers[(start+i)%count]!,gate,kitchen,meals);
}
