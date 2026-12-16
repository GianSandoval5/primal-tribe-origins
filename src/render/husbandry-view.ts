import {ADULT_AGE,MAX_FEED,FEED_AT,type CareAction} from '../simulation/husbandry.ts';
import type {Animal,Fauna} from '../simulation/fauna.ts';
import type {Villager} from '../simulation/world.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
export function growthView(a:Animal){
 const c=a.care;
 if(!c)return {scale:1,stage:'Adulto',nutrition:null,sex:null,hungry:false};
 const age=Math.max(0,Math.min(ADULT_AGE,c.age)),food=Math.max(0,Math.min(MAX_FEED,c.food));
 return {scale:.45+.55*age/ADULT_AGE,stage:age===ADULT_AGE?'Adulto':age<ADULT_AGE/2?'Cría':'Joven',nutrition:Math.round(food/MAX_FEED*100),sex:c.sex,hungry:food<=FEED_AT};
}
export function missingAnimalIds(f:Fauna,existing:ReadonlySet<string>){
 return f.animals.filter(a=>a.alive&&!existing.has(a.id)).map(a=>a.id);
}
export function careView(v:Villager,a:AgentTravel,moving:boolean):CareAction['kind']|null{
 return v.job==='domador'&&v.activity==='trabajar'&&a.executing&&!moving?a.careAction??null:null;
}
