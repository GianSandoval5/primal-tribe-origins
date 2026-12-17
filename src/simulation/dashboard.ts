import {jobs,type World,type Job} from './world.ts';
import type {SpatialWorld,AgentTravel} from './spatial.ts';
import {completed,needsConstruction} from './construction.ts';
import {bedCapacity,lodgingSlots} from './bed-slots.ts';
import {institutionSlots} from './institution-slots.ts';
import {daycareSlots} from './daycare.ts';
import {clubSlots} from './nightclub.ts';
import {quantity} from './inventory.ts';
import {rawFood} from './kitchen.ts';
import {readyForDefense,defensePower} from './training-readiness.ts';
import type {ManagementCategory} from '../render/management.ts';
export interface DashboardAlert {id:string;message:string;category:ManagementCategory;urgent:boolean}
export interface ServiceMetric {name:string;capacity:number;occupied:number;staff:number;category:ManagementCategory}
export function dashboardSummary(w:World,s:SpatialWorld){
 const population={babies:0,children:0,teens:0,adults:0,elders:0},professions=jobs.map(job=>({job,count:0}));
 const living=new Set(w.villagers.map(v=>v.id)),couples=new Set<string>();
 let hungry=0,tired=0,thirsty=0,sick=0,unassigned=0,working=0;
 for(const v of w.villagers){
  population[v.ageYears<3?'babies':v.ageYears<12?'children':v.ageYears<18?'teens':v.ageYears<60?'adults':'elders']++;
  if(v.ageYears>=18){const row=professions.find(p=>p.job===v.job);if(row)row.count++;if(v.job==='sin asignar')unassigned++;if(v.activity==='trabajar')working++;}
  if(v.ageYears>=3){if(v.hunger>=65)hungry++;if(v.energy<=20)tired++;if((v.thirst??0)>=65)thirsty++;if((v.health??100)<70)sick++;}
  if(v.ageYears>=18&&v.partnerId&&living.has(v.partnerId)&&w.villagers.some(p=>p.id===v.partnerId&&p.partnerId===v.id&&p.ageYears>=18))couples.add([v.id,v.partnerId].sort().join('|'));
 }
 const finished=s.buildings.filter(completed),houses=finished.filter(b=>b.kind==='cabaña'||b.kind==='casa del jefe');
 let beds=0,reservedBeds=0;
 for(const b of houses){const cap=bedCapacity(b);beds+=cap;const family=s.homes?.get(b.id);reservedBeds+=Math.min(cap,lodgingSlots(b).filter(slot=>s.beds.has(slot.key)||!!family&&slot.index<2).length);}
 const staff=(job:Job)=>w.villagers.filter(v=>v.ageYears>=18&&v.job===job).length;
 const occupancy=(points:readonly {x:number;z:number}[],predicate:(a:AgentTravel)=>boolean)=>[...s.agents.values()].filter(a=>a.executing&&predicate(a)&&points.some(p=>p.x===a.position.x&&p.z===a.position.z)).length;
 const school=finished.filter(b=>b.kind==='escuela').flatMap(institutionSlots),clinic=finished.filter(b=>b.kind==='clínica').flatMap(institutionSlots),daycare=finished.filter(b=>b.kind==='guardería').flatMap(daycareSlots),club=finished.filter(b=>b.kind==='discoteca').flatMap(b=>clubSlots(b).map(s=>s.point));
 const services:ServiceMetric[]=[
  {name:'Cocina',capacity:s.kitchen?.seats.length??0,occupied:s.kitchen?.reservations.size??0,staff:staff('cocinero'),category:'economy'},
  {name:'Escuela',capacity:school.length,occupied:occupancy(school,a=>a.educationAction==='studying'),staff:staff('maestro'),category:'construction'},
  {name:'Clínica',capacity:clinic.length,occupied:occupancy(clinic,a=>a.wellbeingAction==='patient'),staff:staff('curandero'),category:'construction'},
  {name:'Guardería',capacity:daycare.length,occupied:occupancy(daycare,a=>a.daycareAction==='playing'),staff:staff('cuidador'),category:'construction'},
  {name:'Discoteca',capacity:club.length,occupied:occupancy(club,a=>a.clubAction==='dancing'||a.clubAction==='swimming'),staff:staff('DJ'),category:'construction'}
 ];
 const food={prepared:w.food,raw:rawFood(s.depot.inventory)},stock={wood:quantity(s.depot.inventory,'madera'),stone:quantity(s.depot.inventory,'piedra')};
 const construction={finished:finished.length,building:s.buildings.filter(b=>!completed(b)).length,upgrading:s.buildings.filter(b=>b.upgrade!==null).length};
 const defense={guards:staff('guardia'),trained:w.villagers.filter(v=>readyForDefense(v,s)).length,readyPoints:w.villagers.reduce((n,v)=>n+defensePower(v,s),0),archers:staff('arquero'),mace:staff('guerrero de mazo'),trainingSlots:(s.archery?.lanes.length??0)+(s.mace?.stations.length??0),active:!!s.raids?.active,repelled:s.raids?.repelled??0,breached:s.raids?.breached??0};
 const families={couples:couples.size,homes:s.homes?.size??0,pregnancies:s.families?.pregnancies.size??0,nurseries:s.families?.nurseries.size??0};
 const alerts:DashboardAlert[]=[];
 const alert=(id:string,message:string,category:ManagementCategory,urgent=false)=>alerts.push({id,message,category,urgent});
 if(defense.active)alert('raid','Incursión activa: revisa la defensa.','territory',true);
 if(hungry)alert('hunger',hungry+' habitantes con hambre elevada.','economy',true);
 if(sick)alert('health',sick+' habitantes necesitan atención.','economy',true);
 if(thirsty)alert('thirst',thirsty+' habitantes con sed elevada.','economy',true);
 if(tired)alert('energy',tired+' habitantes necesitan dormir.','family');
 if(!s.kitchen)alert('kitchen','Construye una cocina para preparar alimentos.','construction');
 else if(!staff('cocinero'))alert('cook','La cocina no tiene cocinero asignado.','people');
 if(food.prepared<Math.min(8,w.villagers.length)&&w.villagers.length>0)alert('food','Reserva de platos preparados baja.','economy');
 if(couples.size>families.homes)alert('home','Hay parejas sin vivienda familiar asignada.','construction');
 if(s.buildings.some(needsConstruction)&&!staff('constructor'))alert('builder','Hay obras sin constructor asignado.','people');
 for(const service of services.slice(1))if(service.capacity&&!service.staff)alert('staff-'+service.name,service.name+' sin personal asignado.','people');
 if(unassigned)alert('jobs',unassigned+' adultos sin profesión asignada.','people');
 return {total:w.villagers.length,population,professions,working,unassigned,needs:{hungry,tired,thirsty,sick},housing:{houses:houses.length,beds,reservedBeds,freeBeds:Math.max(0,beds-reservedBeds)},families,food,stock,construction,defense,services,alerts};
}
export type DashboardSummary=ReturnType<typeof dashboardSummary>;
export type ResourceSample={tick:number;prepared:number;raw:number;wood:number;stone:number;population:number};
export function sampleResources(history:ResourceSample[],tick:number,d:DashboardSummary){
 if(history.length&&tick<history[history.length-1]!.tick)history.length=0;
 const sample={tick,prepared:d.food.prepared,raw:d.food.raw,wood:d.stock.wood,stone:d.stock.stone,population:d.total};
 if(history.at(-1)?.tick===tick)history[history.length-1]=sample;else history.push(sample);
 while(history.length>61||history.length>1&&history[0]!.tick<tick-60)history.shift();
}
export function resourceTrend(history:readonly ResourceSample[]){
 const first=history[0],last=history.at(-1);if(!first||!last||last.tick===first.tick)return null;
 return {ticks:last.tick-first.tick,prepared:last.prepared-first.prepared,raw:last.raw-first.raw,wood:last.wood-first.wood,stone:last.stone-first.stone,population:last.population-first.population};
}
