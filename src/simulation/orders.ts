import {jobs,type Job,type World} from './world.ts';
import {lifeStage} from './identity.ts';
export type OrderResult = { ok:true; count:number } | { ok:false; reason:'empty'|'unknown-job'|'unknown-villager'|'underage' };
export function assignJob(world:World,ids:readonly string[],job:Job):OrderResult {
 if(ids.length===0) return {ok:false,reason:'empty'};
 if(!jobs.includes(job)) return {ok:false,reason:'unknown-job'};
 const unique=[...new Set(ids)];
 const targets=unique.map(id=>world.villagers.find(v=>v.id===id));
 if(targets.some(v=>!v)) return {ok:false,reason:'unknown-villager'};
 if(job!=='sin asignar' && targets.some(v=>v && !['adulto','anciano'].includes(lifeStage(v.ageYears)))) return {ok:false,reason:'underage'};
 for(const v of targets) v!.job=job;
 return {ok:true,count:unique.length};
}
