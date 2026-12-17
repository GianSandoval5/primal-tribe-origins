import type {Villager} from './world.ts';
export const gatheringJobs=['leñador','cantero','recolector'] as const;
export type GatheringJob=typeof gatheringJobs[number];
export const MAX_GATHERING_XP=12;
export function gatheringJob(v:Villager):GatheringJob|null{return (gatheringJobs as readonly string[]).includes(v.job)?v.job as GatheringJob:null;}
export function gatheringBatch(v:Villager):number{const job=gatheringJob(v);return 3+(job?v.gathering?.[job]??0:0);}
export function prepareGatherer(v:Villager):void{if(gatheringJob(v))v.inventory.capacity=Math.max(v.inventory.capacity,gatheringBatch(v));}
export function recordGatherDelivery(v:Villager):void{
 const job=gatheringJob(v);if(!job||v.ageYears<18||v.activity!=='trabajar')return;
 v.gathering??={};v.gathering[job]=Math.min(MAX_GATHERING_XP,(v.gathering[job]??0)+1);prepareGatherer(v);
}
