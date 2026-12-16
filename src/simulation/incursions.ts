import {sameRaidPoint,validRaidWarrior,type RaidWarrior} from './raid-warrior.ts';
export interface RaidPoint {x:number;z:number}
export interface Raid {position:RaidPoint;started:number;deadline:number;defense:number;rivalId?:string;warrior?:RaidWarrior}
export type RaidOutcome='repelled'|'breached';
export interface RaidState {nextTick:number;active:Raid|null;repelled:number;breached:number;lastOutcome:RaidOutcome|null}
export const RAID_INTERVAL=120,RAID_DURATION=24,DEFENSE_TARGET=6,GUARD_RADIUS=5;
export function createRaids(tick:number):RaidState{return {nextTick:tick+RAID_INTERVAL,active:null,repelled:0,breached:0,lastOutcome:null};}
const distance=(a:RaidPoint,b:RaidPoint)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
// A deterministic, abstract frontier incident. Only present guards contribute; no combat injuries.
export function tickRaids(s:RaidState,tick:number,sites:readonly RaidPoint[],guards:readonly RaidPoint[],towerBonus=0):RaidOutcome|null {
 if(!s.active){if(tick<s.nextTick)return null;if(!sites.length){s.nextTick=tick+RAID_INTERVAL;return null;}const p=sites[(s.repelled+s.breached)%sites.length]!;s.active={position:{...p},started:tick,deadline:tick+RAID_DURATION,defense:0};return null;}
 const a=s.active;
 const arrived=!a.warrior||sameRaidPoint(a.warrior.position,a.position);
 if(arrived&&tick<a.deadline)a.defense=Math.min(DEFENSE_TARGET,a.defense+guards.filter(p=>distance(p,a.position)<=GUARD_RADIUS).length+Math.max(0,Math.floor(towerBonus)));
 const outcome=a.defense>=DEFENSE_TARGET?'repelled':tick>=a.deadline?(arrived?'breached':'repelled'):null;
 if(outcome){s[outcome]++;s.lastOutcome=outcome;s.active=null;s.nextTick=tick+RAID_INTERVAL;}
 return outcome;
}
export function raidLoss(wood:number,food:number,population:number):{wood:number;food:number}{return {wood:Math.min(4,Math.max(0,wood-12)),food:Math.min(3,Math.max(0,food-population*2))};}
export function validRaids(s:RaidState,tick:number):boolean {
 const n=(v:number)=>Number.isSafeInteger(v)&&v>=0;
 if(!s||!n(s.nextTick)||!n(s.repelled)||!n(s.breached)||![null,'repelled','breached'].includes(s.lastOutcome)||s.lastOutcome===null&&s.repelled+s.breached!==0||s.lastOutcome==='repelled'&&s.repelled===0||s.lastOutcome==='breached'&&s.breached===0)return false;
 if(s.active===null)return true;
 const a=s.active;return !!a&&!!a.position&&Number.isInteger(a.position.x)&&Number.isInteger(a.position.z)&&n(a.started)&&a.started<=tick&&(a.warrior===undefined||typeof a.rivalId==='string'&&validRaidWarrior(a.warrior))&&a.deadline===a.started+RAID_DURATION+(a.warrior?.travelBudget??0)&&tick<a.deadline&&n(a.defense)&&a.defense<DEFENSE_TARGET;
}
