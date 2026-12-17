import {quantity,freeCapacity} from './inventory.ts';
import {rawFood,rawSpace} from './kitchen.ts';
import {missing,needsConstruction} from './construction.ts';
import type {Villager,World} from './world.ts';
import type {SpatialWorld} from './spatial.ts';
export const notices=['¡Sin comida!','¡Falta madera!','¡Falta piedra!','¡Sin ingredientes!','¡Almacén lleno!','¡Sin peces!','¡Sin árboles!','¡Sin roca!','¡Sin asiento!','¡Necesito equipo!','¡Falta armería!','¡Falta cocina!','¡Sin fruta silvestre!'] as const;
export type ResourceNotice=typeof notices[number];
export function resourceNotice(v:Villager,w:World,s:SpatialWorld):ResourceNotice|null{
 if(v.ageYears<3)return null;const a=s.agents.get(v.id);if(!a)return null;
 if(v.hunger>=65&&w.food===0&&v.activity==='esperar alimento')return '¡Sin comida!';
 if(v.activity==='comer'&&a.blocked&&s.kitchen&&s.kitchen.reservations.size>=s.kitchen.seats.length)return '¡Sin asiento!';
 if(v.activity!=='trabajar'||!a.blocked)return null;
 if(a.weaponAction==='no-weapon')return '¡Necesito equipo!';
 if(v.job==='armero'&&s.arsenal&&!s.buildings.some(b=>b.kind==='armería'&&b.stage===6))return '¡Falta armería!';
 const bag=s.depot.inventory;
 if(v.job==='leñador'||v.job==='cantero'){
  const resource=v.job==='leñador'?'madera':'piedra';
  if(s.hauling.get(v.id)?.phase==='storage-full'||freeCapacity(bag)===0)return '¡Almacén lleno!';
  if(!s.nodes.some(n=>n.resource===resource&&n.remaining>0))return resource==='madera'?'¡Sin árboles!':'¡Sin roca!';
 }
 if(v.job==='cocinero'&&!s.kitchen)return '¡Falta cocina!';
 if(v.job==='cocinero'&&s.kitchen&&w.food<s.kitchen.capacity&&rawFood(bag)+rawFood(v.inventory)===0)return '¡Sin ingredientes!';
 if(['recolector','cazador','pescador','agricultor'].includes(v.job)&&rawSpace(bag)===0)return '¡Almacén lleno!';
 if(v.job==='recolector'&&s.wildFruit&&quantity(v.inventory,'fruta')===0&&s.wildFruit.sources.every(p=>p.stock===0))return '¡Sin fruta silvestre!';
 if(v.job==='pescador'&&s.fishing?.sites.every(p=>p.stock===0)&&quantity(v.inventory,'peces')===0)return '¡Sin peces!';
 if(v.job==='constructor'){
  const pending=s.buildings.filter(needsConstruction);
  for(const r of ['madera','piedra'] as const)if(pending.some(b=>missing(b,r)>0)&&quantity(bag,r)+quantity(v.inventory,r)===0)return r==='madera'?'¡Falta madera!':'¡Falta piedra!';
 }
 return null;
}
