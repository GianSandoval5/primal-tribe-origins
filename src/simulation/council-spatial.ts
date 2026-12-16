import {runCouncil,type CouncilNeeds} from './council.ts';
import {leadershipInterval} from './leadership.ts';
import {missing,needsConstruction} from './construction.ts';
import {quantity} from './inventory.ts';
import {assignJob} from './orders.ts';
import type {World} from './world.ts';
import type {SpatialWorld} from './spatial.ts';
import type {ChiefState} from './chief.ts';
export function councilNeeds(s:SpatialWorld):CouncilNeeds {
 const pending=s.buildings.filter(needsConstruction),bag=s.depot.inventory;
 return {kitchen:!!s.kitchen,rawFood:quantity(bag,'carne')+quantity(bag,'fruta')+quantity(bag,'peces'),farm:!!s.farm,construction:pending.length,
 woodMissing:Math.max(0,pending.reduce((n,b)=>n+missing(b,'madera'),0)-quantity(bag,'madera')),
 stoneMissing:Math.max(0,pending.reduce((n,b)=>n+missing(b,'piedra'),0)-quantity(bag,'piedra')),
 woodAvailable:s.nodes.some(n=>n.resource==='madera'&&n.remaining>0),stoneAvailable:s.nodes.some(n=>n.resource==='piedra'&&n.remaining>0),archery:!!s.archery,territorialDefense:!!s.territory,
 busy:[...(s.social?.meeting?.ids??[]),...[...(s.families?.nurseries.values()??[])].flatMap(n=>n.caregiver===null?[]:[n.caregiver])]};
}
export function applySpatialCouncil(w:World,s:SpatialWorld,c:ChiefState,automatic:boolean):boolean {
 return runCouncil(w,c.id,councilNeeds(s),(id,job)=>assignJob(w,[id],job).ok,automatic,leadershipInterval(w,c));
}
