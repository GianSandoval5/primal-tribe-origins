import {quantity,withdraw,deposit,freeCapacity,type Inventory} from './inventory.ts';
import type {Point} from '../world/navigation.ts';
export const tradeOffers={
 'wood-stone':{give:'madera',giveAmount:6,reserve:12,receive:'piedra',receiveAmount:4},
 'stone-fruit':{give:'piedra',giveAmount:4,reserve:6,receive:'fruta',receiveAmount:6}
} as const;
export type TradeOffer=keyof typeof tradeOffers;
export type TradeStock={madera:number;piedra:number;fruta:number};
export interface TradingCamp {id:string;position:Point;market?:TradeStock}
export interface TradeJourney {campId:string;offer:TradeOffer;phase:'outbound'|'returning';position:Point;previous:Point}
export const MARKET_LIMIT=100;
export function marketStock(c:TradingCamp):TradeStock{return c.market??{madera:24,piedra:24,fruta:24};}
export function validMarket(m:TradeStock|undefined):boolean{return m===undefined||!!m&&[m.madera,m.piedra,m.fruta].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=MARKET_LIMIT);}
export function tradeBlock(c:TradingCamp,bag:Inventory,offer:TradeOffer,allied:boolean,leader:boolean,busy:boolean,reachable:boolean):string|null{
 if(!leader)return 'Se necesita un líder adulto';
 if(!allied)return 'Requiere alianza';
 if(busy)return 'Ya hay un comerciante en viaje';
 if(!reachable)return 'Campamento sin ruta disponible';
 const o=tradeOffers[offer],m=marketStock(c);
 if(quantity(bag,o.give)<o.giveAmount+o.reserve)return 'Recursos insuficientes sobre reserva esencial';
 if(m[o.receive]<o.receiveAmount)return 'La tribu no dispone de mercancía suficiente';
 if(m[o.give]+o.giveAmount>MARKET_LIMIT)return 'Mercado aliado lleno';
 return null;
}
export function beginTrade(c:TradingCamp,bag:Inventory,origin:Point,offer:TradeOffer,allied:boolean,leader:boolean,busy:boolean,reachable:boolean):TradeJourney|null{
 if(tradeBlock(c,bag,offer,allied,leader,busy,reachable))return null;
 const o=tradeOffers[offer],m={...marketStock(c)};
 if(!withdraw(bag,o.give,o.giveAmount))return null;
 m[o.receive]-=o.receiveAmount;c.market=m;
 return {campId:c.id,offer,phase:'outbound',position:{...origin},previous:{...origin}};
}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
const dist=(a:Point,b:Point)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
// Cargo is reserved at departure; exchange and receipt occur only at physical destinations.
export function advanceTrade(t:TradeJourney,c:TradingCamp,bag:Inventory,depot:Point,path:(from:Point,to:Point)=>Point[]|null):boolean{
 t.previous={...t.position};
 if(c.id!==t.campId||!c.market)return false;
 const o=tradeOffers[t.offer],goal=t.phase==='outbound'?c.position:depot;
 if(!same(t.position,goal)){const next=path(t.position,goal)?.[1];if(next&&dist(t.position,next)===1&&Number.isSafeInteger(next.x)&&Number.isSafeInteger(next.z))t.position={x:next.x+0,z:next.z+0};}
 if(!same(t.position,goal))return false;
 if(t.phase==='outbound'){if(c.market[o.give]+o.giveAmount>MARKET_LIMIT)return false;c.market[o.give]+=o.giveAmount;t.phase='returning';return false;}
 return freeCapacity(bag)>=o.receiveAmount&&deposit(bag,o.receive,o.receiveAmount);
}
export function validTrade(t:TradeJourney):boolean{
 const point=(p:Point)=>!!p&&Number.isSafeInteger(p.x)&&Number.isSafeInteger(p.z)&&Math.abs(p.x)<=47&&Math.abs(p.z)<=47;
 return !!t&&typeof t.campId==='string'&&Object.hasOwn(tradeOffers,t.offer)&&['outbound','returning'].includes(t.phase)&&point(t.position)&&point(t.previous)&&dist(t.position,t.previous)<=1;
}
