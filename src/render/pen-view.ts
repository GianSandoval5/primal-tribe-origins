import type {Pen,TameAction} from '../simulation/pen.ts';
import type {Animal,Fauna} from '../simulation/fauna.ts';
import type {Villager} from '../simulation/world.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
import {animalView} from './fauna-view.ts';
export function penSlots(p:Pen,f:Fauna){
 return p.slots.map((position,index)=>{
  const resident=f.animals.find(a=>a.alive&&a.domesticated&&a.position.x===position.x&&a.position.z===position.z);
  const reserved=[...p.tasks].find(([,task])=>task.slot===index);
  const blocked=f.animals.some(a=>a.meat>0&&a.position.x===position.x&&a.position.z===position.z);
  return {index,position,resident:resident??null,handler:reserved?.[0]??null,state:resident?'occupied' as const:reserved?'reserved' as const:blocked?'blocked' as const:'free' as const};
 });
}
export function penSummary(p:Pen,f:Fauna){const slots=penSlots(p,f);return {capacity:slots.length,occupied:slots.filter(s=>s.state==='occupied').length,reserved:slots.filter(s=>s.state==='reserved').length,free:slots.filter(s=>s.state==='free').length};}
export function tameView(v:Villager,a:AgentTravel,moving:boolean):TameAction['kind']|null{return v.job==='domador'&&v.activity==='trabajar'&&a.executing&&!moving?a.tameAction??null:null;}
// Visual separation only: the simulation still escorts both actors in the same cell.
export function escortedPosition(a:Animal,p:Pen|null,fraction:number){
 const v=animalView(a,fraction),task=a.owner===null?undefined:p?.tasks.get(a.owner);
 if(task?.phase!=='escort'||task.animalId!==a.id||!v.moving)return {x:v.x,z:v.z};
 return {x:v.x-.45*(a.position.x-a.previous.x),z:v.z-.45*(a.position.z-a.previous.z)};
}
