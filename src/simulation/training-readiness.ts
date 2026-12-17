import {archeryLevel} from './archery.ts';
import {maceLevel} from './mace.ts';
import type {Villager} from './world.ts';
import type {SpatialWorld} from './spatial.ts';
export function readyForDefense(v:Villager,s:Pick<SpatialWorld,'archery'|'mace'>):boolean{
 return v.ageYears>=18&&((v.job==='arquero'&&!!s.archery&&archeryLevel(s.archery,v.id)>=9)||(v.job==='guerrero de mazo'&&!!s.mace&&maceLevel(s.mace,v.id)>=9));
}
