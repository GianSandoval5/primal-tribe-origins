import {validTrails} from '../simulation/trails.ts';
import {validHistory} from '../simulation/history.ts';
import {createSpatialWorld,type SpatialWorld} from '../simulation/spatial.ts';
import {MAX_NIGHTCLUBS} from '../simulation/nightclub.ts';
import {MAX_DAYCARES} from '../simulation/daycare.ts';
import {jobs,type World,type Villager} from '../simulation/world.ts';
import {validTechnologies,hasTechnology,STORAGE_BONUS} from '../simulation/technology.ts';
import {resources,type Inventory} from '../simulation/inventory.ts';
import {lodgingSlots} from '../simulation/bed-slots.ts';
import {validFootprint} from '../simulation/footprint.ts';
import {hutStages,completed} from '../simulation/construction.ts';
import {validExpandedPen} from '../simulation/pen-expansion.ts';
import {storageBonus,MAX_STORAGE_BUILDINGS} from '../simulation/storage.ts';
import {createTerritory,adjacentSectors,offeringCost,owns} from '../simulation/territory.ts';
import type {ChiefState} from '../simulation/chief.ts';
import {validCouncil} from '../simulation/council.ts';
import {validRaids} from '../simulation/incursions.ts';
import {validRivals} from '../simulation/rivals.ts';
import {validCopper} from '../simulation/copper.ts';
import {recipes,tierAvailable} from '../simulation/workshop.ts';
import {relation} from '../simulation/diplomacy.ts';
import {validTrade,tradeOffers,MARKET_LIMIT} from '../simulation/trade.ts';
import {validProgress} from '../simulation/progress.ts';
import {gatheringJobs,MAX_GATHERING_XP} from '../simulation/gathering.ts';
import {isServiceBuilding,MAX_PRACTICE_FIELDS,validServices} from '../simulation/services.ts';
import {validTableService} from '../simulation/table-service.ts';
import {fruitCapacity,FRUIT_PER_SECTOR} from '../simulation/fruit.ts';
import {validArsenal} from '../simulation/arsenal.ts';
import {MAX_WATCHTOWERS} from '../simulation/watchtower.ts';
import {isFortification,MAX_WALLS,MAX_GATES,MAX_REFUGES} from '../simulation/fortifications.ts';
import {isWellbeingBuilding,MAX_WELLS,MAX_CLINICS,validWellbeing} from '../simulation/wellbeing.ts';
import {specialties,MAX_SCHOOLS,SPECIALTY_THRESHOLD} from '../simulation/education.ts';
import {FISH_STOCK,MAX_FISH_SITES} from '../simulation/fishing.ts';
import {riverFishingCell} from '../simulation/fishing-spatial.ts';
import {createWorldGrid,type Grid,type Point} from '../world/navigation.ts';
export const SAVE_VERSION=1;
export type SpatialData=Omit<SpatialWorld,'grid'>;
// Native structured-clone format for trusted local saves. No JSON imports in v1.
export interface Snapshot {version:1;terrain:'default-42';world:World;chief:ChiefState;spatial:SpatialData}
const fail=(message:string):never=>{throw new Error('Partida inválida: '+message);};
const check=(ok:unknown,message:string)=>{if(!ok)fail(message);};
const integer=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
const text=(s:unknown)=>typeof s==='string'&&s.length>0&&s.length<=128;
const point=(p:Point)=>!!p&&integer(p.x,-47,47)&&integer(p.z,-47,47);
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
function inventory(i:Inventory,allowUnlimited=false){check(i&&integer(i.capacity)&&i.items&&typeof i.items==='object'&&!Array.isArray(i.items),'inventario');let count=0;for(const [r,n] of Object.entries(i.items)){check((resources as readonly string[]).includes(r)&&integer(n),'recurso');count+=n;}check(i.unlimited===undefined||allowUnlimited&&i.unlimited===true,'almacén ilimitado');check(Number.isSafeInteger(count)&&count<=(i.unlimited?Number.MAX_SAFE_INTEGER:i.capacity),'capacidad');}
function person(v:Villager){check(v&&text(v.id)&&text(v.name)&&integer(v.ageYears,0,1000)&&jobs.includes(v.job)&&['hombre','mujer'].includes(v.sex)&&['trabajar','comer','dormir','descansar','esperar alimento'].includes(v.activity),'habitante');check(integer(v.hunger,0,100)&&integer(v.energy,0,100)&&integer(v.work)&&Array.isArray(v.parentIds)&&v.parentIds.every(text)&&!v.parentIds.includes(v.id),'identidad');check(v.appearance&&Number.isFinite(v.appearance.height)&&v.appearance.height>0&&v.appearance.height<=3&&[v.appearance.skin,v.appearance.hair,v.appearance.clothing].every(n=>integer(n,0,0xffffff)),'apariencia');inventory(v.inventory);check((v.thirst===undefined||integer(v.thirst,0,100))&&(v.health===undefined||integer(v.health,0,100)),'bienestar');check((v.enrolled===undefined||typeof v.enrolled==='boolean')&&(v.specialty===undefined||v.ageYears>=18&&specialties.includes(v.specialty)),'formación');check(v.gathering===undefined||!!v.gathering&&typeof v.gathering==='object'&&!Array.isArray(v.gathering)&&Object.entries(v.gathering).every(([job,xp])=>(gatheringJobs as readonly string[]).includes(job)&&integer(xp,0,MAX_GATHERING_XP)),'experiencia de recolección');}
function unique(ids:string[],label:string){check(ids.every(text)&&new Set(ids).size===ids.length,label);}
function route(r:Point[]|null,index:number){check(integer(index),'índice de ruta');if(r===null)return;check(Array.isArray(r)&&r.length>0&&r.length<=9025&&index<=r.length&&r.every(point),'ruta');for(let i=1;i<r.length;i++)check(Math.abs(r[i]!.x-r[i-1]!.x)+Math.abs(r[i]!.z-r[i-1]!.z)===1,'paso de ruta');}
export function captureSnapshot(world:World,spatial:SpatialWorld,chief:ChiefState):Snapshot {
 const {grid,...data}=spatial;return structuredClone({version:SAVE_VERSION,terrain:'default-42',world,chief,spatial:data});
}
// Checks core invariants for internal snapshots. This is not an untrusted-file validator.
export function validateSnapshot(s:Snapshot):void{
 check(s&&s.version===SAVE_VERSION&&s.terrain==='default-42','versión o terreno no compatible');
 const {world:w,chief,spatial:d}=s;check(w&&d&&chief&&integer(w.tick)&&integer(w.food)&&Array.isArray(w.villagers)&&w.villagers.length<=1000,'mundo');
 check(validHistory(w.history,w.tick),'historial económico y demográfico');
 check(validTechnologies(w.technologies),'tecnologías');check(validCouncil(w.council),'consejo tribal');
 w.villagers.forEach(person);unique(w.villagers.map(v=>v.id),'IDs de habitantes');const ids=new Set(w.villagers.map(v=>v.id));
 check(d.agents instanceof Map&&d.slots instanceof Map&&d.hauling instanceof Map&&d.beds instanceof Map&&d.crews instanceof Map,'mapas espaciales');
 check(d.agents.size===ids.size&&d.slots.size===ids.size&&new Set(d.slots.values()).size===ids.size,'registro espacial');
 for(const [id,a] of d.agents){check(ids.has(id)&&integer(d.slots.get(id))&&point(a.position)&&point(a.previous)&&point(a.destination)&&typeof a.blocked==='boolean'&&typeof a.executing==='boolean','agente');route(a.route,a.nextIndex);check(a.patrolAction===undefined||a.patrolAction===null||a.patrolAction==='walking'||a.patrolAction==='watching','patrulla');check(a.refugeAction===undefined||a.refugeAction===null||a.refugeAction==='walking'||a.refugeAction==='sheltered','refugio');check(a.wellbeingAction===undefined||a.wellbeingAction===null||['water','drinking','clinic','patient','supply','healing'].includes(a.wellbeingAction),'actividad de bienestar');check(a.educationAction===undefined||a.educationAction===null||['to-school','studying','to-teach','teaching'].includes(a.educationAction),'actividad educativa');check(a.daycareAction===undefined||a.daycareAction===null||['to-play','playing','to-care','supervising'].includes(a.daycareAction),'actividad de guardería');check(a.clubAction===undefined||a.clubAction===null||['to-dance','dancing','to-swim','swimming','to-dj','mixing'].includes(a.clubAction),'actividad de discoteca');check(a.tableAction===undefined||a.tableAction===null||['collecting','cooking','waiting','carrying','serving','waiting-meal','eating'].includes(a.tableAction),'servicio de mesa');check(a.chiefLeisure===undefined||a.chiefLeisure===null||['rocking','hammock','pool','fire'].includes(a.chiefLeisure),'ocio del jefe');check(a.weaponAction===undefined||a.weaponAction===null||['materials','forge','deposit','collect','no-weapon'].includes(a.weaponAction),'actividad de armería');}
 for(const [id,h] of d.hauling){check(ids.has(id)&&(!h.destination||point(h.destination)),'transporte');route(h.route,h.nextIndex);}
 check(d.depot&&point(d.depot.position),'almacén');inventory(d.depot.inventory,true);if(hasTechnology(w,'almacenaje'))check(d.depot.inventory.capacity>=STORAGE_BONUS,'capacidad de tecnología');
 check(Array.isArray(d.nodes)&&Array.isArray(d.buildings),'recursos y edificios');unique(d.nodes.map(n=>n.id),'IDs de recursos');unique(d.buildings.map(b=>b.id),'IDs de edificios');
 for(const n of d.nodes)check(n.position&&Number.isFinite(n.position.x)&&Number.isFinite(n.position.z)&&Math.abs(n.position.x)<=47&&Math.abs(n.position.z)<=47&&integer(n.remaining)&&['madera','piedra'].includes(n.resource)&&(n.reservedBy===null||ids.has(n.reservedBy)),'nodo de recursos');
 const buildingIds=new Set(d.buildings.map(b=>b.id));const cells=new Set<string>();
 const residences=d.buildings.filter(b=>b.kind==='casa del jefe');check(residences.length<=1,'residencia duplicada');const residence=residences[0];if(residence)check((completed(residence)||residence.level===1&&residence.upgrade===null)&&!d.homes?.has(residence.id)&&!d.families?.pregnancies.has(residence.id)&&!d.families?.nurseries.has(residence.id)&&(!d.beds.has(residence.id)||(completed(residence)&&chief.id!==null&&d.beds.get(residence.id)===chief.id)),'residencia del líder');
 for(const b of d.buildings){check((b.kind==='cabaña'||b.kind==='casa del jefe'||b.kind==='corral'||b.kind==='almacén'||b.kind==='torre de vigilancia'||isFortification(b.kind)||isWellbeingBuilding(b.kind)||b.kind==='escuela'||b.kind==='guardería'||b.kind==='discoteca'||isServiceBuilding(b.kind)||b.kind==='armería')&&point(b.center)&&point(b.access)&&integer(b.rotation,0,3)&&integer(b.level,1,5)&&integer(b.stage,0,hutStages.length)&&integer(b.work)&&Array.isArray(b.footprint)&&b.footprint.length>=9&&b.footprint.length<=30,'edificio');check(b.upgrade===null||(completed(b)&&b.upgrade===b.level+1&&b.upgrade<=5),'mejora');const dir=[{x:0,z:2},{x:2,z:0},{x:0,z:-2},{x:-2,z:0}][b.rotation]!;check(same(b.access,{x:b.center.x+dir.x,z:b.center.z+dir.z}),'puerta');check(validFootprint(b),'huella');if(b.footprint.length>9&&d.territory)check(b.footprint.every(p=>owns(d.territory!,p)),'terreno de ampliación');for(const p of [...b.footprint,b.access]){const key=p.x+','+p.z;check(point(p)&&!cells.has(key),'solapamiento de edificios');cells.add(key);}inventory(b.materials);}
 for(const b of d.buildings)if(b.kind==='corral')check(b.level===1&&b.upgrade===null&&!d.beds.has(b.id)&&!d.homes?.has(b.id)&&!d.families?.pregnancies.has(b.id)&&!d.families?.nurseries.has(b.id),'corral construible');
 check(validExpandedPen(d.pen,d.buildings),'plazas de corrales');
 const towers=d.buildings.filter(b=>b.kind==='torre de vigilancia');check(towers.length<=MAX_WATCHTOWERS,'límite de torres');for(const b of towers)check(!!d.territory&&[...b.footprint,b.access].every(p=>owns(d.territory!,p))&&b.level===1&&b.upgrade===null&&!d.beds.has(b.id)&&!d.homes?.has(b.id)&&!d.families?.pregnancies.has(b.id)&&!d.families?.nurseries.has(b.id),'torre de vigilancia');
 for(const [kind,max] of [['muralla',MAX_WALLS],['puerta defensiva',MAX_GATES],['refugio',MAX_REFUGES],['pozo',MAX_WELLS],['clínica',MAX_CLINICS],['escuela',MAX_SCHOOLS],['guardería',MAX_DAYCARES],['discoteca',MAX_NIGHTCLUBS]] as const){const defenses=d.buildings.filter(b=>b.kind===kind);check(defenses.length<=max,'límite defensivo');for(const b of defenses)check(!!d.territory&&[...b.footprint,b.access].every(p=>owns(d.territory!,p))&&(kind==='escuela'||kind==='clínica'||kind==='guardería'||kind==='discoteca'?completed(b)||b.level===1&&b.upgrade===null:b.level===1&&b.upgrade===null)&&!d.beds.has(b.id)&&!d.homes?.has(b.id)&&!d.families?.pregnancies.has(b.id)&&!d.families?.nurseries.has(b.id),'construcción defensiva');}
 check(!d.buildings.some(b=>b.kind==='escuela'||b.kind==='guardería')||!!d.lifecycle,'escuela requiere ciclo de vida');
 for(const [kind,max] of [['cocina',1],['campo de tiro',MAX_PRACTICE_FIELDS],['campo de mazo',MAX_PRACTICE_FIELDS]] as const){const buildings=d.buildings.filter(b=>b.kind===kind);check(buildings.length<=max,'límite de instalaciones');for(const b of buildings)check(!!d.territory&&[...b.footprint,b.access].every(p=>owns(d.territory!,p))&&(completed(b)||b.level===1&&b.upgrade===null)&&!d.beds.has(b.id)&&!d.homes?.has(b.id)&&!d.families?.pregnancies.has(b.id)&&!d.families?.nurseries.has(b.id),'instalación construible');}
 for(const v of w.villagers)if(v.specialty!==undefined)check(!!d.lifecycle&&(d.lifecycle.learning.get(v.id)??0)>=SPECIALTY_THRESHOLD,'especialidad requiere aprendizaje');
 const armories=d.buildings.filter(b=>b.kind==='armería');check(armories.length<=1,'armería única');for(const b of armories)check(!!d.territory&&[...b.footprint,b.access].every(p=>owns(d.territory!,p))&&(completed(b)||b.level===1)&&!d.beds.has(b.id)&&!d.homes?.has(b.id)&&!d.families?.nurseries.has(b.id),'armería construible');
 if(d.arsenal)check(validArsenal(d.arsenal,w,d),'armas y equipamiento');
 const stores=d.buildings.filter(b=>b.kind==='almacén');check(stores.length<=MAX_STORAGE_BUILDINGS,'límite de almacenes');
 for(const b of stores)check((completed(b)||b.level===1)&&!d.beds.has(b.id)&&!d.homes?.has(b.id)&&!d.families?.pregnancies.has(b.id)&&!d.families?.nurseries.has(b.id),'almacén construible');
 check(d.depot.inventory.capacity>=storageBonus(d.buildings)+(hasTechnology(w,'almacenaje')?STORAGE_BONUS:0),'capacidad de almacenes');
 const bedKeys=new Set(d.buildings.flatMap(b=>lodgingSlots(b).map(slot=>slot.key)));for(const [id,owner] of d.beds)check(bedKeys.has(id)&&ids.has(owner),'cama');
 for(const [id,slot] of d.crews)check(ids.has(id)&&buildingIds.has(slot.buildingId)&&point(slot.point),'cuadrilla');
 if(d.homes){check(d.homes instanceof Map,'hogares');for(const [id,h] of d.homes)check(buildingIds.has(id)&&h.buildingId===id&&h.members.length===2&&h.members.every(x=>ids.has(x)),'hogar');}
 if(d.lifecycle){check(d.lifecycle.deceased instanceof Map&&d.lifecycle.nextYear instanceof Map&&d.lifecycle.learning instanceof Map,'historia');for(const [id,r] of d.lifecycle.deceased){person(r.person);check(id===r.person.id&&!ids.has(id)&&point(r.position)&&integer(r.tick,0,w.tick),'archivo histórico');}}
 if(d.families){check(d.families.pregnancies instanceof Map&&d.families.nurseries instanceof Map&&integer(d.families.nextBirth),'familias');for(const [id,n] of d.families.nurseries)check(buildingIds.has(id)&&n.buildingId===id&&ids.has(n.childId)&&w.villagers.some(v=>v.id===n.childId&&v.ageYears<3),'cuna');}
 if(d.workshop){check(d.workshop.equipment instanceof Map&&Array.isArray(d.workshop.orders),'taller');for(const o of d.workshop.orders){inventory(o.materials);check(Object.hasOwn(recipes,o.tool)&&tierAvailable(recipes[o.tool].tier,w),'herramienta investigada');}for(const equipment of d.workshop.equipment.values())check(Array.isArray(equipment)&&new Set(equipment).size===equipment.length&&equipment.every(tool=>Object.hasOwn(recipes,tool)&&tierAvailable(recipes[tool].tier,w)),'equipo investigado');}
 if(d.kitchen)check(d.kitchen.reservations instanceof Map&&Array.isArray(d.kitchen.seats),'cocina');
 if(d.archery)check(d.archery.experience instanceof Map&&Array.isArray(d.archery.lanes),'arquería');
 if(d.mace)check(d.mace.experience instanceof Map&&Array.isArray(d.mace.stations),'mazo');
 check(validServices(d),'instalaciones activadas');if(d.kitchen)check(validTableService(d.kitchen,w),'servicio de mesa');
 if(d.pen)check(d.pen.tasks instanceof Map&&Array.isArray(d.pen.slots),'corral');
 if(d.fishing){const sites=d.fishing.sites;check(Array.isArray(sites)&&sites.length>0&&sites.length<=MAX_FISH_SITES,'pesca');const owners=new Set<string>();const positions=new Set<string>();for(const s of sites){check(point(s.position)&&riverFishingCell(s.position)&&integer(s.stock,0,FISH_STOCK)&&(s.owner===null||w.villagers.some(v=>v.id===s.owner&&v.job==='pescador'))&&!d.buildings.some(b=>b.footprint.some(p=>same(p,s.position))||same(b.access,s.position)),'puesto de pesca');const key=s.position.x+','+s.position.z;check(!positions.has(key),'puesto de pesca duplicado');positions.add(key);if(s.owner!==null){check(!owners.has(s.owner),'reserva de pesca duplicada');owners.add(s.owner);}}}
 if(d.trails!==undefined)check(validTrails(d.trails),'senderos');
 if(d.wildFruit!==undefined){const f=d.wildFruit;check(!!d.territory&&Array.isArray(f.sources)&&Array.isArray(f.sectors)&&f.sources.length<=100&&f.sectors.length<=25,'fruta silvestre');unique(f.sectors,'sectores frutales');unique(f.sources.map(p=>p.id),'fuentes frutales');const positions=new Set<string>(),owners=new Set<string>();for(const sector of f.sectors)check(d.territory!.owned.includes(sector)&&f.sources.filter(p=>p.sectorId===sector).length<=FRUIT_PER_SECTOR,'sector frutal');for(const p of f.sources){check(point(p.position)&&['arbusto','frutal'].includes(p.kind)&&integer(p.stock,0,fruitCapacity(p.kind))&&f.sectors.includes(p.sectorId)&&d.territory!.sectors.some(x=>x.id===p.sectorId&&p.position.x>=x.minX&&p.position.x<=x.maxX&&p.position.z>=x.minZ&&p.position.z<=x.maxZ)&&!d.buildings.some(b=>[...b.footprint,b.access].some(q=>same(p.position,q))),'fuente frutal');const key=p.position.x+','+p.position.z;check(!positions.has(key),'posición frutal duplicada');positions.add(key);if(p.owner!==null){check(!owners.has(p.owner)&&w.villagers.some(v=>v.id===p.owner&&v.job==='recolector'),'reserva frutal');owners.add(p.owner);}}}
 if(d.progress!==undefined)check(validProgress(d.progress,w,d),'progreso y expediciones');
 if(d.wellbeing!==undefined)check(validWellbeing(d.wellbeing,d.buildings),'pozos y agua');
 if(d.copper!==undefined){check(validCopper(d.copper)&&hasTechnology(w,'metalurgia')&&!!d.territory&&owns(d.territory,d.copper.vein)&&owns(d.territory,d.copper.furnace),'metalurgia del cobre');if(d.copper.tin)check(hasTechnology(w,'bronce')&&owns(d.territory!,d.copper.tin.position),'veta de estaño');if(d.copper.iron)check(hasTechnology(w,'hierro')&&owns(d.territory!,d.copper.iron.position),'veta de hierro');}
 if(d.trade!==undefined){const task=d.trade,camp=d.territory?.rivals?.find(c=>c.id===task.campId);check(validTrade(task)&&!!camp?.market&&relation(camp,w.tick)==='allied','expedición comercial');if(task.phase==='outbound')check(camp!.market![tradeOffers[task.offer].give]+tradeOffers[task.offer].giveAmount<=MARKET_LIMIT,'reserva comercial');}
 if(d.raids!==undefined){check(!!d.territory&&validRaids(d.raids,w.tick),'incursiones');if(d.raids.active)check(point(d.raids.active.position)&&owns(d.territory!,d.raids.active.position)&&(d.raids.active.rivalId===undefined||d.territory!.rivals?.some(c=>c.id===d.raids!.active!.rivalId&&relation(c,w.tick)==='hostile')),'posición u origen de incursión');}
 if(d.social)check(d.social.bonds instanceof Map,'relaciones');
 if(d.fauna){check(Array.isArray(d.fauna.animals),'fauna');unique(d.fauna.animals.map(a=>a.id),'IDs de animales');for(const a of d.fauna.animals)check(point(a.position)&&point(a.previous)&&integer(a.meat),'animal');}
 if(d.territory){const t=d.territory,expected=createTerritory(createWorldGrid(),[])!;check(JSON.stringify(t.sectors)===JSON.stringify(expected.sectors)&&t.founderId===expected.founderId,'sectores');check(Array.isArray(t.owned)&&Array.isArray(t.history)&&t.owned[0]===t.founderId&&t.owned.length===t.history.length+1,'historial territorial');const replay={...expected,owned:[expected.founderId],history:[] as typeof t.history};for(const [i,h] of t.history.entries()){check(h.sectorId===t.owned[i+1]&&adjacentSectors(replay).some(x=>x.id===h.sectorId),'sector no contiguo');const cost=offeringCost(replay);for(const r of ['madera','piedra','fruta'] as const)check(h.offering[r]===cost[r],'coste histórico');replay.owned.push(h.sectorId);replay.history.push(h);}check(validRivals(t),'campamentos rivales');check(!t.altar||(point(t.altar)&&owns(t,t.altar)),'altar');if(t.ritual){const q=t.ritual,cost=offeringCost(t);check(adjacentSectors(t).some(x=>x.id===q.sectorId)&&integer(q.progress,0,2),'ritual');for(const r of ['madera','piedra','fruta'] as const)check(q.cost[r]===cost[r]&&[q.remaining[r],q.carried[r],q.delivered[r]].every(n=>integer(n))&&q.remaining[r]+q.carried[r]+q.delivered[r]===q.cost[r],'reserva de ofrenda');}}
 check(Array.isArray(chief.history)&&(chief.id===null||w.villagers.some(v=>v.id===chief.id&&v.ageYears>=18)),'liderazgo');
}
export function restoreSnapshot(snapshot:Snapshot,base:Grid=createWorldGrid()):{world:World;spatial:SpatialWorld;chief:ChiefState}{
 validateSnapshot(snapshot);const {world,chief,spatial:data}=structuredClone(snapshot);
 const spatial=createSpatialWorld(world,base,data.nodes,data.depot);
 // Keep the original buildings array captured by buildingGrid; never replace it.
 const {buildings,...rest}=data;Object.assign(spatial,rest);spatial.buildings.push(...buildings);
 return {world,spatial,chief};
}
