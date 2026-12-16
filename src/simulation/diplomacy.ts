import {quantity,withdraw,type Inventory} from './inventory.ts';
export interface Diplomacy {trust:number;nextGiftTick:number;peaceUntil:number;allied:boolean}
export interface DiplomaticCamp {id:string;diplomacy?:Diplomacy}
export type Relation='hostile'|'peace'|'allied';
export type DiplomaticAction='gift'|'peace'|'alliance';
export const GIFT_COST={fruta:4,piedra:2} as const;
export const PEACE_DURATION=240,GIFT_COOLDOWN=30;
const initial=():Diplomacy=>({trust:0,nextGiftTick:0,peaceUntil:0,allied:false});
export function relation(c:DiplomaticCamp,tick:number):Relation{return c.diplomacy?.allied?'allied':(c.diplomacy?.peaceUntil??0)>tick?'peace':'hostile';}
export function diplomaticBlock(c:DiplomaticCamp,tick:number,bag:Inventory,leader:boolean,activeRival:string|undefined,action:DiplomaticAction):string|null {
 if(!leader)return 'Se necesita un líder adulto';
 if(activeRival===c.id)return 'Hay una incursión activa de esta tribu';
 const d=c.diplomacy??initial(),status=relation(c,tick);
 if(status==='allied')return 'Alianza vigente';
 if(action==='gift'){
  if(d.trust>=100)return 'Confianza máxima';
  if(tick<d.nextGiftTick)return 'Regalo disponible en tick '+d.nextGiftTick;
  if(quantity(bag,'fruta')<GIFT_COST.fruta+8||quantity(bag,'piedra')<GIFT_COST.piedra+6)return 'Recursos insuficientes sobre las reservas esenciales';
 }else if(action==='peace'){
  if(status==='peace')return 'Tregua vigente';
  if(d.trust<40)return 'Requiere 40 de confianza';
 }else if(status!=='peace'||d.trust<80)return 'Requiere tregua vigente y 80 de confianza';
 return null;
}
export function applyDiplomacy(c:DiplomaticCamp,tick:number,bag:Inventory,leader:boolean,activeRival:string|undefined,action:DiplomaticAction):boolean {
 if(diplomaticBlock(c,tick,bag,leader,activeRival,action)!==null)return false;
 const d=c.diplomacy??initial();
 if(action==='gift'){withdraw(bag,'fruta',GIFT_COST.fruta);withdraw(bag,'piedra',GIFT_COST.piedra);d.trust=Math.min(100,d.trust+20);d.nextGiftTick=tick+GIFT_COOLDOWN;}
 else if(action==='peace')d.peaceUntil=tick+PEACE_DURATION;
 else {d.allied=true;d.peaceUntil=0;}
 c.diplomacy=d;return true;
}
export function validDiplomacy(d:Diplomacy|undefined):boolean {
 if(d===undefined)return true;
 const n=(v:number)=>Number.isSafeInteger(v)&&v>=0;
 return !!d&&n(d.trust)&&d.trust<=100&&d.trust%20===0&&n(d.nextGiftTick)&&n(d.peaceUntil)&&typeof d.allied==='boolean'&&(!d.allied||d.trust>=80&&d.peaceUntil===0)&&(d.peaceUntil===0||d.trust>=40);
}
