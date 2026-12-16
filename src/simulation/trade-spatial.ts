import {currentChief,type ChiefState} from './chief.ts';
import {relation} from './diplomacy.ts';
import {beginTrade,advanceTrade,tradeBlock,type TradeOffer} from './trade.ts';
import {findPath} from '../world/navigation.ts';
import type {SpatialWorld} from './spatial.ts';
import type {World} from './world.ts';
export function quoteTrade(w:World,s:SpatialWorld,chief:ChiefState,campId:string,offer:TradeOffer):string|null{
 const c=s.territory?.rivals?.find(c=>c.id===campId);if(!c)return 'Tribu no descubierta';
 return tradeBlock(c,s.depot.inventory,offer,relation(c,w.tick)==='allied',!!currentChief(w,chief),!!s.trade,!!findPath(s.grid,s.depot.position,c.position));
}
export function dispatchTrade(w:World,s:SpatialWorld,chief:ChiefState,campId:string,offer:TradeOffer):string|null{
 const block=quoteTrade(w,s,chief,campId,offer);if(block)return block;
 const c=s.territory!.rivals!.find(c=>c.id===campId)!;
 const t=beginTrade(c,s.depot.inventory,s.depot.position,offer,true,true,false,true);if(!t)return 'No se pudo reservar mercancía';
 s.trade=t;return null;
}
export function stepTrade(s:SpatialWorld):void{
 const t=s.trade;if(!t)return;const c=s.territory?.rivals?.find(c=>c.id===t.campId);if(!c)return;
 if(advanceTrade(t,c,s.depot.inventory,s.depot.position,(a,b)=>findPath(s.grid,a,b)))delete s.trade;
}
