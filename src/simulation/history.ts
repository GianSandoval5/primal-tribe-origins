import type {World} from './world.ts';
import type {SpatialWorld} from './spatial.ts';
import {quantity} from './inventory.ts';
import {rawFood} from './kitchen.ts';

// Bounded, per-world observations rather than a ledger of individual transactions.
export const HISTORY_INTERVAL=10;
export const HISTORY_LIMIT=120;
export const historyMetrics=['prepared','raw','wood','stone','population','children','adults','elders'] as const;
export type HistoryMetric=typeof historyMetrics[number];
export type HistorySample={tick:number}&Record<HistoryMetric,number>;

export function observeHistory(w:World,s:SpatialWorld):HistorySample{
 let children=0,adults=0,elders=0;
 for(const v of w.villagers){if(v.ageYears<18)children++;else if(v.ageYears<60)adults++;else elders++;}
 return {tick:w.tick,prepared:w.food,raw:rawFood(s.depot.inventory),wood:quantity(s.depot.inventory,'madera'),stone:quantity(s.depot.inventory,'piedra'),population:w.villagers.length,children,adults,elders};
}

export function recordHistory(w:World,s:SpatialWorld):void{
 const history=w.history??=[];const last=history.at(-1);
 if(last&&w.tick<last.tick)history.length=0;
 const previous=history.at(-1);
 if(previous&&w.tick-previous.tick<HISTORY_INTERVAL)return;
 history.push(observeHistory(w,s));
 if(history.length>HISTORY_LIMIT)history.splice(0,history.length-HISTORY_LIMIT);
}

// The current observation is displayed even between persisted samples.
// Do not invent observations for elapsed time before history was enabled.
export function historySeries(history:readonly HistorySample[]|undefined,current:HistorySample,window:number):HistorySample[]{
 const points=(history??[]).filter(s=>s.tick<current.tick&&s.tick>=current.tick-window);
 return [...points,current];
}
export function validHistory(value:unknown,tick:number):boolean{
 if(value===undefined)return true;
 if(!Array.isArray(value)||value.length>HISTORY_LIMIT)return false;
 const count=(n:unknown,max=Number.MAX_SAFE_INTEGER):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=max;
 let previous=-HISTORY_INTERVAL;
 for(const sample of value){
  if(!sample||typeof sample!=='object'||Array.isArray(sample)||Object.keys(sample).length!==historyMetrics.length+1||!count(sample.tick,tick)||sample.tick-previous<HISTORY_INTERVAL)return false;
  if(!historyMetrics.every(k=>count(sample[k])))return false;
  if(sample.population>1000||sample.children+sample.adults+sample.elders!==sample.population)return false;
  previous=sample.tick;
 }
 return true;
}
