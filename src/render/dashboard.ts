import {jobs,type Job,type World} from '../simulation/world.ts';
import {assignJob} from '../simulation/orders.ts';
import {dashboardSummary,resourceTrend} from '../simulation/dashboard.ts';
import {historySeries,observeHistory,recordHistory} from '../simulation/history.ts';
import {mountHistoryPanel} from './history-panel.ts';
import type {SpatialWorld} from '../simulation/spatial.ts';
import type {ManagementCategory} from './management.ts';
export function mountDashboard(root:HTMLElement,w:World,s:SpatialWorld,onCategory:(id:ManagementCategory)=>void,onChange:()=>void){
 const grid=document.createElement('div');grid.className='dashboard-grid';
 const cards=new Map<string,HTMLElement>();
 for(const [key,label] of [['population','Población'],['food','Platos preparados'],['homes','Camas disponibles'],['works','Obras pendientes'],['families','Familias'],['defense','Defensa disponible']]){
  const card=document.createElement('div'),title=document.createElement('small'),value=document.createElement('strong');card.className='dashboard-metric';title.textContent=label;card.append(title,value);grid.append(card);cards.set(key!,value);
 }
 const demographics=document.createElement('p'),needs=document.createElement('p'),family=document.createElement('p'),defense=document.createElement('p'),trend=document.createElement('p');
 const services=document.createElement('div'),alerts=document.createElement('div'),jobsPanel=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Profesiones y asignación múltiple';jobsPanel.append(summary);
 const counts=document.createElement('p'),filter=document.createElement('select'),target=document.createElement('select'),people=document.createElement('div'),apply=document.createElement('button'),feedback=document.createElement('small');
 filter.setAttribute('aria-label','Filtrar profesión actual');target.setAttribute('aria-label','Nueva profesión');apply.type='button';apply.textContent='Asignar a seleccionados';feedback.setAttribute('role','status');
 for(const [select,all] of [[filter,true],[target,false]] as const){if(all){const option=document.createElement('option');option.value='*';option.textContent='Todas las profesiones';select.append(option);}for(const job of jobs){const option=document.createElement('option');option.value=job;option.textContent=job;select.append(option);}}
 target.value='constructor';people.className='dashboard-people';jobsPanel.append(counts,filter,people,target,apply,feedback);
 const selected=new Set<string>();let peopleKey='',alertKey='',serviceKey='';
 function refreshPeople(){
  const adults=w.villagers.filter(v=>v.ageYears>=18),visible=adults.filter(v=>filter.value==='*'||v.job===filter.value),key=JSON.stringify(visible.map(v=>[v.id,v.name,v.job]));
  for(const id of selected)if(!visible.some(v=>v.id===id))selected.delete(id);
  if(key!==peopleKey){peopleKey=key;people.replaceChildren(...visible.map(v=>{const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=selected.has(v.id);box.onchange=()=>{if(box.checked)selected.add(v.id);else selected.delete(v.id);apply.disabled=!selected.size;};label.append(box,document.createTextNode(v.name+' · '+v.job));return label;}));}
  apply.disabled=!selected.size;
 }
 filter.onchange=()=>{selected.clear();peopleKey='';refreshPeople();};
 apply.onclick=()=>{const result=assignJob(w,[...selected],target.value as Job);feedback.textContent=result.ok?result.count+' habitantes reasignados.':'No se pudo aplicar la orden.';if(result.ok){selected.clear();peopleKey='';onChange();}refreshPeople();};
 const heading=(text:string)=>{const h=document.createElement('h3');h.textContent=text;return h;};
 const historical=mountHistoryPanel();
 root.append(grid,heading('Demografía y bienestar'),demographics,needs,family,heading('Capacidad de servicios'),services,heading('Recursos · cambios netos'),trend,historical.root,heading('Defensa'),defense,heading('Alertas'),alerts,jobsPanel);
 function update(){
  const d=dashboardSummary(w,s);recordHistory(w,s);const current=observeHistory(w,s),history=historySeries(w.history,current,60);historical.update(w.history,current);
  const values={population:String(d.total),food:String(d.food.prepared),homes:d.housing.freeBeds+'/'+d.housing.beds,works:String(d.construction.building+d.construction.upgrading),families:String(d.families.homes),defense:String(d.defense.readyPoints)};
  for(const [key,value] of Object.entries(values)){const card=cards.get(key)!;if(card.textContent!==value)card.textContent=value;}
  demographics.textContent='Bebés '+d.population.babies+' · Niños '+d.population.children+' · Adolescentes '+d.population.teens+' · Adultos '+d.population.adults+' · Mayores '+d.population.elders;
  needs.textContent='Hambre '+d.needs.hungry+' · Cansancio '+d.needs.tired+' · Sed '+d.needs.thirsty+' · Salud baja '+d.needs.sick;
  family.textContent=d.families.couples+' parejas · '+d.families.pregnancies+' embarazos · '+d.families.nurseries+' cunas ocupadas · '+d.construction.finished+' edificios terminados';
  defense.textContent=d.defense.guards+' guardias · '+d.defense.trained+' guerreros preparados · '+d.defense.trainingSlots+' puestos de práctica · '+d.defense.repelled+' incursiones rechazadas';
  const sign=(n:number)=>(n>0?'+':'')+n,t=resourceTrend(history);trend.textContent='Madera '+d.stock.wood+' · Piedra '+d.stock.stone+' · Alimentos crudos '+d.food.raw+(t?' · Últimos '+t.ticks+' ciclos: platos '+sign(t.prepared)+', crudos '+sign(t.raw)+', madera '+sign(t.wood)+', piedra '+sign(t.stone)+', población '+sign(t.population):' · Aún sin suficientes muestras.');
  const next=JSON.stringify(d.services);if(next!==serviceKey){serviceKey=next;services.replaceChildren(...d.services.map(v=>{const row=document.createElement('div'),label=document.createElement('button'),bar=document.createElement('progress');row.className='dashboard-service';label.type='button';label.textContent=v.name+' · '+v.occupied+'/'+v.capacity+' · Personal: '+v.staff;label.onclick=()=>onCategory(v.category);bar.max=Math.max(1,v.capacity);bar.value=v.occupied;bar.setAttribute('aria-label',v.name+' ocupación');row.append(label,bar);return row;}));}
  const nextAlerts=JSON.stringify(d.alerts);if(nextAlerts!==alertKey){alertKey=nextAlerts;alerts.replaceChildren(...d.alerts.map(a=>{const button=document.createElement('button');button.type='button';button.className='dashboard-alert'+(a.urgent?' urgent':'');button.textContent=a.message;button.onclick=()=>onCategory(a.category);return button;}));if(!d.alerts.length){const p=document.createElement('p');p.textContent='Sin alertas activas.';alerts.append(p);}}
  counts.textContent=d.working+' trabajando · '+d.unassigned+' sin asignar · '+d.professions.filter(p=>p.count).map(p=>p.job+': '+p.count).join(' · ');if(jobsPanel.open)refreshPeople();
 }
 jobsPanel.ontoggle=()=>{if(jobsPanel.open)refreshPeople();};
 update();return {update};
}
