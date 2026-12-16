import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {deposit,withdraw,transfer,freeCapacity,quantity,type Inventory} from './inventory.ts';
import {rawSpace} from './kitchen.ts';
import {lifeStage} from './identity.ts';
import type {Villager} from './world.ts';
import {environmentAt} from './environment.ts';
export interface Plot {id:string;position:Point;owner:string|null;stage:'empty'|'sown'|'growing'|'ripe';growth:number;fruit:number;seed:boolean}
export interface Farm {plots:Plot[];water:Point}
export const GROW_TICKS=8,YIELD=8;
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function createFarm(grid:Grid,origin:Point,protectedCells:readonly Point[]):Farm|null {
 const water={x:0,z:-7};
 if(protectedCells.some(p=>same(p,water))||!findPath(grid,origin,water))return null;
 const plots:Plot[]=[];
 for(const p of [{x:-4,z:7},{x:4,z:7},{x:-2,z:9},{x:2,z:9},{x:-5,z:8},{x:5,z:8}]){
  if(protectedCells.some(q=>same(p,q))||!findPath(grid,origin,p))continue;
  plots.push({id:'plot-'+plots.length,position:p,owner:null,stage:'empty',growth:0,fruit:0,seed:true});
  if(plots.length===3)break;
 }
 return plots.length?{plots,water}:null;
}
export function canFarm(v:Villager):boolean{return v.job==='agricultor'&&v.activity==='trabajar'&&['adulto','anciano'].includes(lifeStage(v.ageYears));}
export function releasePlot(f:Farm,id:string){for(const p of f.plots)if(p.owner===id)p.owner=null;}
export function farmClimate(tick:number){
 const e=environmentAt(tick),wet=e.rain>=.55,slow=e.season==='invierno'||e.rain>=.85;
 return {naturalIrrigation:wet,growth:slow?(tick%2===0?1:0):wet&&tick%3===0?2:1,slow};
}
export function growFarm(f:Farm,tick?:number,researchBonus=0){
 const climate=tick===undefined?{naturalIrrigation:false,growth:1}:farmClimate(tick);
 for(const p of f.plots){
  // Only an already sown plot can receive natural irrigation; never create seeds or fruit.
  if(p.stage==='sown'&&climate.naturalIrrigation){p.stage='growing';p.growth=0;p.owner=null;continue;}
  if(p.stage==='growing'){p.growth=Math.min(GROW_TICKS,p.growth+climate.growth+(climate.growth>0&&researchBonus===1?1:0));if(p.growth>=GROW_TICKS){p.stage='ripe';p.fruit=YIELD;}}
 }
}
export type FarmAction={kind:'store'|'water'|'sow'|'irrigate'|'harvest';goal:Point;plot?:Plot};
function plotAction(f:Farm,p:Plot,bag:Inventory):FarmAction|null {
 if(p.stage==='empty'&&p.seed)return {kind:'sow',goal:p.position,plot:p};
 if(p.stage==='sown')return quantity(bag,'agua')>0?{kind:'irrigate',goal:p.position,plot:p}:freeCapacity(bag)>0?{kind:'water',goal:f.water,plot:p}:null;
 if(p.stage==='ripe'&&p.fruit>0&&freeCapacity(bag)>0)return {kind:'harvest',goal:p.position,plot:p};
 return null;
}
export function planFarm(f:Farm,grid:Grid,v:Villager,from:Point,depot:{position:Point;inventory:Inventory}):FarmAction|null {
 if(!canFarm(v)){releasePlot(f,v.id);return null;}
 if(quantity(v.inventory,'fruta')>0){releasePlot(f,v.id);return rawSpace(depot.inventory)>0&&findPath(grid,from,depot.position)?{kind:'store',goal:depot.position}:null;}
 let best:FarmAction|null=null,length=Infinity;
 for(const p of f.plots){if(p.owner!==null&&p.owner!==v.id)continue;const a=plotAction(f,p,v.inventory);if(!a||a.kind==='harvest'&&rawSpace(depot.inventory)<=0)continue;
  const route=findPath(grid,from,a.goal);if(!route||!findPath(grid,a.goal,p.position))continue;
  if(p.owner===v.id)return a;
  if(route.length<length){best=a;length=route.length;}
 }
 releasePlot(f,v.id);if(best?.plot)best.plot.owner=v.id;return best;
}
export function executeFarm(f:Farm,v:Villager,position:Point,depot:{position:Point;inventory:Inventory},a:FarmAction):boolean {
 if(!canFarm(v)||!same(position,a.goal))return false;
 if(a.kind==='store')return same(position,depot.position)&&transfer(v.inventory,depot.inventory,'fruta',Math.min(quantity(v.inventory,'fruta'),rawSpace(depot.inventory)));
 const p=a.plot;if(!p||!f.plots.includes(p)||p.owner!==v.id)return false;
 const current=plotAction(f,p,v.inventory);if(!current||current.kind!==a.kind||!same(position,current.goal))return false;
 switch(a.kind){
  case 'water':return deposit(v.inventory,'agua',1);
  case 'sow':p.seed=false;p.stage='sown';return true;
  case 'irrigate':if(!withdraw(v.inventory,'agua',1))return false;p.stage='growing';p.growth=0;p.owner=null;return true;
  case 'harvest':{const amount=Math.min(4,p.fruit,freeCapacity(v.inventory),rawSpace(depot.inventory));if(!deposit(v.inventory,'fruta',amount))return false;p.fruit-=amount;p.owner=null;if(p.fruit===0){p.stage='empty';p.seed=true;p.growth=0;}return true;}
 }
}
