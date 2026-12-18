import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {jobs,type Job,type Villager} from './simulation/world.ts';
import './style.css';
import {expressionFor} from './render/expression.ts';
import {VillagerPortrait} from './render/portrait.ts';
import {createVillagerModel,animateVillager,applyJointMotion} from './render/villager.ts';
import {isSelectionTap} from './render/pose.ts';
import {assignJob} from './simulation/orders.ts';
import {lifeStage} from './simulation/identity.ts';
import {visibleTrails} from './simulation/trails.ts';
import {createTrailModel} from './render/trails.ts';
import {createVegetation} from './render/vegetation.ts';
import {discoveryMap,discoveryCount} from './simulation/discovery.ts';
import {createDiscoveryFog} from './render/discovery-fog.ts';
import {createLandscape} from './render/landscape.ts';
import {terrainHeight,WORLD_SIZE,riverCenter} from './world/terrain.ts';
import {createSpatialWorld,stepSpatial,displayPosition,placeSpatialBuilding} from './simulation/spatial.ts';
import {preparePlayableCamp} from './simulation/settlement.ts';
import {gridPoint,type Point} from './world/navigation.ts';
import {institutionSlots} from './simulation/institution-slots.ts';
import {requestSpatialUpgrade} from './simulation/spatial.ts';
import {buildingEditBlock,previewRelocation,relocateBuilding,demolishBuilding} from './simulation/building-management.ts';
import {footprintBounds,builtCells} from './simulation/footprint.ts';
import {buildingCost,type BuildingKind,type Rotation} from './simulation/construction.ts';
import {reconcileResidenceBeds} from './simulation/interiors.ts';
import {quantity,usedCapacity} from './simulation/inventory.ts';
import {rawFood} from './simulation/kitchen.ts';
import {fruitSummary,FRUIT_REGEN_TICKS} from './simulation/fruit.ts';
import {createFruitModel,updateFruitModel,type FruitModel} from './render/fruit.ts';
import {readyForDefense} from './simulation/training-readiness.ts';
import {gatheringJob,gatheringBatch} from './simulation/gathering.ts';
import {weapons,weaponRecipes,weaponAvailable,selectProduction,assignWeapon,equippedWeapon,type Weapon} from './simulation/arsenal.ts';
import {createWeaponModel} from './render/weapon.ts';
import {socialDialogue,affectionateGesture} from './render/dialogue.ts';
import {resourceNotice} from './simulation/notices.ts';
import {createNotice,updateNotice} from './render/notices.ts';
import {isServiceBuilding,canPlaceService,kitchenSeats,kitchenCapacity,practiceLanes,practiceStations} from './simulation/services.ts';
import {createServiceModel,updateServiceModel} from './render/services.ts';
import {constructionView,upgradeView} from './render/construction-view.ts';
import {updateFamilyCutaway} from './render/family-home.ts';
import {animateChiefVisual,updateChiefCutaway} from './render/chief-premium.ts';
import {environmentAt} from './simulation/environment.ts';
import {createHutModel,updateHutModel,createDepotModel,type HutModel} from './render/building.ts';
import {createKitchenModel,updateKitchenModel} from './render/kitchen.ts';
import {kitchenAction,diningYaw} from './render/kitchen-view.ts';
import {createToolModel,createWorkshopModel,updateWorkshopModel} from './render/workshop.ts';
import {workerToolView,requestWorkerTool,toolOrderView,carriedTool,isCrafting} from './render/workshop-view.ts';
import {recipes,type Tool} from './simulation/workshop.ts';
import {createArcheryModel,updateArcheryModel,createPracticeBow} from './render/archery.ts';
import {practiceView,practicePose,skillView,laneView} from './render/archery-view.ts';
import {createMaceModel,updateMaceModel,createPracticeMace} from './render/mace.ts';
import {maceView,maceSkill,macePose} from './render/mace-view.ts';
import {createFaunaModel,updateFaunaModel} from './render/fauna.ts';
import {faunaSummary,huntView} from './render/fauna-view.ts';
import {createFarmModel,updateFarmModel} from './render/farm.ts';
import {plotView,farmSummary,farmView,farmLabels} from './render/farm-view.ts';
import {farmClimate} from './simulation/farm.ts';
import {graphicsSettings,graphicsModes,createFrameSample,addFrame,frameReport,createAdaptiveQuality,adaptQuality,adaptiveSettings,animationInterval,shouldAnimate,type GraphicsMode} from './render/performance.ts';
import {GameAudio,mountAudioPanel} from './render/game-audio.ts';
import {mountDashboard} from './render/dashboard.ts';
import {mountManagement,type ManagementView,type ManagementCategory} from './render/management.ts';
import {createFoundingWorld} from './simulation/world.ts';
import {cameraPreset,cameraModes,type CameraMode} from './render/scene-view.ts';
import {enableModelShadows,createLighting} from './render/lighting.ts';
import {createEnvironmentScene} from './render/environment.ts';
import {createPenModel,updatePenModel} from './render/pen.ts';
import {createCorralModel,updateCorralModel} from './render/corral.ts';
import {createStorageModel,updateStorageModel} from './render/storage.ts';
import {createWatchtowerModel,updateWatchtowerModel} from './render/watchtower.ts';
import {createFortificationModel,updateFortificationModel} from './render/fortification.ts';
import {isFortification,canPlaceFortification} from './simulation/fortifications.ts';
import {isWellbeingBuilding,canPlaceWellbeing,WELL_CAPACITY} from './simulation/wellbeing.ts';
import {canPlaceSchool,canSpecialize,specialize,SPECIALTY_THRESHOLD} from './simulation/education.ts';
import {clubSlots,staffedClub,clubOpen} from './simulation/nightclub.ts';
import {createNightclubModel,updateNightclubModel,animateNightclub} from './render/nightclub.ts';
import {daycareSlots} from './simulation/daycare.ts';
import {createSchoolModel,updateSchoolModel} from './render/school.ts';
import {createWellbeingModel,updateWellbeingModel} from './render/wellbeing.ts';
import {enableWellbeing} from './simulation/spatial.ts';
import {defensePower} from './simulation/training-readiness.ts';
import {canPlaceWatchtower,towerSupport} from './simulation/watchtower.ts';
import {storageCapacity,canPlaceStorage} from './simulation/storage.ts';
import {canPlacePenExtension} from './simulation/pen-expansion.ts';
import {penSlots,penSummary,tameView} from './render/pen-view.ts';
import {growthView,careView} from './render/husbandry-view.ts';
import {createChief,currentChief,eligibleChief,chooseChief,renameChief,reconcileChief} from './simulation/chief.ts';
import {createChiefEmblem} from './render/chief.ts';
import {quoteExpansion,expansionShortfall,essentialReserve,owns} from './simulation/territory.ts';
import {milestones,createProgress,planExpedition,dispatchExpedition,recordMilestones} from './simulation/progress.ts';
import {sectorRows,sectorState,sectorLabel,expansionLabels} from './render/territory-view.ts';
import {createTerritoryModel,updateTerritoryModel,createAltarModel} from './render/territory.ts';
import {startRitual,cancelRitual,offeringTotal} from './simulation/ritual.ts';
import {crewCapacity} from './simulation/crew.ts';
import {bondStage,romanceStage,COURTSHIP_ENCOUNTERS} from './simulation/social.ts';
import {homeOf} from './simulation/homes.ts';
import {bedCapacity,lodgingSlots} from './simulation/bed-slots.ts';
import {familySleeping,lodgingSleeping} from './render/home-view.ts';
import {nurseryFor,GESTATION_TICKS,dependentCapacity,dependentChildren,familyFoodTarget} from './simulation/families.ts';
import {familyTree,peopleIndex,type Relative} from './simulation/genealogy.ts';
import {IndexedDbSaveRepository,SAVE_SLOTS,validSlot,type SaveRepository,type SaveSummary} from './persistence/repository.ts';
import {captureSnapshot,restoreSnapshot} from './persistence/snapshot.ts';
import {AutosaveController,AUTOSAVE_TICKS} from './persistence/autosave.ts';
import {exportBackup} from './persistence/backup.ts';
import {importBackup,MAX_BACKUP_BYTES} from './persistence/import.ts';
import {readCloudConfig,accountError} from './cloud/config.ts';
import {mountTechnologyPanel} from './render/technology-panel.ts';
import {enableCopper,enableTin,enableIron} from './simulation/spatial.ts';
import {setMetalMode,metalBusy,type MetalMode} from './simulation/copper.ts';
import {hasTechnology} from './simulation/technology.ts';
import {createCopperModel,updateCopperModel} from './render/copper.ts';
import {mountCouncilPanel} from './render/council-panel.ts';
import {leadershipProfile,leadershipInterval} from './simulation/leadership.ts';
import {patrolSites} from './simulation/patrol-spatial.ts';
import {enableRaids} from './simulation/raid-spatial.ts';
import {enableRivals} from './simulation/rivals-spatial.ts';
import {rivalName} from './simulation/rivals.ts';
import {relation,diplomaticBlock,GIFT_COST,PEACE_DURATION,type DiplomaticAction} from './simulation/diplomacy.ts';
import {negotiate} from './simulation/diplomacy-spatial.ts';
import {tradeOffers,marketStock,type TradeOffer} from './simulation/trade.ts';
import {quoteTrade,dispatchTrade} from './simulation/trade-spatial.ts';
import {createTraderModel,updateTrader} from './render/trader.ts';
import {createRivalCampModel,createRivalResidentModels,updateRivalResidents} from './render/rival-camp.ts';
import {createWarriorModel,updateWarriorModel} from './render/raid-warrior.ts';
import {sameRaidPoint} from './simulation/raid-warrior.ts';
import {DEFENSE_TARGET} from './simulation/incursions.ts';

