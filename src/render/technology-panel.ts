import {usedCapacity,type Inventory} from '../simulation/inventory.ts';
import {currentEra,researchStatus,researchTechnology,technologies,technologyIds,type ResearchStatus,type TechnologyWorld} from '../simulation/technology.ts';
const labels:Record<ResearchStatus,string>={available:'Disponible',learned:'Aprendida',prerequisites:'Requisitos pendientes',materials:'Faltan recursos',invalid:'No disponible'};
export function mountTechnologyPanel(container:HTMLElement,world:TechnologyWorld,bag:Inventory,onResearch:()=>void):()=>void {
 const panel=document.createElement('section');panel.id='technology-panel';panel.setAttribute('aria-labelledby','technology-heading');
 const heading=document.createElement('h2');heading.id='technology-heading';heading.textContent='Tecnologías y eras';
 const era=document.createElement('p'),storage=document.createElement('p'),message=document.createElement('p');message.setAttribute('role','status');
 const intro=document.createElement('small');intro.textContent='Invierte materiales del depósito en conocimientos permanentes de la tribu.';
 panel.append(heading,era,storage,intro);
 const rows=technologyIds.map(id=>{
  const tech=technologies[id],row=document.createElement('div');row.className='technology-row';
  const name=document.createElement('strong');name.textContent=tech.name;
  const desc=document.createElement('small');desc.textContent=tech.description;
  const cost=document.createElement('small');cost.textContent='Coste: '+tech.cost.map(([r,n])=>n+' '+r).join(' · ');
  const requirements=document.createElement('small');requirements.textContent=tech.requires.length?'Requiere: '+tech.requires.map(r=>technologies[r].name).join(' + '):'Sin requisitos previos';
  const status=document.createElement('small'),button=document.createElement('button');button.type='button';button.textContent='Investigar '+tech.name;
  button.onclick=()=>{const success=researchTechnology(world,bag,id);message.textContent=success?'Conocimiento aprendido: '+tech.name+'.':'No se pudo investigar. Revisa recursos y requisitos.';refresh();if(success)onResearch();};
  row.append(name,desc,cost,requirements,status,button);panel.append(row);return {id,status,button};
 });
 panel.append(message);container.insertBefore(panel,container.querySelector('#chief-panel'));
 function refresh(){era.textContent='Era actual: '+currentEra(world);storage.textContent='Almacén: '+usedCapacity(bag)+' / '+bag.capacity;for(const row of rows){const status=researchStatus(world,bag,row.id);row.status.textContent=labels[status];row.button.disabled=status!=='available';row.button.textContent=status==='learned'?'Conocimiento aprendido':('Investigar '+technologies[row.id].name);}}
 refresh();return refresh;
}
