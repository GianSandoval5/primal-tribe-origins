import type {World,Villager} from './world.ts';
import type {DeathRecord} from './lifecycle.ts';
export type History=ReadonlyMap<string,DeathRecord>;
export interface Relative {id:string;name:string;ageYears:number|null;status:'alive'|'deceased'|'unknown';depth:number}
export function peopleIndex(w:World,history?:History):Map<string,Villager>{
 const people=new Map<string,Villager>();for(const [id,r] of history??[])people.set(id,r.person);for(const v of w.villagers)people.set(v.id,v);return people;
}
function distances(id:string,neighbors:(id:string)=>readonly string[],limit=Infinity){
 const seen=new Map<string,number>([[id,0]]),queue=[id];
 for(let i=0;i<queue.length;i++){const current=queue[i]!,depth=seen.get(current)!;if(depth>=limit)continue;for(const next of neighbors(current))if(!seen.has(next)){seen.set(next,depth+1);queue.push(next);}}
 seen.delete(id);return seen;
}
export function closeKin(w:World,a:Villager,b:Villager,history?:History):boolean{
 if(a.id===b.id)return true;
 const people=peopleIndex(w,history);people.set(a.id,a);people.set(b.id,b);
 const parents=(id:string)=>people.get(id)?.parentIds??[];
 const x=distances(a.id,parents),y=distances(b.id,parents);
 // Direct lineage at any known depth, or shared ancestor within two generations of both.
 return x.has(b.id)||y.has(a.id)||[...x].some(([id,d])=>d<=2&&(y.get(id)??Infinity)<=2);
}
export function familyTree(w:World,id:string,history?:History,depth=3){
 const people=peopleIndex(w,history),person=people.get(id);if(!person)return null;
 const live=new Set(w.villagers.map(v=>v.id));
 const relative=(id:string,d:number):Relative=>{const p=people.get(id);return {id,name:p?.name??id,ageYears:p?.ageYears??null,status:live.has(id)?'alive':history?.has(id)?'deceased':'unknown',depth:d};};
 const children=new Map<string,string[]>();for(const v of people.values())for(const parent of new Set(v.parentIds)){const list=children.get(parent)??[];list.push(v.id);children.set(parent,list);}
 const list=(map:Map<string,number>)=>[...map].map(([id,d])=>relative(id,d)).sort((a,b)=>a.depth-b.depth||a.id.localeCompare(b.id));
 const up=list(distances(id,id=>people.get(id)?.parentIds??[],depth));
 const down=list(distances(id,id=>children.get(id)??[],depth));
 const siblings=[...new Set(person.parentIds.flatMap(p=>children.get(p)??[]))].filter(p=>p!==id).sort().map(p=>relative(p,1));
 return {person:relative(id,0),ancestors:up,descendants:down,siblings,partner:person.partnerId?relative(person.partnerId,0):null};
}
