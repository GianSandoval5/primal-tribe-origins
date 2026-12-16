import {councilModes,councilPriorities,councilSettings,setCouncil,councilMembers,recommendCouncil,type CouncilMode,type CouncilPriority} from '../simulation/council.ts';
import {councilNeeds,applySpatialCouncil} from '../simulation/council-spatial.ts';
import {leadershipInterval} from '../simulation/leadership.ts';
import type {World} from '../simulation/world.ts';
import type {SpatialWorld} from '../simulation/spatial.ts';
import type {ChiefState} from '../simulation/chief.ts';
export function mountCouncilPanel(container:HTMLElement,w:World,s:SpatialWorld,c:ChiefState,onChange:()=>void):()=>void {
 const panel=document.createElement('section');panel.id='council-panel';panel.setAttribute('aria-labelledby','council-heading');
 const title=document.createElement('h2');title.id='council-heading';title.textContent='Consejo tribal';
 const intro=document.createElement('small');intro.textContent='El consejo propone profesiones a adultos libres. No cambia oficios asignados ni interrumpe cuidados.';
 const mode=document.createElement('select'),priority=document.createElement('select');mode.id='council-mode';priority.id='council-priority';
 const modeLabel=document.createElement('label');modeLabel.htmlFor=mode.id;modeLabel.textContent='Gestión';
 const priorityLabel=document.createElement('label');priorityLabel.htmlFor=priority.id;priorityLabel.textContent='Prioridad';
 for(const id of councilModes){const o=document.createElement('option');o.value=id;o.textContent=id==='manual'?'Manual':id==='asistido'?'Asistida (confirmar propuesta)':'Delegada (automática)';mode.append(o);}
 for(const id of councilPriorities){const o=document.createElement('option');o.value=id;o.textContent=id;priority.append(o);}
 const members=document.createElement('p'),advice=document.createElement('p'),message=document.createElement('small');message.setAttribute('role','status');
 const apply=document.createElement('button');apply.type='button';apply.textContent='Aceptar propuesta';
 const update=()=>{if(setCouncil(w,mode.value as CouncilMode,priority.value as CouncilPriority)){message.textContent='Política actualizada.';onChange();}refresh();};
 mode.onchange=update;priority.onchange=update;
 apply.onclick=()=>{message.textContent=applySpatialCouncil(w,s,c,false)?'Profesión asignada. El habitante seguirá su rutina normal.':'La propuesta ya no está disponible.';onChange();refresh();};
 panel.append(title,intro,modeLabel,mode,priorityLabel,priority,members,advice,apply,message);
 const chiefPanel=container.querySelector('#chief-panel');container.insertBefore(panel,chiefPanel?.nextSibling??null);
 function refresh(){const config=councilSettings(w);mode.value=config.mode;priority.value=config.priority;
  const advisors=councilMembers(w,c.id);members.textContent=advisors.length?'Consejeros: '+advisors.map(v=>v.name+' ('+v.job+')').join(' · '):'Sin consejo adulto disponible.';
  const next=recommendCouncil(w,c.id,councilNeeds(s));const name=w.villagers.find(v=>v.id===next?.id)?.name;
  advice.textContent=next?'Propuesta: '+(name??next.id)+' → '+next.job+' · '+next.reason:'Sin asignaciones recomendadas.';
  if(config.mode==='delegado')advice.textContent+=' Revisión cada '+leadershipInterval(w,c)+' ticks.';
  apply.disabled=config.mode!=='asistido'||!next;
 }
 refresh();return refresh;
}
