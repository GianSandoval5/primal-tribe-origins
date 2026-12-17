import {completed} from './construction.ts';
import {hasTechnology} from './technology.ts';
import {relation} from './diplomacy.ts';
import {adjacentSectors,sectorAt,type Territory} from './territory.ts';
import {reachableCells,type Grid,type Point} from '../world/navigation.ts';
import type {World,Villager} from './world.ts';
import type {SpatialWorld} from './spatial.ts';
export const milestones=[
 {id:'home',title:'Un techo propio',description:'Termina una cabaña.'},
 {id:'farm',title:'Semillas de futuro',description:'Activa la agricultura.'},
 {id:'explore',title:'Más allá del horizonte',description:'Completa una expedición.'},
 {id:'expand',title:'Nuevas tierras',description:'Reclama un segundo sector.'},
 {id:'defend',title:'Guardianes de la tribu',description:'Rechaza una incursión.'},
 {id:'ally',title:'Paz entre pueblos',description:'Forma una alianza.'},
 {id:'copper',title:'El primer metal',description:'Investiga la metalurgia del cobre.'},
 {id:'bronze',title:'Forjando el futuro',description:'Investiga la aleación de bronce.'},
 {id:'iron',title:'Una nueva era',description:'Investiga la metalurgia del hierro.'},
 {id:'school',title:'El legado del conocimiento',description:'Especializa a un habitante.'}
] as const;
export type MilestoneId=typeof milestones[number]['id'];
export interface Expedition {actorId:string;sectorId:string;goal:Point;phase:'outbound'|'returning'}
export interface TribeProgress {explored:string[];earned:Partial<Record<MilestoneId,number>>;expedition:Expedition|null;autoExplore?:boolean}
export const createProgress=():TribeProgress=>({explored:[],earned:{},expedition:null});
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export const eligibleExplorer=(v:Villager)=>v.ageYears>=18&&v.job==='explorador';
export function expeditionGrid(t:Territory,grid:Grid,sectorId:string):Grid{
 return {...grid,walkable:p=>{const s=sectorAt(t,p);return !!s&&grid.walkable(p)&&(t.owned.includes(s.id)||s.id===sectorId)&&!t.rivals?.some(c=>c.sectorId===s.id);}};
}
export function expeditionTarget(t:Territory,grid:Grid,from:Point,depot:Point,sectorId:string):Point|null{
 const sector=adjacentSectors(t).find(s=>s.id===sectorId);
 if(!sector||t.rivals?.some(c=>c.sectorId===sectorId))return null;
 const g=expeditionGrid(t,grid,sectorId),cells:Point[]=[];
 const outward=reachableCells(g,depot),returnable=reachableCells(g,depot,true),actor=reachableCells(g,from);
 for(let x=sector.minX;x<=sector.maxX;x++)for(let z=sector.minZ;z<=sector.maxZ;z++)if(g.walkable({x,z}))cells.push({x,z});
 const distance=(p:Point)=>Math.abs(p.x-depot.x)+Math.abs(p.z-depot.z);
 cells.sort((a,b)=>distance(a)-distance(b)||a.x-b.x||a.z-b.z);
 for(const p of cells){const key=p.x+','+p.z;if(outward.has(key)&&returnable.has(key)&&actor.has(key))return p;}
 return null;
}
export function planExpedition(w:World,s:SpatialWorld,sectorId:string,actorId?:string):Expedition|null{
 const t=s.territory,p=s.progress;if(!t||p?.expedition||p?.explored.includes(sectorId)||s.raids?.active)return null;
 const v=w.villagers.find(v=>eligibleExplorer(v)&&s.agents.has(v.id)&&(!actorId||v.id===actorId));
 const actor=v&&s.agents.get(v.id);if(!v||!actor)return null;
 const goal=expeditionTarget(t,s.grid,actor.position,s.depot.position,sectorId);
 return goal?{actorId:v.id,sectorId,goal,phase:'outbound'}:null;
}
export function dispatchExpedition(w:World,s:SpatialWorld,sectorId:string):boolean{
 const trip=planExpedition(w,s,sectorId);if(!trip)return false;
 s.progress??=createProgress();s.progress.expedition=trip;return true;
}
export function autoDispatchExpedition(w:World,s:SpatialWorld){
 const t=s.territory,p=s.progress;if(!t||!p?.autoExplore||p.expedition||s.raids?.active||w.tick%20!==0)return false;
 const explorers=w.villagers.filter(v=>eligibleExplorer(v)&&v.energy>=50&&v.hunger<40&&(v.thirst??0)<60&&(v.health??100)>=70&&s.agents.has(v.id));
 const candidates=adjacentSectors(t).filter(x=>!p.explored.includes(x.id)&&!t.rivals?.some(c=>c.sectorId===x.id));
 for(const v of explorers)for(const sector of candidates){const trip=planExpedition(w,s,sector.id,v.id);if(trip){p.expedition=trip;return true;}}
 return false;
}
export function arriveExpedition(p:TribeProgress,position:Point,depot:Point):boolean{
 const trip=p.expedition;if(!trip)return false;
 if(trip.phase==='outbound'&&same(position,trip.goal)){trip.phase='returning';return true;}
 if(trip.phase==='returning'&&same(position,depot)){
  if(!p.explored.includes(trip.sectorId))p.explored.push(trip.sectorId);p.expedition=null;return true;
 }
 return false;
}
export function cancelInvalidExpedition(w:World,s:SpatialWorld):void{
 const trip=s.progress?.expedition;if(!trip)return;
 if(!w.villagers.some(v=>v.id===trip.actorId&&eligibleExplorer(v))||!s.territory||s.territory.rivals?.some(c=>c.sectorId===trip.sectorId))s.progress!.expedition=null;
}
export function recordMilestones(w:World,s:SpatialWorld):void{
 const p=s.progress;if(!p)return;
 const reached:Record<MilestoneId,boolean>={
 home:s.buildings.some(b=>b.kind==='cabaña'&&completed(b)),farm:!!s.farm,explore:p.explored.length>0,expand:(s.territory?.owned.length??0)>1,defend:(s.raids?.repelled??0)>0,ally:!!s.territory?.rivals?.some(c=>relation(c,w.tick)==='allied'),copper:hasTechnology(w,'metalurgia'),bronze:hasTechnology(w,'bronce'),iron:hasTechnology(w,'hierro'),school:w.villagers.some(v=>!!v.specialty)
 };
 for(const m of milestones)if(reached[m.id]&&p.earned[m.id]===undefined)p.earned[m.id]=w.tick;
}
export function validProgress(p:TribeProgress,w:World,s:Omit<SpatialWorld,'grid'>):boolean{
 if(!p||p.autoExplore!==undefined&&typeof p.autoExplore!=='boolean'||!Array.isArray(p.explored)||p.explored.length>25||new Set(p.explored).size!==p.explored.length||!p.explored.every(id=>s.territory?.sectors.some(x=>x.id===id))||!p.earned||typeof p.earned!=='object'||Array.isArray(p.earned))return false;
 if(!Object.entries(p.earned).every(([id,tick])=>milestones.some(m=>m.id===id)&&Number.isSafeInteger(tick)&&tick>=0&&tick<=w.tick))return false;
 const trip=p.expedition;if(trip===null)return true;if(!trip||!s.territory||!w.villagers.some(v=>v.id===trip.actorId&&eligibleExplorer(v))||!s.agents.has(trip.actorId)||p.explored.includes(trip.sectorId)||!['outbound','returning'].includes(trip.phase)||!trip.goal||!Number.isSafeInteger(trip.goal.x)||!Number.isSafeInteger(trip.goal.z))return false;
 return sectorAt(s.territory,trip.goal)?.id===trip.sectorId&&!s.territory.rivals?.some(c=>c.sectorId===trip.sectorId);
}
