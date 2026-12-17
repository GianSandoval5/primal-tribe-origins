import type {Villager,World} from '../simulation/world.ts';
import type {SpatialWorld} from '../simulation/spatial.ts';
import {bondFor,meetingFor} from '../simulation/social.ts';
export const dialogueLines=['¡Hola!','¿Cómo estás?','Me alegra verte.','¡Qué buen día!','Cuéntame más.','Me gusta conversar.','Gracias por escuchar.','¡Somos un buen equipo!','Qué bien estar juntos.','¿Hablamos otra vez?','¡Hasta pronto!','Nos vemos luego.'] as const;
export type DialogueLine=typeof dialogueLines[number];
export function socialDialogue(v:Villager,w:World,s:SpatialWorld):DialogueLine|null{
 const a=s.agents.get(v.id);if(!a?.executing||a.socialAction!=='talking'||!a.socialPartner||!s.social)return null;
 const other=w.villagers.find(p=>p.id===a.socialPartner);if(!other)return null;
 const bond=bondFor(s.social,v.id,other.id),meeting=meetingFor(s.social,v.id);
 const tick=meeting?.talkTicks??3,first=v.id.localeCompare(other.id)<0;
 // One speaker per pair per tick; a finite phrase set keeps the sprite cache bounded.
 if(first!==(tick%2===1))return null;
 if(tick===3)return v.partnerId===other.id?'Qué bien estar juntos.':'¡Hasta pronto!';
 if((bond?.encounters??0)>=2)return tick===1?'Me gusta conversar.':'Gracias por escuchar.';
 if((bond?.encounters??0)>=1)return tick===1?'Me alegra verte.':'Cuéntame más.';
 return tick===1?'¡Hola!':'¿Cómo estás?';
}
