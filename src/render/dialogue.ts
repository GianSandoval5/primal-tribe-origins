import type {Villager,World} from '../simulation/world.ts';
import type {SpatialWorld} from '../simulation/spatial.ts';
import {bondFor,meetingFor,romanceStage} from '../simulation/social.ts';
export const dialogueLines=['¡Hola!','¿Cómo estás?','Me alegra verte.','¡Qué buen día!','Cuéntame más.','Me gusta conversar.','Gracias por escuchar.','¡Somos un buen equipo!','Qué bien estar juntos.','¿Hablamos otra vez?','¡Hasta pronto!','Nos vemos luego.','Me gusta estar contigo.','♥ Me haces sonreír','♥ Quiero conocerte más','♥ Somos pareja','♥ Qué alegría verte'] as const;
export type DialogueLine=typeof dialogueLines[number];
export function socialDialogue(v:Villager,w:World,s:SpatialWorld):DialogueLine|null{
 const a=s.agents.get(v.id);if(!a?.executing||a.socialAction!=='talking'||!a.socialPartner||!s.social)return null;
 const other=w.villagers.find(p=>p.id===a.socialPartner);if(!other)return null;
 const bond=bondFor(s.social,v.id,other.id),meeting=meetingFor(s.social,v.id);
 const tick=meeting?.talkTicks??3,first=v.id.localeCompare(other.id)<0;
 // One speaker per pair per tick; a finite phrase set keeps the sprite cache bounded.
 if(first!==(tick%2===1))return null;
 const romance=romanceStage(w,s.social,v,other,s.lifecycle?.deceased);
 if(romance==='Pareja')return tick===3?'♥ Somos pareja':tick===1?'♥ Qué alegría verte':'Me gusta estar contigo.';
 if(romance==='Cortejo')return tick===2?'♥ Me haces sonreír':'♥ Quiero conocerte más';
 if(romance==='Interés mutuo')return tick===2?'Me gusta estar contigo.':'Me alegra verte.';
 if(tick===3)return '¡Hasta pronto!';
 if((bond?.encounters??0)>=2)return tick===1?'Me gusta conversar.':'Gracias por escuchar.';
 if((bond?.encounters??0)>=1)return tick===1?'Me alegra verte.':'Cuéntame más.';
 return tick===1?'¡Hola!':'¿Cómo estás?';
}

// Both avatars use this only while actually conversing, never during travel.
export function affectionateGesture(v:Villager,w:World,s:SpatialWorld):boolean{
 const a=s.agents.get(v.id);if(!a?.executing||a.socialAction!=='talking'||!a.socialPartner||!s.social)return false;
 const other=w.villagers.find(p=>p.id===a.socialPartner),partner=other&&s.agents.get(other.id);
 if(!other||!partner?.executing||partner.socialAction!=='talking'||partner.socialPartner!==v.id)return false;
 if(Math.abs(a.position.x-partner.position.x)+Math.abs(a.position.z-partner.position.z)!==1)return false;
 const stage=romanceStage(w,s.social,v,other,s.lifecycle?.deceased);return stage==='Cortejo'||stage==='Pareja';
}
