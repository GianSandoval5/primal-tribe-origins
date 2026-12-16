export const FISH_STOCK=12,FISH_REGEN_INTERVAL=12,MAX_FISH_SITES=3;
export interface FishPoint {x:number;z:number}
export interface FishSite {position:FishPoint;stock:number;owner:string|null}
export interface Fishery {sites:FishSite[]}
export interface FishingPerson {id:string;ageYears:number;job:string;activity:string}
export type FishingAction={kind:'catch';goal:FishPoint;site:FishSite}|{kind:'store';goal:FishPoint};
const same=(a:FishPoint,b:FishPoint)=>a.x===b.x&&a.z===b.z;
export function createFishery(points:readonly FishPoint[]):Fishery {
 const sites:FishSite[]=[];
 for(const p of points){if(sites.length>=MAX_FISH_SITES)break;if(Number.isInteger(p.x)&&Number.isInteger(p.z)&&!sites.some(s=>same(s.position,p)))sites.push({position:{...p},stock:FISH_STOCK,owner:null});}
 return {sites};
}
export function canFish(v:FishingPerson):boolean {return v.ageYears>=18&&v.job==='pescador'&&v.activity==='trabajar';}
export function releaseFishing(f:Fishery,id:string):void {for(const s of f.sites)if(s.owner===id)s.owner=null;}
export function regenerateFish(f:Fishery,tick:number):void {if(tick>0&&tick%FISH_REGEN_INTERVAL===0)for(const s of f.sites)s.stock=Math.min(FISH_STOCK,s.stock+1);}
export function reserveFishing(f:Fishery,v:FishingPerson,from:FishPoint,distance:(from:FishPoint,to:FishPoint)=>number|null,carried:number,space:number,storageSpace:number,depot:FishPoint):FishingAction|null {
 if(!canFish(v)||storageSpace<=0){releaseFishing(f,v.id);return null;}
 if(carried>0){releaseFishing(f,v.id);return distance(from,depot)!==null?{kind:'store',goal:depot}:null;}
 if(space<=0){releaseFishing(f,v.id);return null;}
 let best:FishSite|null=null,length=Infinity;
 for(const s of f.sites){if(s.stock<=0||s.owner!==null&&s.owner!==v.id)continue;const d=distance(from,s.position);if(d===null)continue;if(s.owner===v.id)return {kind:'catch',goal:s.position,site:s};if(d<length){length=d;best=s;}}
 releaseFishing(f,v.id);if(!best)return null;best.owner=v.id;return {kind:'catch',goal:best.position,site:best};
}
// Stock is decremented only when the receiving inventory accepts the catch at the reserved site.
export function catchFish(f:Fishery,v:FishingPerson,at:FishPoint,action:FishingAction,space:number,storageSpace:number,accept:(n:number)=>boolean):boolean {
 if(!canFish(v)||action.kind!=='catch'||!f.sites.includes(action.site)||action.site.owner!==v.id||!same(at,action.site.position)||!same(at,action.goal))return false;
 const amount=Math.min(2,action.site.stock,space,storageSpace);
 if(!Number.isSafeInteger(amount)||amount<=0||!accept(amount))return false;
 action.site.stock-=amount;releaseFishing(f,v.id);return true;
}