async function boot(){
const app=document.querySelector<HTMLDivElement>('#app')!;
app.textContent='Abriendo partida local…';
const requested=new URL(location.href).searchParams.get('partida')??'1';
let activeSlot=validSlot(requested)?requested:'1',startupError='',startupMessage='Nueva partida sin guardar.';
let repository:SaveRepository|null=null;
let restored:ReturnType<typeof restoreSnapshot>|null=null;
let activeSummary:SaveSummary|null=null;
try{
 repository=new IndexedDbSaveRepository();
 const saved=await repository.load(activeSlot);
 if(saved){restored=restoreSnapshot(saved.snapshot);const {snapshot,...metadata}=saved;activeSummary=metadata;startupMessage='Partida '+activeSlot+' recuperada · Tiempo '+saved.tick+'.';}
}catch(error){startupError='No se pudo abrir la partida '+activeSlot+': '+(error instanceof Error?error.message:String(error));}
const world=restored?.world??createFoundingWorld();
const chief=restored?.chief??createChief(world);
const spatial=restored?.spatial??createSpatialWorld(world);
preparePlayableCamp(world,spatial,!restored);
function activityLabel(v:Villager):string {
 const a=spatial.agents.get(v.id);
 if(!a)return 'Sin destino';
 const notice=resourceNotice(v,world,spatial);if(notice)return notice;
 if(v.ageYears<3)return 'Descansando en la cuna';
 if(a.weaponAction)return {materials:'Recogiendo materiales para armas',forge:'Fabricando arma',deposit:'Entregando arma al almacén',collect:'Recogiendo arma asignada','no-weapon':'Necesita arma o red'}[a.weaponAction];
 if(a.chiefLeisure)return {rocking:'Descansando en su mecedora',hammock:'Relajándose en su hamaca',pool:'Disfrutando su piscina',fire:'Junto a su fogata privada'}[a.chiefLeisure];
 if(a.tableAction)return {collecting:'Recogiendo ingredientes o plato',cooking:'Preparando platos',waiting:'Sentado esperando comensales',carrying:'Llevando plato a la mesa',serving:'Sirviendo plato', 'waiting-meal':'Esperando su plato',eating:'Comiendo en su mesa'}[a.tableAction];
 if(readyForDefense(v,spatial)&&v.activity==='descansar')return 'Apto para defender la tribu · Nv. 9';
 if(a.clubAction)return {'to-dance':'Hacia la pista',dancing:'Bailando','to-swim':'Hacia la piscina',swimming:'En la piscina','to-dj':'Hacia la cabina',mixing:'DJ · Mezclando música'}[a.clubAction];
 if(a.daycareAction)return {'to-play':'Hacia la guardería',playing:'Jugando','to-care':'Hacia la guardería',supervising:'Cuidando niños'}[a.daycareAction];
 if(a.educationAction)return {'to-school':'Hacia la escuela',studying:'Aprendiendo','to-teach':'Hacia el aula',teaching:'Enseñando'}[a.educationAction];
 if(a.wellbeingAction)return {water:'Hacia el pozo',drinking:'Bebiendo agua',clinic:'Hacia la clínica',patient:'Esperando atención',supply:'Buscando insumos',healing:'Atendiendo paciente'}[a.wellbeingAction];
 if(spatial.raids?.active&&a.refugeAction)return a.refugeAction==='sheltered'?'En refugio':'En camino al refugio';
 if(v.job==='explorador'&&v.activity==='trabajar'){const trip=spatial.progress?.expedition;return trip?.actorId===v.id?(a.blocked?'Expedición en espera':trip.phase==='outbound'?'Explorando sector':'Regresando de expedición'):'Esperando expedición';}
 if((v.job==='minero'||v.job==='fundidor')&&v.activity==='trabajar')return a.blocked?'Metalurgia: esperando insumos, ruta o espacio':a.executing?(v.job==='minero'?'Extrayendo o entregando mineral':'Fundiendo o transportando cobre'):'Transportando o buscando insumos';
 if(v.job==='pescador'&&v.activity==='trabajar')return a.blocked?'Esperando pesca o espacio':a.fishingAction==='catch'?'Pescando':a.fishingAction==='store'?'Entregando peces':quantity(v.inventory,'peces')>0?'Llevando peces al depósito':'Caminando a la ribera';
 if(v.job==='recolector'&&v.activity==='trabajar'&&spatial.wildFruit)return a.blocked?'Buscando fruta disponible o ruta':a.fruitAction==='store'?(a.executing?'Entregando fruta':'Transportando fruta'):a.executing?'Recolectando fruta silvestre':'Caminando hacia frutal';
 if(a.infantCare==='feeding')return 'Alimentando al bebé';
 if(a.infantCare==='walking')return 'En camino al hogar para cuidar al bebé';
 if(a.socialAction==='talking')return 'Conversando con '+(world.villagers.find(p=>p.id===a.socialPartner)?.name??'otro habitante');
 if(a.socialAction==='waiting')return 'Esperando encuentro social';
 if(a.socialAction==='walking')return 'En camino al encuentro social';
 if(a.ritualAction==='ceremony')return 'Ceremonia de expansión';
 if(a.ritualAction==='pickup')return 'Recogiendo ofrenda';
 if(a.ritualAction==='deliver')return 'Depositando ofrenda';
 const ritual=spatial.territory?.ritual;
 if(ritual?.chiefId===v.id&&chief.id===v.id&&(v.activity==='trabajar'||v.activity==='descansar'))return a.blocked?'Ofrenda en espera: ruta o reservas':offeringTotal(ritual.carried)>0?'Llevando ofrenda al altar':'En camino para la ofrenda';
 if((v.job==='guardia'||readyForDefense(v,spatial)&&!!spatial.raids?.active)&&v.activity==='trabajar'&&spatial.territory)return a.blocked?'Sin frontera accesible':a.patrolAction==='watching'?'Vigilando frontera':'Patrullando territorio';
 const haul=spatial.hauling.get(v.id);
 if(v.activity==='trabajar'&&(v.job==='leñador'||v.job==='cantero')&&haul){
  const names={idle:'Buscando recurso','to-resource':'Hacia recurso',harvesting:'Recolectando','to-depot':'Transportando',depositing:'Descargando',blocked:'Recurso o ruta bloqueada','storage-full':'Depósito lleno'};
  return names[haul.phase];
 }
 if(spatial.kitchen&&v.activity==='comer'&&a.blocked)return 'Esperando asiento accesible';
 const practice=practiceView(spatial.archery,v,a,false);
 if(practice)return practice.action==='shoot'?'Practicando arquería':'Recuperando flechas';
 if(v.job==='arquero'&&v.activity==='trabajar'&&a.blocked)return 'Esperando puesto accesible';
 const mace=maceView(spatial.mace,v,a,false);
 if(mace)return mace.action==='practice'?'Entrenando con mazo':'Reajustando muñeco';
 if(v.job==='guerrero de mazo'&&v.activity==='trabajar'&&a.blocked)return 'Esperando puesto de mazo';
 if(spatial.fauna&&v.job==='cazador'&&v.activity==='trabajar'){
  const action=huntView(v,a,false);
  if(action==='capture')return 'Capturando animal';
  if(action==='collect')return 'Recogiendo carne';
  if(a.blocked)return 'Caza bloqueada: sin recurso, ruta o capacidad';
  if(quantity(v.inventory,'carne')>0)return 'Transportando carne';
  if(spatial.fauna.animals.some(animal=>animal.owner===v.id))return 'En busca de animal';
 }
 if(v.job==='agricultor'&&v.activity==='trabajar'){
  const farming=farmView(v,a,false);
  if(farming)return farmLabels[farming];
  if(a.blocked)return 'Esperando parcela, crecimiento o espacio en almacén';
  if(quantity(v.inventory,'fruta')>0)return 'Transportando cosecha';
  if(quantity(v.inventory,'agua')>0)return 'Transportando agua';
 }
 if(v.job==='domador'&&v.activity==='trabajar'){
  const care=careView(v,a,false);
  if(care==='pickup')return 'Recogiendo fruta para el corral';
  if(care==='feed')return 'Cuidando animal doméstico';
  const taming=tameView(v,a,false);
  if(taming==='pickup')return 'Recogiendo fruta para domesticar';
  if(taming==='feed')return 'Alimentando animal';
  if(taming==='escort')return 'Animal domesticado';
  const task=spatial.pen?.tasks.get(v.id);
  if(task?.phase==='escort')return 'Acompañando animal al corral';
  if(a.blocked)return 'Esperando fruta, animal o plaza accesible';
  if(task?.phase==='feed')return 'En camino al animal';
  return 'Buscando alimento para domesticar';
 }
 if(v.job==='constructor'&&v.activity==='trabajar'){
  const target=a.buildTarget?' · '+a.buildTarget:'';
  if(a.buildAction==='work')return 'Construyendo o mejorando'+target;
  if(a.buildAction==='pickup')return 'Recogiendo materiales'+target;
  if(a.buildAction==='deliver')return 'Entregando materiales'+target;
  if(a.blocked)return 'Esperando obra, materiales o puesto libre';
  if(a.buildTarget)return 'En camino a obra'+target;
 }
 if(isCrafting(v,a,false))return 'Fabricando herramienta';
 if(a.blocked)return 'Tarea bloqueada: '+v.activity;
 const cooking=kitchenAction(spatial.kitchen,v,a,false);
 if(cooking==='cooking')return 'Cocinando';if(cooking==='dining')return 'Comiendo en el comedor';
 if(!a.executing)return 'En camino: '+v.activity;
 return v.activity;
}
app.innerHTML='<main id="view"></main><header><strong>PRIMAL TRIBE: Origins</strong><span id="stats"></span><span id="environment-status"></span><span id="materials"></span><button id="reset-camera">Centrar</button><button id="pause">Pausar</button><select id="camera-mode" aria-label="Vista de cámara"></select><button id="toggle-management" aria-controls="management" aria-expanded="true">Gestión</button></header><aside id="management"><h2>Tribu fundadora</h2><p>Toca a un habitante o selecciónalo de la lista.</p><section id="account-panel"><h2>Cuenta de jugador</h2><p data-account-status role="status">Modo invitado. Partidas locales.</p><button data-account-connect type="button">Conectar cuenta</button><form hidden><label>Correo <input type="email" autocomplete="email" required></label><label>Contraseña <input type="password" autocomplete="current-password" required></label><button data-account-login type="submit">Iniciar sesión</button><button data-account-register type="button">Crear cuenta</button></form><button data-account-google type="button" hidden>Continuar con Google</button><button data-account-logout type="button" hidden>Cerrar sesión</button><small>Las partidas locales son compartidas por este navegador. Las copias Firebase pertenecen a tu cuenta; no se sincronizan automáticamente.</small><div data-cloud-saves hidden><h3>Copias en la nube</h3><label>Ranura Firebase <select data-cloud-slot><option>1</option><option>2</option><option>3</option></select></label><button data-cloud-read type="button">Consultar copia</button><button data-cloud-upload type="button" disabled>Guardar mundo actual en nube</button><label>Recuperar en ranura local <select data-cloud-target><option>1</option><option>2</option><option>3</option></select></label><button data-cloud-recover type="button" disabled>Recuperar en ranura vacía</button><p data-cloud-status role="status"></p><small>Máximo 800 KB por copia. No compartas una partida local ajena.</small></div></section><section id="save-panel"><h2>Partidas locales</h2><p id="active-save"></p><label for="save-slot">Elegir ranura</label><select id="save-slot"></select><div class="save-actions"><button id="save-game" type="button" disabled>Guardar partida</button><button id="load-game" type="button" disabled>Cargar o iniciar</button><button id="delete-save" type="button" disabled>Eliminar guardado</button></div><p id="save-status" role="status"></p><label><input id="autosave-toggle" type="checkbox" disabled> Autoguardado cada 30 ticks</label><p id="autosave-status" role="status"></p><button id="export-backup" type="button">Exportar mundo actual (.json)</button><button id="import-backup" type="button" disabled>Importar a ranura vacía</button><input id="backup-file" type="file" accept=".json,application/json" hidden><small>Recupera copias JSON v1 de hasta 2 MB únicamente en ranuras vacías. Borrar datos del sitio puede eliminar las partidas.</small></section><section id="chief-panel"><h2>Liderazgo de la tribu</h2><p id="chief-status"></p><div id="chief-attributes" aria-label="Atributos del líder"></div><button id="focus-chief" type="button">Seguir líder</button><form id="chief-rename"><label for="chief-name">Nombre del líder</label><input id="chief-name" maxlength="32" minlength="2" required><button type="submit">Guardar nombre</button></form><small id="chief-message" role="status"></small><div id="chief-history"></div></section><section id="territory-panel"><h2>Territorio · Madre Tierra</h2><p id="territory-status"></p><p id="patrol-status"></p><button id="discover-rivals" type="button">Explorar tribus vecinas</button><p id="rivals-status" role="status"></p><div id="rival-camps"></div><section id="diplomacy-panel" hidden><h3>Diplomacia</h3><p>Regalos: +20 confianza · 4 fruta y 2 piedra · cada 30 ticks. Tregua: 40 confianza, 240 ticks. Alianza: 80 confianza y tregua vigente.</p><div id="diplomatic-relations"></div><p id="diplomatic-message" role="status"></p></section><section id="trade-panel" hidden><h3>Comercio tribal</h3><p id="trade-status" role="status"></p><button id="focus-trader" type="button" hidden>Ver comerciante</button><div id="trade-offers"></div><p id="trade-message" role="status"></p></section><button id="enable-raids" type="button">Activar incursiones rivales</button><p id="raid-status" role="status"></p><progress id="raid-defense" max="6" value="0" aria-label="Defensa de frontera" hidden></progress><div id="sector-grid" aria-label="Mapa de sectores"></div><small>Verde: propio · Arena: contiguo · Rojo: rival · Gris: lejano</small><p id="offering-cost"></p><p id="offering-quote"></p><button id="focus-sector" type="button">Ver sector</button><button id="focus-altar" type="button">Ver altar</button><button id="claim-sector" type="button">Iniciar ofrenda</button><button id="cancel-offering" type="button" hidden>Cancelar y recuperar recursos</button><p id="ritual-status"></p><progress id="ritual-progress" max="100" value="0" aria-label="Recursos entregados al altar" hidden></progress><small id="offering-message" role="status"></small><div id="expansion-history"></div></section><section id="detail" aria-label="Habitante seleccionado" hidden><strong id="detail-name"></strong><p id="detail-status"></p><button id="follow" aria-pressed="false">Seguir con cámara</button><button id="clear-selection">Cerrar ficha</button><button id="appoint-chief" type="button" hidden>Nombrar líder</button><p id="worker-tools"></p><p id="social-status"></p><div id="social-bonds"></div><button id="view-family" type="button">Consultar familia</button><p id="archery-skill"></p><p id="mace-skill"></p><button id="request-tool" hidden></button><button id="request-copper-tool" hidden></button><button id="request-bronze-tool" hidden></button><button id="request-iron-tool" hidden></button></section><section id="build-panel"><h2>Construcción</h2><label for="build-kind">Tipo de plano</label><select id="build-kind"><option value="cabaña">Cabaña</option><option value="casa del jefe">Casa del jefe</option><option value="corral">Corral adicional (+3 plazas)</option><option value="almacén">Almacén (punto de entrega adicional)</option><option value="torre de vigilancia">Torre de vigilancia</option><option value="muralla">Muralla</option><option value="puerta defensiva">Puerta defensiva</option><option value="refugio">Refugio (1 plaza)</option><option value="pozo">Pozo de agua</option><option value="clínica">Clínica tribal (1 plaza)</option><option value="escuela">Escuela (1–8 alumnos)</option><option value="guardería">Guardería (4–12 niños)</option><option value="discoteca">Discoteca y piscina (5–16 plazas)</option><option value="cocina">Cocina (4–8 plazas)</option><option value="campo de tiro">Campo de tiro adicional</option><option value="campo de mazo">Campo de lucha con mazo adicional</option><option value="armería">Armería (fabricación de armas)</option></select><p id="build-cost">Cabaña · 12 madera y 6 piedra</p><button id="build-hut" aria-pressed="false">Colocar cabaña</button><button id="rotate-hut" disabled>Girar 90°</button><button id="confirm-hut" disabled>Confirmar</button><p id="build-message" role="status">Selecciona un plano para comenzar.</p><div id="buildings"></div></section><section id="kitchen-panel"><h2>Cocina comunal</h2><p id="kitchen-status"></p><small id="kitchen-stock"></small><p id="wild-fruit-status"></p></section><section id="workshop-panel"><h2>Taller comunal</h2><p id="workshop-status"></p><div id="tool-orders"></div></section><section id="archery-panel"><h2>Campo de arquería</h2><p id="archery-status"></p><div id="archery-lanes"></div></section><section id="mace-panel"><h2>Campo de mazo</h2><p id="mace-status"></p><div id="mace-stations"></div></section><section id="fauna-panel"><h2>Fauna silvestre</h2><p id="fauna-status"></p><small id="fauna-stock"></small></section><section id="farm-panel"><h2>Agricultura</h2><p id="farm-status"></p><div id="farm-plots"></div></section><section id="pen-panel"><h2>Corral comunal</h2><p id="pen-status"></p><button id="focus-pen" type="button">Ver corral</button><div id="pen-slots"></div></section><section id="life-panel"><h2>Generaciones de la tribu</h2><p id="life-summary"></p><div id="life-history"></div></section><section id="genealogy-panel"><h2>Árbol genealógico</h2><label for="genealogy-person">Habitante o antepasado</label><select id="genealogy-person"></select><p id="genealogy-status"></p><button id="genealogy-focus" type="button" disabled>Localizar en el mundo 3D</button><div id="genealogy-tree"></div></section><div id="people"></div></aside>';
const accountPanel=document.querySelector<HTMLElement>('#account-panel')!;
const accountConnect=accountPanel.querySelector<HTMLButtonElement>('[data-account-connect]')!;
const accountStatus=accountPanel.querySelector<HTMLElement>('[data-account-status]')!;
const cloudConfig=readCloudConfig(import.meta.env);
if(cloudConfig.kind==='disabled'){accountConnect.disabled=true;accountStatus.textContent='Firebase no configurado en esta compilación. Juego local disponible.';}
else{const config=cloudConfig.config;accountConnect.onclick=async()=>{accountConnect.disabled=true;try{const {connectAccount}=await import('./cloud/account.ts');await connectAccount(accountPanel,config,{capture:()=>captureSnapshot(world,spatial,chief),recover:recoverCloudLocally});}catch(error){accountStatus.textContent=accountError(error);accountConnect.disabled=false;}};}
const view=document.querySelector<HTMLElement>('#view')!;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xaecbd2);scene.fog=new THREE.Fog(0xaecbd2,65,140);
const camera=new THREE.PerspectiveCamera(52,1,.1,200);
const renderer=new THREE.WebGLRenderer({antialias:true});let graphicsMode:GraphicsMode='auto';const adaptiveQuality=createAdaptiveQuality();const quality=graphicsSettings(window.innerWidth,devicePixelRatio,graphicsMode);renderer.setPixelRatio(quality.pixelRatio);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;view.append(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=5;controls.maxDistance=85;controls.maxPolarAngle=Math.PI/2-.12;
const cameraMode=document.querySelector<HTMLSelectElement>('#camera-mode')!;
for(const mode of cameraModes){const option=document.createElement('option');option.value=mode;option.textContent=mode==='aldea'?'Vista aldea':mode==='cerca'?'Vista cercana':'Panorámica';cameraMode.append(option);}
function applyCamera(mode:CameraMode){const preset=cameraPreset(mode);controls.target.set(0,preset.targetY,0);const [x,y,z]=preset.offset;camera.position.set(x,y,z);controls.update();controls.saveState();cameraMode.value=mode;}
applyCamera('aldea');
cameraMode.onchange=()=>{setFollowing(false);applyCamera(cameraMode.value as CameraMode);};
const management=document.querySelector<HTMLElement>('#management')!;
const toggleManagement=document.querySelector<HTMLButtonElement>('#toggle-management')!;
function setPanelOpen(open:boolean){management.hidden=!open;toggleManagement.setAttribute('aria-expanded',String(open));toggleManagement.textContent='Gestión';}
setPanelOpen(false);
let managementView:ManagementView={kind:'category',id:'general'};
function showManagement(view:ManagementView){managementView=view;managementUI.show(view);setPanelOpen(true);}
const resetCamera=document.querySelector<HTMLButtonElement>('#reset-camera')!;resetCamera.onclick=()=>{setFollowing(false);controls.reset();};
const sun=createLighting(scene,quality.shadowSize);
const audio=new GameAudio(),audioPanel=document.createElement('section');audioPanel.id='audio-panel';mountAudioPanel(audioPanel,audio);management.prepend(audioPanel);
const graphicsPanel=document.createElement('section');graphicsPanel.id='graphics-panel';graphicsPanel.innerHTML='<h2>Rendimiento gráfico</h2><label>Calidad <select aria-label="Calidad gráfica"></select></label><p data-frame-report>FPS y tiempo de simulación pendientes.</p><small>El modo automático adapta la calidad a los FPS; ahorro reduce sombras, vegetación y frecuencia de animación distante. No cambia las reglas del juego.</small>';management.prepend(graphicsPanel);const graphicsSelect=graphicsPanel.querySelector<HTMLSelectElement>('select')!,frameLabel=graphicsPanel.querySelector<HTMLElement>('[data-frame-report]')!;for(const mode of graphicsModes){const option=document.createElement('option');option.value=mode;option.textContent=mode==='auto'?'Automática':mode==='ahorro'?'Ahorro': 'Alta';graphicsSelect.append(option);}graphicsSelect.value=graphicsMode;graphicsSelect.onchange=()=>{graphicsMode=graphicsSelect.value as GraphicsMode;Object.assign(adaptiveQuality,createAdaptiveQuality());resize();};
function mesh(geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number,parent:THREE.Object3D=scene){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color}));m.position.set(x,y,z);parent.add(m);return m;}
const landscape=createLandscape();const vegetation=createVegetation(),trailModel=createTrailModel();landscape.add(vegetation.root,trailModel.root);scene.add(landscape);const ground=landscape.children[0]!;
function syncVegetation(){const blocked=new Set(spatial.buildings.flatMap(b=>b.footprint.map(p=>p.x+','+p.z)));trailModel.update(spatial.trails,blocked);const paths=visibleTrails(spatial.trails,blocked).flatMap(e=>[e.a,e.b]);const cells=[...paths,...spatial.buildings.flatMap(b=>[...b.footprint,b.access]),spatial.depot.position,...spatial.nodes.map(n=>n.position),...(spatial.wildFruit?.sources.map(s=>s.position)??[]),...(spatial.kitchen?[spatial.kitchen.hearth,...spatial.kitchen.seats]:[]),...(spatial.farm?.plots.map(p=>p.position)??[]),...(spatial.pen?.cells??[])];vegetation.update(cells,graphicsMode==='ahorro'||graphicsMode==='auto'&&(window.innerWidth<=650||adaptiveQuality.tier>0));}
const hearth=spatial.kitchen?.hearth;const atmosphere=createEnvironmentScene(scene,sun,landscape,hearth?new THREE.Vector3(hearth.x,terrainHeight(hearth.x,hearth.z)+1.1,hearth.z-.72):null);
const environmentStatus=document.querySelector<HTMLElement>('#environment-status')!;
const territoryModel=createTerritoryModel(),discoveryFog=createDiscoveryFog();scene.add(territoryModel.root,discoveryFog.root);let fogEnabled=true;try{fogEnabled=localStorage.getItem('primal-discovery-fog')!=='off';}catch{/* optional preference */}
const altarStock=new THREE.Group();
if(spatial.territory?.altar){const p=spatial.territory.altar,altar=createAltarModel(p);scene.add(altar);enableModelShadows(altar);altarStock.position.set(p.x,terrainHeight(p.x,p.z)+.77,p.z);scene.add(altarStock);}
const altarWood=mesh(new THREE.BoxGeometry(.22,.12,.19),0x9d6939,-.17,.06,0,altarStock);
const altarStone=mesh(new THREE.DodecahedronGeometry(.12),0x8e8d81,.12,.10,0,altarStock);
const altarFruit=mesh(new THREE.IcosahedronGeometry(.085),0xdca347,0,.16,.12,altarStock);
altarStock.visible=false;
enableModelShadows(landscape);if(ground instanceof THREE.Mesh)ground.castShadow=false;
mesh(new THREE.CylinderGeometry(1,1,.2,10),0x66635a,0,.1,0);const fire=mesh(new THREE.ConeGeometry(.5,1.2,7),0xff8a36,0,.7,0);
const depotModel=createDepotModel(spatial.depot.position);scene.add(depotModel.root);
const fruitModels=new Map<string,FruitModel>();
function syncFruit(){for(const p of spatial.wildFruit?.sources??[]){let model=fruitModels.get(p.id);if(!model){model=createFruitModel(p);fruitModels.set(p.id,model);scene.add(model.root);enableModelShadows(model.root);}updateFruitModel(model,p);}const summary=fruitSummary(spatial.wildFruit);const label=document.querySelector<HTMLElement>('#wild-fruit-status');if(label)label.textContent='Fruta silvestre: '+summary.stock+' · Fuentes: '+summary.total+' ('+summary.trees+' árboles) · Agotadas: '+summary.empty+' · En tránsito: '+world.villagers.filter(v=>v.job==='recolector').reduce((n,v)=>n+quantity(v.inventory,'fruta'),0)+' · Regenera 1 cada '+FRUIT_REGEN_TICKS+' ticks';}
const fishingMarkers=new Map<string,THREE.Mesh<THREE.RingGeometry,THREE.MeshBasicMaterial>>();
function syncFishing(){for(const s of spatial.fishing?.sites??[]){const key=s.position.x+','+s.position.z;let marker=fishingMarkers.get(key);if(!marker){marker=new THREE.Mesh(new THREE.RingGeometry(.28,.42,24),new THREE.MeshBasicMaterial({color:0x59b6cc,side:THREE.DoubleSide,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.position.set(s.position.x,terrainHeight(s.position.x,s.position.z)+.07,s.position.z);scene.add(marker);fishingMarkers.set(key,marker);}marker.material.color.setHex(s.stock===0?0x84766a:s.owner?0xe3bf65:0x59b6cc);}}
let kitchenModel=spatial.kitchen?createKitchenModel(spatial.kitchen):null;if(kitchenModel)scene.add(kitchenModel.root);
let kitchenModelKey=JSON.stringify([spatial.kitchen?.hearth,spatial.kitchen?.seats]);
function disposeModel(root:THREE.Object3D){scene.remove(root);const geo=new Set<THREE.BufferGeometry>(),mats=new Set<THREE.Material>();root.traverse(o=>{if(o instanceof THREE.Mesh){geo.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:[o.material])mats.add(mat);}});for(const g of geo)g.dispose();for(const m of mats)m.dispose();}
function syncKitchenModel(){const k=spatial.kitchen,key=JSON.stringify([k?.hearth,k?.seats]);if(key!==kitchenModelKey){if(kitchenModel)disposeModel(kitchenModel.root);kitchenModel=k?createKitchenModel(k):null;if(kitchenModel){scene.add(kitchenModel.root);enableModelShadows(kitchenModel.root);}kitchenModelKey=key;}if(kitchenModel&&k?.buildingId)kitchenModel.root.userData.buildingId=k.buildingId;}
const farmModel=spatial.farm?createFarmModel(spatial.farm):null;
if(farmModel&&spatial.farm){scene.add(farmModel.root);updateFarmModel(farmModel,spatial.farm);}
const farmStatus=document.querySelector<HTMLElement>('#farm-status')!;
const farmPlots=document.querySelector<HTMLElement>('#farm-plots')!;
function syncFarm(){
 const f=spatial.farm;
 if(!f){farmStatus.textContent='Granja no disponible';farmPlots.replaceChildren();return;}
 const summary=farmSummary(f),climate=farmClimate(world.tick);
 farmStatus.textContent='Parcelas: '+summary.total+' · Maduras: '+summary.ripe+' · Fruta lista: '+summary.fruit+' · Reservadas: '+summary.reserved+(climate.naturalIrrigation?' · Riego natural por lluvia':'')+(climate.slow?' · Crecimiento lento por clima':'');
 farmPlots.replaceChildren(...f.plots.map((p,i)=>{const row=document.createElement('small'),v=plotView(p);row.className='farm-plot';row.textContent='Parcela '+(i+1)+' · '+v.label+(p.stage==='growing'?' · '+p.growth+'/8':p.stage==='ripe'?' · '+v.fruit+' frutas':'')+(p.owner?' · '+(world.villagers.find(v=>v.id===p.owner)?.name??p.owner):'');return row;}));
 if(farmModel)updateFarmModel(farmModel,f);
}
const penModel=spatial.pen?createPenModel(spatial.pen):null;
if(penModel)scene.add(penModel.root);
const penStatus=document.querySelector<HTMLElement>('#pen-status')!;
const penSlotList=document.querySelector<HTMLElement>('#pen-slots')!;
const focusPen=document.querySelector<HTMLButtonElement>('#focus-pen')!;
focusPen.onclick=()=>{const p=spatial.pen;if(!p)return;setFollowing(false);const target=new THREE.Vector3(p.center.x,terrainHeight(p.center.x,p.center.z)+.6,p.center.z),shift=target.clone().sub(controls.target);controls.target.copy(target);camera.position.add(shift);controls.update();};
function syncPen(){
 const p=spatial.pen,f=spatial.fauna;
 focusPen.disabled=!p||!f;
 if(!p||!f){penStatus.textContent='Corral no disponible';penSlotList.replaceChildren();return;}
 const summary=penSummary(p,f);
 penStatus.textContent='Domesticados: '+summary.occupied+'/'+summary.capacity+' · Reservadas: '+summary.reserved+' · Libres: '+summary.free+' · Asigna un domador para alimentar y criar.';
 const labels={free:'Libre',reserved:'Reservada',occupied:'Ocupada',blocked:'Bloqueada'};
 penSlotList.replaceChildren(...penSlots(p,f).map(slot=>{const row=document.createElement('small');row.className='pen-slot';row.textContent='Plaza '+(slot.index+1)+' · '+labels[slot.state]+(slot.resident?' · '+slot.resident.species+' · '+growthView(slot.resident).stage+(growthView(slot.resident).sex?' · '+growthView(slot.resident).sex+' · Nutrición '+growthView(slot.resident).nutrition+'%':''):slot.handler?' · '+(world.villagers.find(v=>v.id===slot.handler)?.name??slot.handler):'');return row;}));
 if(penModel)updatePenModel(penModel,p,f);
}
const faunaModel=spatial.fauna?createFaunaModel(spatial.fauna):null;
if(faunaModel&&spatial.fauna){scene.add(faunaModel.root);updateFaunaModel(faunaModel,spatial.fauna,1,0,spatial.pen);}
const faunaStatus=document.querySelector<HTMLElement>('#fauna-status')!;
const faunaStock=document.querySelector<HTMLElement>('#fauna-stock')!;
function syncFauna(){
 const f=spatial.fauna;
 if(!f){faunaStatus.textContent='Fauna no disponible';faunaStock.textContent='';return;}
 const summary=faunaSummary(f);
 faunaStatus.textContent='Animales vivos: '+summary.total+' · Conejos: '+summary.living.conejo+' · Ciervos: '+summary.living.ciervo+' · Jabalíes: '+summary.living['jabalí'];
 faunaStock.textContent='Carne en fauna: '+summary.remaining+' · Reservas: '+summary.reserved+(summary.remaining===0?' · Fauna agotada. Reasigna cazadores.':'');
}
let archeryModel=spatial.archery?createArcheryModel(spatial.archery):null;
let archeryModelCount=spatial.archery?.lanes.length??0;
if(archeryModel)scene.add(archeryModel.root);
const archeryStatus=document.querySelector<HTMLElement>('#archery-status')!;
const archeryLanes=document.querySelector<HTMLElement>('#archery-lanes')!;
function syncArchery(){
 const range=spatial.archery;
 if(!range){archeryStatus.textContent='Campo no disponible';return;}
 archeryStatus.textContent='Puestos reservados: '+range.lanes.filter(l=>l.owner!==null).length+'/'+range.lanes.length+' · Asigna arqueros desde la lista.';
 archeryLanes.replaceChildren(...range.lanes.map((lane,i)=>{const row=document.createElement('small'),v=laneView(lane);row.className='archery-lane';row.textContent='Puesto '+(i+1)+' · '+v.label+(lane.owner?' · '+(world.villagers.find(v=>v.id===lane.owner)?.name??lane.owner):'')+' · Ronda '+v.arrows+'/3';return row;}));
 if(archeryModelCount!==range.lanes.length||!archeryModel){if(archeryModel)disposeModel(archeryModel.root);archeryModel=createArcheryModel(range);scene.add(archeryModel.root);enableModelShadows(archeryModel.root);archeryModelCount=range.lanes.length;}
 if(archeryModel)updateArcheryModel(archeryModel,range);
}
let maceModel=spatial.mace?createMaceModel(spatial.mace):null;
let maceModelCount=spatial.mace?.stations.length??0;
if(maceModel)scene.add(maceModel.root);
const maceStatus=document.querySelector<HTMLElement>('#mace-status')!;
const maceStations=document.querySelector<HTMLElement>('#mace-stations')!;
function syncMace(){
 const field=spatial.mace;
 if(!field){maceStatus.textContent='Campo no disponible';return;}
 maceStatus.textContent='Puestos reservados: '+field.stations.filter(s=>s.owner!==null).length+'/'+field.stations.length+' · Asigna guerreros de mazo.';
 maceStations.replaceChildren(...field.stations.map((s,i)=>{const row=document.createElement('small');row.className='mace-station';row.textContent='Puesto '+(i+1)+' · '+(s.owner?(world.villagers.find(v=>v.id===s.owner)?.name??s.owner):'Libre')+' · Ronda '+s.strikes+'/4'+(s.strikes===4?' · Reajuste pendiente':'');return row;}));
 if(maceModelCount!==field.stations.length||!maceModel){if(maceModel)disposeModel(maceModel.root);maceModel=createMaceModel(field);scene.add(maceModel.root);enableModelShadows(maceModel.root);maceModelCount=field.stations.length;}
 if(maceModel)updateMaceModel(maceModel,field);
}
const workshopModel=spatial.workshop?createWorkshopModel(spatial.workshop):null;
if(workshopModel)scene.add(workshopModel.root);
const workshopStatus=document.querySelector<HTMLElement>('#workshop-status')!;
const toolOrders=document.querySelector<HTMLElement>('#tool-orders')!;
function syncWorkshop(){
 const w=spatial.workshop;
 if(!w){workshopStatus.textContent='Taller no disponible';return;}
 const workers=world.villagers.filter(v=>v.job==='artesano').length;
 workshopStatus.textContent='Artesanos: '+workers+' · Pendientes: '+w.orders.filter(o=>o.status==='pending').length+' · Listas: '+w.orders.filter(o=>o.status==='ready').length+(workers===0?' · Asigna un artesano.':'');
 const rows=w.orders.map(o=>{const row=document.createElement('div');row.className='tool-order';
  const view=toolOrderView(o),title=document.createElement('strong'),progress=document.createElement('progress');
  title.textContent=o.tool+' · '+(world.villagers.find(v=>v.id===o.recipient)?.name??o.recipient)+' · '+view.label;
  progress.max=100;progress.value=view.percent;progress.setAttribute('aria-label','Fabricación '+o.tool);
  const cost=document.createElement('small');cost.textContent='Materiales: '+(['madera','piedra','cobre','bronce','hierro'] as const).filter(r=>recipes[o.tool][r]>0).map(r=>quantity(o.materials,r)+'/'+recipes[o.tool][r]+' '+r).join(' · ');
  row.append(title,progress);if(o.status==='pending')row.append(cost);return row;});
 toolOrders.replaceChildren(...rows);
 if(workshopModel)updateWorkshopModel(workshopModel,w);
}
const kitchenStatus=document.querySelector<HTMLElement>('#kitchen-status')!;
const kitchenStock=document.querySelector<HTMLElement>('#kitchen-stock')!;
const hutModels=new Map<string,HutModel>();
const corralModels=new Map<string,ReturnType<typeof createCorralModel>>();
const storageModels=new Map<string,ReturnType<typeof createStorageModel>>();
const watchtowerModels=new Map<string,ReturnType<typeof createWatchtowerModel>>();
const fortificationModels=new Map<string,ReturnType<typeof createFortificationModel>>();
const wellbeingModels=new Map<string,ReturnType<typeof createWellbeingModel>>();
const nightclubModels=new Map<string,ReturnType<typeof createNightclubModel>>();
const schoolModels=new Map<string,ReturnType<typeof createSchoolModel>>();
const serviceModels=new Map<string,ReturnType<typeof createServiceModel>>();
const wellbeingPanel=document.createElement('section');wellbeingPanel.id='wellbeing-panel';wellbeingPanel.innerHTML='<h2>Agua y bienestar</h2><p>Construye un pozo para activar sed y salud. Una clínica y un curandero atienden a los habitantes con salud baja.</p><button type="button">Activar bienestar</button><p role="status"></p>';management.append(wellbeingPanel);const wellbeingButton=wellbeingPanel.querySelector<HTMLButtonElement>('button')!,wellbeingStatus=wellbeingPanel.querySelector<HTMLElement>('[role="status"]')!;wellbeingButton.onclick=()=>{if(enableWellbeing(spatial))hud();};
function syncWellbeing(){const w=spatial.wellbeing;wellbeingButton.hidden=!!w;wellbeingButton.disabled=!spatial.buildings.some(b=>b.kind==='pozo'&&constructionView(b).finished);wellbeingStatus.textContent=w?'Agua disponible: '+[...w.stock.values()].reduce((n,s)=>n+s,0)+' · Con sed: '+world.villagers.filter(v=>(v.thirst??0)>=60).length+' · Salud baja: '+world.villagers.filter(v=>(v.health??100)<70).length:'La sed y la salud son opcionales hasta activar el sistema.';}
const openedHuts=new Set<string>();
const preview=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({color:0x8ad08a,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));
preview.rotation.x=-Math.PI/2;preview.visible=false;scene.add(preview);
const previewDoor=mesh(new THREE.BoxGeometry(.6,.09,.6),0xe7c36c,0,0,0);previewDoor.visible=false;
const buildButton=document.querySelector<HTMLButtonElement>('#build-hut')!;
 const buildKind=document.querySelector<HTMLSelectElement>('#build-kind')!,buildCost=document.querySelector<HTMLElement>('#build-cost')!;
 const selectedKind=()=>buildKind.value as BuildingKind;
 const refreshBuildCost=()=>{const kind=selectedKind(),cost=buildingCost(kind);buildCost.textContent=(kind==='cabaña'?'Cabaña':kind==='corral'?'Corral':kind==='almacén'?'Almacén':kind==='torre de vigilancia'?'Torre de vigilancia':(isFortification(kind)||isWellbeingBuilding(kind)||kind==='escuela'||kind==='guardería'||kind==='discoteca'||isServiceBuilding(kind)||kind==='armería')?kind:'Casa del jefe')+' · '+cost.madera+' madera y '+cost.piedra+' piedra';buildButton.textContent='Colocar '+kind;};
 buildKind.onchange=refreshBuildCost;refreshBuildCost();
const rotateButton=document.querySelector<HTMLButtonElement>('#rotate-hut')!;
const confirmButton=document.querySelector<HTMLButtonElement>('#confirm-hut')!;
const buildMessage=document.querySelector<HTMLElement>('#build-message')!;
const buildingList=document.querySelector<HTMLElement>('#buildings')!;
let selectedBuildingId:string|null=null;
const buildingDetail=document.createElement('section');buildingDetail.id='building-detail';buildingDetail.setAttribute('aria-label','Construcción seleccionada');management.append(buildingDetail);
const materialStats=document.querySelector<HTMLElement>('#materials')!;
let placing=false,rotation:Rotation=0,buildPoint:Point|null=null;
let movingId:string|null=null,armoryPickerId:string|null=null,editFeedback='';
let nextBuildingSerial=Math.max(0,...spatial.buildings.map(b=>Number(b.id.match(/^hut-(\d+)$/)?.[1]??0)))+1;
function clearBuildingModel(id:string){
 for(const models of [hutModels,storageModels,corralModels,watchtowerModels,fortificationModels,wellbeingModels,nightclubModels,schoolModels,serviceModels]){const model=models.get(id);if(model){disposeModel(model.root);models.delete(id);}}
 facilityVisualKeys.delete(id);hutVisualKeys.delete(id);archeryModelCount=-1;maceModelCount=-1;
}
function beginMove(id:string){
 armoryPickerId=null;const b=spatial.buildings.find(b=>b.id===id);if(!b)return;
 const reason=buildingEditBlock(spatial,b);if(reason){editFeedback=reason;syncBuildings();return;}
 armoryPickerId=null;movingId=id;rotation=b.rotation;buildKind.value=b.kind;refreshBuildCost();setFollowing(false);showManagement({kind:'category',id:'construction'});setPlacement(true);
}
function removeBuilding(id:string){
 armoryPickerId=null;const b=spatial.buildings.find(b=>b.id===id);if(!b)return;
 const reason=buildingEditBlock(spatial,b,true);if(reason){editFeedback=reason;syncBuildings();return;}
 if(!window.confirm('¿Demoler '+b.kind+'? Se recuperará el acopio sin usar, pero no los materiales ya invertidos. El trabajo de fabricación sin terminar se perderá.'))return;
 const result=demolishBuilding(world,spatial,b);
 if(!result.ok){editFeedback=result.reason;syncBuildings();return;}
 clearBuildingModel(id);openedHuts.delete(id);armoryPickerId=null;selectedBuildingId=null;editFeedback='';openCategory('construction');buildMessage.textContent='Construcción demolida. Terreno liberado.';
}
function refreshPreview(){
 preview.visible=false;previewDoor.visible=false;confirmButton.disabled=true;
 if(!placing||!buildPoint)return;
 const moving=spatial.buildings.find(b=>b.id===movingId);
 const result=moving?previewRelocation(spatial,moving,buildPoint,rotation):null;
 const candidate=result?(result.ok?result.building:null):placeSpatialBuilding({...spatial,buildings:[...spatial.buildings]},'preview-hut',selectedKind(),buildPoint,rotation);
 const p=buildPoint;
 const bounds=candidate?footprintBounds(candidate,false):moving?footprintBounds(moving,false):null;
 preview.scale.set(bounds?(bounds.maxX-bounds.minX)/3:1,bounds?(bounds.maxZ-bounds.minZ)/3:1,1);
 preview.position.set(candidate&&bounds?(bounds.minX+bounds.maxX)/2:p.x,terrainHeight(p.x,p.z)+.09,candidate&&bounds?(bounds.minZ+bounds.maxZ)/2:p.z);
 preview.material.color.setHex(candidate?0x8ad08a:0xe17863);
 preview.visible=true;
 const offsets=[{x:0,z:2},{x:2,z:0},{x:0,z:-2},{x:-2,z:0}];
 const d=offsets[rotation]!,x=candidate?.access.x??p.x+d.x,z=candidate?.access.z??p.z+d.z;
 previewDoor.position.set(x,terrainHeight(x,z)+.09,z);previewDoor.visible=true;
 confirmButton.disabled=!candidate;
 if(result){buildMessage.textContent=result.ok?'Terreno disponible. Confirma el traslado.':result.reason;return;}
 const cells=[{x,z}];for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)cells.push({x:p.x+dx,z:p.z+dz});
 const outside=spatial.territory&&cells.some(cell=>!owns(spatial.territory!,cell));
 buildMessage.textContent=candidate?'Terreno disponible. Confirma el plano.':selectedKind()==='armería'&&(!spatial.territory||spatial.buildings.some(b=>b.kind==='armería'))?'Se requiere territorio y una sola armería.':isServiceBuilding(selectedKind())&&(!spatial.territory||!canPlaceService(spatial.buildings,selectedKind()))?'Se requiere territorio y respetar el límite de instalaciones.':selectedKind()==='escuela'&&(!spatial.territory||!spatial.lifecycle||!canPlaceSchool(spatial.buildings))?'Se requiere territorio, ciclo de vida y espacio para otra escuela.':isWellbeingBuilding(selectedKind())&&(!spatial.territory||!canPlaceWellbeing(spatial.buildings,selectedKind()))?'Se requiere territorio y respetar el límite de pozos o clínicas.':isFortification(selectedKind())&&(!spatial.territory||!canPlaceFortification(spatial.buildings,selectedKind()))?'Se requiere territorio y respetar el límite de construcción.':selectedKind()==='torre de vigilancia'&&(!spatial.territory||!canPlaceWatchtower(spatial.buildings))?'Se requiere territorio y un máximo de diez torres.':selectedKind()==='almacén'&&!canPlaceStorage(spatial.buildings)?'Límite de almacenes alcanzado.':selectedKind()==='corral'&&(!spatial.fauna||!canPlacePenExtension(spatial.pen,spatial.buildings))?'Corral fundador no disponible o límite de ampliación alcanzado.':selectedKind()==='casa del jefe'&&spatial.buildings.some(b=>b.kind==='casa del jefe')?'Ya existe una casa del jefe o un plano en curso.':outside?'Fuera de tu territorio. Reclama el sector antes de construir.':'Zona no disponible. Elige otro terreno.';
}
function setPlacement(active:boolean){
 placing=active;if(!active)movingId=null;buildPoint=null;buildKind.disabled=active;buildButton.textContent=active?(movingId?'Cancelar traslado':'Cancelar plano'):'Colocar '+selectedKind();confirmButton.textContent=movingId?'Mover aquí':'Confirmar';
 buildButton.setAttribute('aria-pressed',String(active));rotateButton.disabled=!active;
 buildMessage.textContent=active?(movingId?'Toca el nuevo terreno para mover la construcción.':'Toca un punto del terreno.'):'Selecciona un plano para comenzar.';
 refreshPreview();
}
buildButton.onclick=()=>{setFollowing(false);setPlacement(!placing);};
rotateButton.onclick=()=>{rotation=((rotation+1)%4) as Rotation;refreshPreview();};
confirmButton.onclick=()=>{
 if(!placing||!buildPoint)return;
 if(movingId){const b=spatial.buildings.find(b=>b.id===movingId);if(!b){setPlacement(false);return;}const result=relocateBuilding(world,spatial,b,buildPoint,rotation);if(!result.ok){buildMessage.textContent=result.reason;return;}clearBuildingModel(b.id);setPlacement(false);selectBuilding(b.id);editFeedback='Construcción trasladada.';hud();return;}
 const b=placeSpatialBuilding(spatial,'hut-'+nextBuildingSerial,selectedKind(),buildPoint,rotation);
 if(!b){refreshPreview();return;}
 nextBuildingSerial++;setPlacement(false);buildMessage.textContent='Plano colocado. Asigna constructores, leñadores y canteros.';hud();
};
const boundsCache=new WeakMap<typeof spatial.buildings[number],{cells:Point[];bounds:ReturnType<typeof footprintBounds>}>();
function insideHut(b:typeof spatial.buildings[number],p:Point){const cells=builtCells(b);let cached=boundsCache.get(b);if(!cached||cached.cells!==cells){cached={cells,bounds:footprintBounds(b)};boundsCache.set(b,cached);}const d=cached.bounds;return p.x>d.minX&&p.x<d.maxX&&p.z>d.minZ&&p.z<d.maxZ;}
 const hutVisualKeys=new Map<string,string>();
 const facilityVisualKeys=new Map<string,string>();
function syncBuildings(){
 syncVegetation();
 const rows:HTMLElement[]=[];
 for(const b of spatial.buildings){
  if(b.kind==='corral'){let model=corralModels.get(b.id);if(!model){model=createCorralModel(b);corralModels.set(b.id,model);scene.add(model.root);enableModelShadows(model.root);}updateCorralModel(model,b);}
  else if(b.kind==='almacén'){let model=storageModels.get(b.id);const key=b.footprint.length+':'+builtCells(b).length;if(model&&facilityVisualKeys.get(b.id)!==key){disposeModel(model.root);storageModels.delete(b.id);model=undefined;}if(!model){model=createStorageModel(b);storageModels.set(b.id,model);facilityVisualKeys.set(b.id,key);scene.add(model.root);enableModelShadows(model.root);}updateStorageModel(model,b,openedHuts.has(b.id),[...spatial.agents.values()].some(a=>insideHut(b,a.position)||insideHut(b,a.previous)));}
  else if(b.kind==='torre de vigilancia'){let model=watchtowerModels.get(b.id);if(!model){model=createWatchtowerModel(b);watchtowerModels.set(b.id,model);scene.add(model.root);enableModelShadows(model.root);}updateWatchtowerModel(model,b);}
  else if(isFortification(b.kind)){let model=fortificationModels.get(b.id);if(!model){model=createFortificationModel(b);fortificationModels.set(b.id,model);scene.add(model.root);enableModelShadows(model.root);}updateFortificationModel(model,b,[...spatial.agents.values()].some(a=>insideHut(b,a.position)||insideHut(b,a.previous)));}
  else if(isServiceBuilding(b.kind)||b.kind==='armería'){let model=serviceModels.get(b.id);const key=b.footprint.length+':'+builtCells(b).length;if(model&&facilityVisualKeys.get(b.id)!==key){disposeModel(model.root);serviceModels.delete(b.id);model=undefined;}if(!model){model=createServiceModel(b);serviceModels.set(b.id,model);facilityVisualKeys.set(b.id,key);scene.add(model.root);enableModelShadows(model.root);}updateServiceModel(model,b,[...spatial.agents.values()].some(a=>insideHut(b,a.position)||insideHut(b,a.previous)));}
  else if(b.kind==='discoteca'){let model=nightclubModels.get(b.id);const key=b.footprint.length+':'+builtCells(b).length;if(model&&facilityVisualKeys.get(b.id)!==key){disposeModel(model.root);nightclubModels.delete(b.id);model=undefined;}if(!model){model=createNightclubModel(b);nightclubModels.set(b.id,model);facilityVisualKeys.set(b.id,key);scene.add(model.root);enableModelShadows(model.root);}updateNightclubModel(model,b);}
  else if(b.kind==='escuela'||b.kind==='guardería'){let model=schoolModels.get(b.id);const key=b.footprint.length+':'+builtCells(b).length;if(model&&facilityVisualKeys.get(b.id)!==key){disposeModel(model.root);schoolModels.delete(b.id);model=undefined;}if(!model){model=createSchoolModel(b);schoolModels.set(b.id,model);facilityVisualKeys.set(b.id,key);scene.add(model.root);enableModelShadows(model.root);}updateSchoolModel(model,b,[...spatial.agents.values()].some(a=>insideHut(b,a.position)||insideHut(b,a.previous)));}
  else if(isWellbeingBuilding(b.kind)){let model=wellbeingModels.get(b.id);const key=b.footprint.length+':'+builtCells(b).length;if(model&&facilityVisualKeys.get(b.id)!==key){disposeModel(model.root);wellbeingModels.delete(b.id);model=undefined;}if(!model){model=createWellbeingModel(b);wellbeingModels.set(b.id,model);facilityVisualKeys.set(b.id,key);scene.add(model.root);enableModelShadows(model.root);}updateWellbeingModel(model,b,[...spatial.agents.values()].some(a=>insideHut(b,a.position)||insideHut(b,a.previous)),spatial.wellbeing?.stock.get(b.id)??WELL_CAPACITY);}
  else {let model=hutModels.get(b.id);const key=b.footprint.length+':'+builtCells(b).length;if(model&&hutVisualKeys.get(b.id)!==key){disposeModel(model.root);hutModels.delete(b.id);model=undefined;}if(!model){model=createHutModel(b);hutModels.set(b.id,model);hutVisualKeys.set(b.id,key);scene.add(model.root);enableModelShadows(model.root);}}
  const occupied=[...spatial.agents.values()].some(a=>insideHut(b,a.position)||insideHut(b,a.previous));
  const home=spatial.homes?.get(b.id),nursery=spatial.families?.nurseries.get(b.id),pregnancy=spatial.families?.pregnancies.get(b.id);
  const hut=hutModels.get(b.id);if(hut)updateHutModel(hut,b,openedHuts.has(b.id),occupied,!!home||!!nursery,b.level>=3&&(!!home||!!nursery));
  const model=(hutModels.get(b.id)??storageModels.get(b.id)??corralModels.get(b.id)??watchtowerModels.get(b.id)??fortificationModels.get(b.id)??nightclubModels.get(b.id)??schoolModels.get(b.id)??wellbeingModels.get(b.id)??serviceModels.get(b.id));if(model)model.root.userData.buildingId=b.id;
  const v=constructionView(b),row=document.createElement('div');
  row.className='building-row';const title=document.createElement('strong');
  const upgrade=upgradeView(b);
  title.textContent=((isFortification(b.kind)||isWellbeingBuilding(b.kind)||b.kind==='escuela'||b.kind==='guardería'||b.kind==='discoteca'||isServiceBuilding(b.kind)||b.kind==='armería')?b.kind+' '+b.id.split('-').at(-1):b.kind==='torre de vigilancia'?'Torre '+b.id.split('-').at(-1):b.kind==='almacén'?'Almacén '+b.id.split('-').at(-1)+' · Nv. '+b.level:b.kind==='corral'?'Corral '+b.id.split('-').at(-1):b.kind==='casa del jefe'?'Casa del jefe':'Cabaña '+b.id.split('-').at(-1)+' · Nv. '+b.level)+' · '+(upgrade.active?'Mejorando a '+b.upgrade:v.stage);
  const progress=document.createElement('progress');progress.max=100;progress.value=upgrade.active?upgrade.percent:v.percent;progress.setAttribute('aria-label','Progreso '+b.id);
  const stock=document.createElement('small');stock.textContent='Acopio: '+v.wood+' madera · '+v.stone+' piedra';row.append(title,progress,stock);if(['cocina','armería','almacén','escuela','clínica','casa del jefe','guardería','discoteca','campo de tiro','campo de mazo'].includes(b.kind)){const area=document.createElement('small');area.textContent='Superficie: '+builtCells(b).length+' celdas'+(b.previousFootprint?' · Ampliación reservada: '+b.footprint.length:'');row.append(area);}
  if(!v.finished||upgrade.active){const crew=document.createElement('small');const assigned=[...spatial.crews].filter(([,slot])=>slot.buildingId===b.id);const active=assigned.filter(([id])=>{const a=spatial.agents.get(id);return a?.buildTarget===b.id&&a.buildAction==='work'&&a.executing;}).length;crew.textContent='Cuadrilla automática: '+assigned.length+'/'+crewCapacity(b)+' · Trabajando: '+active;row.append(crew);}
  if(v.finished&&b.kind==='corral'){const capacity=document.createElement('small');capacity.textContent='3 plazas ganaderas adicionales · Gestionadas por domadores';row.append(capacity);}
  if(v.finished&&b.kind==='torre de vigilancia'){const info=document.createElement('small');const guarded=world.villagers.some(v=>{const a=spatial.agents.get(v.id);return v.job==='guardia'&&a?.patrolAction==='watching'&&a.position.x===b.access.x&&a.position.z===b.access.z;});info.textContent=guarded?'Puesto ocupado · Apoyo de defensa':'Puesto disponible · Bonificación solo con guardia presente';row.append(info);}
  if(v.finished&&isFortification(b.kind)){const info=document.createElement('small');info.textContent=b.kind==='muralla'?'Bloquea el paso':b.kind==='puerta defensiva'?'Paso aliado · Bloqueada para rivales':([ ...spatial.agents.values()].some(a=>a.refugeAction==='sheltered'&&a.position.x===b.center.x&&a.position.z===b.center.z)?'Refugio ocupado (1/1)':'Refugio disponible (0/1)');row.append(info);}
  if(v.finished&&isWellbeingBuilding(b.kind)){const info=document.createElement('small');info.textContent=b.kind==='pozo'?'Agua: '+(spatial.wellbeing?.stock.get(b.id)??WELL_CAPACITY)+'/'+WELL_CAPACITY:'Pacientes: '+[...spatial.agents.values()].filter(a=>a.wellbeingAction==='patient'&&institutionSlots(b).some(p=>p.x===a.position.x&&p.z===a.position.z)).length+'/'+institutionSlots(b).length;row.append(info);}
  if(v.finished&&b.kind==='armería'){const a=spatial.arsenal!,info=document.createElement('small');info.textContent='Nivel '+b.level+' · '+(a.order?a.order.weapon+' '+a.order.progress+'/'+weaponRecipes[a.order.weapon].work:'Sin pedido activo')+' · Armeros: '+world.villagers.filter(v=>v.job==='armero').length;row.append(info);
   if(managementView.kind==='building'&&selectedBuildingId===b.id){const picker=document.createElement('div');picker.className='armory-picker';const trigger=document.createElement('button');trigger.type='button';trigger.textContent='Arma a fabricar: '+a.selected;trigger.setAttribute('aria-expanded','false');const choices=document.createElement('div');choices.className='armory-choices';choices.hidden=true;for(const weapon of weapons){const option=document.createElement('button');option.type='button';option.textContent=weapon+' · Nv. '+weaponRecipes[weapon].level;option.disabled=!weaponAvailable(world,b,weapon);option.setAttribute('aria-pressed',String(a.selected===weapon));option.onclick=()=>{if(selectProduction(a,world,b,weapon)){armoryPickerId=null;hud();}};choices.append(option);}trigger.onclick=()=>{const open=choices.hidden;choices.hidden=!open;trigger.setAttribute('aria-expanded',String(open));armoryPickerId=open?b.id:null;if(!open)syncBuildings();};picker.append(trigger,choices);row.append(picker);}
   if(upgrade.canRequest&&upgrade.next){const button=document.createElement('button');button.type='button';button.textContent='Mejorar armería a Nv. '+(b.level+1)+' · '+upgrade.next.madera+' madera / '+upgrade.next.piedra+' piedra';button.onclick=()=>{const result=requestSpatialUpgrade(spatial,b);if(result.ok)hud();else button.textContent=result.reason+' · Reintentar';};row.append(button);}}
  if(v.finished&&b.kind==='almacén'){const button=document.createElement('button');button.type='button';button.textContent='Ver armas y recursos del almacén';button.onclick=()=>selectFacility('depot-panel');row.append(button);}
  if(v.finished&&isServiceBuilding(b.kind)){const info=document.createElement('small');const k=spatial.kitchen;info.textContent=b.kind==='cocina'?'Nv. '+b.level+' · '+kitchenSeats(b).length+' plazas · '+(k?.reservations.size??0)+' reservadas · '+world.food+'/'+kitchenCapacity(b)+' platos disponibles · '+(k?.service?.phase==='serving'?'Sirviendo':'Preparando lote')+' · '+rawFood(spatial.depot.inventory)+' ingredientes crudos':b.kind==='campo de tiro'?'Nv. '+b.level+' · '+practiceLanes(b).length+' puestos · '+practiceLanes(b).filter(p=>spatial.archery?.lanes.some(l=>l.id===p.id&&l.owner!==null)).length+' ocupados':'Nv. '+b.level+' · '+practiceStations(b).length+' puestos · '+practiceStations(b).filter(p=>spatial.mace?.stations.some(l=>l.id===p.id&&l.owner!==null)).length+' ocupados';row.append(info);if(upgrade.canRequest&&upgrade.next){const button=document.createElement('button');button.type='button';button.textContent='Ampliar '+b.kind+' a Nv. '+(b.level+1)+' · Más puestos/plazas · '+upgrade.next.madera+' madera / '+upgrade.next.piedra+' piedra';button.onclick=()=>{const result=requestSpatialUpgrade(spatial,b);if(result.ok)hud();else button.textContent=result.reason+' · Reintentar';};row.append(button);}}
  if(v.finished&&b.kind==='discoteca'){const info=document.createElement('small'),slots=clubSlots(b),visitors=[...spatial.agents.values()].filter(a=>(a.clubAction==='dancing'||a.clubAction==='swimming')&&slots.some(s=>s.point.x===a.position.x&&s.point.z===a.position.z)).length;info.textContent='Visitantes: '+visitors+'/'+slots.length+' · '+(staffedClub(b,world,spatial.agents)?'DJ presente':clubOpen(world.tick)?'Esperando DJ':'Cerrada · 19:00–01:00');row.append(info);}
  if(v.finished&&b.kind==='guardería'){const info=document.createElement('small'),slots=daycareSlots(b),children=[...spatial.agents.values()].filter(a=>a.daycareAction==='playing'&&slots.some(p=>p.x===a.position.x&&p.z===a.position.z)).length,staff=[...spatial.agents.values()].some(a=>a.daycareAction==='supervising'&&a.position.x===b.center.x&&a.position.z===b.center.z);info.textContent='Niños: '+children+'/'+slots.length+' · Cuidador: '+(staff?'presente':'ausente');row.append(info);}
  if(v.finished&&b.kind==='escuela'){const info=document.createElement('small');const pupil=[...spatial.agents.values()].filter(a=>a.educationAction==='studying'&&institutionSlots(b).some(p=>p.x===a.position.x&&p.z===a.position.z)).length,teacher=[...spatial.agents.values()].some(a=>a.educationAction==='teaching'&&a.position.x===b.access.x&&a.position.z===b.access.z);info.textContent='Alumnos: '+pupil+'/'+institutionSlots(b).length+' · Maestro: '+(teacher?'presente':'ausente');row.append(info);}
  if(v.finished&&(b.kind==='escuela'||b.kind==='clínica'||b.kind==='guardería'||b.kind==='discoteca')&&upgrade.canRequest&&upgrade.next){const button=document.createElement('button');button.type='button';button.textContent='Ampliar a Nv. '+(b.level+1)+' · '+upgrade.next.madera+' madera / '+upgrade.next.piedra+' piedra';button.onclick=()=>{const result=requestSpatialUpgrade(spatial,b);if(result.ok)hud();else button.textContent=result.reason+' · Reintentar';};row.append(button);}
  if(v.finished&&!isServiceBuilding(b.kind)&&b.kind!=='armería'&&b.kind!=='escuela'&&b.kind!=='guardería'&&b.kind!=='discoteca'&&!isWellbeingBuilding(b.kind)&&!isFortification(b.kind)&&b.kind!=='corral'&&b.kind!=='torre de vigilancia'){
   const owner=spatial.beds.get(b.id),occupancy=document.createElement('small');
   occupancy.textContent=b.kind==='almacén'?'Punto adicional de entrega de madera y piedra · Depósito compartido sin límite':b.kind==='casa del jefe'?'Residencia exclusiva del líder · Sin mejoras · '+(owner?'Ocupada por '+(world.villagers.find(v=>v.id===owner)?.name??owner):'Disponible para el jefe'):home?'Hogar familiar · 2 camas · '+home.members.map(id=>world.villagers.find(v=>v.id===id)?.name??id).join(' y '):owner?'Cama reservada: '+(world.villagers.find(v=>v.id===owner)?.name??owner):b.level>=2?'Disponible para familia · 1 cama individual hasta asignar hogar':'Cama disponible · 1 plaza';
   if(home&&b.level>=3||nursery){const familyRow=document.createElement('small');familyRow.textContent=nursery?'Cuna ocupada: '+(world.villagers.find(v=>v.id===nursery.childId)?.name??nursery.childId):pregnancy?'Gestación: '+Math.floor(pregnancy.progress/GESTATION_TICKS*100)+'% · '+(pregnancy.progress>=GESTATION_TICKS?'Preparando el regreso al hogar':'En curso'):'Cuna disponible · Hijos dependientes: '+(home?dependentChildren(world,home.members):0)+'/'+dependentCapacity(b)+' · Reserva familiar objetivo: '+familyFoodTarget(world.villagers.length);row.append(familyRow);}
   const roof=document.createElement('button');roof.type='button';roof.textContent=openedHuts.has(b.id)?'Techo automático':'Ver interior';roof.setAttribute('aria-pressed',String(openedHuts.has(b.id)));
   roof.onclick=()=>{if(openedHuts.has(b.id))openedHuts.delete(b.id);else openedHuts.add(b.id);syncBuildings();};
   if(b.kind==='cabaña'&&bedCapacity(b)>=2){const slots=lodgingSlots(b),reserved=slots.filter(slot=>spatial.beds.has(slot.key)).length;occupancy.textContent=home?'Hogar familiar · '+bedCapacity(b)+' camas · 2 para padres · '+reserved+' adicionales reservadas':bedCapacity(b)+' camas · '+reserved+' reservadas · '+(bedCapacity(b)-reserved)+' libres';}
   row.append(occupancy,roof);if(b.kind==='cabaña'){const area=document.createElement('small');area.textContent='Superficie: '+builtCells(b).length+' celdas'+(b.previousFootprint?' · Ampliación reservada: '+b.footprint.length+' celdas':'');row.append(area);}
   if(upgrade.canRequest&&upgrade.next){const button=document.createElement('button');button.type='button';button.textContent='Mejorar a Nv. '+(b.level+1)+' · '+upgrade.next.madera+' madera / '+upgrade.next.piedra+' piedra';button.onclick=()=>{const result=requestSpatialUpgrade(spatial,b);if(result.ok)hud();else button.textContent=result.reason+' · Reintentar';};row.append(button);}
  }
  if(managementView.kind==='building'&&selectedBuildingId===b.id){
   const actions=document.createElement('div');actions.className='building-actions';const move=document.createElement('button'),destroy=document.createElement('button');move.type=destroy.type='button';move.textContent='Mover construcción';destroy.textContent='Demoler construcción';destroy.className='demolish-building';move.onclick=()=>beginMove(b.id);destroy.onclick=()=>removeBuilding(b.id);actions.append(move,destroy);row.append(actions);if(editFeedback){const feedback=document.createElement('small');feedback.setAttribute('role','status');feedback.textContent=editFeedback;row.append(feedback);}
   if((armoryPickerId!==b.id||!buildingDetail.firstElementChild)&&buildingDetail.firstElementChild?.innerHTML!==row.innerHTML)buildingDetail.replaceChildren(row);
  }
  else{const inspect=document.createElement('button');inspect.type='button';inspect.textContent='Ver ficha';inspect.onclick=()=>selectBuilding(b.id);row.append(inspect);rows.push(row);}
 }
 if(!selectedBuildingId)buildingDetail.replaceChildren();
 buildingList.replaceChildren(...rows);
 const wood=quantity(spatial.depot.inventory,'madera'),stone=quantity(spatial.depot.inventory,'piedra');
 materialStats.textContent='Madera: '+wood+' · Piedra: '+stone+' · Almacén comunal: '+usedCapacity(spatial.depot.inventory)+' unidades · Sin límite';
 depotModel.woodPile.children.forEach((m,i)=>{m.visible=i<Math.min(6,Math.ceil(wood/4));});
 depotModel.stonePile.children.forEach((m,i)=>{m.visible=i<Math.min(6,Math.ceil(stone/4));});
 if(placing&&!movingId)refreshPreview();
}
function createAvatar(v:Villager){
 const stage=lifeStage(v.ageYears);
 const visual=stage==='anciano'?{...v,appearance:{...v.appearance,hair:0xb7b2a3}}:v;
 const model=createVillagerModel(visual);scene.add(model.root);

 const p=spatial.agents.get(v.id)!.position;
 model.root.position.set(p.x,terrainHeight(p.x,p.z),p.z);
 const cargo=new THREE.Group();model.body.add(cargo);const woodCargo=mesh(new THREE.BoxGeometry(.42,.22,.42),0x906139,0,1,-.33,cargo);const stoneCargo=mesh(new THREE.DodecahedronGeometry(.22),0x96928a,0,1,-.33,cargo);const metalCargo=mesh(new THREE.DodecahedronGeometry(.19),0x649a82,.22,1.15,-.38,cargo);const meatCargo=mesh(new THREE.DodecahedronGeometry(.18),0xa47955,.23,1.1,-.38,cargo);
 const fruitCargo=mesh(new THREE.IcosahedronGeometry(.16),0xc28d44,-.23,1.1,-.38,cargo);
 const waterCargo=mesh(new THREE.CylinderGeometry(.13,.16,.24,8),0x668b9b,0,1.32,-.38,cargo);
 cargo.visible=false;
 const toolModels=(Object.keys(recipes) as Tool[]).map(tool=>{const model3d=createToolModel(tool);model3d.position.set(.30,.95,-.29);model3d.rotation.z=.25;model3d.visible=false;model.body.add(model3d);return {tool,model3d};});
 const weaponModels=weapons.map(weapon=>{const back=createWeaponModel(weapon),hand=createWeaponModel(weapon);back.position.set(-.22,1.02,-.34);back.rotation.z=-.42;hand.position.set(0,-.005,.11);hand.rotation.z=.28;model.body.add(back);model.rightHand.add(hand);back.visible=hand.visible=false;return {weapon,back,hand};});
 const pipe=new THREE.Group();mesh(new THREE.CylinderGeometry(.025,.035,.11,7),0x885c3d,0,0,0,pipe);const stem=mesh(new THREE.CylinderGeometry(.012,.012,.20,5),0x795238,0,.03,.09,pipe);stem.rotation.x=Math.PI/2;pipe.position.set(0,-.025,.08);model.rightHand.add(pipe);pipe.visible=false;
 const craftHammer=createToolModel('martillo');craftHammer.position.set(0,-.035,.10);craftHammer.visible=false;model.rightHand.add(craftHammer);
 const bow=createPracticeBow();bow.position.set(0,-.035,.08);bow.visible=false;model.leftHand.add(bow);
 const mace=createPracticeMace();mace.position.set(0,-.035,.08);mace.visible=false;model.rightHand.add(mace);
 const chiefEmblem=createChiefEmblem();model.body.add(chiefEmblem);
 const helmet=new THREE.Group();helmet.position.y=1.55;model.body.add(helmet);
 const helmetShell=mesh(new THREE.SphereGeometry(.225,12,8,0,Math.PI*2,0,Math.PI/2),0xe9bf22,0,0,0,helmet);
 const brim=mesh(new THREE.CylinderGeometry(.25,.25,.042,12),0xd5a51c,0,-.005,0,helmet);brim.scale.z=1.12;
 mesh(new THREE.BoxGeometry(.06,.035,.24),0xf4d34f,0,.205,0,helmet);
 helmet.visible=v.job==='constructor';
 const buildMallet=new THREE.Group();buildMallet.position.set(0,-.035,.10);model.rightHand.add(buildMallet);
 mesh(new THREE.CylinderGeometry(.035,.035,.27,7),0x875832,0,.08,0,buildMallet);
 const malletHead=mesh(new THREE.CylinderGeometry(.085,.085,.24,7),0x6d492d,0,.22,0,buildMallet);malletHead.rotation.z=Math.PI/2;
 buildMallet.visible=false;
 const staff=new THREE.Group();staff.position.set(0,-.005,.08);model.rightHand.add(staff);
 mesh(new THREE.CylinderGeometry(.035,.045,.86,7),0x896d4e,0,-.13,0,staff);staff.visible=false;
 const notice=createNotice();model.root.add(notice);enableModelShadows(model.root);
 return {...model,notice,cargo,woodCargo,stoneCargo,metalCargo,meatCargo,fruitCargo,waterCargo,toolModels,weaponModels,pipe,craftHammer,bow,mace,chiefEmblem,helmet,buildMallet,staff,stage};
}
const avatars=world.villagers.map(createAvatar);
const people=document.querySelector<HTMLElement>('#people')!;
const detail=document.querySelector<HTMLElement>('#detail')!;
const detailName=document.querySelector<HTMLElement>('#detail-name')!;
const detailStatus=document.querySelector<HTMLElement>('#detail-status')!;
const portraitCanvas=document.createElement('canvas');portraitCanvas.className='villager-portrait';portraitCanvas.setAttribute('role','img');portraitCanvas.setAttribute('aria-label','Retrato 3D del habitante seleccionado');detailName.after(portraitCanvas);const portrait=new VillagerPortrait(portraitCanvas);
const emotionLabel=document.createElement('small');emotionLabel.className='villager-emotion';portraitCanvas.after(emotionLabel);
const maceSkillLabel=document.querySelector<HTMLElement>('#mace-skill')!;
const archerySkill=document.querySelector<HTMLElement>('#archery-skill')!;
const workerTools=document.querySelector<HTMLElement>('#worker-tools')!;
const requestButton=document.querySelector<HTMLButtonElement>('#request-tool')!;
const copperToolButton=document.querySelector<HTMLButtonElement>('#request-copper-tool')!,bronzeToolButton=document.querySelector<HTMLButtonElement>('#request-bronze-tool')!,ironToolButton=document.querySelector<HTMLButtonElement>('#request-iron-tool')!;
for(const [button,tier] of [[copperToolButton,'cobre'],[bronzeToolButton,'bronce'],[ironToolButton,'hierro']] as const)button.onclick=()=>{if(selectedId&&requestWorkerTool(spatial.workshop,world,selectedId,tier)){updateDetail();syncWorkshop();}};
requestButton.onclick=()=>{if(selectedId&&requestWorkerTool(spatial.workshop,world,selectedId)){updateDetail();syncWorkshop();}};
const followButton=document.querySelector<HTMLButtonElement>('#follow')!;
let selectedId:string|null=null,following=false;
const chiefStatus=document.querySelector<HTMLElement>('#chief-status')!;
const chiefAttributes=document.querySelector<HTMLElement>('#chief-attributes')!;
const chiefHistory=document.querySelector<HTMLElement>('#chief-history')!;
const chiefName=document.querySelector<HTMLInputElement>('#chief-name')!;
const chiefMessage=document.querySelector<HTMLElement>('#chief-message')!;
const chiefRename=document.querySelector<HTMLFormElement>('#chief-rename')!;
const focusChief=document.querySelector<HTMLButtonElement>('#focus-chief')!;
const appointChief=document.querySelector<HTMLButtonElement>('#appoint-chief')!;
let shownChiefId:string|null=null;
const territoryStatus=document.querySelector<HTMLElement>('#territory-status')!;
const sectorGrid=document.querySelector<HTMLElement>('#sector-grid')!;
const offeringCostLabel=document.querySelector<HTMLElement>('#offering-cost')!;
const offeringQuote=document.querySelector<HTMLElement>('#offering-quote')!;
const offeringMessage=document.querySelector<HTMLElement>('#offering-message')!;
const expansionHistory=document.querySelector<HTMLElement>('#expansion-history')!;
const focusSector=document.querySelector<HTMLButtonElement>('#focus-sector')!;
const focusAltar=document.querySelector<HTMLButtonElement>('#focus-altar')!;
const claimButton=document.querySelector<HTMLButtonElement>('#claim-sector')!;
const cancelOffering=document.querySelector<HTMLButtonElement>('#cancel-offering')!;
const ritualStatus=document.querySelector<HTMLElement>('#ritual-status')!;
const ritualProgress=document.querySelector<HTMLProgressElement>('#ritual-progress')!;
let selectedSector:string|null=null,sectorGridKey='';
const progressPanel=document.createElement('section');progressPanel.id='progress-panel';progressPanel.innerHTML='<h2>Crónica de la tribu</h2><p>Completa objetivos de desarrollo y registra expediciones.</p><button type="button" data-progress-enable>Activar objetivos</button><label><input type="checkbox" data-auto-explore> Exploración autónoma</label><label><input type="checkbox" data-discovery-fog> Niebla de exploración</label><small>Propio · Descubierto ✓ · Explorando ◇ · Desconocido ?</small><p data-expedition-status role="status"></p><button type="button" data-expedition-start hidden>Explorar sector seleccionado</button><button type="button" data-expedition-focus hidden>Ver explorador</button><button type="button" data-expedition-cancel hidden>Cancelar expedición</button><p data-progress-count></p><div data-milestones></div>';management.prepend(progressPanel);
const progressEnable=progressPanel.querySelector<HTMLButtonElement>('[data-progress-enable]')!,expeditionStatus=progressPanel.querySelector<HTMLElement>('[data-expedition-status]')!,expeditionStart=progressPanel.querySelector<HTMLButtonElement>('[data-expedition-start]')!,expeditionFocus=progressPanel.querySelector<HTMLButtonElement>('[data-expedition-focus]')!,expeditionCancel=progressPanel.querySelector<HTMLButtonElement>('[data-expedition-cancel]')!,progressCount=progressPanel.querySelector<HTMLElement>('[data-progress-count]')!,milestoneList=progressPanel.querySelector<HTMLElement>('[data-milestones]')!;
const fogToggle=progressPanel.querySelector<HTMLInputElement>('[data-discovery-fog]')!;fogToggle.checked=fogEnabled;fogToggle.onchange=()=>{fogEnabled=fogToggle.checked;try{localStorage.setItem('primal-discovery-fog',fogEnabled?'on':'off');}catch{/* optional preference */}syncTerritory();};
const autoExplore=progressPanel.querySelector<HTMLInputElement>('[data-auto-explore]')!;autoExplore.onchange=()=>{spatial.progress??=createProgress();spatial.progress.autoExplore=autoExplore.checked;hud();};
progressEnable.onclick=()=>{spatial.progress??=createProgress();recordMilestones(world,spatial);hud();};
expeditionStart.onclick=()=>{if(selectedSector&&dispatchExpedition(world,spatial,selectedSector))hud();};
expeditionFocus.onclick=()=>{const trip=spatial.progress?.expedition,a=trip&&spatial.agents.get(trip.actorId);if(a)moveTerritoryCamera(a.position.x,a.position.z);};
expeditionCancel.onclick=()=>{if(spatial.progress){spatial.progress.expedition=null;spatial.progress.autoExplore=false;hud();}};
let progressKey='',expeditionQuoteKey='',expeditionAvailable=false;
function syncProgress(){
 const p=spatial.progress,trip=p?.expedition;autoExplore.checked=!!p?.autoExplore;autoExplore.disabled=!spatial.territory;progressEnable.hidden=!!p;expeditionStart.hidden=!p||!!trip;expeditionFocus.hidden=expeditionCancel.hidden=!trip;
 const t=spatial.territory,actor=world.villagers.find(v=>v.job==='explorador'&&v.ageYears>=18);
 const a=actor&&spatial.agents.get(actor.id);
 const quoteKey=JSON.stringify([selectedSector,t?.owned,t?.rivals?.map(c=>c.sectorId),p?.explored,trip?.actorId,!!spatial.raids?.active,actor?.id,a?.position,spatial.buildings.map(b=>[b.id,b.stage])]);
 if(quoteKey!==expeditionQuoteKey){expeditionQuoteKey=quoteKey;expeditionAvailable=!!p&&!!selectedSector&&!!planExpedition(world,spatial,selectedSector);}
 expeditionStart.disabled=!expeditionAvailable;expeditionStatus.textContent=!p?'Los objetivos son opcionales y no cambian las reglas de supervivencia.':trip?(world.villagers.find(v=>v.id===trip.actorId)?.name??'Explorador')+' · '+(trip.phase==='outbound'?'Hacia '+trip.sectorId:'Regresando al depósito')+' · Las necesidades pueden interrumpir el viaje.':!actor?'Asigna a un adulto el oficio explorador.':!selectedSector?'Selecciona un sector contiguo en el mapa territorial.':expeditionAvailable?'Ruta disponible.':'Sector ya explorado, ocupado, no contiguo o sin ruta; espera también si hay incursión.';
 const earned=p?.earned??{},key=JSON.stringify([!!p,earned]);if(key!==progressKey){progressKey=key;progressCount.textContent=p?Object.keys(earned).length+'/'+milestones.length+' logros · '+p.explored.length+' expediciones completadas':'';milestoneList.replaceChildren(...(p?milestones.map(m=>{const row=document.createElement('div');row.className='milestone-row';const title=document.createElement('strong');title.textContent=(earned[m.id]===undefined?'○ ':'✓ ')+m.title;const info=document.createElement('small');info.textContent=m.description+(earned[m.id]===undefined?'':' · Tiempo '+earned[m.id]);row.append(title,info);return row;}):[]));}
 if(p)progressCount.textContent=Object.keys(earned).length+'/'+milestones.length+' logros · '+p.explored.length+' sectores explorados';
}
function moveTerritoryCamera(x:number,z:number){setFollowing(false);const target=new THREE.Vector3(x,terrainHeight(x,z)+.5,z);const shift=target.clone().sub(controls.target);controls.target.copy(target);camera.position.add(shift);controls.update();}
focusSector.onclick=()=>{const s=spatial.territory?.sectors.find(s=>s.id===selectedSector);if(s)moveTerritoryCamera((s.minX+s.maxX)/2,(s.minZ+s.maxZ)/2);};
focusAltar.onclick=()=>{const p=spatial.territory?.altar;if(p)moveTerritoryCamera(p.x,p.z);};
const rivalButton=document.querySelector<HTMLButtonElement>('#discover-rivals')!;
const rivalStatus=document.querySelector<HTMLElement>('#rivals-status')!;
const rivalList=document.querySelector<HTMLElement>('#rival-camps')!;
const rivalModels=new Map<string,THREE.Group>();
const rivalResidents=new Map<string,ReturnType<typeof createRivalResidentModels>>();
let rivalKey='';
rivalButton.onclick=()=>{const ok=enableRivals(spatial);rivalStatus.textContent=ok?'Campamentos descubiertos. Sus sectores no se pueden reclamar con una ofrenda.':'No hay sectores libres y alcanzables para campamentos.';hud();};
function syncRivals(){const camps=spatial.territory?.rivals??[];rivalButton.disabled=!spatial.territory||camps.length>0;const key=camps.map(c=>c.id+':'+c.sectorId).join('|');if(key===rivalKey)return;rivalKey=key;rivalStatus.textContent=camps.length?'Tribus vecinas: '+camps.length:'';rivalList.replaceChildren(...camps.map(c=>{if(!rivalModels.has(c.id)){const model=createRivalCampModel(c);rivalModels.set(c.id,model);scene.add(model);enableModelShadows(model);const residents=createRivalResidentModels(c);rivalResidents.set(c.id,residents);for(const item of residents){scene.add(item.model.root);enableModelShadows(item.model.root);}}const button=document.createElement('button');button.type='button';button.textContent='Ver '+rivalName(c)+' · 2 habitantes';button.onclick=()=>{selectedSector=c.sectorId;moveTerritoryCamera(c.position.x,c.position.z);syncTerritory();};return button;}));}
const diplomacyPanel=document.querySelector<HTMLElement>('#diplomacy-panel')!,diplomaticList=document.querySelector<HTMLElement>('#diplomatic-relations')!,diplomaticMessage=document.querySelector<HTMLElement>('#diplomatic-message')!;
let diplomaticKey='';
function syncDiplomacy(){
 const camps=spatial.territory?.rivals??[],leader=!!currentChief(world,chief),active=spatial.raids?.active?.rivalId,bag=spatial.depot.inventory;
 diplomacyPanel.hidden=!camps.length;
 const actions:[DiplomaticAction,string][]=[['gift','Enviar regalo ('+GIFT_COST.fruta+' fruta / '+GIFT_COST.piedra+' piedra)'],['peace','Firmar tregua ('+PEACE_DURATION+' ticks)'],['alliance','Formar alianza']];
 const key=JSON.stringify(camps.map(c=>[c.id,c.diplomacy,relation(c,world.tick),...actions.map(([a])=>diplomaticBlock(c,world.tick,bag,leader,active,a))]));if(key===diplomaticKey)return;diplomaticKey=key;
 diplomaticList.replaceChildren(...camps.map(c=>{const row=document.createElement('div');row.className='diplomatic-row';const status=relation(c,world.tick),title=document.createElement('strong');title.textContent=rivalName(c)+' · '+(status==='allied'?'Aliada':status==='peace'?'Tregua hasta tick '+c.diplomacy!.peaceUntil:'Hostil');const trust=document.createElement('label');trust.textContent='Confianza '+(c.diplomacy?.trust??0)+'/100';const bar=document.createElement('progress');bar.max=100;bar.value=c.diplomacy?.trust??0;bar.setAttribute('aria-label','Confianza '+rivalName(c));row.append(title,trust,bar);
 for(const [action,label] of actions){const button=document.createElement('button');button.type='button';button.textContent=label;const block=diplomaticBlock(c,world.tick,bag,leader,active,action);button.disabled=block!==null;button.title=block??label;button.onclick=()=>{const error=negotiate(world,spatial,chief,c.id,action);diplomaticMessage.textContent=error??(action==='gift'?'Regalo entregado. Confianza +20.':action==='peace'?'Tregua firmada.':'Alianza formada.');hud();};row.append(button);if(block){const reason=document.createElement('small');reason.textContent=block;row.append(reason);}}
 return row;}));
}
const tradePanel=document.querySelector<HTMLElement>('#trade-panel')!,tradeStatus=document.querySelector<HTMLElement>('#trade-status')!,tradeList=document.querySelector<HTMLElement>('#trade-offers')!,tradeMessage=document.querySelector<HTMLElement>('#trade-message')!,focusTrader=document.querySelector<HTMLButtonElement>('#focus-trader')!;
const traderModel=createTraderModel();scene.add(traderModel.model.root);enableModelShadows(traderModel.model.root);
focusTrader.onclick=()=>{const t=spatial.trade;if(t)moveTerritoryCamera(t.position.x,t.position.z);};
let tradeKey='';
function syncTrade(){const camps=spatial.territory?.rivals?.filter(c=>relation(c,world.tick)==='allied')??[],task=spatial.trade;tradePanel.hidden=!camps.length&&!task;focusTrader.hidden=!task;traderModel.model.root.visible=!!task;
 const o=task?tradeOffers[task.offer]:null;tradeStatus.textContent=task&&o?(task.phase==='outbound'?'Hacia campamento · '+o.giveAmount+' '+o.give:'De regreso al almacén · '+o.receiveAmount+' '+o.receive)+' · Si la ruta o la capacidad bloquean la entrega, se conserva la carga.':'Sin expedición activa.';
 const offers=Object.keys(tradeOffers) as TradeOffer[];const rows=camps.map(c=>({c,stock:marketStock(c),blocks:offers.map(o=>quoteTrade(world,spatial,chief,c.id,o))}));const key=JSON.stringify(rows.map(r=>[r.c.id,r.stock,r.blocks]));if(key===tradeKey)return;tradeKey=key;
 tradeList.replaceChildren(...rows.map(({c,stock,blocks})=>{const row=document.createElement('div');row.className='diplomatic-row';const title=document.createElement('strong');title.textContent=rivalName(c);const info=document.createElement('small');info.textContent='Mercado: '+stock.madera+' madera · '+stock.piedra+' piedra · '+stock.fruta+' fruta';row.append(title,info);offers.forEach((offer,i)=>{const o=tradeOffers[offer],button=document.createElement('button');button.type='button';button.textContent=o.giveAmount+' '+o.give+' → '+o.receiveAmount+' '+o.receive;const block=blocks[i];button.disabled=block!==null;button.onclick=()=>{const error=dispatchTrade(world,spatial,chief,c.id,offer);tradeMessage.textContent=error??'Mercancías reservadas. Comerciante en camino.';hud();};row.append(button);if(block){const reason=document.createElement('small');reason.textContent=block;row.append(reason);}});return row;}));}
const raidButton=document.querySelector<HTMLButtonElement>('#enable-raids')!;
const raidStatus=document.querySelector<HTMLElement>('#raid-status')!;
const raidDefense=document.querySelector<HTMLProgressElement>('#raid-defense')!;
const raidMarker=new THREE.Mesh(new THREE.ConeGeometry(.45,1.5,6),new THREE.MeshBasicMaterial({color:0xd95c45}));raidMarker.visible=false;scene.add(raidMarker);
const raidWarriorModel=createWarriorModel();scene.add(raidWarriorModel.model.root);enableModelShadows(raidWarriorModel.model.root);
raidButton.onclick=()=>{if(window.confirm('Activar incursiones periódicas. Una defensa fallida puede costar hasta 4 madera y 3 porciones, sin tocar reservas esenciales.')){enableRaids(world,spatial);hud();}};
function syncRaids(){const r=spatial.raids,a=r?.active;raidWarriorModel.model.root.visible=!!a?.warrior;raidButton.hidden=!!r;raidButton.disabled=!spatial.territory;raidDefense.hidden=!a;raidDefense.max=DEFENSE_TARGET;raidDefense.value=a?.defense??0;raidMarker.visible=!!a;if(a){raidMarker.position.set(a.position.x,terrainHeight(a.position.x,a.position.z)+1.1,a.position.z);const source=spatial.territory?.rivals?.find(c=>c.id===a.rivalId);raidStatus.textContent='¡Incursión fronteriza'+(source?' de '+rivalName(source):'')+'! '+(a.warrior?(sameRaidPoint(a.warrior.position,a.position)?'Guerrero en frontera · ':'Guerrero aproximándose · '):'')+Math.max(0,a.deadline-world.tick)+' ticks restantes · Defensa '+a.defense+'/'+DEFENSE_TARGET+' · Apoyo de torres: '+towerSupport(spatial.buildings,a.position,world.villagers.flatMap(v=>{const g=spatial.agents.get(v.id);return v.job==='guardia'&&g?.patrolAction==='watching'&&g.executing?[g.position]:[];}));}else raidStatus.textContent=r?'Rechazadas: '+r.repelled+' · Brechas: '+r.breached+' · Próxima revisión en '+Math.max(0,r.nextTick-world.tick)+' ticks.':'Incursiones desactivadas.';}
function syncTerritory(){
 syncRivals();syncDiplomacy();syncTrade();syncRaids();syncProgress();
 const guards=world.villagers.filter(v=>v.job==='guardia'&&v.ageYears>=18);const active=guards.filter(v=>!!spatial.agents.get(v.id)?.patrolAction).length;
 document.querySelector<HTMLElement>('#patrol-status')!.textContent='Guardias: '+active+'/'+guards.length+' en patrulla · '+patrolSites(spatial).length+' puntos fronterizos transitables';
 const t=spatial.territory;
 if(!t){discoveryFog.update(null,new Map());territoryStatus.textContent='Territorio no disponible';claimButton.disabled=true;focusSector.disabled=true;focusAltar.disabled=true;return;}
 const trip=spatial.progress?.expedition,explorer=trip?spatial.agents.get(trip.actorId)?.position:undefined,discovery=discoveryMap(t,spatial.progress,explorer);discoveryFog.update(t,discovery,fogEnabled);
 const count=t.owned.length;
 territoryStatus.textContent='Sectores propios: '+count+'/'+t.sectors.length+' · Descubiertos: '+discoveryCount(discovery)+'/'+t.sectors.length+' · Habitantes: '+world.villagers.length+' · Camas: '+spatial.buildings.filter(b=>constructionView(b).finished&&(b.kind==='cabaña'||b.kind==='casa del jefe')).reduce((n,b)=>n+(spatial.homes?.has(b.id)?2:1),0);
 const key=t.owned.join('|')+';'+selectedSector+';'+(t.rivals?.map(c=>c.sectorId).join('|')??'')+';'+(spatial.progress?.explored.join('|')??'')+';'+[...discovery.values()].join('|');
 if(key!==sectorGridKey){sectorGridKey=key;const rows=sectorRows(t);sectorGrid.style.gridTemplateColumns='repeat('+Math.max(...rows.map(r=>r.length))+',minmax(0,1fr))';
  sectorGrid.replaceChildren(...rows.flatMap(row=>row.map(s=>{const button=document.createElement('button');const state=sectorState(t,s);button.type='button';const explored=discovery.get(s.id);button.className='sector-cell '+state+(explored==='known'?' explored':explored==='surveying'?' surveying':explored==='unknown'?' unknown':'');button.textContent=(s.id===t.founderId?'Inicio':s.x+','+s.z)+(explored==='known'?' ✓':explored==='surveying'?' ◇':explored==='unknown'?' ?':'');button.setAttribute('aria-label',sectorLabel(s)+' · '+(state==='owned'?'Propio':state==='rival'?'Rival':state==='available'?'Contiguo':'Lejano')+' · '+(explored==='unknown'?'Sin explorar':explored==='surveying'?'Exploración en curso':explored==='known'?'Descubierto':'Propio'));button.setAttribute('aria-pressed',String(s.id===selectedSector));button.onclick=()=>{selectedSector=s.id;offeringMessage.textContent='';syncTerritory();};return button;})));
 }
 updateTerritoryModel(territoryModel,t,selectedSector);
 focusSector.disabled=!selectedSector;focusAltar.disabled=!t.altar;
 const selected=t.sectors.find(s=>s.id===selectedSector);
 const bag=spatial.depot.inventory;
 if(!selected){offeringCostLabel.textContent='Selecciona un sector en el mapa.';offeringQuote.textContent='';claimButton.disabled=true;}
 else{const quote=quoteExpansion(t,spatial.grid,spatial.depot.position,bag,world,chief,chief.id??'',selected.id);
  offeringCostLabel.textContent=sectorLabel(selected)+(t.rivals?.some(c=>c.sectorId===selected.id)?' · '+rivalName(t.rivals.find(c=>c.sectorId===selected.id)!):'')+' · Ofrenda: '+quote.cost.madera+' madera / '+quote.cost.piedra+' piedra / '+quote.cost.fruta+' fruta. Disponible: '+quantity(bag,'madera')+' / '+quantity(bag,'piedra')+' / '+quantity(bag,'fruta')+'.';
  const missing=expansionShortfall(t,bag),shortfall=(Object.entries(missing).filter(([,n])=>n>0).map(([r,n])=>n+' '+r)).join(', ');
   offeringQuote.textContent=(quote.ok?'Lista para confirmar con el líder.':expansionLabels[quote.reason]+((quote.reason==='insufficient-resources'||quote.reason==='essential-reserve')&&shortfall?' · Falta: '+shortfall+' (incluye reserva)':''))+ ' Reserva mínima: '+essentialReserve.madera+' madera, '+essentialReserve.piedra+' piedra, '+essentialReserve.fruta+' fruta.';
  claimButton.disabled=!quote.ok;
 }
 const task=t.ritual;cancelOffering.hidden=!task;ritualProgress.hidden=!task;
 altarStock.visible=!!task&&offeringTotal(task.delivered)>0;
 altarWood.visible=!!task&&task.delivered.madera>0;altarStone.visible=!!task&&task.delivered.piedra>0;altarFruit.visible=!!task&&task.delivered.fruta>0;
 if(task){claimButton.disabled=true;ritualProgress.value=100*offeringTotal(task.delivered)/offeringTotal(task.cost);
  ritualStatus.textContent='Ofrenda '+task.sectorId+' · Entregado: '+offeringTotal(task.delivered)+'/'+offeringTotal(task.cost)+' · En traslado: '+offeringTotal(task.carried)+' · Ceremonia: '+task.progress+'/3'+(chief.id!==task.chiefId?' · Cambió el líder: cancela y reinicia.':'');
 }else ritualStatus.textContent='Sin ofrenda activa. Se reserva el coste al iniciar.';
 expansionHistory.replaceChildren(...t.history.slice(-5).reverse().map(h=>{const row=document.createElement('small');row.className='chief-term';const s=t.sectors.find(s=>s.id===h.sectorId);row.textContent=(s?sectorLabel(s):h.sectorId)+' · Tiempo '+h.tick+' · '+h.offering.madera+' madera / '+h.offering.piedra+' piedra / '+h.offering.fruta+' fruta';return row;}));
}
claimButton.onclick=()=>{const t=spatial.territory;if(!t||!selectedSector)return;const result=startRitual(t,spatial.grid,spatial.depot,world,chief,selectedSector);offeringMessage.textContent=result.ok?'Recursos reservados. El líder llevará la ofrenda al altar.':result.reason==='pending'?'Ya existe una ofrenda activa':result.reason==='no-altar'?'Altar no accesible':expansionLabels[result.reason];hud();};
cancelOffering.onclick=()=>{const t=spatial.territory;if(!t)return;offeringMessage.textContent=cancelRitual(t,spatial.depot.inventory)?'Ofrenda cancelada. Recursos devueltos.':'No hay espacio suficiente en el almacén para la devolución.';hud();};
function syncChief(){
 const leader=currentChief(world,chief);
 chiefStatus.textContent=leader?(leader.sex==='mujer'?'Jefa: ':'Jefe: ')+leader.name+' · '+leader.ageYears+' años · '+leader.job:'Sin líder adulto disponible';
 const profile=leadershipProfile(world,chief);
 if(profile){const title=document.createElement('strong');title.textContent='Rango '+profile.rank+'/10 · Experiencia: '+profile.tenure+' ticks';
  const attrs=[['Liderazgo',profile.leadership],['Fuerza',profile.strength],['Inteligencia',profile.intelligence],['Carisma',profile.charisma],['Resistencia',profile.resistance]] as const;
  const rows=attrs.map(([name,value])=>{const row=document.createElement('label');row.className='chief-attribute';const label=document.createElement('span');label.textContent=name+' · '+value+'/100';const bar=document.createElement('progress');bar.max=100;bar.value=value;bar.setAttribute('aria-label',name);row.append(label,bar);return row;});
  const bonus=document.createElement('small');bonus.textContent='Consejo delegado: revisión cada '+leadershipInterval(world,chief)+' ticks.';chiefAttributes.replaceChildren(title,...rows,bonus);
 }else chiefAttributes.replaceChildren();
 chiefRename.hidden=!leader;focusChief.disabled=!leader;
 if(shownChiefId!==chief.id){shownChiefId=chief.id;chiefName.value=leader?.name??'';chiefMessage.textContent='';}
 chiefHistory.replaceChildren(...chief.history.slice(-5).reverse().map(term=>{const row=document.createElement('small');row.className='chief-term';row.textContent=term.name+' · '+(term.reason==='founder'?'Fundación':term.reason==='chosen'?'Elección':'Sucesión')+' · '+term.startTick+'–'+(term.endTick??'actualidad');return row;}));
 for(const m of avatars){m.chiefEmblem.visible=!!leader&&m.root.userData.villagerId===leader.id;m.chiefEmblem.position.y=m.helmet.visible?1.79:1.58;}
}
chiefRename.onsubmit=e=>{e.preventDefault();if(renameChief(world,chief,chiefName.value)){chiefName.value=currentChief(world,chief)!.name;chiefMessage.textContent='Nombre actualizado';hud();}else chiefMessage.textContent='Escribe un nombre válido de 2 a 32 caracteres.';};
focusChief.onclick=()=>{const leader=currentChief(world,chief);if(leader){selectVillager(leader.id);setFollowing(true);}};
appointChief.onclick=()=>{if(selectedId&&chooseChief(world,chief,selectedId)){reconcileResidenceBeds(spatial.buildings,spatial.beds,chief.id);chiefMessage.textContent='Líder elegido';hud();}};
function setFollowing(value:boolean){following=value;followButton.textContent=value?'Dejar de seguir':'Seguir con cámara';followButton.setAttribute('aria-pressed',String(value));}
function selectVillager(id:string|null){
 selectedId=id;setFollowing(false);if(id){armoryPickerId=null;editFeedback='';selectedBuildingId=null;if(placing)setPlacement(false);showManagement({kind:'villager'});}else if(managementView.kind==='villager'){setPanelOpen(false);}
 avatars.forEach(m=>{m.ring.visible=m.root.userData.villagerId===id;});
 labels.forEach(l=>{const active=l.id===id;l.row.classList.toggle('selected',active);l.name.setAttribute('aria-pressed',String(active));});
 updateDetail();
}
function selectBuilding(id:string){if(!spatial.buildings.some(b=>b.id===id))return;armoryPickerId=null;editFeedback='';selectVillager(null);selectedBuildingId=id;if(placing)setPlacement(false);showManagement({kind:'building'});syncBuildings();}
function selectFacility(panel:string){armoryPickerId=null;editFeedback='';selectVillager(null);selectedBuildingId=null;setFollowing(false);if(placing)setPlacement(false);showManagement({kind:'facility',panel});}
const socialStatus=document.querySelector<HTMLElement>('#social-status')!;
const detailJobLabel=document.createElement('label'),detailJob=document.createElement('select');detailJobLabel.textContent='Profesión';detailJob.setAttribute('aria-label','Profesión del habitante seleccionado');for(const job of jobs){const option=document.createElement('option');option.value=job;option.textContent=job;detailJob.append(option);}detailJobLabel.append(detailJob);detailStatus.after(detailJobLabel);detailJob.onchange=()=>{if(selectedId)assignJob(world,[selectedId],detailJob.value as Job);hud();};
const learningStatus=document.createElement('p'),enrollButton=document.createElement('button'),specialtyButton=document.createElement('button');enrollButton.type=specialtyButton.type='button';socialStatus.after(learningStatus,enrollButton,specialtyButton);
enrollButton.onclick=()=>{const v=world.villagers.find(v=>v.id===selectedId);if(v&&v.ageYears>=18&&v.job!=='maestro'&&spatial.lifecycle){v.enrolled=!v.enrolled;hud();}};specialtyButton.onclick=()=>{const v=world.villagers.find(v=>v.id===selectedId);if(v&&specialize(v,spatial.lifecycle))hud();};
const socialBonds=document.querySelector<HTMLElement>('#social-bonds')!;
function updateDetail(){
 const v=world.villagers.find(v=>v.id===selectedId);detail.hidden=!v;
 if(!v){portrait.clear();return;}
 emotionLabel.textContent='Expresión: '+expressionFor(v,spatial.agents.get(v.id)).emotion;portraitCanvas.setAttribute('aria-label','Retrato 3D de '+v.name);
 detailJob.value=v.job;detailJob.disabled=v.ageYears<18;
 const learning=spatial.lifecycle?.learning.get(v.id)??0;learningStatus.textContent='Formación: '+learning+'/100 · Especialidad: '+(v.specialty??'sin elegir')+' · Especialización a partir de '+SPECIALTY_THRESHOLD;enrollButton.hidden=!spatial.lifecycle||v.ageYears<18||v.job==='maestro'||learning>=SPECIALTY_THRESHOLD;enrollButton.textContent=v.enrolled?'Cancelar formación de adulto':'Inscribir en formación';specialtyButton.hidden=!canSpecialize(v,spatial.lifecycle);specialtyButton.textContent='Especializar en '+v.job+' (+1 por acción de trabajo)';
 const skill=spatial.archery?skillView(spatial.archery,v.id):null;
 archerySkill.hidden=!skill||(v.job!=='arquero'&&skill.xp===0);
 archerySkill.textContent=skill?'Arquería: nivel '+skill.level+'/9 · '+skill.xp+' XP'+(skill.level===9?' · Apto para pelear':' · En entrenamiento'):'';
 const mace=maceSkillLabel;
 const melee=spatial.mace?maceSkill(spatial.mace,v.id):null;
 mace.hidden=!melee||(v.job!=='guerrero de mazo'&&melee.xp===0);
 mace.textContent=melee?'Mazo: nivel '+melee.level+'/9 · '+melee.xp+' XP'+(melee.level===9?' · Apto para pelear':' · En entrenamiento'):'';
 const info=workerToolView(spatial.workshop,v);
 workerTools.textContent='Equipo: '+(spatial.workshop?.equipment.get(v.id)?.join(', ')||'ninguno')+(info.order&&!info.equipped?' · '+toolOrderView(info.order).label:'');
 requestButton.hidden=!info.canRequest;
 if(info.tool){const cost=recipes[info.tool];requestButton.textContent='Encargar '+info.tool+' · '+cost.madera+' madera / '+cost.piedra+' piedra';}
 for(const [button,tier] of [[copperToolButton,'cobre'],[bronzeToolButton,'bronce'],[ironToolButton,'hierro']] as const){const metal=workerToolView(spatial.workshop,v,tier,world);button.hidden=!metal.canRequest;if(metal.tool){const cost=recipes[metal.tool];button.textContent='Encargar '+metal.tool+' · '+cost.madera+' madera / '+cost[tier]+' '+tier;}}
 appointChief.hidden=!eligibleChief(v)||chief.id===v.id;
 const partner=world.villagers.find(p=>p.id===v.partnerId);
 const home=spatial.homes?homeOf(spatial.homes,v.id):undefined;
 const nursery=spatial.families?nurseryFor(spatial.families,v.id):undefined;
 const parents=v.parentIds.map(id=>world.villagers.find(p=>p.id===id)?.name??spatial.lifecycle?.deceased.get(id)?.person.name??id).join(' y ');
 socialStatus.textContent=(partner?'Pareja: '+partner.name:v.ageYears<18?'Etapa de crecimiento': 'Sin pareja · Cortejo tras '+COURTSHIP_ENCOUNTERS+' encuentros mutuos')+(home?' · Hogar: '+home.buildingId:partner?' · Esperando cabaña libre de nivel 2 o superior':'')+(nursery?' · Cuna: '+nursery.buildingId:'')+(parents?' · Padres: '+parents:'')+(spatial.lifecycle&&v.ageYears>=3?' · Aprendizaje: '+(spatial.lifecycle.learning.get(v.id)??0)+'/100':'');
 const bonds=[...(spatial.social?.bonds.values()??[])].filter(b=>b.ids.includes(v.id)).sort((a,b)=>Math.min(...b.affinity)-Math.min(...a.affinity));
 socialBonds.replaceChildren(...bonds.map(b=>{const other=world.villagers.find(p=>p.id===b.ids.find(id=>id!==v.id));const row=document.createElement('small');row.className='chief-term';row.textContent=(other?.name??'Habitante ausente')+' · '+(other&&spatial.social?romanceStage(world,spatial.social,v,other,spatial.lifecycle?.deceased)??bondStage(b):bondStage(b))+' · '+b.encounters+ ' encuentros · Afinidad mutua '+Math.min(...b.affinity)+'/100';return row;}));
 detailName.textContent=(chief.id===v.id?(v.sex==='mujer'?'Jefa · ':'Jefe · '):'')+v.name+' · '+v.ageYears+' años';
 detailStatus.textContent=v.sex+' · '+lifeStage(v.ageYears)+' · '+v.job+' · '+activityLabel(v)+' · Hambre '+v.hunger+' · Energía '+v.energy+(spatial.wellbeing&&v.ageYears>=3?' · Sed '+(v.thirst??0)+' · Salud '+(v.health??100):'')+(gatheringJob(v)?' · Pericia: '+(gatheringBatch(v)-2)+'/13 · '+gatheringBatch(v)+' unidades/vuelta':'')+' · Defensa: '+defensePower(v,spatial)+' · Arma: '+(equippedWeapon(spatial,v.id)??(spatial.arsenal?.pending.has(v.id)?'Pendiente de recoger':'Sin arma'))+' · Carga: '+quantity(v.inventory,'madera')+' madera / '+quantity(v.inventory,'piedra')+' piedra / '+quantity(v.inventory,'carne')+' carne / '+quantity(v.inventory,'fruta')+' fruta / '+quantity(v.inventory,'peces')+' peces';
}
function createPersonRow(v:Villager){
 const row=document.createElement('div');row.className='person';
 const name=document.createElement('button');name.type='button';name.className='person-name';name.textContent=v.name+' · '+v.ageYears+' años';name.setAttribute('aria-pressed','false');name.onclick=()=>selectVillager(v.id);
 const select=document.createElement('select');select.setAttribute('aria-label','Profesión de '+v.name);
 for(const job of jobs){const option=document.createElement('option');option.value=job;option.textContent=job;select.append(option);}
 select.value=v.job;select.disabled=v.ageYears<18;select.addEventListener('change',()=>{assignJob(world,[v.id],select.value as Job);select.value=v.job;updateDetail();syncWorkshop();});
 const status=document.createElement('small');row.append(name,select,status);people.append(row);
 return {id:v.id,row,name,status,select};
}
const labels=world.villagers.map(createPersonRow);
function removeAvatar(m:ReturnType<typeof createAvatar>){
 scene.remove(m.root);m.notice.material.dispose();
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();
 m.root.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const material of Array.isArray(o.material)?o.material:[o.material])materials.add(material);}});
 for(const g of geometries)g.dispose();for(const material of materials)material.dispose();
}
function syncPopulation(){
 const existing=new Map(avatars.map(m=>[m.root.userData.villagerId as string,m]));
 const rows=new Map(labels.map(row=>[row.id,row]));
 const nextAvatars:typeof avatars=[],nextRows:typeof labels=[];
 for(const v of world.villagers){
  const old=existing.get(v.id);existing.delete(v.id);
  const stage=lifeStage(v.ageYears);if(old&&old.stage!==stage)removeAvatar(old);
  const model=old&&old.stage===stage?old:createAvatar(v);model.ring.visible=v.id===selectedId;updateNotice(model.notice,resourceNotice(v,world,spatial)??socialDialogue(v,world,spatial));
  if(v.ageYears>=3)model.body.scale.setScalar(v.appearance.height/1.75);
  nextAvatars.push(model);
  const row=rows.get(v.id)??createPersonRow(v);rows.delete(v.id);row.select.value=v.job;nextRows.push(row);
 }
 for(const m of existing.values())removeAvatar(m);
 for(const row of rows.values())row.row.remove();
 if(selectedId&&!world.villagers.some(v=>v.id===selectedId))selectVillager(null);
 avatars.splice(0,avatars.length,...nextAvatars);labels.splice(0,labels.length,...nextRows);
}
followButton.onclick=()=>setFollowing(!following);
document.querySelector<HTMLButtonElement>('#clear-selection')!.onclick=()=>selectVillager(null);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const activePointers=new Set<number>();let tap:{id:number;x:number;y:number}|null=null;
renderer.domElement.addEventListener('pointerdown',e=>{
 activePointers.add(e.pointerId);
 tap=activePointers.size===1&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
});
renderer.domElement.addEventListener('pointermove',e=>{if(tap?.id===e.pointerId&&!isSelectionTap(e.clientX-tap.x,e.clientY-tap.y))tap=null;});
renderer.domElement.addEventListener('pointercancel',e=>{activePointers.delete(e.pointerId);tap=null;});
renderer.domElement.addEventListener('lostpointercapture',e=>{activePointers.delete(e.pointerId);if(tap?.id===e.pointerId)tap=null;});
renderer.domElement.addEventListener('pointerup',e=>{
 activePointers.delete(e.pointerId);const candidate=tap;tap=null;
 if(!candidate||candidate.id!==e.pointerId||!isSelectionTap(e.clientX-candidate.x,e.clientY-candidate.y))return;
 const rect=renderer.domElement.getBoundingClientRect();
 pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
 raycaster.setFromCamera(pointer,camera);
 if(placing){
  const hit=raycaster.intersectObject(ground,false)[0];
  if(hit){buildPoint=gridPoint(hit.point);refreshPreview();}
  return;
 }
 const facilities=[{root:depotModel.root,panel:'depot-panel'},{root:kitchenModel?.root,panel:'kitchen-panel'},{root:workshopModel?.root,panel:'workshop-panel'},{root:farmModel?.root,panel:'farm-panel'},{root:penModel?.root,panel:'pen-panel'},{root:archeryModel?.root,panel:'archery-panel'},{root:maceModel?.root,panel:'mace-panel'},{root:copperModel?.root,panel:'copper-panel'}];
 const roots:THREE.Object3D[]=[...avatars.map(m=>m.body),...[...hutModels.values(),...storageModels.values(),...corralModels.values(),...watchtowerModels.values(),...fortificationModels.values(),...nightclubModels.values(),...schoolModels.values(),...wellbeingModels.values(),...serviceModels.values()].map(m=>m.root)];
 for(const f of facilities)if(f.root){f.root.userData.managementPanel=f.panel;roots.push(f.root);}
 const hits=raycaster.intersectObjects(roots,true);
 for(const hit of hits){
  let node:THREE.Object3D|null=hit.object,visible=true,target:THREE.Object3D|null=null;
  while(node){if(!node.visible)visible=false;if(!target&&(node.userData.villagerId||node.userData.buildingId||node.userData.managementPanel))target=node;node=node.parent;}
  if(!visible||!target)continue;
  if(target.userData.villagerId){selectVillager(String(target.userData.villagerId));return;}
  if(target.userData.buildingId){selectBuilding(String(target.userData.buildingId));return;}
  if(target.userData.managementPanel){selectFacility(String(target.userData.managementPanel));return;}
 }
 selectVillager(null);selectedBuildingId=null;if(managementView.kind==='building'||managementView.kind==='facility')setPanelOpen(false);
});
let paused=false;const pause=document.querySelector<HTMLButtonElement>('#pause')!;pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Continuar':'Pausar';audio.setPaused(paused);};
function resize(){syncVegetation();const w=view.clientWidth,h=view.clientHeight;if(w<=0||h<=0)return;const settings=adaptiveSettings(w,devicePixelRatio,graphicsMode,adaptiveQuality.tier);if(renderer.getPixelRatio()!==settings.pixelRatio)renderer.setPixelRatio(settings.pixelRatio);renderer.shadowMap.enabled=settings.shadows;sun.castShadow=settings.shadows;if(sun.shadow.mapSize.x!==settings.shadowSize){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(settings.shadowSize,settings.shadowSize);sun.shadow.needsUpdate=true;}renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(view);resize();
enableModelShadows(scene);if(ground instanceof THREE.Mesh)ground.castShadow=false;syncVegetation();
const stats=document.querySelector<HTMLElement>('#stats')!;
const saveSlot=document.querySelector<HTMLSelectElement>('#save-slot')!;
const saveButton=document.querySelector<HTMLButtonElement>('#save-game')!;
const loadButton=document.querySelector<HTMLButtonElement>('#load-game')!;
const deleteButton=document.querySelector<HTMLButtonElement>('#delete-save')!;
const saveStatus=document.querySelector<HTMLElement>('#save-status')!;
const activeSave=document.querySelector<HTMLElement>('#active-save')!;
let summaries:SaveSummary[]=[],slotsKnown=false,saveBusy=false;
const importButton=document.querySelector<HTMLButtonElement>('#import-backup')!;
const backupFile=document.querySelector<HTMLInputElement>('#backup-file')!;
const autosave=new AutosaveController();let autoPreference=true;
const autoToggle=document.querySelector<HTMLInputElement>('#autosave-toggle')!;
const autoStatus=document.querySelector<HTMLElement>('#autosave-status')!;
if(activeSummary)autosave.arm(activeSummary);
let lastAutoAttempt=activeSummary?.tick??world.tick;
function saveControls(){
 const chosen=saveSlot.value,exists=summaries.some(s=>s.slot===chosen);
 activeSave.textContent='Partida actual: '+activeSlot;
 autoToggle.disabled=saveBusy||!activeSummary||!!startupError||!slotsKnown;autoToggle.checked=autosave.active;
 saveButton.disabled=saveBusy||!repository||!slotsKnown||!!startupError;
 loadButton.disabled=saveBusy||!repository||!slotsKnown;
 deleteButton.disabled=saveBusy||!repository||!slotsKnown||!exists;
 importButton.disabled=saveBusy||!repository||!slotsKnown||exists||!validSlot(chosen);
 loadButton.textContent=exists?'Cargar partida':'Iniciar partida nueva';
}
function updateSlotOptions(selected=activeSlot){
 saveSlot.replaceChildren(...SAVE_SLOTS.map(slot=>{const record=summaries.find(s=>s.slot===slot),option=document.createElement('option');option.value=slot;option.textContent='Partida '+slot+(record?' · Tiempo '+record.tick+' · '+record.population+' habitantes':' · Vacía');return option;}));
 saveSlot.value=selected;saveControls();
}
async function refreshSaveSlots(){
 if(!repository)return;
 const selected=saveSlot.value||activeSlot;
 try{summaries=await repository.list();slotsKnown=true;}catch(error){slotsKnown=false;saveStatus.textContent='No se pudieron consultar los guardados: '+String(error);}
 updateSlotOptions(selected);
}
saveStatus.textContent=startupError?startupError+'. Se ha abierto una partida temporal sin sobrescribir el guardado. Elige otra ranura o elimina explícitamente el guardado dañado.':startupMessage;
updateSlotOptions();
saveSlot.onchange=saveControls;
saveButton.onclick=async()=>{
 const slot=saveSlot.value;if(!repository||saveBusy||!slotsKnown||startupError||!validSlot(slot))return;
 if(slot!==activeSlot&&summaries.some(s=>s.slot===slot)&&!confirm('¿Sobrescribir la partida '+slot+' con el mundo actual?'))return;
 saveBusy=true;saveControls();
 try{const snapshot=captureSnapshot(world,spatial,chief);const saved=await repository.save(slot,snapshot);
  activeSlot=slot;activeSummary=saved;lastAutoAttempt=saved.tick;if(autoPreference)autosave.arm(saved);else autosave.disarm();autoStatus.textContent=autoPreference?'Autoguardado activado.':'Autoguardado desactivado.';summaries=summaries.filter(s=>s.slot!==slot).concat(saved);
  const url=new URL(location.href);url.searchParams.set('partida',slot);history.replaceState(null,'',url);
  saveStatus.textContent='Partida '+slot+' guardada correctamente · Tiempo '+saved.tick+'.';
 }catch(error){saveStatus.textContent='No se pudo completar el guardado: '+String(error);}
 finally{saveBusy=false;updateSlotOptions(slot);}
};
loadButton.onclick=()=>{
 const slot=saveSlot.value;if(saveBusy||!slotsKnown||!validSlot(slot))return;
 if(!confirm('¿Abrir la partida '+slot+'? Los cambios no guardados del mundo actual se perderán.'))return;
 const url=new URL(location.href);url.searchParams.set('partida',slot);
 if(url.href===location.href)location.reload();else location.assign(url);
};
deleteButton.onclick=async()=>{
 const slot=saveSlot.value;if(!repository||saveBusy||!slotsKnown||!validSlot(slot)||!summaries.some(s=>s.slot===slot))return;
 if(!confirm('¿Eliminar definitivamente el guardado local '+slot+'?'))return;
 saveBusy=true;saveControls();
 try{await repository.delete(slot);summaries=summaries.filter(s=>s.slot!==slot);if(slot===activeSlot){startupError='';activeSummary=null;autosave.disarm();autoStatus.textContent='Autoguardado detenido: la ranura fue eliminada.';}saveStatus.textContent='Guardado '+slot+' eliminado. El mundo actual permanece abierto.';}
 catch(error){saveStatus.textContent='No se pudo eliminar: '+String(error);}
 finally{saveBusy=false;updateSlotOptions(slot);}
};
autoToggle.onchange=()=>{autoPreference=autoToggle.checked;if(autoPreference&&activeSummary){autosave.arm(activeSummary);lastAutoAttempt=world.tick;}else autosave.disarm();autoStatus.textContent=autosave.active?'Autoguardado activado.':'Autoguardado desactivado.';saveControls();};
autoStatus.textContent=autosave.active?'Autoguardado activado.':'Guarda una partida para activar el autoguardado.';
async function maybeAutosave(){
 if(!repository||saveBusy||!slotsKnown||startupError||!autosave.active||world.tick-lastAutoAttempt<AUTOSAVE_TICKS)return;
 lastAutoAttempt=world.tick;saveBusy=true;saveControls();
 try{const result=await autosave.run(repository,activeSlot,world.tick,()=>captureSnapshot(world,spatial,chief));
  if(result.kind==='saved'){activeSummary=result.summary;summaries=summaries.filter(s=>s.slot!==activeSlot).concat(result.summary);autoStatus.textContent='Autoguardado confirmado · Tiempo '+result.summary.tick+'.';}
  if(result.kind==='conflict'){activeSummary=null;autoPreference=false;autoStatus.textContent='Otra sesión modificó o eliminó la partida. Autoguardado detenido; carga la última versión o guarda manualmente.';await refreshSaveSlots();}
 }catch(error){autosave.disarm();autoPreference=false;autoStatus.textContent='Autoguardado detenido: '+String(error)+'. El guardado anterior no se reemplazó si la transacción falló.';}
 finally{saveBusy=false;updateSlotOptions(saveSlot.value||activeSlot);}
}
document.querySelector<HTMLButtonElement>('#export-backup')!.onclick=()=>{
 try{const text=exportBackup(captureSnapshot(world,spatial,chief));const blob=new Blob([text],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='primal-tribe-partida-'+activeSlot+'-tick-'+world.tick+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);saveStatus.textContent='Exportación solicitada · Tiempo '+world.tick+'. Conserva el archivo JSON para recuperar la partida.';}
 catch(error){saveStatus.textContent='No se pudo exportar: '+String(error);}
};
async function recoverCloudLocally(slot:string,snapshot:ReturnType<typeof captureSnapshot>){
 if(!repository||saveBusy||!slotsKnown||!validSlot(slot))throw new Error('Almacenamiento local ocupado o no disponible.');
 saveBusy=true;saveControls();
 try{
  restoreSnapshot(snapshot);
  const saved=await repository.saveIfEmpty(slot,snapshot);
  if(!saved){await refreshSaveSlots();return false;}
  summaries=summaries.filter(s=>s.slot!==slot).concat(saved);
  saveStatus.textContent='Copia de nube recuperada en la partida '+slot+'. Cárgala para abrirla.';
  return true;
 }finally{saveBusy=false;updateSlotOptions(slot);}
}
let importSlot:string|null=null;
importButton.onclick=()=>{const slot=saveSlot.value;if(importButton.disabled||!validSlot(slot))return;importSlot=slot;backupFile.value='';backupFile.click();};
backupFile.onchange=async()=>{
 const file=backupFile.files?.[0],slot=importSlot;importSlot=null;
 if(!file||!slot||!repository||saveBusy||!slotsKnown||summaries.some(s=>s.slot===slot))return;
 if(file.size>MAX_BACKUP_BYTES){saveStatus.textContent='La copia supera el límite de 2 MB.';return;}
 saveBusy=true;saveControls();
 try{
  const snapshot=importBackup(await file.text());
  // Verify that the local engine can reconstruct navigation before committing.
  restoreSnapshot(snapshot);
  if(!confirm('¿Recuperar '+snapshot.world.villagers.length+' habitantes, tiempo '+snapshot.world.tick+', en la ranura vacía '+slot+'? El mundo actual no cambiará.'))return;
  const saved=await repository.saveIfEmpty(slot,snapshot);
  if(!saved){saveStatus.textContent='La ranura ya está ocupada. No se sobrescribió ninguna partida.';await refreshSaveSlots();return;}
  summaries=summaries.filter(s=>s.slot!==slot).concat(saved);
  saveStatus.textContent='Copia recuperada en la partida '+slot+'. Usa Cargar partida para abrirla.';
 }catch(error){saveStatus.textContent='No se pudo recuperar la copia: '+(error instanceof Error?error.message:'archivo inválido');}
 finally{saveBusy=false;backupFile.value='';updateSlotOptions(slot);}
};
void refreshSaveSlots();
const genealogyPanel=document.querySelector<HTMLElement>('#genealogy-panel')!;
const genealogySelect=document.querySelector<HTMLSelectElement>('#genealogy-person')!;
const genealogyStatus=document.querySelector<HTMLElement>('#genealogy-status')!;
const genealogyFocus=document.querySelector<HTMLButtonElement>('#genealogy-focus')!;
const genealogyTree=document.querySelector<HTMLElement>('#genealogy-tree')!;
let genealogyId:string|null=null,genealogyOptionsKey='',genealogyTreeKey='';
function showGenealogy(id:string){genealogyId=id;syncGenealogy();}
document.querySelector<HTMLButtonElement>('#view-family')!.onclick=()=>{if(selectedId){showGenealogy(selectedId);showManagement({kind:'category',id:'family'});genealogyPanel.scrollIntoView({block:'nearest'});}};
genealogySelect.onchange=()=>showGenealogy(genealogySelect.value);
genealogyFocus.onclick=()=>{if(genealogyId&&world.villagers.some(v=>v.id===genealogyId)){selectVillager(genealogyId);setFollowing(true);}};
function relativeLabel(p:Relative){return p.name+(p.ageYears===null?'':' · '+p.ageYears+' años')+' · '+(p.status==='alive'?'Vive':p.status==='deceased'?'Falleció':'Registro desconocido');}
function syncGenealogy(){
 const history=spatial.lifecycle?.deceased,people=peopleIndex(world,history),all=[...people.values()];
 if(!genealogyId||!people.has(genealogyId))genealogyId=all[0]?.id??null;
 const key=JSON.stringify(all.map(p=>[p.id,p.name,history?.has(p.id)??false]));
 if(key!==genealogyOptionsKey){genealogyOptionsKey=key;genealogySelect.replaceChildren(...all.map(p=>{const option=document.createElement('option');option.value=p.id;option.textContent=p.name+(history?.has(p.id)?' (fallecido)':'');return option;}));}
 genealogySelect.disabled=!all.length;genealogySelect.value=genealogyId??'';
 const tree=genealogyId?familyTree(world,genealogyId,history):null;
 genealogyFocus.disabled=tree?.person.status!=='alive';
 genealogyStatus.textContent=tree?relativeLabel(tree.person):'Sin registros familiares';
 const signature=JSON.stringify(tree);if(signature===genealogyTreeKey)return;genealogyTreeKey=signature;
 genealogyTree.replaceChildren();if(!tree)return;
 function group(title:string,relatives:Relative[]){
  if(!relatives.length)return;
  const section=document.createElement('div');section.className='family-branch';
  const heading=document.createElement('strong');heading.textContent=title;section.append(heading);
  for(const p of relatives){const button=document.createElement('button');button.type='button';button.className='family-relative';button.disabled=p.status==='unknown';button.textContent=relativeLabel(p);button.onclick=()=>showGenealogy(p.id);section.append(button);}
  genealogyTree.append(section);
 }
 for(const [depth,title] of [[3,'Bisabuelos'],[2,'Abuelos'],[1,'Padres']] as const)group(title,tree.ancestors.filter(r=>r.depth===depth));
 group('Persona consultada',[tree.person]);if(tree.partner)group('Pareja registrada',[tree.partner]);
 group('Hermanos y medio hermanos',tree.siblings);
 for(const [depth,title] of [[1,'Hijos'],[2,'Nietos'],[3,'Bisnietos']] as const)group(title,tree.descendants.filter(r=>r.depth===depth));
 if(!tree.ancestors.length&&!tree.descendants.length&&!tree.siblings.length&&!tree.partner){const note=document.createElement('small');note.textContent='No hay familiares registrados todavía.';genealogyTree.append(note);}
}
const lifeSummary=document.querySelector<HTMLElement>('#life-summary')!;
const lifeHistory=document.querySelector<HTMLElement>('#life-history')!;
let historyCount=-1;
function syncLife(){
 const counts=['bebé','niño','adolescente','adulto','anciano'].map(stage=>world.villagers.filter(v=>lifeStage(v.ageYears)===stage).length);
 lifeSummary.textContent='Bebés: '+counts[0]+' · Niños: '+counts[1]+' · Adolescentes: '+counts[2]+' · Adultos: '+counts[3]+' · Ancianos: '+counts[4]+' · Fallecidos: '+(spatial.lifecycle?.deceased.size??0);
 if(historyCount!==(spatial.lifecycle?.deceased.size??0)){historyCount=spatial.lifecycle?.deceased.size??0;lifeHistory.replaceChildren(...[...(spatial.lifecycle?.deceased.values()??[])].slice(-10).reverse().map(record=>{const row=document.createElement('small');row.className='chief-term';row.textContent=record.person.name+' · '+record.person.ageYears+' años · Fallecimiento natural · Tiempo '+record.tick;return row;}));}
}
const refreshTechnology=mountTechnologyPanel(management,world,spatial.depot.inventory,()=>hud());
const copperPanel=document.createElement('section');copperPanel.id='copper-panel';copperPanel.innerHTML='<h2>Metalurgia del cobre</h2><p>Asigna mineros para extraer mineral y fundidores para convertir 2 minerales y 1 madera en 1 cobre en tres acciones de trabajo.</p><button type="button" id="enable-copper">Instalar veta y horno</button><p id="copper-status" role="status"></p><button type="button" id="enable-tin" hidden>Localizar veta de estaño</button><button type="button" id="enable-iron" hidden>Localizar veta de hierro</button><label for="metal-mode">Producción del horno</label><select id="metal-mode" hidden><option value="cobre">Cobre</option><option value="bronce">Bronce</option><option value="hierro">Hierro</option></select><p id="bronze-status" role="status"></p><p id="iron-status" role="status"></p>';management.insertBefore(copperPanel,management.querySelector('#chief-panel'));
const copperButton=copperPanel.querySelector<HTMLButtonElement>('#enable-copper')!,copperStatus=copperPanel.querySelector<HTMLElement>('#copper-status')!;let copperModel:ReturnType<typeof createCopperModel>|undefined;
const tinButton=copperPanel.querySelector<HTMLButtonElement>('#enable-tin')!,metalMode=copperPanel.querySelector<HTMLSelectElement>('#metal-mode')!,bronzeStatus=copperPanel.querySelector<HTMLElement>('#bronze-status')!,ironButton=copperPanel.querySelector<HTMLButtonElement>('#enable-iron')!,ironStatus=copperPanel.querySelector<HTMLElement>('#iron-status')!;
tinButton.onclick=()=>{if(!enableTin(world,spatial)){bronzeStatus.textContent='No hay una celda libre alcanzable.';return;}hud();};ironButton.onclick=()=>{if(!enableIron(world,spatial)){ironStatus.textContent='No hay una celda libre alcanzable.';return;}hud();};metalMode.onchange=()=>{const c=spatial.copper;if(c){setMetalMode(c,metalMode.value as MetalMode);hud();}};
copperButton.onclick=()=>{if(!enableCopper(world,spatial)){copperStatus.textContent='No hay dos puntos libres y alcanzables en territorio propio.';return;}hud();};
function syncCopper(){copperPanel.hidden=!hasTechnology(world,'metalurgia');const c=spatial.copper;copperButton.hidden=!!c;tinButton.hidden=!c||!hasTechnology(world,'bronce')||!!c.tin;ironButton.hidden=!c||!hasTechnology(world,'hierro')||!!c.iron;metalMode.hidden=!c?.tin&&!c?.iron;if(!c)return;metalMode.disabled=metalBusy(c);metalMode.options[1]!.disabled=!c.tin;metalMode.options[2]!.disabled=!c.iron;metalMode.value=c.mode??'cobre';ironStatus.textContent=c.iron?'Veta de hierro: '+c.iron.remaining+'/40 · Mineral: '+quantity(spatial.depot.inventory,'mineral de hierro')+' · Hierro: '+quantity(spatial.depot.inventory,'hierro')+' · Fundición: '+(c.ironProgress??0)+'/5 · Receta: 2 minerales de hierro + 2 madera':'';bronzeStatus.textContent=c.tin?'Modo: '+(c.mode??'cobre')+' · Estaño en veta: '+c.tin.remaining+'/32 · Estaño: '+quantity(spatial.depot.inventory,'estaño')+' · Bronce: '+quantity(spatial.depot.inventory,'bronce')+' · Aleación: '+(c.bronzeProgress??0)+'/4 · Receta: 1 cobre + 1 estaño + 1 madera':'';if(!copperModel){copperModel=createCopperModel(c);scene.add(copperModel.root);enableModelShadows(copperModel.root);}updateCopperModel(copperModel,c);copperStatus.textContent='Veta: '+c.remaining+'/48 · Mineral en almacén: '+quantity(spatial.depot.inventory,'minerales')+' · Cobre: '+quantity(spatial.depot.inventory,'cobre')+' · Fundición: '+c.progress+'/3';}
const refreshCouncil=mountCouncilPanel(management,world,spatial,chief,()=>hud());
const overview=document.createElement('section');overview.id='overview-panel';overview.innerHTML='<h2>Estado de la tribu</h2><p data-overview></p><p>Selecciona una categoría en Menú, o toca directamente un habitante o construcción.</p>';management.prepend(overview);
const overviewStatus=overview.querySelector<HTMLElement>('[data-overview]')!;
const dashboard=mountDashboard(overview,world,spatial,id=>openCategory(id),()=>hud());
const depotPanel=document.createElement('section');depotPanel.id='depot-panel';depotPanel.innerHTML='<h2>Depósito comunal</h2><p data-depot-stock></p><h3>Armas y equipo de pesca</h3><p data-weapon-stock></p><label>Equipo<select data-weapon-choice></select></label><label>Habitante sin equipo<select data-weapon-person></select></label><button type="button" data-weapon-assign>Asignar equipo</button><p data-weapon-message role="status"></p>';management.append(depotPanel);const depotStock=depotPanel.querySelector<HTMLElement>('[data-depot-stock]')!,weaponStock=depotPanel.querySelector<HTMLElement>('[data-weapon-stock]')!,weaponChoice=depotPanel.querySelector<HTMLSelectElement>('[data-weapon-choice]')!,weaponPerson=depotPanel.querySelector<HTMLSelectElement>('[data-weapon-person]')!,weaponAssign=depotPanel.querySelector<HTMLButtonElement>('[data-weapon-assign]')!,weaponMessage=depotPanel.querySelector<HTMLElement>('[data-weapon-message]')!;
let weaponPanelKey='';function syncWeaponStock(){const a=spatial.arsenal!;const available=weapons.filter(weapon=>(a.stock.get(weapon)??0)>0),people=world.villagers.filter(v=>v.ageYears>=18&&!a.equipment.has(v.id)&&!a.pending.has(v.id));const key=JSON.stringify([available.map(w=>[w,a.stock.get(w)]),people.map(v=>[v.id,v.name,v.job])]);if(key===weaponPanelKey)return;weaponPanelKey=key;const oldWeapon=weaponChoice.value,oldPerson=weaponPerson.value;weaponStock.textContent=available.length?available.map(w=>w+': '+a.stock.get(w)).join(' · '):'Sin armas disponibles. Construye una armería y asigna un armero.';weaponChoice.replaceChildren(...available.map(w=>{const o=document.createElement('option');o.value=w;o.textContent=w+' ('+a.stock.get(w)+')';return o;}));weaponPerson.replaceChildren(...people.map(v=>{const o=document.createElement('option');o.value=v.id;o.textContent=v.name+' · '+v.job;return o;}));if(available.includes(oldWeapon as Weapon))weaponChoice.value=oldWeapon;if(people.some(v=>v.id===oldPerson))weaponPerson.value=oldPerson;weaponAssign.disabled=!available.length||!people.length;}
weaponAssign.onclick=()=>{const v=world.villagers.find(v=>v.id===weaponPerson.value);if(v&&assignWeapon(spatial.arsenal!,v,weaponChoice.value as Weapon)){weaponMessage.textContent=v.name+' irá al almacén para recoger su equipo.';hud();}else weaponMessage.textContent='No se pudo asignar; revisa disponibilidad.';};
for(const child of [...management.children])if(!child.id)child.remove();
function openCategory(id:ManagementCategory){armoryPickerId=null;editFeedback='';if(placing&&id!=='construction')setPlacement(false);selectVillager(null);selectedBuildingId=null;showManagement({kind:'category',id});hud();}
const managementUI=mountManagement(management,toggleManagement,openCategory,()=>{armoryPickerId=null;editFeedback='';if(placing)setPlacement(false);selectVillager(null);selectedBuildingId=null;setPanelOpen(false);});
function syncManagementSummary(){dashboard.update();syncWeaponStock();overviewStatus.textContent='Habitantes: '+world.villagers.length+' · Alimento: '+world.food+' · Construcciones: '+spatial.buildings.length+' · Tiempo: '+world.tick;depotStock.textContent='Existencias '+usedCapacity(spatial.depot.inventory)+' · Sin límite'+' · '+Object.entries(spatial.depot.inventory.items).map(([r,n])=>r+': '+n).join(' · ');}
function hud(){syncKitchenModel();syncManagementSummary();syncWellbeing();refreshTechnology();syncCopper();refreshCouncil();syncFishing();syncFruit();syncPopulation();syncLife();syncGenealogy();const k=spatial.kitchen;kitchenStatus.textContent=k?(k.buildingId?'Cocina construida':'Cocina al aire libre')+' · Comida preparada: '+world.food+'/'+k.capacity+' · Asientos reservados: '+k.reservations.size+'/'+k.seats.length+' · '+(k.service?.phase==='serving'?'Sirviendo lote':'Preparando lote')+(world.food>k.capacity?' · Consumiendo excedente de la partida anterior':'')+' · Platos en servicio: '+((k.service?.carrying.size??0)+(k.service?.served.size??0))+' · Cocineros: '+world.villagers.filter(v=>v.job==='cocinero'&&v.ageYears>=18).length:'Construye una cocina y asigna un cocinero';kitchenStock.textContent='Carne cruda: '+quantity(spatial.depot.inventory,'carne')+' · Fruta: '+quantity(spatial.depot.inventory,'fruta')+' · Peces: '+quantity(spatial.depot.inventory,'peces')+' · Reservas del río: '+(spatial.fishing?.sites.reduce((n,s)=>n+s.stock,0)??0);stats.textContent='Habitantes: '+world.villagers.length+' · Comida: '+world.food+' · Crudos: '+rawFood(spatial.depot.inventory)+' · Tiempo: '+world.tick;world.villagers.forEach((v,i)=>{labels[i]!.select.disabled=v.ageYears<18;labels[i]!.select.value=v.job;labels[i]!.name.textContent=(chief.id===v.id?'Líder · ':'')+v.name+' · '+v.ageYears+' años';labels[i]!.status.textContent=activityLabel(v)+' · Hambre '+v.hunger+' · Energía '+v.energy+(spatial.wellbeing&&v.ageYears>=3?' · Sed '+(v.thirst??0)+' · Salud '+(v.health??100):'')+(gatheringJob(v)?' · Carga por vuelta '+gatheringBatch(v)+'/15':'')+' · Trabajo '+v.work;});updateDetail();syncBuildings();syncWorkshop();syncArchery();syncMace();syncFauna();syncFarm();syncPen();syncChief();syncTerritory();}hud();
let last=performance.now(),acc=0,elapsed=0,frameSample=createFrameSample();
const lastPose=new WeakMap<THREE.Object3D,number>();
let resetFrameClock=false,lastAudioUpdate=-Infinity;document.addEventListener('visibilitychange',()=>{resetFrameClock=true;frameSample=createFrameSample();if(document.hidden)audio.setPaused(true);lastAudioUpdate=-Infinity;});
renderer.setAnimationLoop(now=>{if(document.hidden){last=now;return;}const rawDelta=resetFrameClock?0:Math.max(0,(now-last)/1000);resetFrameClock=false;const delta=Math.min(rawDelta,.25);last=now;let tickMs=0,tickCount=0;if(!paused){acc+=delta;elapsed+=delta;while(acc>=1){const before=spatial.territory?.history.length;const tickStart=performance.now();stepSpatial(world,spatial,chief,true);reconcileChief(world,chief);tickMs+=performance.now()-tickStart;tickCount++;if(before!==spatial.territory?.history.length)offeringMessage.textContent='Ceremonia completada. Nuevo territorio disponible.';acc-=1;hud();void maybeAutosave();}avatars.forEach((m,i)=>{
 const v=world.villagers[i]!,g=m.root,a=spatial.agents.get(v.id)!;
 const p=displayPosition(a,acc);
 const selected=v.id===selectedId,distance=Math.hypot(p.x-controls.target.x,p.z-controls.target.z),interval=animationInterval(distance,graphicsMode,adaptiveQuality.tier,selected,world.villagers.length);
 // Always refresh full poses at simulation boundaries and for selected/near avatars.
 if(!shouldAnimate(now,lastPose.get(g)??-Infinity,interval,tickCount>0))return;lastPose.set(g,now);
 if(v.ageYears<3){const nursery=spatial.families?nurseryFor(spatial.families,v.id):undefined,b=spatial.buildings.find(b=>b.id===nursery?.buildingId);g.position.set(p.x,terrainHeight(b?.center.x??p.x,b?.center.z??p.z)+(b?.level===undefined?0:.48),p.z);g.rotation.y=(b?.rotation??0)*Math.PI/2;return;}
 const dx=a.position.x-a.previous.x,dz=a.position.z-a.previous.z;
 const moving=dx!==0||dz!==0;
 const familyRest=v.activity==='dormir'&&a.executing&&!moving?familySleeping(spatial.homes,spatial.buildings,v.id,a.position):null;
 const sleeping=v.activity==='dormir'&&a.executing&&!moving?lodgingSleeping(spatial.buildings,spatial.beds,v.id,a.position):null;
 g.position.set(p.x,terrainHeight(p.x,p.z),p.z);
 if(moving)g.rotation.y=Math.atan2(dx,dz);
 else if(a.executing&&v.activity==='comer')g.rotation.y=spatial.kitchen?.buildingId?Math.atan2(spatial.kitchen.hearth.x-p.x,spatial.kitchen.hearth.z-p.z):Math.atan2(-p.x,-p.z);
 const ritual=spatial.territory?.ritual,carried=ritual?.chiefId===v.id?ritual.carried:null;
 const wood=quantity(v.inventory,'madera')+(carried?.madera??0),stone=quantity(v.inventory,'piedra')+(carried?.piedra??0);const meat=quantity(v.inventory,'carne')+quantity(v.inventory,'peces'),fruit=quantity(v.inventory,'fruta')+(carried?.fruta??0);const water=quantity(v.inventory,'agua');const mineral=quantity(v.inventory,'minerales')+quantity(v.inventory,'estaño')+quantity(v.inventory,'mineral de hierro'),copper=quantity(v.inventory,'cobre')+quantity(v.inventory,'bronce')+quantity(v.inventory,'hierro');m.metalCargo.visible=mineral+copper>0;m.cargo.visible=wood+stone+meat+fruit+water+mineral+copper>0;m.waterCargo.visible=water>0;m.meatCargo.visible=meat>0;m.fruitCargo.visible=fruit>0;m.woodCargo.visible=wood>0;m.stoneCargo.visible=stone>0;m.stoneCargo.position.x=wood>0?.23:0;
 const action=kitchenAction(spatial.kitchen,v,a,moving);
 if(action==='dining'||action==='waiting')g.rotation.y=spatial.kitchen?.buildingId?Math.atan2(spatial.kitchen.hearth.x-p.x,spatial.kitchen.hearth.z-p.z):diningYaw(a.position);
 if(action==='cooking')g.rotation.y=Math.PI;
 animateVillager(m,a.executing?v:{...v,activity:'descansar'},moving,elapsed+i*.25,a.chiefLeisure&&!moving?'waiting':action,expressionFor(v,a));
 if(a.chiefLeisure&&!moving){
  const residence=spatial.buildings.find(b=>b.kind==='casa del jefe');
  if(residence){g.rotation.y=residence.rotation*Math.PI/2;
   if(a.chiefLeisure==='rocking')m.body.rotation.x=.09*Math.sin(elapsed*2.2);
   if(a.chiefLeisure==='hammock'){m.body.rotation.x=Math.PI/2;m.body.rotation.z=.10*Math.sin(elapsed*1.7);m.body.position.y=.29;m.leftLeg.rotation.x=0;m.rightLeg.rotation.x=0;m.leftKnee.rotation.x=.12;m.rightKnee.rotation.x=.12;}
   if(a.chiefLeisure==='pool'){m.body.position.y=-.26;m.rightArm.rotation.x=-1.1;}
   if(a.chiefLeisure==='fire')g.rotation.y+=Math.PI;
  }
 }
 const elderlyWalk=v.ageYears>=60&&moving&&v.activity==='descansar'&&!a.infantCare&&!a.socialAction&&spatial.territory?.ritual?.chiefId!==v.id;
 m.staff.visible=elderlyWalk;
 if(a.patrolAction==='watching'&&a.executing&&!moving){g.rotation.y+=Math.sin(acc*Math.PI*2)*.035;m.leftArm.rotation.x=-.12;m.rightArm.rotation.x=-.25;const incident=spatial.raids?.active;if(incident&&defensePower(v,spatial)>0){g.rotation.y=Math.atan2(incident.position.x-p.x,incident.position.z-p.z);m.leftArm.rotation.x=-.5;m.rightArm.rotation.x=-.8+.25*Math.sin(elapsed*4);}}
 if(elderlyWalk){m.body.rotation.x=.12;m.rightArm.rotation.x=-.3+Math.sin(elapsed*4)*.12;}
 const tool=carriedTool(spatial.workshop,v);
 for(const item of m.toolModels)item.model3d.visible=item.tool===tool;
 m.helmet.visible=v.job==='constructor';m.chiefEmblem.position.y=m.helmet.visible?1.79:1.58;
 const building=spatial.buildings.find(b=>b.id===a.buildTarget);
 const working=!!building&&v.job==='constructor'&&a.buildAction==='work'&&a.executing&&!moving;
 m.buildMallet.visible=working;
 if(working&&building){g.rotation.y=Math.atan2(building.center.x-p.x,building.center.z-p.z);m.body.rotation.x=.15;m.leftArm.rotation.x=-.55;m.rightArm.rotation.x=-.85+Math.sin(elapsed*10)*.55;}
 const crafting=isCrafting(v,a,moving)||a.weaponAction==='forge'&&a.executing&&!moving;m.craftHammer.visible=crafting;
 if(crafting){g.rotation.y=Math.PI;m.rightArm.rotation.x=-.85+Math.sin(elapsed*8)*.5;m.leftArm.rotation.x=-.6;}
 const practice=practiceView(spatial.archery,v,a,moving);m.bow.visible=practice?.action==='shoot';
 if(practice){const pose=practicePose(practice.action,acc);g.rotation.y=practice.yaw;m.leftArm.rotation.x=pose.leftArm;m.rightArm.rotation.x=pose.rightArm;m.body.rotation.x=pose.tilt;}
 const melee=maceView(spatial.mace,v,a,moving);m.mace.visible=melee?.action==='practice';
 if(melee){const pose=macePose(melee.action,acc);g.rotation.y=melee.yaw;m.leftArm.rotation.x=pose.leftArm;m.rightArm.rotation.x=pose.rightArm;m.body.rotation.x=pose.tilt;}
 const weapon=equippedWeapon(spatial,v.id),defending=!!spatial.raids?.active&&a.patrolAction==='watching'&&defensePower(v,spatial)>0,holding=!moving&&a.executing&&(a.huntAction==='capture'||a.fishingAction==='catch'||defending);const transportWeapon=spatial.arsenal?.order?.carrier===v.id?spatial.arsenal.order.weapon:undefined;
 for(const item of m.weaponModels){item.back.visible=v.ageYears>=18&&(item.weapon===weapon&&!holding||item.weapon===transportWeapon);item.hand.visible=v.ageYears>=18&&item.weapon===weapon&&holding;item.hand.position.z=.11+(holding&&a.huntAction==='capture'&&weapon?.startsWith('lanza')?Math.sin(acc*Math.PI)*1.2:0);}
 m.pipe.visible=a.chiefLeisure==='pool'&&!moving&&v.id===chief.id;
 const hunt=huntView(v,a,moving);
 if(hunt){m.body.rotation.x=hunt==='collect'?.30:.12;m.leftArm.rotation.x=-.65;m.rightArm.rotation.x=weapon?.startsWith('mazo')&&hunt==='capture'?-1.5+Math.sin(acc*Math.PI)*1.1:weapon?.startsWith('lanza')&&hunt==='capture'?-1.8+Math.sin(acc*Math.PI)*1.2:-.8+Math.sin(acc*Math.PI)*.25;const prey=spatial.fauna?.animals.find(animal=>animal.owner===v.id);if(prey)g.rotation.y=Math.atan2(prey.position.x-p.x,prey.position.z-p.z);}
 if(v.job==='recolector'&&a.fruitAction==='gather'&&a.executing&&!moving){m.body.rotation.x=.15;m.rightArm.rotation.x=-.8+Math.sin(acc*Math.PI)*.35;m.leftArm.rotation.x=-.6;}
 if(v.job==='pescador'&&a.fishingAction==='catch'&&a.executing&&!moving){g.rotation.y=Math.atan2(riverCenter(p.z)-p.x,0);m.body.rotation.x=.18;m.leftArm.rotation.x=-.85;m.rightArm.rotation.x=-1.0+Math.sin(acc*Math.PI)*.25;}
 const farming=farmView(v,a,moving);
 if(farming){m.body.rotation.x=farming==='store'?.12:.26;m.leftArm.rotation.x=-.65;m.rightArm.rotation.x=-.9+Math.sin(acc*Math.PI)*.3;}
 const taming=tameView(v,a,moving);
 if(taming==='feed'||careView(v,a,moving)==='feed'){m.body.rotation.x=.28;m.leftArm.rotation.x=-.9;m.rightArm.rotation.x=-.8+Math.sin(acc*Math.PI)*.25;}
 if(a.ritualAction==='ceremony'&&a.executing&&!moving){m.leftArm.rotation.x=-1.8+Math.sin(elapsed*3)*.15;m.rightArm.rotation.x=-1.8+Math.sin(elapsed*3)*.15;}
 if(a.ritualAction==='deliver'&&a.executing&&!moving){m.body.rotation.x=.25;m.leftArm.rotation.x=-.9;m.rightArm.rotation.x=-.9;}
 if(!moving&&a.executing){
  const motion=a.socialAction==='talking'?'talk':a.chiefLeisure==='pool'?'swim':a.chiefLeisure==='rocking'?'rock':a.chiefLeisure==='hammock'?'hammock':a.ritualAction==='ceremony'?'ceremony':practice?'aim':melee||working||crafting?'strike':a.infantCare==='feeding'||taming==='feed'||careView(v,a,moving)==='feed'?'care':a.fishingAction==='catch'?'fish':a.fruitAction==='gather'||farming||hunt==='collect'?'gather':hunt==='capture'?'strike':null;
  if(motion)applyJointMotion(m,motion,elapsed+i*.25);
 }
 m.head.rotation.z=0;
 if(a.socialAction==='talking'&&a.executing&&!moving){
  const other=a.socialPartner?spatial.agents.get(a.socialPartner):undefined;
  if(other){g.rotation.y=Math.atan2(other.position.x-a.position.x,other.position.z-a.position.z);
   const wave=Math.sin(elapsed*4+i*Math.PI*.5);m.body.rotation.x=.045+wave*.035;m.leftArm.rotation.x=-.28-wave*.20;m.rightArm.rotation.x=-.55+wave*.32;
   if(affectionateGesture(v,world,spatial)){const sway=Math.sin(elapsed*2);m.body.rotation.x=.10+sway*.025;m.head.rotation.z=.07*sway;m.leftArm.rotation.x=-.85+sway*.12;m.rightArm.rotation.x=-1.05+sway*.12;m.leftElbow.rotation.x=-.24;m.rightElbow.rotation.x=-.28;}else m.head.rotation.z=0;}
 }
 if(a.clubAction==='dancing'&&a.executing&&!moving){const beat=elapsed*5+i*.7;m.body.position.y+=Math.abs(Math.sin(beat))*.10;m.body.rotation.z=.12*Math.sin(beat);m.leftArm.rotation.x=-1.25+Math.sin(beat)*.55;m.rightArm.rotation.x=-1.25-Math.sin(beat)*.55;m.leftElbow.rotation.x=.45;m.rightElbow.rotation.x=.45;m.leftKnee.rotation.x=.20+.18*Math.sin(beat);m.rightKnee.rotation.x=.20-.18*Math.sin(beat);}
 if(a.clubAction==='swimming'&&a.executing&&!moving){m.body.position.y=-.26+Math.sin(elapsed*2+i)*.035;m.leftArm.rotation.x=-1.1+Math.sin(elapsed*3+i)*.5;m.rightArm.rotation.x=-1.1-Math.sin(elapsed*3+i)*.5;}
 if(a.clubAction==='mixing'&&a.executing&&!moving){m.body.rotation.x=.13;m.leftArm.rotation.x=-.92+Math.sin(elapsed*5)*.18;m.rightArm.rotation.x=-.92-Math.sin(elapsed*5)*.18;}
 if(a.daycareAction==='playing'&&a.executing&&!moving){const bounce=Math.abs(Math.sin(elapsed*4+i));m.body.position.y+=bounce*.12;m.leftArm.rotation.x=-.65+Math.sin(elapsed*4+i)*.4;m.rightArm.rotation.x=-.65-Math.sin(elapsed*4+i)*.4;m.body.rotation.z=Math.sin(elapsed*3+i)*.09;}
 if(a.daycareAction==='supervising'&&a.executing&&!moving){m.rightArm.rotation.x=-.45+Math.sin(elapsed*3)*.25;}
 if(a.infantCare==='feeding'&&a.executing&&!moving){const n=spatial.families&&[...spatial.families.nurseries.values()].find(n=>n.parents.includes(v.id)&&spatial.buildings.some(b=>b.id===n.buildingId&&b.center.x===a.position.x&&b.center.z===a.position.z));const b=spatial.buildings.find(b=>b.id===n?.buildingId);if(b){g.rotation.y=b.rotation*Math.PI/2+Math.PI;m.body.rotation.x=.28;m.leftArm.rotation.x=-.9;m.rightArm.rotation.x=-.7+Math.sin(elapsed*5)*.20;}}
 if(familyRest){const {building,pose}=familyRest;g.position.set(pose.x,terrainHeight(building.center.x,building.center.z)+.46,pose.z);g.rotation.y=pose.yaw;m.body.position.y=.04;}
 else if(sleeping){const {building,pose}=sleeping;g.position.set(pose.x,terrainHeight(building.center.x,building.center.z)+.46,pose.z);g.rotation.y=pose.yaw;m.body.position.y=.04;}
 else if(spatial.buildings.some(b=>b.stage>=2&&insideHut(b,p)))g.position.y+=.24;
});updateTrader(traderModel,spatial.trade,acc,elapsed);updateWarriorModel(raidWarriorModel,spatial.raids?.active,acc,elapsed);for(const c of spatial.territory?.rivals??[]){const models=rivalResidents.get(c.id);if(models)updateRivalResidents(models,c,acc,elapsed);}if(faunaModel&&spatial.fauna)updateFaunaModel(faunaModel,spatial.fauna,acc,elapsed,spatial.pen);if(kitchenModel&&spatial.kitchen)updateKitchenModel(kitchenModel,spatial.kitchen,world.food,world.villagers.some(v=>{const a=spatial.agents.get(v.id)!;return kitchenAction(spatial.kitchen,v,a,a.position.x!==a.previous.x||a.position.z!==a.previous.z)==='cooking';}),elapsed);fire.scale.y=1+Math.sin(elapsed*10)*.1;}if(following){const m=avatars.find(a=>a.root.userData.villagerId===selectedId);if(m){const shift=m.root.position.clone().add(new THREE.Vector3(0,.8,0)).sub(controls.target);shift.multiplyScalar(Math.min(1,delta*5));controls.target.add(shift);camera.position.add(shift);}}controls.update();const half=WORLD_SIZE/2;const dx=Math.max(-half,Math.min(half,controls.target.x))-controls.target.x;const dz=Math.max(-half,Math.min(half,controls.target.z))-controls.target.z;if(dx||dz){controls.target.x+=dx;controls.target.z+=dz;camera.position.x+=dx;camera.position.z+=dz;}atmosphere.update(world.tick,acc,controls.target,window.innerWidth<=650||graphicsMode==='ahorro'||graphicsMode==='auto'&&adaptiveQuality.tier>0,environmentStatus);for(const [id,model] of hutModels){const dy=camera.position.y-model.root.position.y,dist=Math.hypot(camera.position.x-model.root.position.x,dy,camera.position.z-model.root.position.z),elevation=dist>0?dy/dist:1;if(model.familyVisual)updateFamilyCutaway(model.familyVisual,elevation,selectedBuildingId===id);if(model.chiefVisual){updateChiefCutaway(model.chiefVisual,elevation,selectedBuildingId===id);const leader=chief.id?spatial.agents.get(chief.id):undefined;animateChiefVisual(model.chiefVisual,elapsed,environmentAt(world.tick,acc).daylight,leader?.chiefLeisure);}}if(selectedId&&!detail.hidden&&!management.hidden&&portraitCanvas.getClientRects().length){const selected=world.villagers.find(v=>v.id===selectedId);if(selected)portrait.render(renderer,selected,expressionFor(selected,spatial.agents.get(selected.id)),elapsed,now,graphicsMode==='ahorro'||graphicsMode==='auto'&&adaptiveQuality.tier>0?250:125);}for(const [id,model] of nightclubModels){const b=spatial.buildings.find(b=>b.id===id);if(b)animateNightclub(model,elapsed,staffedClub(b,world,spatial.agents),graphicsMode==='ahorro'||graphicsMode==='auto'&&adaptiveQuality.tier>0);}if(now-lastAudioUpdate>=180){lastAudioUpdate=now;audio.update(world,spatial,controls.target,paused);}discoveryFog.animate(elapsed,graphicsMode==='ahorro'||graphicsMode==='auto'&&adaptiveQuality.tier>0);renderer.render(scene,camera);addFrame(frameSample,rawDelta,tickMs,tickCount);if(frameSample.seconds>=2){const report=frameReport(frameSample);if(graphicsMode==='auto'&&adaptQuality(adaptiveQuality,report.fps))resize();frameLabel.textContent=(graphicsMode==='auto'?'Auto · Nivel '+['normal','reducido','ahorro'][adaptiveQuality.tier]+' · ':'')+report.fps+' FPS · Simulación '+(report.tickMs===null?'sin ticks':report.tickMs+' ms/tick')+' · '+renderer.info.render.calls+' llamadas de dibujo · '+renderer.info.render.triangles+' triángulos · '+renderer.info.memory.geometries+' geometrías · '+renderer.info.memory.textures+' texturas';frameSample=createFrameSample();}});
}
void boot().catch(error=>{const app=document.querySelector<HTMLElement>('#app');if(app)app.textContent='No se pudo iniciar PRIMAL TRIBE: '+String(error);console.error(error);});
