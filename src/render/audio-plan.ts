import type {World} from '../simulation/world.ts';
import type {SpatialWorld} from '../simulation/spatial.ts';
import type {Point} from '../world/navigation.ts';
import {environmentAt} from '../simulation/environment.ts';
import {riverCenter} from '../world/terrain.ts';
import {staffedClub} from '../simulation/nightclub.ts';
export const audioChannels=['master','ambient','music','effects'] as const;
export type AudioChannel=typeof audioChannels[number];
export type AudioSettings=Record<AudioChannel,number>;
export const defaultAudioSettings=():AudioSettings=>({master:.65,ambient:.55,music:.45,effects:.5});
export function clampVolume(value:number){return Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;}
export function readAudioSettings(value:unknown):AudioSettings{
 const defaults=defaultAudioSettings();if(!value||typeof value!=='object')return defaults;
 for(const channel of audioChannels){const n=(value as Partial<AudioSettings>)[channel];if(typeof n==='number'&&Number.isFinite(n))defaults[channel]=clampVolume(n);}
 return defaults;
}
export function soundDistance(source:Point,listener:Point,radius=24){return Math.max(0,1-Math.hypot(source.x-listener.x,source.z-listener.z)/radius)**2;}
export function audioScene(w:World,s:SpatialWorld,listener:Point){
 const e=environmentAt(w.tick),club=Math.max(0,...s.buildings.filter(b=>b.kind==='discoteca'&&staffedClub(b,w,s.agents)).map(b=>soundDistance(b.center,listener,20)));
 return {daylight:e.daylight,rain:e.rain,wind:e.wind,river:Math.max(0,1-Math.abs(listener.x-riverCenter(listener.z))/18)**2,club,raid:!!s.raids?.active};
}
export type EffectKind='build'|'gather'|'forge'|'practice'|'water'|'defense';
export function activitySounds(w:World,s:SpatialWorld,listener:Point){
 const results:{kind:EffectKind;gain:number;pan:number}[]=[];
 for(const v of w.villagers){const a=s.agents.get(v.id);if(!a?.executing)continue;
  const kind:EffectKind|null=a.buildAction==='work'?'build':a.weaponAction==='forge'||a.crafting?'forge':a.archeryAction==='shoot'||a.maceAction==='practice'?'practice':a.fishingAction==='catch'||a.wellbeingAction==='drinking'?'water':a.fruitAction==='gather'||v.activity==='trabajar'&&['leñador','cantero','recolector'].includes(v.job)?'gather':s.raids?.active&&a.patrolAction==='watching'?'defense':null;
  const gain=soundDistance(a.position,listener,22);if(kind&&gain>.02)results.push({kind,gain,pan:Math.max(-1,Math.min(1,(a.position.x-listener.x)/12))});
 }
 return results.sort((a,b)=>b.gain-a.gain).slice(0,4);
}
