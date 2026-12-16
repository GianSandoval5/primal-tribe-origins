import {currentChief,type ChiefState} from './chief.ts';
import {applyDiplomacy,diplomaticBlock,type DiplomaticAction} from './diplomacy.ts';
import type {World} from './world.ts';
import type {SpatialWorld} from './spatial.ts';
export function negotiate(w:World,s:SpatialWorld,chief:ChiefState,campId:string,action:DiplomaticAction):string|null {
 const c=s.territory?.rivals?.find(c=>c.id===campId);if(!c)return 'Tribu no descubierta';
 const leader=!!currentChief(w,chief),active=s.raids?.active?.rivalId;
 const block=diplomaticBlock(c,w.tick,s.depot.inventory,leader,active,action);if(block)return block;
 return applyDiplomacy(c,w.tick,s.depot.inventory,leader,active,action)?null:'No se pudo negociar';
}
