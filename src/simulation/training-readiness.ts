import {archeryLevel} from './archery.ts';
import {maceLevel} from './mace.ts';
import {equippedWeapon} from './arsenal.ts';
import type {Villager} from './world.ts';
import type {SpatialWorld} from './spatial.ts';
export function readyForDefense(v:Villager,s:Pick<SpatialWorld,'archery'|'mace'>):boolean{
 return v.ageYears>=18&&((v.job==='arquero'&&!!s.archery&&archeryLevel(s.archery,v.id)>=9)||(v.job==='guerrero de mazo'&&!!s.mace&&maceLevel(s.mace,v.id)>=9));
}

// Abstract game defense points; no effect without physical attendance.
export function defensePower(v:Villager,s:Pick<SpatialWorld,'archery'|'mace'|'arsenal'>):number{
 if(v.ageYears<18||v.activity!=='trabajar'||v.energy<=20||v.hunger>=65||(v.health??100)<70)return 0;
 if(v.job!=='guardia'&&!readyForDefense(v,s))return 0;
 const weapon=equippedWeapon(s,v.id);
 const trained=readyForDefense(v,s);
 const matching=v.job==='arquero'?weapon==='arco de madera':v.job==='guerrero de mazo'?!!weapon?.startsWith('mazo'):!!weapon&&(weapon.startsWith('lanza')||weapon.startsWith('mazo')||weapon==='arco de madera');
 return 1+Number(trained)+Number(matching);
}
