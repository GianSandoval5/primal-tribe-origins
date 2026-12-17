import {quantity,withdraw,type Inventory,type Resource} from './inventory.ts';
export const technologyIds=['almacenaje','herramientas','irrigacion','metalurgia','bronce','hierro'] as const;
export type TechnologyId=typeof technologyIds[number];
export interface TechnologyWorld {technologies?:TechnologyId[]}
interface Technology {name:string;description:string;requires:readonly TechnologyId[];cost:readonly (readonly [Resource,number])[]}
export const technologies:Readonly<Record<TechnologyId,Technology>>={
 almacenaje:{name:'Almacenaje organizado',description:'Organiza el depósito comunal y desbloquea la investigación agrícola. El depósito de la tribu no tiene límite.',requires:[],cost:[['madera',12],['piedra',6]]},
 herramientas:{name:'Herramientas perfeccionadas',description:'Los recolectores de madera y piedra equipados extraen una unidad adicional por acción.',requires:[],cost:[['madera',8],['piedra',12]]},
 irrigacion:{name:'Agricultura organizada',description:'Una unidad adicional de crecimiento cuando el clima permite crecer. Inicia la era agrícola.',requires:['almacenaje','herramientas'],cost:[['madera',12],['piedra',8],['fruta',6]]},
 metalurgia:{name:'Metalurgia del cobre',description:'Desbloquea la Era del Cobre y permite instalar una veta y un horno comunal.',requires:['irrigacion'],cost:[['madera',10],['piedra',10]]},
 bronce:{name:'Aleación de bronce',description:'Desbloquea la Edad del Bronce, la extracción de estaño y herramientas de bronce.',requires:['metalurgia'],cost:[['cobre',4],['piedra',8]]},
 hierro:{name:'Metalurgia del hierro',description:'Desbloquea la Edad del Hierro, una veta ferrífera y herramientas de hierro.',requires:['bronce'],cost:[['bronce',4],['piedra',12]]}
};
export const STORAGE_BONUS=60;
const isTechnology=(id:unknown):id is TechnologyId=>typeof id==='string'&&(technologyIds as readonly string[]).includes(id);
export function validTechnologies(value:unknown):boolean {
 if(value===undefined)return true;
 if(!Array.isArray(value)||value.length>technologyIds.length)return false;
 const seen=new Set<TechnologyId>();
 for(const id of value){if(!isTechnology(id)||seen.has(id)||!technologies[id].requires.every(r=>seen.has(r)))return false;seen.add(id);}
 return true;
}
export function hasTechnology(world:Readonly<TechnologyWorld>,id:TechnologyId):boolean{return world.technologies?.includes(id)??false;}
export function currentEra(world:Readonly<TechnologyWorld>):'Edad de Piedra'|'Agricultura'|'Edad del Cobre'|'Edad del Bronce'|'Edad del Hierro'{return hasTechnology(world,'hierro')?'Edad del Hierro':hasTechnology(world,'bronce')?'Edad del Bronce':hasTechnology(world,'metalurgia')?'Edad del Cobre':hasTechnology(world,'irrigacion')?'Agricultura':'Edad de Piedra';}
export type ResearchStatus='available'|'learned'|'prerequisites'|'materials'|'invalid';
export function researchStatus(world:Readonly<TechnologyWorld>,bag:Readonly<Inventory>,id:unknown):ResearchStatus {
 if(!isTechnology(id)||!validTechnologies(world.technologies)||!Number.isSafeInteger(bag.capacity)||bag.capacity<0||bag.capacity>1000000)return 'invalid';
 if(hasTechnology(world,id))return 'learned';
 const tech=technologies[id];
 if(!tech.requires.every(r=>hasTechnology(world,r)))return 'prerequisites';
 if(id==='almacenaje'&&bag.capacity>1000000-STORAGE_BONUS)return 'invalid';
 if(!tech.cost.every(([r,n])=>Number.isSafeInteger(quantity(bag,r))&&quantity(bag,r)>=n))return 'materials';
 return 'available';
}
export function researchTechnology(world:TechnologyWorld,bag:Inventory,id:unknown):boolean {
 if(!isTechnology(id)||researchStatus(world,bag,id)!=='available')return false;
 for(const [r,n] of technologies[id].cost)withdraw(bag,r,n);
 if(id==='almacenaje')bag.capacity+=STORAGE_BONUS;
 world.technologies=[...(world.technologies??[]),id];
 return true;
}
export function harvestResearchBonus(world:Readonly<TechnologyWorld>,equipped:boolean):number{return equipped&&hasTechnology(world,'herramientas')?1:0;}
export function farmResearchBonus(world:Readonly<TechnologyWorld>):number{return hasTechnology(world,'irrigacion')?1:0;}
