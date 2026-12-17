import {findPath,advanceRoute,reachableCells,type Grid,type Point} from '../world/navigation.ts';
import {quantity,freeCapacity,deposit,transfer} from './inventory.ts';
import {rawSpace} from './kitchen.ts';
import {gatheringBatch,prepareGatherer,recordGatherDelivery} from './gathering.ts';
import {owns,type Sector} from './territory.ts';
import type {World,Villager} from './world.ts';
import type {SpatialWorld,AgentTravel} from './spatial.ts';
export const FRUIT_REGEN_TICKS=30,FRUIT_PER_SECTOR=4;
export type FruitKind='arbusto'|'frutal';
export interface FruitSource {id:string;kind:FruitKind;position:Point;sectorId:string;stock:number;owner:string|null}
export interface WildFruit {sources:FruitSource[];sectors:string[]}
export const fruitCapacity=(kind:FruitKind)=>kind==='arbusto'?8:12;
const key=(p:Point)=>p.x+','+p.z;
const same=(a:Point,b:Point)=>key(a)===key(b);
const distance=(a:Point,b:Point)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
const eligible=(v:Villager)=>v.job==='recolector'&&v.ageYears>=18&&v.activity==='trabajar';
export function releaseFruit(f:WildFruit,id:string){for(const p of f.sources)if(p.owner===id)p.owner=null;}
function populateSector(f:WildFruit,s:SpatialWorld,sector:Sector,excluded:readonly Point[],reachable:Set<string>,returnable:Set<string>){
 const candidates:Point[]=[];
 for(let x=sector.minX+1;x<sector.maxX;x++)for(let z=sector.minZ+1;z<sector.maxZ;z++){
  const p={x,z};if(Math.hypot(x,z)<5||!reachable.has(key(p))||!returnable.has(key(p))||excluded.some(q=>distance(q,p)<2))continue;
  candidates.push(p);
 }
 candidates.sort((a,b)=>distance(a,s.depot.position)-distance(b,s.depot.position)||a.x-b.x||a.z-b.z);
 for(let i=0;i<FRUIT_PER_SECTOR;i++){
  const p=candidates.find(p=>f.sources.every(q=>distance(q.position,p)>=4));if(!p)break;
  const kind:FruitKind=i%2===0?'arbusto':'frutal';
  f.sources.push({id:sector.id+'/fruit/'+i,kind,position:p,sectorId:sector.id,stock:fruitCapacity(kind),owner:null});
 }
}
export function syncWildFruit(s:SpatialWorld,excluded:readonly Point[]){
 if(!s.territory)return;
 const f=s.wildFruit??={sources:[],sectors:[]};
 const newSectors=s.territory.sectors.filter(x=>s.territory!.owned.includes(x.id)&&!f.sectors.includes(x.id));
 if(!newSectors.length)return;
 const reachable=reachableCells(s.grid,s.depot.position),returnable=reachableCells(s.grid,s.depot.position,true);
 for(const sector of newSectors){populateSector(f,s,sector,excluded,reachable,returnable);f.sectors.push(sector.id);}
}
export function regenerateFruit(f:WildFruit,tick:number){
 if(tick>0&&tick%FRUIT_REGEN_TICKS===0)for(const p of f.sources)p.stock=Math.min(fruitCapacity(p.kind),p.stock+1);
}
export function reconcileFruit(f:WildFruit,w:World,s:SpatialWorld){
 for(const p of f.sources)if(p.owner!==null&&!w.villagers.some(v=>v.id===p.owner&&eligible(v)&&s.agents.get(v.id)?.fruitAction==='gather'))p.owner=null;
}
export function fruitTurn(f:WildFruit,s:SpatialWorld,v:Villager,a:AgentTravel):boolean {
 if(!eligible(v))return false;
 prepareGatherer(v);
 const carried=quantity(v.inventory,'fruta');
 if(carried>0){releaseFruit(f,v.id);return travel(s.grid,a,s.depot.position,'store',()=>{const n=Math.min(carried,rawSpace(s.depot.inventory));if(n<=0||!transfer(v.inventory,s.depot.inventory,'fruta',n))return false;if(quantity(v.inventory,'fruta')===0)recordGatherDelivery(v);return true;});}
 if(freeCapacity(v.inventory)<=0||rawSpace(s.depot.inventory)<=0){releaseFruit(f,v.id);a.blocked=true;a.route=null;return false;}
 const available=f.sources.filter(p=>p.stock>0&&(p.owner===null||p.owner===v.id)&&!!s.territory&&owns(s.territory,p.position));
 let target=available.find(p=>p.owner===v.id&&findPath(s.grid,a.position,p.position));
 if(!target){releaseFruit(f,v.id);let length=Infinity;for(const p of available){const route=findPath(s.grid,a.position,p.position);if(route&&route.length<length){target=p;length=route.length;}}}
 if(!target){a.blocked=true;a.route=null;return false;}
 const p=target;p.owner=v.id;
 return travel(s.grid,a,p.position,'gather',()=>{
  const n=Math.min(p.stock,gatheringBatch(v),freeCapacity(v.inventory),rawSpace(s.depot.inventory));
  if(n<=0||p.owner!==v.id||!deposit(v.inventory,'fruta',n))return false;
  p.stock-=n;p.owner=null;return true;
 });
}
function travel(grid:Grid,a:AgentTravel,goal:Point,action:'gather'|'store',execute:()=>boolean):boolean{
 a.fruitAction=action;a.destination={...goal};a.route=findPath(grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;
 if(!a.route){a.nextIndex=0;return false;}
 if(same(a.position,goal)){a.executing=execute();a.blocked=!a.executing;return a.executing;}
 const t=advanceRoute(a.position,a.route,1,1);a.position=t.position;a.nextIndex=t.nextIndex;return false;
}
export function fruitSummary(f:WildFruit|undefined){const sources=f?.sources??[];return {total:sources.length,stock:sources.reduce((n,p)=>n+p.stock,0),empty:sources.filter(p=>p.stock===0).length,trees:sources.filter(p=>p.kind==='frutal').length};}
