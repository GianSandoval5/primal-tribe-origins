import {GROW_TICKS,YIELD,type Farm,type Plot,type FarmAction} from '../simulation/farm.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
import type {Villager} from '../simulation/world.ts';
export function plotView(p:Plot){
 const scale=p.stage==='ripe'?1:p.stage==='growing'?.2+.8*Math.max(0,Math.min(1,p.growth/GROW_TICKS)):0;
 return {scale,seeds:p.stage==='sown',fruit:p.stage==='ripe'?Math.max(0,Math.min(YIELD,p.fruit)):0,reserved:p.owner!==null,label:{empty:'Disponible',sown:'Sembrado',growing:'Creciendo',ripe:'Maduro'}[p.stage]};
}
export function farmSummary(f:Farm){return {total:f.plots.length,reserved:f.plots.filter(p=>p.owner!==null).length,ripe:f.plots.filter(p=>p.stage==='ripe').length,fruit:f.plots.reduce((n,p)=>n+p.fruit,0)};}
export function farmView(v:Villager,a:AgentTravel,moving:boolean):FarmAction['kind']|null{return v.job==='agricultor'&&v.activity==='trabajar'&&a.executing&&!moving?a.farmAction??null:null;}
export const farmLabels:Record<FarmAction['kind'],string>={sow:'Sembrando',water:'Recogiendo agua',irrigate:'Regando',harvest:'Cosechando',store:'Entregando fruta'};
