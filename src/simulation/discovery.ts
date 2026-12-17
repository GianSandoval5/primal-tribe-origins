import {sectorAt,type Territory,type Sector} from './territory.ts';
import type {TribeProgress} from './progress.ts';
import type {Point} from '../world/navigation.ts';
export type DiscoveryState='owned'|'known'|'surveying'|'unknown';
// Existing ownership, completed expedition reports and introduced neighboring camps are permanent knowledge.
export function discoveryState(t:Territory,progress:TribeProgress|undefined,s:Sector,explorer?:Point):DiscoveryState{
 if(t.owned.includes(s.id))return 'owned';
 if(progress?.explored.includes(s.id)||t.rivals?.some(c=>c.sectorId===s.id))return 'known';
 if(progress?.expedition?.sectorId===s.id&&(progress.expedition.phase==='returning'||explorer&&sectorAt(t,explorer)?.id===s.id))return 'surveying';
 return 'unknown';
}
export function discoveryMap(t:Territory,progress?:TribeProgress,explorer?:Point){
 return new Map(t.sectors.map(s=>[s.id,discoveryState(t,progress,s,explorer)]));
}
export function discoveryCount(states:ReadonlyMap<string,DiscoveryState>){return [...states.values()].filter(s=>s==='owned'||s==='known').length;}
