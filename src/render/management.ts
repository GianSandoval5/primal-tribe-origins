export const managementCategories=[
 {id:'general',label:'Gestión general',description:'Resumen, líder y consejo',panels:['overview-panel','chief-panel','council-panel']},
 {id:'people',label:'Habitantes',description:'Profesiones y fichas individuales',panels:['people']},
 {id:'construction',label:'Construcciones',description:'Planos, obras y mejoras',panels:['build-panel']},
 {id:'economy',label:'Recursos y producción',description:'Almacén, cocina, taller, granja y fauna',panels:['depot-panel','kitchen-panel','workshop-panel','farm-panel','pen-panel','fauna-panel','wellbeing-panel']},
 {id:'defense',label:'Defensa',description:'Entrenamiento de guerreros',panels:['archery-panel','mace-panel']},
 {id:'territory',label:'Territorio y exploración',description:'Mapa, tribus rivales, comercio y objetivos',panels:['territory-panel','progress-panel']},
 {id:'technology',label:'Tecnologías',description:'Investigación y metalurgia',panels:['technology-panel','copper-panel']},
 {id:'family',label:'Familias y generaciones',description:'Genealogía y población',panels:['life-panel','genealogy-panel']},
 {id:'saves',label:'Cuenta y partidas',description:'Guardar, recuperar e iniciar sesión',panels:['account-panel','save-panel']},
 {id:'graphics',label:'Configuración gráfica',description:'Calidad, rendimiento y sonido',panels:['graphics-panel','audio-panel']}
] as const;
export type ManagementCategory=typeof managementCategories[number]['id'];
export type ManagementView={kind:'category';id:ManagementCategory}|{kind:'villager'}|{kind:'building'}|{kind:'facility';panel:string};
export const facilityPanels=['depot-panel','kitchen-panel','workshop-panel','farm-panel','pen-panel','archery-panel','mace-panel','copper-panel'] as const;
export function panelsFor(view:ManagementView):readonly string[]{
 if(view.kind==='villager')return ['detail'];
 if(view.kind==='building')return ['building-detail'];
 if(view.kind==='facility')return (facilityPanels as readonly string[]).includes(view.panel)?[view.panel]:[];
 return managementCategories.find(c=>c.id===view.id)?.panels??[];
}
export function managementTitle(view:ManagementView):string{
 if(view.kind==='villager')return 'Ficha del habitante';
 if(view.kind==='building')return 'Ficha de construcción';
 if(view.kind==='facility')return 'Instalación seleccionada';
 return managementCategories.find(c=>c.id===view.id)?.label??'Gestión';
}
// Wrap each existing panel, preserving its own conditional hidden flags and event handlers.
export function mountManagement(container:HTMLElement,toggle:HTMLButtonElement,onCategory:(id:ManagementCategory)=>void,onClose:()=>void){
 const wrappers=new Map<string,HTMLElement>();
 for(const child of [...container.children]){
  if(!(child instanceof HTMLElement))continue;
  if(!child.id)continue;
  const wrapper=document.createElement('div');wrapper.className='management-page';wrapper.dataset.panel=child.id;child.before(wrapper);wrapper.append(child);wrappers.set(child.id,wrapper);
 }
 const bar=document.createElement('div');bar.className='management-bar';const title=document.createElement('strong'),menu=document.createElement('button'),close=document.createElement('button');menu.type=close.type='button';menu.textContent='Menú';close.textContent='Cerrar';bar.append(title,menu,close);container.prepend(bar);
 const dialog=document.createElement('dialog');dialog.id='management-menu';dialog.setAttribute('aria-labelledby','management-menu-title');
 const heading=document.createElement('h2');heading.id='management-menu-title';heading.textContent='Gestión de la tribu';
 const list=document.createElement('div');list.className='management-menu-grid';
 for(const category of managementCategories){const button=document.createElement('button');button.type='button';const label=document.createElement('strong'),description=document.createElement('small');label.textContent=category.label;description.textContent=category.description;button.append(label,description);button.onclick=()=>{dialog.close();onCategory(category.id);};list.append(button);}
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cerrar menú';cancel.onclick=()=>dialog.close();dialog.append(heading,list,cancel);document.body.append(dialog);
 const openMenu=()=>{if(!dialog.open)dialog.showModal();};
 toggle.setAttribute('aria-haspopup','dialog');toggle.setAttribute('aria-controls',dialog.id);toggle.onclick=openMenu;menu.onclick=openMenu;close.onclick=onClose;
 function show(view:ManagementView){const visible=new Set(panelsFor(view));for(const [id,w] of wrappers)w.hidden=!visible.has(id);title.textContent=managementTitle(view);container.scrollTop=0;}
 show({kind:'category',id:'general'});
 return {show,openMenu};
}
