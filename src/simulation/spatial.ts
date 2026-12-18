import {syncWildFruit,regenerateFruit,reconcileFruit,releaseFruit,fruitTurn,type WildFruit} from './fruit.ts';
import {step,type Villager,type World,type Activity,type Job} from './world.ts';
import {farmResearchBonus,harvestResearchBonus,hasTechnology} from './technology.ts';
import {createWorldGrid,findPath,advanceRoute,type Grid,type Point} from '../world/navigation.ts';
import {createDepot,createHaulState,interruptHaul,tickHaul,type Depot,type HaulState} from './haul.ts';
import {createResourceNodes,releaseReservation,type ResourceNode,type HarvestResource} from './resources.ts';
import {buildingFootprint,supportsExpansion,sameCell} from './footprint.ts';
import {terrainHeight} from '../world/terrain.ts';
import {placeBuilding,completed,sleepBonus,requestUpgrade,type Building,type BuildingKind,type Rotation,type BuildAction} from './construction.ts';
import {reserveLodging} from './bed-slots.ts';
import {buildingGrid,releaseBed,reserveChiefResidence,reconcileResidenceBeds} from './interiors.ts';
import {createKitchen,reserveSeat,releaseSeat,planFoodWork,executeFoodWork,type Kitchen} from './kitchen.ts';
import {createWorkshop,toolPower,readyTool,collectTool,planCraft,executeCraft,type Workshop} from './workshop.ts';
import {createArcheryRange,canTrain,reserveLane,releaseLane,trainingGoal,executeTraining,type ArcheryRange,type ArcheryAction} from './archery.ts';
import {createMaceField,canPracticeMace,reserveStation,releaseStation,maceGoal,executeMace,type MaceField,type MaceAction} from './mace.ts';
import {createFauna,moveFauna,reserveAnimal,releaseAnimal,collectMeat,type Fauna} from './fauna.ts';
import {createFarm,canFarm,releasePlot,growFarm,planFarm,executeFarm,type Farm,type FarmAction} from './farm.ts';
import {createPen,canTame,releaseTame,planTame,executeTame,followTame,type Pen,type TameAction} from './pen.ts';
import {activatePenExtension,canPlacePenExtension} from './pen-expansion.ts';
import {applyStorageGrowth,storageBonus,deliveryPoints,canPlaceStorage} from './storage.ts';
import {tickHusbandry,planCare,executeCare,type CareAction} from './husbandry.ts';
import {createTerritory,owns,type Territory} from './territory.ts';
import {findAltarSite} from './altar.ts';
import {canPerformRitual,ritualGoal,executeRitual,type RitualAction} from './ritual.ts';
import type {ChiefState} from './chief.ts';
import {applySpatialCouncil} from './council-spatial.ts';
import {tickPatrol} from './patrol-spatial.ts';
import {stepRaids} from './raid-spatial.ts';
import {stepRivalResidents} from './rivals-spatial.ts';
import {stepTrade} from './trade-spatial.ts';
import {recordTrails,type Trails} from './trails.ts';
import {recordHistory} from './history.ts';
import {autoDispatchExpedition,expeditionGrid,arriveExpedition,cancelInvalidExpedition,recordMilestones,type TribeProgress} from './progress.ts';
import {createCopperWorks,planMetals,executeMetals,TIN_STOCK,IRON_STOCK,type CopperWorks} from './copper.ts';
import type {TradeJourney} from './trade.ts';
import {canPlaceWatchtower} from './watchtower.ts';
import {isFortification,canPlaceFortification,canShelter,refugeGoal} from './fortifications.ts';
import {institutionSlots,selectInstitutionSlot} from './institution-slots.ts';
import {createWellbeing,refreshWells,tickWellbeing,waterGoal,drink,needsCare,pickCareSupply,treatPatient,isWellbeingBuilding,canPlaceWellbeing,type Wellbeing} from './wellbeing.ts';
import {quantity} from './inventory.ts';
import {privateResidenceGrid,foundChiefResidence,chiefLeisureGoal,chiefRest,type ChiefLeisure} from './chief-residence.ts';
import {arsenalTurn,reconcileArsenal,equippedWeapon,canHuntWith,canFishWith,huntingGoal,captureWithWeapon,type Arsenal,type WeaponAction} from './arsenal.ts';
import {gatheringBatch,prepareGatherer,recordGatherDelivery} from './gathering.ts';
import {isServiceBuilding,canPlaceService,reconcileServices} from './services.ts';
import {tableServiceTurn,reconcileTableService,hasReservedPlate,hasDeliveredPlate,type TableAction} from './table-service.ts';
import {rawFood} from './kitchen.ts';
import {readyForDefense} from './training-readiness.ts';
import type {RaidState} from './incursions.ts';
import {canFish,releaseFishing,regenerateFish,type Fishery,type FishingAction} from './fishing.ts';
import {locateFishing,planFishing,executeFishing} from './fishing-spatial.ts';
import {canBuild,reserveCrew,releaseCrew,pruneCrews,executeCrew,type Crews} from './crew.ts';
import {createSocial,planMeeting,availableForMeeting,recordConversation,activeMeetings,meetingFor,cancelMeetings,type Social} from './social.ts';
import {homeOf,reconcileHomes,familySleep,type Homes} from './homes.ts';
import {createFamilies,tickFamilies,familyVisitGoal,planInfantCare,careDuty,feedInfant,nurseryFor,type Families} from './families.ts';
import {createLifecycle,advanceAges,archiveDeath,recordLearning,type Lifecycle} from './lifecycle.ts';
import {canPlaceNightclub,canDJ,canParty,partyWindow,selectClub,staffedClub,recordClubRest,type ClubAction} from './nightclub.ts';
import {canPlaceDaycare,canPlay,canSupervise,selectDaycare,recordDaycare,type DaycareAction} from './daycare.ts';
import {canPlaceSchool,canStudy,canTeach,schoolGoal,recordLessons,specialtyBonus,type EducationAction} from './education.ts';
export interface AgentTravel { position:Point; previous:Point; destination:Point; route:Point[]|null; nextIndex:number; blocked:boolean; executing:boolean; crafting?:boolean; archeryAction?:ArcheryAction|null; maceAction?:MaceAction|null; huntAction?:'capture'|'collect'|null; farmAction?:FarmAction['kind']|null; tameAction?:TameAction['kind']|null; careAction?:CareAction['kind']|null; ritualAction?:RitualAction|null; buildAction?:Exclude<BuildAction['kind'],'wait'>|null; buildTarget?:string|null; socialPartner?:string|null; socialAction?:'walking'|'waiting'|'talking'|null; infantCare?:'walking'|'feeding'|null; fishingAction?:FishingAction['kind']|null; patrolAction?:'walking'|'watching'|null; refugeAction?:'walking'|'sheltered'|null; wellbeingAction?:'water'|'drinking'|'clinic'|'patient'|'supply'|'healing'|null; educationAction?:EducationAction|null;daycareAction?:DaycareAction|null;clubAction?:ClubAction|null; tableAction?:TableAction|null; chiefLeisure?:ChiefLeisure|null; weaponAction?:WeaponAction|null; fruitAction?:'gather'|'store'|null }
export interface SpatialWorld { grid:Grid; agents:Map<string,AgentTravel>; slots:Map<string,number>; nodes:ResourceNode[]; depot:Depot; hauling:Map<string,HaulState>; buildings:Building[]; beds:Map<string,string>; kitchen:Kitchen|null; workshop:Workshop|null; archery:ArcheryRange|null; mace:MaceField|null; fauna:Fauna|null; farm:Farm|null; pen:Pen|null; territory:Territory|null; crews:Crews; social:Social|null; homes:Homes|null; families:Families|null; lifecycle:Lifecycle|null; fishing?:Fishery; raids?:RaidState; trade?:TradeJourney; copper?:CopperWorks; wellbeing?:Wellbeing; progress?:TribeProgress; arsenal?:Arsenal; wildFruit?:WildFruit;trails?:Trails }
const directions:Point[]=[{x:1,z:0},{x:1,z:1},{x:0,z:1},{x:-1,z:1},{x:-1,z:0},{x:-1,z:-1},{x:0,z:-1},{x:1,z:-1}];
const radii:Record<Job,number>={recolector:8,cazador:7,constructor:5,cocinero:4,guardia:6,'sin asignar':3,leñador:8,cantero:8,artesano:4,arquero:8,'guerrero de mazo':8,agricultor:7,domador:8,pescador:8,minero:8,fundidor:4,curandero:4,maestro:4,explorador:8,armero:4,cuidador:4,DJ:4};
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function destinationFor(activity:Activity,job:Job,slot:number):Point {
 const d=directions[slot%directions.length]!;
 const r=activity==='comer'?2:activity==='dormir'?6:activity==='trabajar'?radii[job]:3;
 if(slot%16>=8){const between:Point[]=[{x:r,z:1},{x:r-1,z:r},{x:-1,z:r},{x:-r,z:r-1},{x:-r,z:-1},{x:1-r,z:-r},{x:1,z:-r},{x:r,z:1-r}];return between[slot%8]!;}
 return {x:d.x*r,z:d.z*r};
}
export function createSpatialWorld(world:World,base:Grid=createWorldGrid(),nodes:ResourceNode[]=createResourceNodes(),depot:Depot=createDepot()):SpatialWorld {
 const buildings:Building[]=[];
 const grid=buildingGrid({...base,walkable:p=>!(p.x===0&&p.z===0)&&base.walkable(p)},buildings,b=>spatial.homes!==null&&b.kind==='cabaña'&&b.level>=2);
 const agents=new Map<string,AgentTravel>(),slots=new Map<string,number>();
 world.villagers.forEach((v,i)=>{
  slots.set(v.id,i);const position=destinationFor('descansar',v.job,i);
  agents.set(v.id,{position,previous:{...position},destination:{...position},route:null,nextIndex:0,blocked:false,executing:false});
 });
 const spatial:SpatialWorld={grid,agents,slots,nodes,depot,hauling:new Map(),buildings,beds:new Map(),kitchen:null,workshop:null,archery:null,mace:null,fauna:null,farm:null,pen:null,territory:null,crews:new Map(),social:null,homes:null,families:null,lifecycle:null};
 return spatial;
}
export function enableWellbeing(spatial:SpatialWorld):boolean {if(spatial.wellbeing)return false;const w=createWellbeing(spatial.buildings);if(!w)return false;spatial.wellbeing=w;return true;}
export function enableLifecycle(spatial:SpatialWorld):boolean {if(spatial.lifecycle)return false;spatial.lifecycle=createLifecycle();return true;}
export function enableFamilies(spatial:SpatialWorld):boolean {if(!spatial.homes||spatial.families)return false;spatial.families=createFamilies();return true;}
export function enableHomes(spatial:SpatialWorld):boolean {if(spatial.homes)return false;spatial.homes=new Map();return true;}
export function enableSocial(spatial:SpatialWorld):boolean {if(spatial.social)return false;spatial.social=createSocial();return true;}
export function refreshWildFruit(spatial:SpatialWorld):void {
 const excluded=faunaProtected(spatial);for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)excluded.push(destinationFor(activity,'sin asignar',slot));
 syncWildFruit(spatial,excluded);
}
function faunaProtected(spatial:SpatialWorld):Point[]{
 const points=[spatial.depot.position,...spatial.buildings.flatMap(b=>[...b.footprint,b.access]),...[...spatial.agents.values()].map(a=>a.position)];
 if(spatial.kitchen)points.push(spatial.kitchen.hearth,...spatial.kitchen.seats);
 if(spatial.workshop)points.push(spatial.workshop.position);
 if(spatial.archery)points.push(...spatial.archery.lanes.flatMap(l=>[l.stand,l.target]));
 if(spatial.mace)points.push(...spatial.mace.stations.flatMap(s=>[s.stand,s.dummy]));
 if(spatial.farm)points.push(spatial.farm.water,...spatial.farm.plots.map(p=>p.position));
 if(spatial.pen)points.push(...spatial.pen.cells);
 if(spatial.fishing)points.push(...spatial.fishing.sites.map(s=>s.position));
 if(spatial.wildFruit)points.push(...spatial.wildFruit.sources.map(s=>s.position));
 if(spatial.copper){points.push(spatial.copper.vein,spatial.copper.furnace);if(spatial.copper.tin)points.push(spatial.copper.tin.position);if(spatial.copper.iron)points.push(spatial.copper.iron.position);}
 if(spatial.territory?.altar)points.push(spatial.territory.altar);
 for(const meeting of activeMeetings(spatial.social))points.push(...meeting.points);
 return points;
}
export function enableCopper(world:World,spatial:SpatialWorld):boolean {
 if(spatial.copper||!hasTechnology(world,'metalurgia')||!spatial.territory)return false;
 const excluded=faunaProtected(spatial);for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)excluded.push(destinationFor(activity,'sin asignar',slot));
 if(spatial.fauna)excluded.push(...spatial.fauna.animals.filter(a=>a.meat>0).flatMap(a=>[a.position,a.previous]));
 const cells:Point[]=[];const t=spatial.territory;for(const sector of t.sectors.filter(s=>t.owned.includes(s.id)))for(let x=sector.minX;x<=sector.maxX;x++)for(let z=sector.minZ;z<=sector.maxZ;z++){const p={x,z};if(spatial.grid.walkable(p)&&!excluded.some(q=>same(p,q)))cells.push(p);}
 const dist=(p:Point)=>Math.abs(p.x-spatial.depot.position.x)+Math.abs(p.z-spatial.depot.position.z);cells.sort((a,b)=>dist(a)-dist(b)||a.x-b.x||a.z-b.z);
 const furnace=cells.find(p=>findPath(spatial.grid,spatial.depot.position,p));if(!furnace)return false;
 const vein=cells.find(p=>Math.abs(p.x-furnace.x)+Math.abs(p.z-furnace.z)>=4&&findPath(spatial.grid,spatial.depot.position,p));if(!vein)return false;
 spatial.copper=createCopperWorks(vein,furnace);return true;
}
export function enableTin(world:World,spatial:SpatialWorld):boolean {
 const c=spatial.copper,t=spatial.territory;if(!c||c.tin||!t||!hasTechnology(world,'bronce'))return false;
 const excluded=faunaProtected(spatial);for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)excluded.push(destinationFor(activity,'sin asignar',slot));
 if(spatial.fauna)excluded.push(...spatial.fauna.animals.filter(a=>a.meat>0).map(a=>a.position));
 const cells:Point[]=[];for(const sector of t.sectors.filter(s=>t.owned.includes(s.id)))for(let x=sector.minX;x<=sector.maxX;x++)for(let z=sector.minZ;z<=sector.maxZ;z++){const p={x,z};if(spatial.grid.walkable(p)&&!excluded.some(q=>same(p,q))&&Math.abs(x-c.furnace.x)+Math.abs(z-c.furnace.z)>=4)cells.push(p);}
 const dist=(p:Point)=>Math.abs(p.x-c.furnace.x)+Math.abs(p.z-c.furnace.z);cells.sort((a,b)=>dist(a)-dist(b)||a.x-b.x||a.z-b.z);
 const position=cells.find(p=>findPath(spatial.grid,spatial.depot.position,p));if(!position)return false;c.tin={position,remaining:TIN_STOCK};return true;
}
export function enableIron(world:World,spatial:SpatialWorld):boolean {
 const c=spatial.copper,t=spatial.territory;if(!c||c.iron||!t||!hasTechnology(world,'hierro'))return false;
 const excluded=faunaProtected(spatial);for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)excluded.push(destinationFor(activity,'sin asignar',slot));
 if(spatial.fauna)excluded.push(...spatial.fauna.animals.filter(a=>a.meat>0).map(a=>a.position));
 const cells:Point[]=[];for(const sector of t.sectors.filter(s=>t.owned.includes(s.id)))for(let x=sector.minX;x<=sector.maxX;x++)for(let z=sector.minZ;z<=sector.maxZ;z++){const p={x,z};if(spatial.grid.walkable(p)&&!excluded.some(q=>same(p,q))&&Math.abs(x-c.furnace.x)+Math.abs(z-c.furnace.z)>=4)cells.push(p);}
 const dist=(p:Point)=>Math.abs(p.x-c.furnace.x)+Math.abs(p.z-c.furnace.z);cells.sort((a,b)=>dist(a)-dist(b)||a.x-b.x||a.z-b.z);
 const position=cells.find(p=>findPath(spatial.grid,spatial.depot.position,p));if(!position)return false;c.iron={position,remaining:IRON_STOCK};return true;
}
export function enableFishing(spatial:SpatialWorld):boolean {
 // Raw fish can be gathered and stored before any kitchen exists.
 if(spatial.fishing)return false;
 const excluded=faunaProtected(spatial);
 if(spatial.fauna)excluded.push(...spatial.fauna.animals.filter(a=>a.meat>0).map(a=>a.position));
 const f=locateFishing(spatial.grid,spatial.depot.position,excluded);if(!f)return false;spatial.fishing=f;return true;
}
// Activate after the initial communal facilities, before player construction.
export function enableTerritory(spatial:SpatialWorld):boolean {
 if(spatial.territory||!spatial.workshop||!spatial.archery||!spatial.mace||!spatial.farm||!spatial.pen)return false;
 const territory=createTerritory(spatial.grid,faunaProtected(spatial));if(!territory)return false;
 const protectedCells=faunaProtected(spatial);
 for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)protectedCells.push(destinationFor(activity,'sin asignar',slot));
 if(spatial.fauna)protectedCells.push(...spatial.fauna.animals.filter(a=>a.meat>0).flatMap(a=>[a.position,a.previous]));
 const altar=findAltarSite(territory,spatial.grid,spatial.depot.position,protectedCells);if(!altar)return false;
 territory.altar=altar;spatial.territory=territory;return true;
}
export function enablePen(spatial:SpatialWorld):boolean {
 if(spatial.pen||!spatial.fauna)return false;
 const points=[...faunaProtected(spatial),...spatial.fauna.animals.filter(a=>a.meat>0).map(a=>a.position)];
 for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)points.push(destinationFor(activity,'sin asignar',slot));
 const pen=createPen(spatial.grid,spatial.depot.position,points);if(!pen)return false;
 spatial.pen=pen;return true;
}
export function enableFarm(spatial:SpatialWorld):boolean {
 if(spatial.farm)return false;
 const points=faunaProtected(spatial);
 if(spatial.fauna)points.push(...spatial.fauna.animals.filter(a=>a.meat>0).map(a=>a.position));
 const f=createFarm(spatial.grid,spatial.depot.position,points);if(!f)return false;
 spatial.farm=f;return true;
}
export function enableFauna(spatial:SpatialWorld):boolean {
 if(spatial.fauna)return false;
 const f=createFauna(spatial.grid,spatial.depot.position,faunaProtected(spatial));
 if(f.animals.length===0)return false;
 spatial.fauna=f;return true;
}
export function enableMace(spatial:SpatialWorld):boolean {
 if(spatial.mace)return false;
 const field=createMaceField();
 const protectedCells=[spatial.depot.position,...spatial.buildings.flatMap(b=>[...b.footprint,b.access])];
 if(spatial.kitchen)protectedCells.push(spatial.kitchen.hearth,...spatial.kitchen.seats);
 if(spatial.workshop)protectedCells.push(spatial.workshop.position);
 if(spatial.archery)protectedCells.push(...spatial.archery.lanes.flatMap(l=>[l.stand,l.target]));
 for(const s of field.stations){if([s.stand,s.dummy].some(p=>protectedCells.some(q=>same(p,q)))||!findPath(spatial.grid,spatial.depot.position,s.stand)||!findPath(spatial.grid,s.stand,s.dummy))return false;}
 spatial.mace=field;return true;
}
export function enableArchery(spatial:SpatialWorld):boolean {
 if(spatial.archery)return false;
 const range=createArcheryRange();
 const protectedCells=[spatial.depot.position,...spatial.buildings.flatMap(b=>[...b.footprint,b.access])];
 if(spatial.kitchen)protectedCells.push(spatial.kitchen.hearth,...spatial.kitchen.seats);
 if(spatial.workshop)protectedCells.push(spatial.workshop.position);
 for(const lane of range.lanes){if([lane.stand,lane.target].some(p=>protectedCells.some(q=>same(p,q)))||!findPath(spatial.grid,spatial.depot.position,lane.stand)||!findPath(spatial.grid,lane.stand,lane.target))return false;}
 spatial.archery=range;return true;
}
export function enableWorkshop(spatial:SpatialWorld):boolean {
 if(spatial.workshop)return false;
 const w=createWorkshop();
 if(!findPath(spatial.grid,spatial.depot.position,w.position)||same(w.position,spatial.depot.position)||spatial.buildings.some(b=>b.footprint.some(p=>same(p,w.position))||same(b.access,w.position))||spatial.kitchen&&[spatial.kitchen.hearth,...spatial.kitchen.seats].some(p=>same(p,w.position)))return false;
 spatial.workshop=w;return true;
}
export function enableKitchen(spatial:SpatialWorld):boolean {
 if(spatial.kitchen)return false;
 const k=createKitchen();
 if([k.hearth,...k.seats].some(p=>!spatial.grid.walkable(p)||spatial.buildings.some(b=>b.footprint.some(q=>same(p,q))||same(p,b.access))||same(p,spatial.depot.position)))return false;
 spatial.kitchen=k;return true;
}
export function placeSpatialHut(spatial:SpatialWorld,id:string,center:Point,rotation:Rotation):Building|null {
 return placeSpatialBuilding(spatial,id,'cabaña',center,rotation);
}
export function placementProtectedCells(spatial:SpatialWorld):Point[]{
 const protectedCells=[spatial.depot.position,...[...spatial.agents.values()].flatMap(a=>[a.position,a.previous]),...[...spatial.crews.values()].map(s=>s.point)];
 for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)protectedCells.push(destinationFor(activity,'sin asignar',slot));
 if(spatial.workshop)protectedCells.push(spatial.workshop.position);
 if(spatial.archery)protectedCells.push(...spatial.archery.lanes.flatMap(l=>[l.stand,l.target]));
 if(spatial.mace)protectedCells.push(...spatial.mace.stations.flatMap(s=>[s.stand,s.dummy]));
 if(spatial.kitchen)protectedCells.push(spatial.kitchen.hearth,...spatial.kitchen.seats);
 if(spatial.farm)protectedCells.push(spatial.farm.water,...spatial.farm.plots.map(p=>p.position));
 if(spatial.pen)protectedCells.push(...spatial.pen.cells);
 if(spatial.fishing)protectedCells.push(...spatial.fishing.sites.map(s=>s.position));
 if(spatial.wildFruit)protectedCells.push(...spatial.wildFruit.sources.map(s=>s.position));
 if(spatial.trade)protectedCells.push(spatial.trade.position,spatial.trade.previous);
 if(spatial.copper){protectedCells.push(spatial.copper.vein,spatial.copper.furnace);if(spatial.copper.tin)protectedCells.push(spatial.copper.tin.position);if(spatial.copper.iron)protectedCells.push(spatial.copper.iron.position);}
 if(spatial.raids?.active){protectedCells.push(spatial.raids.active.position);const warrior=spatial.raids.active.warrior;if(warrior)protectedCells.push(warrior.position,warrior.previous);}
 for(const meeting of activeMeetings(spatial.social))protectedCells.push(...meeting.points);
 if(spatial.territory?.altar)protectedCells.push(spatial.territory.altar);
 if(spatial.fauna)protectedCells.push(...spatial.fauna.animals.filter(a=>a.meat>0).flatMap(a=>[a.position,a.previous]));
 return protectedCells;
}
export function placeSpatialBuilding(spatial:SpatialWorld,id:string,kind:BuildingKind,center:Point,rotation:Rotation):Building|null {
 if(kind==='corral'&&(!spatial.fauna||!canPlacePenExtension(spatial.pen,spatial.buildings)))return null;
 if(kind==='almacén'&&!canPlaceStorage(spatial.buildings))return null;
 if(kind==='torre de vigilancia'&&(!spatial.territory||!canPlaceWatchtower(spatial.buildings)))return null;
 if(isFortification(kind)&&(!spatial.territory||!canPlaceFortification(spatial.buildings,kind)))return null;
 if(isWellbeingBuilding(kind)&&(!spatial.territory||!canPlaceWellbeing(spatial.buildings,kind)))return null;
 if(kind==='escuela'&&(!spatial.territory||!spatial.lifecycle||!canPlaceSchool(spatial.buildings)))return null;
 if(kind==='discoteca'&&(!spatial.territory||!canPlaceNightclub(spatial.buildings)))return null;
 if(kind==='guardería'&&(!spatial.territory||!spatial.lifecycle||!canPlaceDaycare(spatial.buildings)))return null;
 if(kind==='armería'&&(!spatial.territory||spatial.buildings.some(b=>b.kind==='armería')))return null;
 if(isServiceBuilding(kind)&&(!spatial.territory||!canPlaceService(spatial.buildings,kind)))return null;
 const protectedCells=placementProtectedCells(spatial);
 const candidate=placeBuilding([...spatial.buildings],spatial.grid,id,kind,center,rotation,protectedCells);
 if(!candidate)return null;
 if(spatial.territory&&[...candidate.footprint,candidate.access].some(p=>!owns(spatial.territory!,p)))return null;
 const proposed=buildingGrid(spatial.grid,[candidate]);
 if(!findPath(proposed,spatial.depot.position,candidate.access))return null;
 spatial.buildings.push(candidate);return candidate;
}
export function requestSpatialUpgrade(spatial:SpatialWorld,b:Building):{ok:boolean;reason:string}{
 if(!spatial.buildings.includes(b)||b.kind==='casa del jefe'||!completed(b)||b.upgrade!==null||b.level===5)return {ok:false,reason:'Mejora no disponible'};
 if(!supportsExpansion(b.kind))return {ok:requestUpgrade(b),reason:'Mejora no disponible'};
 const next=(b.level+1) as 2|3|4|5,target=buildingFootprint(b.kind,b.center,b.rotation,next);
 const extra=target.filter(p=>!b.footprint.some(q=>sameCell(p,q)));
 const protectedCells=faunaProtected(spatial);
 for(const a of spatial.agents.values())protectedCells.push(a.previous);
 for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)protectedCells.push(destinationFor(activity,'sin asignar',slot));
 protectedCells.push(...[...spatial.crews.values()].map(s=>s.point));
 if(spatial.trade)protectedCells.push(spatial.trade.position,spatial.trade.previous);
 if(spatial.raids?.active){protectedCells.push(spatial.raids.active.position);const w=spatial.raids.active.warrior;if(w)protectedCells.push(w.position,w.previous);}
 if(spatial.fauna)protectedCells.push(...spatial.fauna.animals.filter(a=>a.meat>0).flatMap(a=>[a.position,a.previous]));
 if(extra.some(p=>spatial.territory&&!owns(spatial.territory,p)))return {ok:false,reason:'Necesitas conquistar el terreno de la ampliación'};
 if(extra.some(p=>p.x<spatial.grid.min||p.x>spatial.grid.max||p.z<spatial.grid.min||p.z>spatial.grid.max||!spatial.grid.walkable(p)||protectedCells.some(q=>sameCell(p,q))||spatial.nodes.some(n=>n.remaining>0&&Math.hypot(n.position.x-p.x,n.position.z-p.z)<1)||Math.abs(terrainHeight(p.x,p.z)-terrainHeight(b.center.x,b.center.z))>.5))return {ok:false,reason:'Falta terreno libre y nivelado para ampliar la construcción'};
 const blocked=(p:Point)=>extra.some(q=>sameCell(p,q));
 const proposed:Grid={...spatial.grid,walkable:p=>!blocked(p)&&spatial.grid.walkable(p)};
 const access=[...spatial.buildings.map(h=>h.access),...[...spatial.agents.values()].map(a=>a.position)];
 if(access.some(p=>findPath(spatial.grid,spatial.depot.position,p)&&!findPath(proposed,spatial.depot.position,p)))return {ok:false,reason:'La ampliación bloquearía un acceso'};
 if(!requestUpgrade(b))return {ok:false,reason:'Mejora no disponible'};
 b.previousFootprint=b.footprint.map(p=>({...p}));b.footprint=target;
 for(const [id,a] of spatial.agents){if(a.route?.some(blocked)){a.route=null;a.nextIndex=0;}const haul=spatial.hauling.get(id);if(haul?.route?.some(blocked))interruptHaul(haul,id,spatial.nodes);}
 return {ok:true,reason:''};
}
export function enableFounderResidence(spatial:SpatialWorld):Building|null{return foundChiefResidence(spatial,(id,p,r)=>placeSpatialBuilding(spatial,id,'casa del jefe',p,r));}
function harvestJob(job:Job):HarvestResource|null {return job==='leñador'?'madera':job==='cantero'?'piedra':null;}
function arrive(world:World,spatial:SpatialWorld,v:Villager,chief?:ChiefState,settlement=false):boolean {
 const grid=spatial.grid,privateGrid=privateResidenceGrid(grid,spatial.buildings,v.id===chief?.id);spatial.grid=privateGrid;
 const a=spatial.agents.get(v.id);if(a?.route?.some((p,i,route)=>i>0&&privateGrid.canStep?.(route[i-1]!,p)===false)){a.route=null;a.nextIndex=0;}
 const haul=spatial.hauling.get(v.id);if(haul?.route?.some((p,i,route)=>i>0&&privateGrid.canStep?.(route[i-1]!,p)===false))interruptHaul(haul,v.id,spatial.nodes);
 try{return arriveAgent(world,spatial,v,chief,settlement);}finally{spatial.grid=grid;}
}
function arriveAgent(world:World,spatial:SpatialWorld,v:Villager,chief?:ChiefState,settlement=false):boolean {
 const a=spatial.agents.get(v.id),slot=spatial.slots.get(v.id);
 if(!a||slot===undefined)return false;
 const previousPatrol=a.patrolAction;
 if(a.chiefLeisure!==undefined)a.chiefLeisure=null;
 if(spatial.wildFruit||a.fruitAction!==undefined)a.fruitAction=null;
 if(spatial.arsenal||a.weaponAction!==undefined)a.weaponAction=null;
 if(spatial.kitchen?.service||a.tableAction!==undefined)a.tableAction=null;
 if(spatial.wellbeing||a.wellbeingAction!==undefined)a.wellbeingAction=null;
 if(a.educationAction!==undefined)a.educationAction=null;
 if(a.daycareAction!==undefined)a.daycareAction=null;
 if(a.clubAction!==undefined)a.clubAction=null;
 const previousRefuge=a.refugeAction;if(spatial.raids?.active||previousRefuge!==undefined)a.refugeAction=null;
 if(spatial.territory||previousPatrol!==undefined)a.patrolAction=null;
 a.previous={...a.position};a.executing=false;a.crafting=false;a.archeryAction=null;a.maceAction=null;a.huntAction=null;a.farmAction=null;a.tameAction=null;a.careAction=null;a.ritualAction=null;a.buildAction=null;a.buildTarget=null;a.socialPartner=null;a.socialAction=null;a.infantCare=null;if(spatial.fishing||a.fishingAction!==undefined)a.fishingAction=null;
 if(v.ageYears<3&&spatial.families&&nurseryFor(spatial.families,v.id)){a.executing=true;return true;}
 const care=spatial.families&&availableForMeeting(world,v,spatial.kitchen!==null)&&spatial.territory?.ritual?.chiefId!==v.id?careDuty(spatial.families,world,spatial.buildings,v.id):null;
 const meeting=meetingFor(spatial.social,v.id);
 const meetingIndex=meeting?.ids.indexOf(v.id)??-1;
 const familyVisit=!care&&!spatial.raids?.active&&spatial.families&&spatial.homes&&availableForMeeting(world,v,spatial.kitchen!==null)&&spatial.territory?.ritual?.chiefId!==v.id&&(v.thirst??0)<60&&(v.health??100)>=70?familyVisitGoal(spatial.families,world,spatial.homes,spatial.buildings,v,spatial.lifecycle?.deceased,familyFoodReserve(world,spatial),!settlement||hasStaffedKitchen(world,spatial)):null;
 const socializing=!care&&!familyVisit&&meetingIndex>=0&&availableForMeeting(world,v,spatial.kitchen!==null)&&spatial.territory?.ritual?.chiefId!==v.id;
 if(socializing||care||familyVisit)v.activity='descansar';
 if(spatial.wildFruit&&(v.job!=='recolector'||v.activity!=='trabajar'))releaseFruit(spatial.wildFruit,v.id);
 if(spatial.fishing&&!canFish(v))releaseFishing(spatial.fishing,v.id);
 if(!canBuild(v))releaseCrew(spatial.crews,v.id);
 if(spatial.pen&&spatial.fauna&&!canTame(v))releaseTame(spatial.pen,spatial.fauna,v.id);
 if(spatial.farm&&!canFarm(v))releasePlot(spatial.farm,v.id);
 if(spatial.fauna&&((v.job!=='cazador'&&v.job!=='domador')||v.activity!=='trabajar'))releaseAnimal(spatial.fauna,v.id);
 if(spatial.mace&&!canPracticeMace(v))releaseStation(spatial.mace,v.id);
 if(spatial.archery&&!canTrain(v))releaseLane(spatial.archery,v.id);
 const kitchen=spatial.kitchen;
 if(kitchen&&v.activity!=='comer')releaseSeat(kitchen,v.id);
 if(v.activity!=='dormir')releaseBed(spatial.beds,v.id);
 const resource=harvestJob(v.job);
 let state=spatial.hauling.get(v.id);
 const workshop=spatial.workshop;
 const territory=spatial.territory;
 if(territory&&chief&&canPerformRitual(territory,world,chief,v)){
  if(spatial.fishing)releaseFishing(spatial.fishing,v.id);
  releaseCrew(spatial.crews,v.id);
  if(spatial.pen&&spatial.fauna)releaseTame(spatial.pen,spatial.fauna,v.id);
  if(spatial.fauna)releaseAnimal(spatial.fauna,v.id);
  if(spatial.farm)releasePlot(spatial.farm,v.id);
  if(spatial.archery)releaseLane(spatial.archery,v.id);
  if(spatial.mace)releaseStation(spatial.mace,v.id);
  if(state)interruptHaul(state,v.id,spatial.nodes);
  const goal=ritualGoal(territory,spatial.depot);if(!goal){a.blocked=true;return false;}
  if(!same(a.destination,goal)||a.route===null||!spatial.grid.walkable(a.route[a.nextIndex]??goal)){a.destination=goal;a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;}
  a.blocked=a.route===null;if(a.blocked)return false;
  if(same(a.position,goal)){a.ritualAction=executeRitual(territory,spatial.grid,spatial.depot,world,chief,v,a.position);a.executing=a.ritualAction!==null;a.blocked=!a.executing;return a.executing;}
  const travel=advanceRoute(a.position,a.route!,a.nextIndex,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;
 }
 if(care&&spatial.families){
  if(state)interruptHaul(state,v.id,spatial.nodes);
  const goal=care.goal;
  if(!same(a.destination,goal)||a.route===null||!spatial.grid.walkable(a.route[a.nextIndex]??goal)){a.destination=goal;a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;}
  a.blocked=a.route===null;if(a.blocked)return false;
  if(same(a.position,goal)){a.executing=feedInfant(spatial.families,world,spatial.buildings,v.id,a.position);a.infantCare=a.executing?'feeding':null;return a.executing;}
  const travel=advanceRoute(a.position,a.route!,a.nextIndex,1);a.position=travel.position;a.nextIndex=travel.nextIndex;a.infantCare='walking';return false;
 }
 if(familyVisit){
  if(state)interruptHaul(state,v.id,spatial.nodes);
  const goal=familyVisit;a.destination={...goal};a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;
  if(!a.route)return false;if(same(a.position,goal)){a.executing=true;return true;}
  const travel=advanceRoute(a.position,a.route,1,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;
 }
 if(socializing&&meeting){
  const goal=meeting.points[meetingIndex]!;a.socialPartner=meeting.ids[1-meetingIndex]!;
  if(state)interruptHaul(state,v.id,spatial.nodes);
  if(!same(a.destination,goal)||a.route===null||!spatial.grid.walkable(a.route[a.nextIndex]??goal)){a.destination=goal;a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;}
  a.blocked=a.route===null;if(a.blocked)return false;
  if(same(a.position,goal)){a.socialAction='waiting';a.executing=true;return true;}
  const travel=advanceRoute(a.position,a.route!,a.nextIndex,1);a.position=travel.position;a.nextIndex=travel.nextIndex;a.socialAction='walking';return false;
 }
 if(spatial.raids?.active&&canShelter(v)){
  const reserved=[...spatial.agents.entries()].filter(([id])=>id!==v.id).flatMap(([,other])=>other.refugeAction?[other.position,other.destination]:[other.position]);
  const goal=refugeGoal(spatial.buildings,spatial.grid,a.position,reserved);
  if(goal){
   if(state)interruptHaul(state,v.id,spatial.nodes);
   releaseCrew(spatial.crews,v.id);if(spatial.fishing)releaseFishing(spatial.fishing,v.id);if(spatial.farm)releasePlot(spatial.farm,v.id);if(spatial.fauna)releaseAnimal(spatial.fauna,v.id);if(spatial.pen&&spatial.fauna)releaseTame(spatial.pen,spatial.fauna,v.id);
   v.activity='descansar';a.destination=goal;a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;
   if(a.route){if(same(a.position,goal)){a.refugeAction='sheltered';a.executing=true;return true;}const travel=advanceRoute(a.position,a.route,1,1);a.position=travel.position;a.nextIndex=travel.nextIndex;a.refugeAction='walking';return false;}
  }
 }
 const wellness=spatial.wellbeing;
 if(wellness&&v.ageYears>=3&&v.activity!=='comer'&&(v.hunger<90||world.food===0)){
  // Release interrupted duties before routing. Actual consumption requires arrival.
  const travelTo=(goal:Point,action:NonNullable<AgentTravel['wellbeingAction']>,onArrival:()=>boolean):boolean=>{
   if(state)interruptHaul(state,v.id,spatial.nodes);releaseCrew(spatial.crews,v.id);releaseBed(spatial.beds,v.id);if(kitchen)releaseSeat(kitchen,v.id);if(spatial.fishing)releaseFishing(spatial.fishing,v.id);if(spatial.farm)releasePlot(spatial.farm,v.id);if(spatial.archery)releaseLane(spatial.archery,v.id);if(spatial.mace)releaseStation(spatial.mace,v.id);if(spatial.pen&&spatial.fauna)releaseTame(spatial.pen,spatial.fauna,v.id);if(spatial.fauna)releaseAnimal(spatial.fauna,v.id);
   a.destination={...goal};a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;a.wellbeingAction=action;
   if(!a.route)return false;
   if(same(a.position,goal)){a.executing=onArrival();return a.executing;}
   const travel=advanceRoute(a.position,a.route,1,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;
  };
  if((v.thirst??0)>=60){const well=waterGoal(wellness,spatial.buildings,spatial.grid,a.position);if(well){v.activity='descansar';return travelTo(well.access,'water',()=>{const ok=drink(wellness,well,v,a.position);if(ok)a.wellbeingAction='drinking';return ok;});}}
  if(needsCare(v)&&v.activity!=='dormir'){
   const reserved=[...spatial.agents.entries()].filter(([id])=>id!==v.id).flatMap(([,other])=>other.wellbeingAction==='clinic'||other.wellbeingAction==='patient'?[other.position,other.destination]:[other.position]);
   const clinic=selectInstitutionSlot(spatial.buildings,'clínica',spatial.grid,a.position,reserved);
   if(clinic){v.activity='descansar';return travelTo(clinic.point,'clinic',()=>{a.wellbeingAction='patient';return true;});}
  }
  if(v.job==='curandero'&&v.activity==='trabajar'){
   const patient=world.villagers.find(p=>p.id!==v.id&&needsCare(p)&&spatial.agents.get(p.id)?.wellbeingAction==='patient');
   const patientAgent=patient&&spatial.agents.get(patient.id);
   const clinic=patientAgent&&spatial.buildings.find(b=>b.kind==='clínica'&&institutionSlots(b).some(p=>same(p,patientAgent.position)));
   if(patient&&patientAgent&&clinic){
    if(quantity(v.inventory,'fruta')===0)return travelTo(spatial.depot.position,'supply',()=>pickCareSupply(v,spatial.depot.inventory));
    return travelTo(clinic.access,'healing',()=>treatPatient(clinic,v,patient,a.position,patientAgent.position));
   }
   a.route=null;a.blocked=true;return false;
  }
 }
 if(!spatial.raids?.active&&spatial.territory?.ritual?.chiefId!==v.id){
  const reservedClub=[...spatial.agents.entries()].filter(([id])=>id!==v.id).flatMap(([,other])=>other.clubAction?[other.position,other.destination]:[other.position]);
  const dj=canDJ(v,world);
  const party=canParty(v,world)&&partyWindow(v,world);
  if(dj||party){
   const target=selectClub(spatial.buildings,spatial.grid,a.position,reservedClub,dj,(v.id.charCodeAt(v.id.length-1)+Math.floor(world.tick/60))%3===0,b=>staffedClub(b,world,spatial.agents));
   if(target){if(state)interruptHaul(state,v.id,spatial.nodes);releaseCrew(spatial.crews,v.id);releaseBed(spatial.beds,v.id);if(kitchen)releaseSeat(kitchen,v.id);
    if(!dj)v.activity='descansar';const goal=target.slot.point,swim=target.slot.kind==='pool';a.destination={...goal};a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;a.clubAction=dj?'to-dj':swim?'to-swim':'to-dance';
    if(!a.route)return false;if(same(a.position,goal)){a.clubAction=dj?'mixing':swim?'swimming':'dancing';a.executing=true;return true;}
    const travel=advanceRoute(a.position,a.route,1,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;
   }
  }
 }
 if(v.job==='DJ'&&v.activity==='trabajar'){a.blocked=false;a.route=null;v.activity='descansar';a.executing=true;return true;}
 const life=spatial.lifecycle;
 if(life&&!spatial.raids?.active){
  const hasTeacher=world.villagers.some(p=>p.ageYears>=18&&p.job==='maestro');
  const reservedPlay=[...spatial.agents.entries()].filter(([id])=>id!==v.id).flatMap(([,other])=>other.daycareAction?[other.position,other.destination]:[other.position]);
  const travelPlay=(goal:Point,walking:DaycareAction,arrived:DaycareAction)=>{
   if(state)interruptHaul(state,v.id,spatial.nodes);releaseCrew(spatial.crews,v.id);releaseBed(spatial.beds,v.id);if(kitchen)releaseSeat(kitchen,v.id);
   a.destination={...goal};a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;a.daycareAction=walking;
   if(!a.route)return false;if(same(a.position,goal)){a.daycareAction=arrived;a.executing=true;return true;}
   const travel=advanceRoute(a.position,a.route,1,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;
  };
  if(canPlay(v,world,hasTeacher)){
   const play=selectDaycare(spatial.buildings,spatial.grid,a.position,reservedPlay,false,b=>world.villagers.some(p=>{const supervisor=spatial.agents.get(p.id);return canSupervise(p)&&!!supervisor?.daycareAction&&same(supervisor.destination,b.center);}));
   if(play)return travelPlay(play.point,'to-play','playing');
  }
  if(canSupervise(v)){
   const care=selectDaycare(spatial.buildings,spatial.grid,a.position,reservedPlay,true);
   if(care)return travelPlay(care.point,'to-care','supervising');
  }
  const travelSchool=(goal:Point,walking:EducationAction,arrived:EducationAction):boolean=>{
   if(state)interruptHaul(state,v.id,spatial.nodes);releaseCrew(spatial.crews,v.id);releaseBed(spatial.beds,v.id);if(kitchen)releaseSeat(kitchen,v.id);if(spatial.fishing)releaseFishing(spatial.fishing,v.id);if(spatial.farm)releasePlot(spatial.farm,v.id);if(spatial.archery)releaseLane(spatial.archery,v.id);if(spatial.mace)releaseStation(spatial.mace,v.id);if(spatial.pen&&spatial.fauna)releaseTame(spatial.pen,spatial.fauna,v.id);if(spatial.fauna)releaseAnimal(spatial.fauna,v.id);
   a.destination={...goal};a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;a.educationAction=walking;
   if(!a.route)return false;if(same(a.position,goal)){a.educationAction=arrived;a.executing=true;return true;}
   const travel=advanceRoute(a.position,a.route,1,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;
  };
  const reserved=[...spatial.agents.entries()].filter(([id])=>id!==v.id).flatMap(([,other])=>other.educationAction?[other.position,other.destination]:[other.position]);
  if(canStudy(v,life)&&world.villagers.some(t=>t.ageYears>=18&&t.job==='maestro')){
   const school=selectInstitutionSlot(spatial.buildings,'escuela',spatial.grid,a.position,reserved);if(school){v.activity='descansar';return travelSchool(school.point,'to-school','studying');}
  }
  if(v.job==='maestro'&&v.activity==='trabajar'){
   const school=canTeach(v)?schoolGoal(spatial.buildings,spatial.grid,a.position,reserved,true,b=>world.villagers.some(p=>{const student=spatial.agents.get(p.id);return canStudy(p,life)&&student?.educationAction==='studying'&&institutionSlots(b).some(p=>same(student.position,p));})):null;
   if(school)return travelSchool(school.access,'to-teach','teaching');
   a.blocked=true;a.route=null;return false;
  }
 }
 if((v.job==='maestro'||v.job==='cuidador')&&v.activity==='trabajar'){a.blocked=true;a.route=null;return false;}
 if(v.job==='explorador'&&v.activity==='trabajar'){
  const p=spatial.progress,trip=p?.expedition;
  if(!territory||!p||!trip||trip.actorId!==v.id||spatial.raids?.active){a.blocked=true;a.route=null;return false;}
  if(state)interruptHaul(state,v.id,spatial.nodes);
  const goal=trip.phase==='outbound'?trip.goal:spatial.depot.position;
  a.destination={...goal};a.route=findPath(expeditionGrid(territory,spatial.grid,trip.sectorId),a.position,goal);a.nextIndex=1;a.blocked=!a.route;
  if(!a.route)return false;
  if(same(a.position,goal)){a.executing=arriveExpedition(p,a.position,spatial.depot.position);return a.executing;}
  const travel=advanceRoute(a.position,a.route,1,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;
 }
 if(spatial.arsenal&&(v.activity==='trabajar'||v.activity==='descansar')&&(spatial.arsenal.pending.has(v.id)||spatial.arsenal.order?.carrier===v.id||v.job==='armero')){if(state)interruptHaul(state,v.id,spatial.nodes);releaseCrew(spatial.crews,v.id);if(spatial.fishing)releaseFishing(spatial.fishing,v.id);if(spatial.fauna)releaseAnimal(spatial.fauna,v.id);if(spatial.archery)releaseLane(spatial.archery,v.id);if(spatial.mace)releaseStation(spatial.mace,v.id);if(spatial.farm)releasePlot(spatial.farm,v.id);if(spatial.pen&&spatial.fauna)releaseTame(spatial.pen,spatial.fauna,v.id);const weaponTurn=arsenalTurn(world,spatial,v,a);if(weaponTurn!==undefined)return weaponTurn;}
 const collection=workshop&&v.activity==='trabajar'?readyTool(workshop,v.id,v.job):undefined;
 if(resource && v.activity==='trabajar'&&!collection){
  if(!state){state=createHaulState();spatial.hauling.set(v.id,state);}
  const agent={id:v.id,position:a.position,inventory:v.inventory};
  prepareGatherer(v);const batch=gatheringBatch(v),before=quantity(v.inventory,resource);
  const power=toolPower(workshop,v.id,v.job),equipped=power>1;
  const amount=tickHaul(state,agent,spatial.grid,spatial.nodes,spatial.depot,resource,batch,power+Math.floor((batch-3)/3)+harvestResearchBonus(world,equipped)+specialtyBonus(v),deliveryPoints(spatial.buildings));
  if(amount>0&&state.phase==='depositing'&&before>0&&quantity(v.inventory,resource)===0)recordGatherDelivery(v);
  a.position=agent.position;a.route=null;a.nextIndex=0;
  a.destination=state.destination??state.target?.approach??a.position;
  a.blocked=state.phase==='blocked'||state.phase==='storage-full';a.executing=amount>0;
  return a.executing;
 }
 if(state && state.phase!=='idle'){interruptHaul(state,v.id,spatial.nodes);a.route=null;}
 if((v.job==='minero'||v.job==='fundidor')&&v.activity==='trabajar'){
  const c=spatial.copper,action=c&&hasTechnology(world,'metalurgia')?planMetals(c,v.job,v.inventory,spatial.depot):null;
  if(!c||!action){a.blocked=true;a.route=null;return false;}
  a.destination={...action.goal};a.route=findPath(spatial.grid,a.position,action.goal);a.nextIndex=1;a.blocked=a.route===null;if(!a.route)return false;
  if(same(a.position,action.goal)){a.executing=executeMetals(c,v.job,v.inventory,spatial.depot,a.position,action);return a.executing;}
  const travel=advanceRoute(a.position,a.route,a.nextIndex,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;
 }
 if(territory&&v.ageYears>=18&&v.activity==='trabajar'&&(v.job==='guardia'||spatial.raids?.active&&readyForDefense(v,spatial))){if(spatial.archery)releaseLane(spatial.archery,v.id);if(spatial.mace)releaseStation(spatial.mace,v.id);return tickPatrol(spatial,a,slot,previousPatrol);}
 if(v.activity==='trabajar'&&readyForDefense(v,spatial)){if(spatial.archery)releaseLane(spatial.archery,v.id);if(spatial.mace)releaseStation(spatial.mace,v.id);v.activity='descansar';a.blocked=false;a.executing=true;return true;}
 const order=workshop&&v.job==='artesano'&&v.activity==='trabajar'?workshop.orders.find(o=>o.status==='pending'):undefined;
 const craft=order&&workshop?planCraft(workshop,order,v.inventory,spatial.depot):null;
 if(v.job==='artesano'&&v.activity==='trabajar'&&(!order||!craft)){a.blocked=true;a.route=null;return false;}
 if(collection)releaseCrew(spatial.crews,v.id);
 const buildingWorker=!collection&&canBuild(v);
 const excluded=buildingWorker?[spatial.depot.position,...(spatial.kitchen?[spatial.kitchen.hearth,...spatial.kitchen.seats]:[]),...(spatial.workshop?[spatial.workshop.position]:[]),...(spatial.archery?spatial.archery.lanes.flatMap(l=>[l.stand,l.target]):[]),...(spatial.mace?spatial.mace.stations.flatMap(s=>[s.stand,s.dummy]):[]),...(spatial.farm?[spatial.farm.water,...spatial.farm.plots.map(p=>p.position)]:[]),...(spatial.pen?.cells??[]),...(spatial.territory?.altar?[spatial.territory.altar]:[])]:[];
 const crew=buildingWorker?reserveCrew(spatial.crews,spatial.buildings,spatial.grid,v,a.position,spatial.depot,excluded,p=>!spatial.territory||owns(spatial.territory,p)):null;
 const building=crew?.building,action=crew?.action;
 if(buildingWorker&&!crew){a.blocked=true;a.route=null;return false;}
 a.buildTarget=building?.id??null;
 const home=spatial.homes?homeOf(spatial.homes,v.id):undefined;
 const occupied=[...spatial.agents.entries()].filter(([id])=>id!==v.id).map(([,other])=>other.position);
 const family=v.activity==='dormir'&&spatial.homes?familySleep(spatial.homes,spatial.buildings,spatial.grid,v.id,a.position,occupied):null;
 if(home)releaseBed(spatial.beds,v.id);
 const residence=v.activity==='dormir'?reserveChiefResidence(spatial.buildings,spatial.beds,spatial.grid,chief?.id??null,v.id,a.position,occupied):null;
 const lodging=v.activity==='dormir'&&!residence&&!home?reserveLodging(spatial.buildings,spatial.beds,spatial.homes,v,spatial.grid,a.position,occupied,new Set(spatial.families?.nurseries.keys()??[])):null;
 const bed=v.activity==='dormir'?(residence??family?.building??lodging?.building??null):null;
 const privateHouse=spatial.buildings.find(b=>b.kind==='casa del jefe');
 if(chiefRest(privateHouse,v,chief?.id)){const leisure=chiefLeisureGoal(privateHouse!,world.tick);a.destination=leisure.point;a.route=findPath(spatial.grid,a.position,leisure.point);a.nextIndex=1;a.blocked=!a.route;if(!a.route)return false;if(same(a.position,leisure.point)){a.chiefLeisure=leisure.action;a.executing=true;return true;}const travel=advanceRoute(a.position,a.route,1,1);a.position=travel.position;a.nextIndex=travel.nextIndex;return false;}
 if(kitchen?.service){const table=tableServiceTurn(kitchen,world,spatial,v,a,settlement);if(table!==undefined)return table;}
 if(spatial.wildFruit&&v.job==='recolector'&&v.activity==='trabajar')return fruitTurn(spatial.wildFruit,spatial,v,a);
 const source=destinationFor('trabajar',v.job,slot);
 const foodWorker=(kitchen||settlement)&&v.activity==='trabajar'&&['recolector','cazador','cocinero'].includes(v.job);
 const foodAction=foodWorker?planFoodWork(kitchen,v,source,spatial.depot,world.food):null;
 const fauna=spatial.fauna;
 const weapon=equippedWeapon(spatial,v.id);
 if(spatial.arsenal&&v.job==='cazador'&&v.activity==='trabajar'&&foodAction?.kind==='gather'&&!canHuntWith(weapon)){if(fauna)releaseAnimal(fauna,v.id);a.weaponAction='no-weapon';a.blocked=true;a.route=null;return false;}
 const hunting=fauna!==null&&v.job==='cazador'&&v.activity==='trabajar'&&foodAction?.kind==='gather';
 const prey=hunting&&fauna?reserveAnimal(fauna,spatial.grid,v.id,a.position):null;
 if(fauna&&!hunting&&!canTame(v))releaseAnimal(fauna,v.id);
 const huntPoint=prey?huntingGoal(spatial.grid,a.position,prey,spatial.arsenal?weapon:undefined):null;
 if(hunting&&(!prey||!huntPoint)){a.blocked=true;a.route=null;return false;}
 const seat=kitchen&&v.activity==='comer'?reserveSeat(kitchen,spatial.grid,v.id,a.position,[...spatial.agents.entries()].filter(([id])=>id!==v.id).map(([,other])=>other.position)):null;
 if((foodWorker&&!foodAction)||(kitchen&&v.activity==='comer'&&!seat)){a.blocked=true;a.route=null;return false;}
 const range=spatial.archery;
 const lane=range&&canTrain(v)?reserveLane(range,spatial.grid,v,a.position):null;
 if(v.job==='arquero'&&v.activity==='trabajar'&&!lane){a.blocked=true;a.route=null;return false;}
 const field=spatial.mace;
 const station=field&&canPracticeMace(v)?reserveStation(field,spatial.grid,v,a.position):null;
 if(v.job==='guerrero de mazo'&&v.activity==='trabajar'&&!station){a.blocked=true;a.route=null;return false;}
 const farm=spatial.farm;
 const farming=v.job==='agricultor'&&v.activity==='trabajar';
 const farmAction=farm&&farming?planFarm(farm,spatial.grid,v,a.position,spatial.depot):null;
 if(farming&&!farmAction){a.blocked=true;a.route=null;return false;}
 const fishing=spatial.fishing;
 const isFishing=v.job==='pescador'&&v.activity==='trabajar';
 if(spatial.arsenal&&isFishing&&quantity(v.inventory,'peces')===0&&!canFishWith(weapon)){if(fishing)releaseFishing(fishing,v.id);a.weaponAction='no-weapon';a.blocked=true;a.route=null;return false;}
 const fishAction=fishing&&isFishing?planFishing(fishing,spatial.grid,v,a.position,spatial.depot):null;
 if(isFishing&&!fishAction){a.blocked=true;a.route=null;return false;}
 const pen=spatial.pen;
 const taming=v.job==='domador'&&v.activity==='trabajar';
 const careAction=pen&&fauna&&taming?planCare(pen,fauna,spatial.grid,v,a.position,spatial.depot):null;
 const tameAction=pen&&fauna&&taming&&!careAction?planTame(pen,fauna,spatial.grid,v,a.position,spatial.depot):null;
 if(taming&&!tameAction&&!careAction){a.blocked=true;a.route=null;return false;}
 const goal=fishAction?fishAction.goal:careAction?careAction.goal:tameAction?tameAction.goal:farmAction?farmAction.goal:huntPoint?huntPoint:station?maceGoal(station):lane?trainingGoal(lane):collection&&workshop?workshop.position:craft?.goal??seat??foodAction?.goal??(bed?bed.kind==='casa del jefe'?bed.center:family?.point??lodging?.point??bed.center:action?action.goal:destinationFor(v.activity,v.job,slot));
 if(!same(a.destination,goal)||a.route===null||!spatial.grid.walkable(a.route[a.nextIndex]??goal)){
  a.destination=goal;a.route=findPath(spatial.grid,a.position,goal);a.nextIndex=1;
 }
 a.blocked=a.route===null;
 if(a.blocked)return false;
 if(same(a.position,goal)){
  if(fishing&&fishAction){a.executing=executeFishing(fishing,v,a.position,spatial.depot,fishAction);a.fishingAction=a.executing?fishAction.kind:null;return a.executing;}
  if(pen&&fauna&&careAction){a.executing=executeCare(pen,fauna,v,a.position,spatial.depot,careAction);a.careAction=a.executing?careAction.kind:null;return a.executing;}
  if(pen&&fauna&&tameAction){a.executing=executeTame(pen,fauna,v,a.position,spatial.depot,tameAction);a.tameAction=a.executing?tameAction.kind:null;return a.executing;}
  if(farm&&farmAction){a.executing=executeFarm(farm,v,a.position,spatial.depot,farmAction);a.farmAction=a.executing?farmAction.kind:null;return a.executing;}
  if(prey&&fauna){const wasAlive=prey.alive;a.executing=wasAlive&&spatial.arsenal&&weapon?captureWithWeapon(fauna,prey,v,a.position,weapon,spatial.grid):collectMeat(fauna,prey,v.id,a.position,v.inventory);a.huntAction=a.executing?(wasAlive?'capture':'collect'):null;return a.executing;}
  a.archeryAction=range&&lane?executeTraining(range,lane,v,a.position):null;a.maceAction=field&&station?executeMace(field,station,v,a.position):null;a.executing=station?a.maceAction!==null:lane?a.archeryAction!==null:collection&&workshop?collectTool(workshop,v.id,v.job,a.position):craft&&order&&workshop?executeCraft(workshop,order,v.inventory,spatial.depot,a.position,craft):foodAction?executeFoodWork(kitchen,world,v,source,spatial.depot,a.position,foodAction):building&&action?executeCrew(spatial.crews,building,v,spatial.depot,a.position,action,toolPower(workshop,v.id,v.job)+specialtyBonus(v)):true;a.crafting=a.executing&&craft?.kind==='craft';a.buildAction=a.executing&&action?action.kind:null;if(bed&&a.executing)v.energy=Math.min(100,v.energy+sleepBonus(bed));return a.executing;}
 const travel=advanceRoute(a.position,a.route!,a.nextIndex,1);
 if(pen&&fauna&&tameAction?.kind==='escort')followTame(pen,fauna,v.id,a.position,travel.position);
 a.position=travel.position;a.nextIndex=travel.nextIndex;
 // Execute only on a later tick, after movement has reached the destination.
 return false;
}
export function hasStaffedKitchen(world:World,s:SpatialWorld):boolean {
 const k=s.kitchen;
 return !!k?.buildingId&&s.buildings.some(b=>b.id===k.buildingId&&b.kind==='cocina'&&completed(b))&&world.villagers.some(v=>v.job==='cocinero'&&v.ageYears>=18);
}
function admitDiner(world:World,s:SpatialWorld,v:Villager,chief?:ChiefState):boolean{
 const k=s.kitchen,a=s.agents.get(v.id);
 if(!k||!a||!hasStaffedKitchen(world,s))return false;
 const carrying=k.service?.carrying.get(v.id);
 if(carrying&&carrying!==v.id)return false;
 const existing=[...k.reservations.values()].includes(v.id);
 // Do not promise more meals than are available. Existing diners retain their reservation.
 const unserved=[...k.reservations.values()].filter(id=>!hasReservedPlate(k,id)).length;
 if(!existing&&world.food<=unserved)return false;
 return !!reserveSeat(k,privateResidenceGrid(s.grid,s.buildings,v.id===chief?.id),v.id,a.position,[...s.agents.entries()].filter(([id])=>id!==v.id).map(([,other])=>other.position));
}
export function familyFoodReserve(world:World,spatial:SpatialWorld){return spatial.kitchen?.service&&world.food>0?world.food+rawFood(spatial.depot.inventory):world.food;}
export function stepSpatial(world:World,spatial:SpatialWorld,chief?:ChiefState,settlement=false):void {
 if(settlement||world.history!==undefined)recordHistory(world,spatial);
 cancelInvalidExpedition(world,spatial);autoDispatchExpedition(world,spatial);
 if(spatial.wildFruit){refreshWildFruit(spatial);regenerateFruit(spatial.wildFruit,world.tick+1);}
 if(!spatial.fishing&&world.villagers.some(v=>v.job==='pescador'))enableFishing(spatial);
 if(spatial.fishing){for(const s of spatial.fishing.sites)if(s.owner!==null&&!world.villagers.some(v=>v.id===s.owner&&canFish(v)))s.owner=null;regenerateFish(spatial.fishing,world.tick);}
 reconcileResidenceBeds(spatial.buildings,spatial.beds,chief?.id??null);
 if(spatial.homes)reconcileHomes(spatial.homes,world,spatial.buildings,spatial.grid,new Map([...spatial.agents].map(([id,a])=>[id,a.position])),spatial.beds);
 if(settlement&&spatial.families&&!hasStaffedKitchen(world,spatial)){for(const n of spatial.families.nurseries.values())n.caregiver=null;}else if(spatial.families)planInfantCare(spatial.families,world,spatial.buildings,spatial.grid,new Map([...spatial.agents].map(([id,a])=>[id,a.position])),spatial.kitchen!==null,spatial.territory?.ritual?.chiefId??null);
 if(spatial.social){const excluded=faunaProtected(spatial);for(const slot of spatial.slots.values())for(const activity of ['comer','dormir','descansar','esperar alimento'] as const)excluded.push(destinationFor(activity,'sin asignar',slot));
  excluded.push(...[...spatial.crews.values()].map(s=>s.point));
  const unavailable=new Set(world.villagers.filter(v=>!!spatial.raids?.active||!!(spatial.families&&careDuty(spatial.families,world,spatial.buildings,v.id))||!!(spatial.families&&spatial.homes&&familyVisitGoal(spatial.families,world,spatial.homes,spatial.buildings,v,spatial.lifecycle?.deceased,familyFoodReserve(world,spatial),!settlement||hasStaffedKitchen(world,spatial)))).map(v=>v.id));
  const buildingCells=spatial.buildings.flatMap(b=>[...b.footprint,b.access]);excluded.push(...buildingCells);
  planMeeting(spatial.social,world,spatial.grid,new Map([...spatial.agents].map(([id,a])=>[id,a.position])),excluded,spatial.kitchen!==null,spatial.territory?.ritual?.chiefId??null,p=>(!spatial.territory||owns(spatial.territory,p))&&!buildingCells.some(cell=>same(cell,p)),spatial.lifecycle?.deceased,unavailable);}
 if(chief&&world.council?.mode==='delegado')applySpatialCouncil(world,spatial,chief,true);
 pruneCrews(spatial.crews,spatial.buildings,world.villagers);
 for(const [id,owner] of spatial.beds)if(!world.villagers.some(v=>v.id===owner))spatial.beds.delete(id);
 if(spatial.kitchen)for(const [seat,owner] of spatial.kitchen.reservations)if(!world.villagers.some(v=>v.id===owner))spatial.kitchen.reservations.delete(seat);
 if(spatial.archery)for(const lane of spatial.archery.lanes)if(lane.owner!==null&&!world.villagers.some(v=>v.id===lane.owner))lane.owner=null;
 if(spatial.mace)for(const s of spatial.mace.stations)if(s.owner!==null&&!world.villagers.some(v=>v.id===s.owner))s.owner=null;
 if(spatial.farm){for(const p of spatial.farm.plots)if(p.owner!==null&&!world.villagers.some(v=>v.id===p.owner&&v.job==='agricultor'))p.owner=null;growFarm(spatial.farm,world.tick,farmResearchBonus(world));}
 if(spatial.fauna){
  if(spatial.pen)for(const id of spatial.pen.tasks.keys())if(!world.villagers.some(v=>v.id===id&&v.job==='domador'))releaseTame(spatial.pen,spatial.fauna,id);
  for(const a of spatial.fauna.animals)if(a.owner!==null&&!world.villagers.some(v=>v.id===a.owner&&(v.job==='cazador'||(v.job==='domador'&&spatial.pen?.tasks.get(v.id)?.animalId===a.id))))a.owner=null;
  moveFauna(spatial.fauna,spatial.grid,world.tick,faunaProtected(spatial));
  if(spatial.pen)tickHusbandry(spatial.pen,spatial.fauna);
 }
 if(spatial.wellbeing){refreshWells(spatial.wellbeing,spatial.buildings);for(const v of world.villagers)tickWellbeing(v);}
 const oldStorage=storageBonus(spatial.buildings);
 if(spatial.kitchen?.service)reconcileTableService(spatial.kitchen,world,spatial);
 step(world,v=>arrive(world,spatial,v,chief,settlement),spatial.kitchen!==null,spatial.kitchen?.service?{reserved:id=>hasReservedPlate(spatial.kitchen,id),delivered:id=>hasDeliveredPlate(spatial.kitchen,id)}:undefined,settlement?{canDine:v=>admitDiner(world,spatial,v,chief)}:undefined);
 applyStorageGrowth(spatial.depot.inventory,oldStorage,spatial.buildings);
 reconcileServices(spatial,world);
 if(spatial.kitchen?.service)reconcileTableService(spatial.kitchen,world,spatial);
 stepRivalResidents(spatial);
 stepRaids(world,spatial);
 stepTrade(spatial);
 if(spatial.pen)for(const b of spatial.buildings)activatePenExtension(spatial.pen,b);
 if(spatial.social){for(const meeting of activeMeetings(spatial.social)){const ids=meeting.ids;const ready=new Set(ids.filter(id=>spatial.agents.get(id)?.socialAction==='waiting'));
  if(recordConversation(spatial.social,world,ready,spatial.lifecycle?.deceased,meeting))for(const id of ids)spatial.agents.get(id)!.socialAction='talking';}}
 if(spatial.lifecycle){
  const life=spatial.lifecycle;
  if(!spatial.raids?.active){recordLessons(life,world,spatial.buildings,spatial.agents);recordDaycare(life,world,spatial.buildings,spatial.agents);}
  recordLearning(life,world,new Map([...spatial.agents].map(([id,a])=>[id,a.position])),new Set(world.villagers.filter(v=>v.activity==='descansar'&&spatial.agents.get(v.id)?.executing).map(v=>v.id)));
  for(const v of advanceAges(life,world)){
   const id=v.id,a=spatial.agents.get(id),workshop=spatial.workshop;
   archiveDeath(life,world,v,a?.position??spatial.depot.position,workshop?.equipment.get(id)??[],workshop?.orders.filter(o=>o.recipient===id)??[]);
   releaseReservation(spatial.nodes,id);if(spatial.fishing)releaseFishing(spatial.fishing,id);spatial.hauling.delete(id);releaseCrew(spatial.crews,id);releaseBed(spatial.beds,id);
   if(spatial.kitchen)releaseSeat(spatial.kitchen,id);if(spatial.archery)releaseLane(spatial.archery,id);if(spatial.mace)releaseStation(spatial.mace,id);if(spatial.farm)releasePlot(spatial.farm,id);
   if(spatial.fauna){if(spatial.pen)releaseTame(spatial.pen,spatial.fauna,id);releaseAnimal(spatial.fauna,id);}
   if(workshop){workshop.equipment.delete(id);workshop.orders=workshop.orders.filter(o=>o.recipient!==id);}
   if(spatial.social)cancelMeetings(spatial.social,m=>m.ids.includes(id),world.tick);
   if(spatial.homes)for(const [key,h] of spatial.homes)if(h.members.includes(id))spatial.homes.delete(key);
   if(spatial.families){for(const [key,p] of spatial.families.pregnancies)if(p.parents.includes(id))spatial.families.pregnancies.delete(key);for(const n of spatial.families.nurseries.values())if(n.caregiver===id)n.caregiver=null;}
   spatial.agents.delete(id);spatial.slots.delete(id);world.villagers=world.villagers.filter(x=>x.id!==id);for(const survivor of world.villagers)if(survivor.partnerId===id)survivor.partnerId=null;
  }
  if(spatial.families)for(const [key,n] of spatial.families.nurseries){const child=world.villagers.find(v=>v.id===n.childId);if(!child||child.ageYears>=3)spatial.families.nurseries.delete(key);}
 }
 if(spatial.families&&spatial.homes){for(const {child,position} of tickFamilies(spatial.families,world,spatial.homes,spatial.buildings,spatial.grid,new Map([...spatial.agents].map(([id,a])=>[id,a.position])),spatial.lifecycle?.deceased,familyFoodReserve(world,spatial),!spatial.raids?.active&&(!settlement||hasStaffedKitchen(world,spatial)))){
  spatial.slots.set(child.id,Math.max(-1,...spatial.slots.values())+1);spatial.agents.set(child.id,{position,previous:{...position},destination:{...position},route:null,nextIndex:0,blocked:false,executing:false});world.villagers.push(child);
 }}
 if(spatial.kitchen?.service)reconcileTableService(spatial.kitchen,world,spatial);
 if(spatial.arsenal)reconcileArsenal(spatial.arsenal,world);
 if(spatial.wildFruit){reconcileFruit(spatial.wildFruit,world,spatial);refreshWildFruit(spatial);}
 if(!spatial.raids?.active)recordClubRest(world,spatial.buildings,spatial.agents);
 if(settlement||spatial.trails){spatial.trails??=new Map();recordTrails(spatial.trails,spatial.agents.values(),new Set(spatial.buildings.flatMap(b=>b.footprint.map(p=>p.x+','+p.z))));}
 cancelInvalidExpedition(world,spatial);recordMilestones(world,spatial);
 if(settlement||world.history!==undefined)recordHistory(world,spatial);
}
export function displayPosition(a:AgentTravel,fraction:number):Point {
 const t=Math.max(0,Math.min(1,fraction));
 return {x:a.previous.x+(a.position.x-a.previous.x)*t,z:a.previous.z+(a.position.z-a.previous.z)*t};
}
