import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {decideActivity,type World,type Villager} from './world.ts';
import {closeKin,type History} from './genealogy.ts';
export interface Bond {ids:[string,string];affinity:[number,number];encounters:number;lastTick:number}
export interface Meeting {ids:[string,string];points:[Point,Point];started:number;talkTicks:number}
export interface Social {bonds:Map<string,Bond>;meeting:Meeting|null;nextMeeting:number;additionalMeetings?:Meeting[]}
export const createSocial=():Social=>({bonds:new Map(),meeting:null,nextMeeting:0});
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
const key=(a:string,b:string)=>JSON.stringify([a,b].sort());
export function bondFor(s:Social,a:string,b:string){return s.bonds.get(key(a,b));}
export function bondStage(b:Bond){const n=Math.min(...b.affinity);return n>=8?'Afecto':n>=4?'Amistad':'Conocidos';}
export function compatible(w:World,a:Villager,b:Villager,history?:History){return a.id!==b.id&&a.ageYears>=18&&b.ageYears>=18&&a.sex!==b.sex&&!a.partnerId&&!b.partnerId&&!closeKin(w,a,b,history);}
export function availableForMeeting(w:World,v:Villager,kitchen:boolean){const action=decideActivity(v,w.food,kitchen);return Number.isFinite(v.ageYears)&&v.ageYears>=18&&v.hunger<55&&v.energy>=35&&(action==='trabajar'||action==='descansar');}
export function reconcilePartners(w:World){for(const v of w.villagers)if(v.partnerId&&!w.villagers.some(p=>p.id===v.partnerId&&p.partnerId===v.id&&p.ageYears>=18))v.partnerId=null;}
export const MAX_SOCIAL_MEETINGS=3;
export function activeMeetings(s:Social|null|undefined):Meeting[]{return s?[...(s.meeting?[s.meeting]:[]),...(s.additionalMeetings??[])]:[];}
export function meetingFor(s:Social|null|undefined,id:string){return activeMeetings(s).find(m=>m.ids.includes(id));}
function replaceMeetings(s:Social,meetings:Meeting[]){
 s.meeting=meetings[0]??null;
 if(meetings.length>1)s.additionalMeetings=meetings.slice(1);else delete s.additionalMeetings;
}
export function cancelMeetings(s:Social,predicate:(m:Meeting)=>boolean,tick:number){
 const current=activeMeetings(s),kept=current.filter(m=>!predicate(m));
 if(kept.length!==current.length){replaceMeetings(s,kept);s.nextMeeting=Math.max(s.nextMeeting,tick+8);}
}
export function socialCapacity(adults:number){return Math.min(MAX_SOCIAL_MEETINGS,Math.max(1,Math.floor(adults/4)));}
export function planMeeting(s:Social,w:World,grid:Grid,positions:ReadonlyMap<string,Point>,excluded:readonly Point[],kitchen:boolean,busy:string|null,allowed:(p:Point)=>boolean=()=>true,history?:History,unavailable:ReadonlySet<string>=new Set()){
 reconcilePartners(w);
 const ready=(id:string)=>w.villagers.some(v=>v.id===id&&id!==busy&&!unavailable.has(id)&&availableForMeeting(w,v,kitchen)&&positions.has(id));
 cancelMeetings(s,m=>!m.ids.every(ready)||w.tick-m.started>=24||!m.points.every(p=>grid.walkable(p)&&allowed(p)),w.tick);
 const meetings=activeMeetings(s),limit=socialCapacity(w.villagers.filter(v=>v.ageYears>=18).length);
 if(w.tick<s.nextMeeting||meetings.length>=limit)return;
 const reservedIds=new Set(meetings.flatMap(m=>m.ids)),reservedCells=meetings.flatMap(m=>m.points);
 const people=w.villagers.filter(v=>ready(v.id)&&!reservedIds.has(v.id));
 const pairs:{a:Villager;b:Villager;score:number;last:number}[]=[];
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){const a=people[i]!,b=people[j]!,bond=bondFor(s,a.id,b.id);pairs.push({a,b,score:compatible(w,a,b,history)?1:0,last:bond?.lastTick??-1});}
 pairs.sort((a,b)=>b.score-a.score||a.last-b.last);
 for(const {a,b} of pairs){
  if(meetings.length>=limit)break;
  if(reservedIds.has(a.id)||reservedIds.has(b.id))continue;
  search:for(let r=2;r<=5;r++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
  if(Math.max(Math.abs(x),Math.abs(z))!==r)continue;
  const p={x,z},q={x:x+1,z};if([p,q].some(v=>!allowed(v)||!grid.walkable(v)||excluded.some(e=>same(e,v))||reservedCells.some(e=>same(e,v))))continue;
  if(!findPath(grid,positions.get(a.id)!,p)||!findPath(grid,positions.get(b.id)!,q))continue;
  meetings.push({ids:[a.id,b.id],points:[p,q],started:w.tick,talkTicks:0});reservedIds.add(a.id);reservedIds.add(b.id);reservedCells.push(p,q);break search;
 }}
 replaceMeetings(s,meetings);
 s.nextMeeting=w.tick+8;
}
export function recordConversation(s:Social,w:World,ready:ReadonlySet<string>,history?:History,m:Meeting|null=s.meeting){
 if(!m||!activeMeetings(s).includes(m)||!m.ids.every(id=>ready.has(id)))return false;
 const a=w.villagers.find(v=>v.id===m.ids[0]),b=w.villagers.find(v=>v.id===m.ids[1]);if(!a||!b)return false;
 const k=key(a.id,b.id);let bond=s.bonds.get(k);if(!bond){bond={ids:[a.id,b.id].sort() as [string,string],affinity:[0,0],encounters:0,lastTick:w.tick};s.bonds.set(k,bond);}
 m.talkTicks++;bond.affinity=[Math.min(100,bond.affinity[0]+1),Math.min(100,bond.affinity[1]+(m.talkTicks===1?2:1))];bond.lastTick=w.tick;
 if(m.talkTicks>=3){bond.encounters++;if(bond.encounters>=4&&Math.min(...bond.affinity)>=12&&compatible(w,a,b,history)){a.partnerId=b.id;b.partnerId=a.id;}replaceMeetings(s,activeMeetings(s).filter(other=>other!==m));s.nextMeeting=Math.max(s.nextMeeting,w.tick+16);}
 return true;
}
