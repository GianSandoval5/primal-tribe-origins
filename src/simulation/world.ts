export type Job = 'recolector' | 'constructor' | 'cazador' | 'cocinero' | 'guardia' | 'sin asignar';
export type Activity = 'trabajar' | 'comer' | 'dormir' | 'descansar';
export interface Villager { id: string; name: string; job: Job; activity: Activity; hunger: number; energy: number; work: number }
export interface World { tick: number; food: number; villagers: Villager[] }
export const jobs: Job[] = ['recolector','constructor','cazador','cocinero','guardia','sin asignar'];
export function createWorld(): World {
 const names = ['Akar','Naira','Tarek','Amara','Kiran','Luna','Doran','Maya'];
 return {tick:0,food:60,villagers:names.map((name,i)=>({id:'v'+i,name,job:jobs[i%jobs.length]!,activity:'descansar',hunger:0,energy:100,work:0}))};
}
export function step(world: World): void {
 world.tick++;
 for(const v of world.villagers){
  if(v.activity==='dormir' && v.energy<100){v.energy=Math.min(100,v.energy+12);v.hunger=Math.min(100,v.hunger+1);continue;}
  if(v.activity==='comer' && v.hunger>0 && world.food>0){world.food--;v.hunger=Math.max(0,v.hunger-35);continue;}
  if(v.hunger>=65 && world.food>0){v.activity='comer';world.food--;v.hunger=Math.max(0,v.hunger-35);continue;}
  if(v.energy<=20){v.activity='dormir';v.energy=Math.min(100,v.energy+12);continue;}
  v.activity=v.job==='sin asignar'?'descansar':'trabajar';
  v.hunger=Math.min(100,v.hunger+2);
  if(v.activity==='trabajar'){v.energy=Math.max(0,v.energy-3);v.work++;if(v.job==='cazador'||v.job==='recolector')world.food++;}
  else v.energy=Math.min(100,v.energy+2);
 }
}
