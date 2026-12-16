import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {decideActivity,type World,type Villager} from './world.ts';
export interface Bond {ids:[string,string];affinity:[number,number];encounters:number;lastTick:number}
export interface Meeting {ids:[string,string];points:[Point,Point];started:number;talkTicks:number}
export interface Social {bonds:Map<string,Bond>;meeting:Meeting|null;nextMeeting:number}
export const createSocial=():Social=>({bonds:new Map(),meeting:null,nextMeeting:0});
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
const key=(a:string,b:string)=>JSON.stringify([a,b].sort());
export function bondFor(s:Social,a:string,b:string){return s.bonds.get(key(a,b));}
export function bondStage(b:Bond){const n=Math.min(...b.affinity);return n>=8?'Afecto':n>=4?'Amistad':'Conocidos';}
function ancestors(w:World,v:Villager){const ids=new Set(v.parentIds);for(const id of v.parentIds)for(const p of w.villagers.find(x=>x.id===id)?.parentIds??[])ids.add(p);return ids;}
export function compatible(w:World,a:Villager,b:Villager){const x=ancestors(w,a),y=ancestors(w,b);return a.id!==b.id&&a.ageYears>=18&&b.ageYears>=18&&a.sex!==b.sex&&!a.partnerId&&!b.partnerId&&!x.has(b.id)&&!y.has(a.id)&&![...x].some(id=>y.has(id));}
export function availableForMeeting(w:World,v:Villager,kitchen:boolean){const action=decideActivity(v,w.food,kitchen);return Number.isFinite(v.ageYears)&&v.ageYears>=18&&v.hunger<55&&v.energy>=35&&(action==='trabajar'||action==='descansar');}
export function reconcilePartners(w:World){for(const v of w.villagers)if(v.partnerId&&!w.villagers.some(p=>p.id===v.partnerId&&p.partnerId===v.id&&p.ageYears>=18))v.partnerId=null;}
export function planMeeting(s:Social,w:World,grid:Grid,positions:ReadonlyMap<string,Point>,excluded:readonly Point[],kitchen:boolean,busy:string|null,allowed:(p:Point)=>boolean=()=>true){
 reconcilePartners(w);
 const ready=(id:string)=>w.villagers.some(v=>v.id===id&&id!==busy&&availableForMeeting(w,v,kitchen)&&positions.has(id));
 if(s.meeting){const m=s.meeting;if(m.ids.every(ready)&&w.tick-m.started<24&&m.points.every(p=>grid.walkable(p)&&allowed(p)))return;s.meeting=null;s.nextMeeting=w.tick+8;}
 if(w.tick<s.nextMeeting)return;
 const people=w.villagers.filter(v=>ready(v.id));
 const pairs:{a:Villager;b:Villager;score:number;last:number}[]=[];
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){const a=people[i]!,b=people[j]!,bond=bondFor(s,a.id,b.id);pairs.push({a,b,score:compatible(w,a,b)?1:0,last:bond?.lastTick??-1});}
 pairs.sort((a,b)=>b.score-a.score||a.last-b.last);
 for(const {a,b} of pairs){for(let r=2;r<=5;r++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
  if(Math.max(Math.abs(x),Math.abs(z))!==r)continue;
  const p={x,z},q={x:x+1,z};if([p,q].some(v=>!allowed(v)||!grid.walkable(v)||excluded.some(e=>same(e,v))))continue;
  if(!findPath(grid,positions.get(a.id)!,p)||!findPath(grid,positions.get(b.id)!,q))continue;
  s.meeting={ids:[a.id,b.id],points:[p,q],started:w.tick,talkTicks:0};return;
 }}
 s.nextMeeting=w.tick+8;
}
export function recordConversation(s:Social,w:World,ready:ReadonlySet<string>){
 const m=s.meeting;if(!m||!m.ids.every(id=>ready.has(id)))return false;
 const a=w.villagers.find(v=>v.id===m.ids[0]),b=w.villagers.find(v=>v.id===m.ids[1]);if(!a||!b)return false;
 const k=key(a.id,b.id);let bond=s.bonds.get(k);if(!bond){bond={ids:[a.id,b.id].sort() as [string,string],affinity:[0,0],encounters:0,lastTick:w.tick};s.bonds.set(k,bond);}
 m.talkTicks++;bond.affinity=[Math.min(100,bond.affinity[0]+1),Math.min(100,bond.affinity[1]+(m.talkTicks===1?2:1))];bond.lastTick=w.tick;
 if(m.talkTicks>=3){bond.encounters++;if(bond.encounters>=4&&Math.min(...bond.affinity)>=12&&compatible(w,a,b)){a.partnerId=b.id;b.partnerId=a.id;}s.meeting=null;s.nextMeeting=w.tick+16;}
 return true;
}
