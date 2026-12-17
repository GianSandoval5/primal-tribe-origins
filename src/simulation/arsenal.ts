import {completed,type Building} from './construction.ts';
import {quantity,freeCapacity,transfer,withdraw,type Resource} from './inventory.ts';
import {tierAvailable,type ToolTier} from './workshop.ts';
import {findPath,advanceRoute,type Point,type Grid} from '../world/navigation.ts';
import type {World,Villager} from './world.ts';
import type {SpatialWorld,AgentTravel} from './spatial.ts';
import type {Animal,Fauna} from './fauna.ts';
export const weapons=['lanza de piedra','mazo de piedra','arco de madera','red de pesca','lanza de cobre','mazo de cobre','lanza de bronce','mazo de bronce','lanza de hierro','mazo de hierro'] as const;
export type Weapon=typeof weapons[number];
type Recipe={tier:ToolTier;level:number;cost:readonly (readonly [Resource,number])[];work:number};
export const weaponRecipes:Readonly<Record<Weapon,Recipe>>={
 'lanza de piedra':{tier:'piedra',level:1,cost:[['madera',2],['piedra',1]],work:3},
 'mazo de piedra':{tier:'piedra',level:1,cost:[['madera',2],['piedra',2]],work:4},
 'arco de madera':{tier:'piedra',level:2,cost:[['madera',3]],work:4},
 'red de pesca':{tier:'piedra',level:1,cost:[['madera',3]],work:3},
 'lanza de cobre':{tier:'cobre',level:2,cost:[['madera',2],['cobre',2]],work:4},
 'mazo de cobre':{tier:'cobre',level:2,cost:[['madera',2],['cobre',3]],work:5},
 'lanza de bronce':{tier:'bronce',level:3,cost:[['madera',2],['bronce',2]],work:5},
 'mazo de bronce':{tier:'bronce',level:3,cost:[['madera',2],['bronce',3]],work:6},
 'lanza de hierro':{tier:'hierro',level:4,cost:[['madera',2],['hierro',2]],work:6},
 'mazo de hierro':{tier:'hierro',level:5,cost:[['madera',2],['hierro',3]],work:7}
};
export interface WeaponOrder {weapon:Weapon;progress:number;carrier:string|null}
export interface Arsenal {selected:Weapon;stock:Map<Weapon,number>;equipment:Map<string,Weapon>;pending:Map<string,Weapon>;order:WeaponOrder|null}
export type WeaponAction='materials'|'forge'|'deposit'|'collect'|'no-weapon';
export const MAX_WEAPON_STOCK=20;
export const createArsenal=():Arsenal=>({selected:'lanza de piedra',stock:new Map(),equipment:new Map(),pending:new Map(),order:null});
export const isWeapon=(value:unknown):value is Weapon=>typeof value==='string'&&(weapons as readonly string[]).includes(value);
export const armory=(s:Pick<SpatialWorld,'buildings'>):Building|undefined=>s.buildings.find(b=>b.kind==='armería'&&completed(b));
export function weaponAvailable(w:World,b:Building|undefined,weapon:Weapon):boolean{return !!b&&completed(b)&&b.level>=weaponRecipes[weapon].level&&tierAvailable(weaponRecipes[weapon].tier,w);}
export const weaponCount=(a:Arsenal)=>[...a.stock.values()].reduce((n,v)=>n+v,0)+a.pending.size+(a.order?1:0);
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
const addStock=(a:Arsenal,weapon:Weapon)=>a.stock.set(weapon,(a.stock.get(weapon)??0)+1);
export function selectProduction(a:Arsenal,w:World,b:Building|undefined,weapon:Weapon):boolean{if(!isWeapon(weapon)||!weaponAvailable(w,b,weapon))return false;a.selected=weapon;return true;}
export function assignWeapon(a:Arsenal,v:Villager,weapon:Weapon):boolean{
 if(v.ageYears<18||!isWeapon(weapon)||a.equipment.has(v.id)||a.pending.has(v.id))return false;
 const count=a.stock.get(weapon)??0;if(count<=0)return false;
 if(count===1)a.stock.delete(weapon);else a.stock.set(weapon,count-1);a.pending.set(v.id,weapon);return true;
}
export function reconcileArsenal(a:Arsenal,w:World):void{
 const live=new Set(w.villagers.map(v=>v.id));
 for(const [id,weapon] of a.pending)if(!live.has(id)){a.pending.delete(id);addStock(a,weapon);}
 for(const id of a.equipment.keys())if(!live.has(id))a.equipment.delete(id);
 if(a.order?.carrier&&!live.has(a.order.carrier))a.order.carrier=null;
}
export function equippedWeapon(s:Pick<SpatialWorld,'arsenal'>,id:string):Weapon|undefined{return s.arsenal?.equipment.get(id);}
export const canHuntWith=(weapon:Weapon|undefined)=>!!weapon&&(weapon.startsWith('lanza')||weapon.startsWith('mazo')||weapon==='arco de madera');
export const canFishWith=(weapon:Weapon|undefined)=>!!weapon&&(weapon.startsWith('lanza')||weapon==='red de pesca');
function go(s:SpatialWorld,a:AgentTravel,goal:Point,action:WeaponAction,onArrival:()=>boolean):boolean{
 a.weaponAction=action;a.destination={...goal};a.route=findPath(s.grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;if(!a.route)return false;
 if(same(a.position,goal)){a.executing=onArrival();return a.executing;}
 const step=advanceRoute(a.position,a.route,1,1);a.position=step.position;a.nextIndex=step.nextIndex;return false;
}
export function arsenalTurn(w:World,s:SpatialWorld,v:Villager,a:AgentTravel):boolean|undefined{
 const stock=s.arsenal;if(!stock||v.ageYears<18||v.activity!=='trabajar'&&v.activity!=='descansar')return undefined;
 const pending=stock.pending.get(v.id);
 if(pending)return go(s,a,s.depot.position,'collect',()=>{if(stock.equipment.has(v.id))return false;stock.pending.delete(v.id);stock.equipment.set(v.id,pending);return true;});
 let o=stock.order;const b=armory(s);
 if(o?.carrier===v.id)return go(s,a,s.depot.position,'deposit',()=>{addStock(stock,o!.weapon);stock.order=null;return true;});
 if(v.job!=='armero'||v.activity!=='trabajar')return undefined;
 if(!b){a.blocked=true;a.route=null;return false;}
 if(!o){
  if(weaponCount(stock)>=MAX_WEAPON_STOCK||!weaponAvailable(w,b,stock.selected)){v.activity='descansar';a.blocked=false;return true;}
  o={weapon:stock.selected,progress:0,carrier:null};stock.order=o;
 }
 const order=o,r=weaponRecipes[o.weapon];
 if(order.carrier){v.activity='descansar';a.blocked=false;return true;}
 if(order.progress>=r.work)return go(s,a,b.center,'forge',()=>{order.carrier=v.id;return true;});
 if(order.progress===0&&r.cost.some(([res,n])=>quantity(v.inventory,res)<n)){
  const needs=r.cost.map(([res,n])=>[res,Math.max(0,n-quantity(v.inventory,res))] as const).filter(([,n])=>n>0);
  if(needs.some(([res,n])=>quantity(s.depot.inventory,res)<n)||needs.reduce((n,[,a])=>n+a,0)>freeCapacity(v.inventory)){a.blocked=true;a.route=null;return false;}
  return go(s,a,s.depot.position,'materials',()=>{if(stock.order!==order||order.progress!==0||order.carrier||needs.some(([res,n])=>quantity(s.depot.inventory,res)<n)||needs.reduce((n,[,a])=>n+a,0)>freeCapacity(v.inventory))return false;for(const [res,n] of needs)transfer(s.depot.inventory,v.inventory,res,n);return true;});
 }
 return go(s,a,b.center,'forge',()=>{if(order.carrier||stock.order!==order)return false;if(order.progress===0){if(r.cost.some(([res,n])=>quantity(v.inventory,res)<n))return false;for(const [res,n] of r.cost)withdraw(v.inventory,res,n);}order.progress++;if(order.progress>=r.work)order.carrier=v.id;return true;});
}
export function huntingGoal(grid:Grid,from:Point,animal:Animal,weapon:Weapon|undefined):Point|null{
 if(!animal.alive||!weapon)return animal.position;
 const range=weapon.startsWith('mazo')?1:2;
 const points=[{x:animal.position.x+range,z:animal.position.z},{x:animal.position.x-range,z:animal.position.z},{x:animal.position.x,z:animal.position.z+range},{x:animal.position.x,z:animal.position.z-range}];
 let best:Point|null=null,len=Infinity;for(const p of points){const route=findPath(grid,from,p),contact=findPath(grid,p,animal.position);if(route&&contact&&contact.length===range+1&&route.length<len){best=p;len=route.length;}}
 return best??(findPath(grid,from,animal.position)?animal.position:null);
}
export function captureWithWeapon(f:Fauna,animal:Animal,v:Villager,position:Point,weapon:Weapon,grid:Grid):boolean{
 if(!canHuntWith(weapon)||!f.animals.includes(animal)||animal.owner!==v.id||animal.domesticated||!animal.alive||animal.meat<=0||freeCapacity(v.inventory)<=0)return false;
 const route=findPath(grid,position,animal.position),range=weapon.startsWith('mazo')?1:2;if(!route||route.length>range+1)return false;animal.alive=false;return true;
}
export function validArsenal(a:Arsenal,w:World,s:Pick<SpatialWorld,'buildings'>):boolean{
 if(!a||!isWeapon(a.selected)||!(a.stock instanceof Map)||!(a.equipment instanceof Map)||!(a.pending instanceof Map)||weaponCount(a)>MAX_WEAPON_STOCK)return false;
 const live=new Set(w.villagers.filter(v=>v.ageYears>=18).map(v=>v.id));
 const known=(weapon:Weapon)=>isWeapon(weapon)&&tierAvailable(weaponRecipes[weapon].tier,w);
 if(![...a.stock].every(([weapon,n])=>known(weapon)&&Number.isSafeInteger(n)&&n>0)||![...a.equipment].every(([id,weapon])=>live.has(id)&&known(weapon))||![...a.pending].every(([id,weapon])=>live.has(id)&&!a.equipment.has(id)&&known(weapon)))return false;
 const o=a.order;if(o===null)return true;
 return !!o&&known(o.weapon)&&weaponAvailable(w,armory(s),o.weapon)&&Number.isSafeInteger(o.progress)&&o.progress>=0&&o.progress<=weaponRecipes[o.weapon].work&&(o.carrier===null||live.has(o.carrier)&&o.progress===weaponRecipes[o.weapon].work);
}
