export interface LeaderPerson {id:string;ageYears:number;work:number;energy:number}
export interface LeaderTerm {villagerId:string;startTick:number;endTick:number|null}
export interface LeaderWorld {tick:number;villagers:readonly LeaderPerson[]}
export interface LeaderHistory {id:string|null;history:readonly LeaderTerm[]}
export const BASE_COUNCIL_INTERVAL=12;
const score=(n:number)=>Math.max(0,Math.min(100,Math.floor(n)));
export function leadershipProfile(w:LeaderWorld,c:LeaderHistory){
 const v=w.villagers.find(v=>v.id===c.id&&Number.isFinite(v.ageYears)&&v.ageYears>=18);
 if(!v)return null;
 // Existing mandate history is the source of experience; no duplicate state or offline progress.
 const tenure=c.history.filter(t=>t.villagerId===v.id).reduce((n,t)=>n+Math.max(0,Math.min(w.tick,t.endTick??w.tick)-t.startTick),0);
 const work=Math.max(0,v.work),rank=Math.min(10,1+Math.floor(tenure/120));
 return {tenure,rank,leadership:score(20+Math.floor(tenure/12)),strength:score(20+work/5),intelligence:score(20+work/10+v.ageYears/4),charisma:score(20+tenure/24),resistance:score(20+work/8+v.energy/5)};
}
// Only delegation cadence changes; manual and assisted decisions retain their semantics.
export function leadershipInterval(w:LeaderWorld,c:LeaderHistory):number {
 const rank=leadershipProfile(w,c)?.rank??1;
 return Math.max(6,BASE_COUNCIL_INTERVAL-(rank-1));
}
