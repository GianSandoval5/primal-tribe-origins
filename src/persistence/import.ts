import {BACKUP_FORMAT} from './backup.ts';
import {validateSnapshot,type Snapshot} from './snapshot.ts';
import {jobs} from '../simulation/world.ts';
import {HISTORY_LIMIT} from '../simulation/history.ts';
import {technologyIds} from '../simulation/technology.ts';
import {councilModes,councilPriorities} from '../simulation/council.ts';
import {resources} from '../simulation/inventory.ts';
import {milestones} from '../simulation/progress.ts';
import {weapons} from '../simulation/arsenal.ts';
import {activeMeetings,MAX_SOCIAL_MEETINGS} from '../simulation/social.ts';
import {recipes} from '../simulation/workshop.ts';
export const MAX_BACKUP_BYTES=2_000_000;
type Rule=(v:unknown)=>unknown;
const fail=():never=>{throw new Error('Copia JSON incompatible o dañada');};
const obj=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:fail();
const str:Rule=v=>typeof v==='string'&&v.length>0&&v.length<=256?v:fail();
const num=(min=0,max=Number.MAX_SAFE_INTEGER,whole=true):Rule=>v=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max&&(!whole||Number.isSafeInteger(v))?v:fail();
const n=num(),pct=num(0,100),bool:Rule=v=>typeof v==='boolean'?v:fail();
const one=(...values:unknown[]):Rule=>v=>values.includes(v)?v:fail();
const nullable=(r:Rule):Rule=>v=>v===null?null:r(v);
const list=(r:Rule,max=10000):Rule=>v=>Array.isArray(v)&&v.length<=max?v.map(r):fail();
const pair=(r:Rule):Rule=>v=>Array.isArray(v)&&v.length===2?v.map(r):fail();
const shape=(required:Record<string,Rule>,optional:Record<string,Rule>={}):Rule=>v=>{
 const o=obj(v),out:Record<string,unknown>={};
 for(const k of Object.keys(o))if(!Object.hasOwn(required,k)&&!Object.hasOwn(optional,k))fail();
 for(const [k,r] of Object.entries(required)){if(!Object.hasOwn(o,k))fail();out[k]=r(o[k]);}
 for(const [k,r] of Object.entries(optional))if(Object.hasOwn(o,k))out[k]=r(o[k]);return out;
};
const map=(key:Rule,value:Rule,max=10000):Rule=>v=>{const o=obj(v);if(Object.keys(o).length!==2||o.$type!=='Map'||!Array.isArray(o.entries)||o.entries.length>max)fail();const m=new Map();for(const e of o.entries as unknown[]){if(!Array.isArray(e)||e.length!==2)fail();const entry=e as unknown[],k=key(entry[0]);if(m.has(k))fail();m.set(k,value(entry[1]));}return m;};
const point=shape({x:num(-47,47),z:num(-47,47)}),nature=shape({x:num(-47,47,false),z:num(-47,47,false)}),id=str,owner=nullable(id),path=nullable(list(point,9025));
const bagFields={capacity:num(0,1000000),items:shape({},Object.fromEntries(resources.map(r=>[r,n])))};
const bag=shape(bagFields),depotBag=shape(bagFields,{unlimited:one(true)});
const person=shape({id,name:str,sex:one('hombre','mujer'),ageYears:num(0,1000),appearance:shape({skin:num(0,0xffffff),hair:num(0,0xffffff),clothing:num(0,0xffffff),height:num(.1,3,false)}),parentIds:list(id,2),partnerId:owner,job:one(...jobs),activity:one('trabajar','comer','dormir','descansar','esperar alimento'),hunger:pct,energy:pct,work:n,inventory:bag},{thirst:pct,health:pct,enrolled:bool,specialty:one('leñador','cantero','constructor'),gathering:shape({},{leñador:num(0,12),cantero:num(0,12),recolector:num(0,12)})});
const tool=one(...Object.keys(recipes)),order=shape({id,recipient:id,tool,progress:n,materials:bag,status:one('pending','ready','collected')});
const offering=shape({madera:n,piedra:n,fruta:n});
const agent=shape({position:point,previous:point,destination:point,route:path,nextIndex:n,blocked:bool,executing:bool},{crafting:bool,archeryAction:nullable(one('shoot','retrieve')),maceAction:nullable(one('practice','reset')),huntAction:nullable(one('capture','collect')),farmAction:nullable(one('store','water','sow','irrigate','harvest')),tameAction:nullable(one('pickup','feed','escort')),careAction:nullable(one('pickup','feed')),ritualAction:nullable(one('pickup','deliver','ceremony')),buildAction:nullable(one('pickup','deliver','work')),buildTarget:owner,socialPartner:owner,socialAction:nullable(one('walking','waiting','talking')),infantCare:nullable(one('walking','feeding')),fishingAction:nullable(one('catch','store')),patrolAction:nullable(one('walking','watching')),refugeAction:nullable(one('walking','sheltered')),wellbeingAction:nullable(one('water','drinking','clinic','patient','supply','healing')),educationAction:nullable(one('to-school','studying','to-teach','teaching')),daycareAction:nullable(one('to-play','playing','to-care','supervising')),clubAction:nullable(one('to-dance','dancing','to-swim','swimming','to-dj','mixing')),tableAction:nullable(one('collecting','cooking','waiting','carrying','serving','waiting-meal','eating')),chiefLeisure:nullable(one('rocking','hammock','pool','fire')),weaponAction:nullable(one('materials','forge','deposit','collect','no-weapon')),fruitAction:nullable(one('gather','store'))});
const schema=shape({version:one(1),terrain:one('default-42'),world:shape({tick:n,food:n,villagers:list(person,1000)},{technologies:list(one(...technologyIds),technologyIds.length),council:shape({mode:one(...councilModes),priority:one(...councilPriorities)}),history:list(shape({tick:n,prepared:n,raw:n,wood:n,stone:n,population:num(0,1000),children:num(0,1000),adults:num(0,1000),elders:num(0,1000)}),HISTORY_LIMIT)}),chief:shape({id:owner,history:list(shape({villagerId:id,name:str,startTick:n,endTick:nullable(n),reason:one('founder','chosen','succession')}))}),spatial:shape({
 agents:map(id,agent,1000),slots:map(id,n,1000),nodes:list(shape({id,resource:one('madera','piedra'),position:nature,remaining:n,reservedBy:owner})),depot:shape({position:point,inventory:depotBag}),
 hauling:map(id,shape({phase:one('idle','to-resource','harvesting','to-depot','depositing','blocked','storage-full'),target:nullable(shape({nodeId:id,approach:point,path:list(point,9025)})),delivering:bool,route:path,destination:nullable(point),nextIndex:n}),1000),
 buildings:list(shape({id,kind:one('cabaña','casa del jefe','corral','almacén','torre de vigilancia','muralla','puerta defensiva','refugio','pozo','clínica','escuela','cocina','campo de tiro','campo de mazo','armería','guardería','discoteca'),center:point,rotation:num(0,3),footprint:list(point,30),access:point,level:num(1,5),upgrade:nullable(num(2,5)),stage:num(0,6),work:n,materials:bag},{previousFootprint:list(point,30)}),1000),beds:map(id,id,1000),crews:map(id,shape({buildingId:id,point}),1000),
 kitchen:nullable(shape({hearth:point,seats:list(point,100),reservations:map(n,id,100),capacity:num(1,100000)},{buildingId:id,service:shape({phase:one('filling','serving'),carrying:map(id,id,100),served:map(id,n,100)})})),workshop:nullable(shape({position:point,orders:list(order),equipment:map(id,list(tool,12))})),
 archery:nullable(shape({lanes:list(shape({id,stand:point,target:point,owner,arrows:num(0,3)}),100),experience:map(id,num(0,90))})),mace:nullable(shape({stations:list(shape({id,stand:point,dummy:point,owner,strikes:num(0,4)}),100),experience:map(id,num(0,90))})),
 fauna:nullable(shape({animals:list(shape({id,species:one('conejo','ciervo','jabalí'),position:point,previous:point,alive:bool,meat:num(0,12),owner},{domesticated:bool,care:shape({sex:one('macho','hembra'),age:n,food:num(0,80),cooldown:n,parents:list(id,2)})}))})),
 farm:nullable(shape({plots:list(shape({id,position:point,owner,stage:one('empty','sown','growing','ripe'),growth:num(0,8),fruit:num(0,8),seed:bool}),100),water:point})),
 pen:nullable(shape({center:point,cells:list(point,100),slots:list(point,100),tasks:map(id,shape({animalId:id,slot:n,phase:one('feed','escort')}))},{husbandry:shape({nextBirth:n})})),
 territory:nullable(shape({sectors:list(shape({id,x:num(-2,2),z:num(-2,2),minX:num(-47,47),maxX:num(-47,47),minZ:num(-47,47),maxZ:num(-47,47)}),25),founderId:id,owned:list(id,25),history:list(shape({sectorId:id,chiefId:id,tick:n,offering}),24)},{altar:point,ritual:shape({sectorId:id,chiefId:id,cost:offering,remaining:offering,carried:offering,delivered:offering,progress:num(0,2)}),rivals:list(shape({id,sectorId:id,position:point},{residents:list(shape({id,position:point,previous:point,waypoint:num(0,4),rest:num(0,2)}),2),diplomacy:shape({trust:num(0,100),nextGiftTick:n,peaceUntil:n,allied:bool}),market:shape({madera:num(0,100),piedra:num(0,100),fruta:num(0,100)})}),2)})),
 social:nullable(shape({bonds:map(str,shape({ids:pair(id),affinity:pair(pct),encounters:n,lastTick:n})),meeting:nullable(shape({ids:pair(id),points:pair(point),started:n,talkTicks:num(0,3)})),nextMeeting:n},{additionalMeetings:list(shape({ids:pair(id),points:pair(point),started:n,talkTicks:num(0,3)}),MAX_SOCIAL_MEETINGS-1)})),homes:nullable(map(id,shape({buildingId:id,members:pair(id)}))),
 families:nullable(shape({pregnancies:map(id,shape({buildingId:id,parents:pair(id),motherId:id,progress:num(0,30)})),nurseries:map(id,shape({buildingId:id,childId:id,parents:pair(id),birthTick:n,caregiver:owner})),nextBirth:n})),
 lifecycle:nullable(shape({nextYear:map(id,n),learning:map(id,pct),deceased:map(id,shape({person,tick:n,position:point,equipment:list(tool,12),orders:list(order)}))}))
},{trails:map(str,num(1,12),6000),wildFruit:shape({sources:list(shape({id,kind:one('arbusto','frutal'),position:point,sectorId:id,stock:num(0,12),owner}),100),sectors:list(id,25)}),fishing:shape({sites:list(shape({position:point,stock:num(0,12),owner}),3)}),raids:shape({nextTick:n,active:nullable(shape({position:point,started:n,deadline:n,defense:num(0,5)},{rivalId:id,warrior:shape({position:point,previous:point,travelBudget:num(1,256)})})),repelled:n,breached:n,lastOutcome:nullable(one('repelled','breached'))}),trade:shape({campId:id,offer:one('wood-stone','stone-fruit'),phase:one('outbound','returning'),position:point,previous:point}),copper:shape({vein:point,furnace:point,remaining:num(0,48),progress:num(0,2)},{tin:shape({position:point,remaining:num(0,32)}),bronzeProgress:num(0,3),mode:one('cobre','bronce','hierro'),iron:shape({position:point,remaining:num(0,40)}),ironProgress:num(0,4)}),wellbeing:shape({stock:map(id,num(0,12),10)}),arsenal:shape({selected:one(...weapons),stock:map(one(...weapons),num(1,20),20),equipment:map(id,one(...weapons)),pending:map(id,one(...weapons)),order:nullable(shape({weapon:one(...weapons),progress:num(0,7),carrier:owner}))}),progress:shape({explored:list(id,25),earned:shape({},Object.fromEntries(milestones.map(m=>[m.id,n]))),expedition:nullable(shape({actorId:id,sectorId:id,goal:point,phase:one('outbound','returning')}))},{autoExplore:bool})})});
function references(s:Snapshot){
 const w=s.world,d=s.spatial,live=new Set(w.villagers.map(v=>v.id)),known=new Set([...live,...(d.lifecycle?.deceased.keys()??[])]),buildings=new Set(d.buildings.map(b=>b.id)),animals=new Set(d.fauna?.animals.map(a=>a.id));
 const alive=(id:string|null)=>id===null||live.has(id),historic=(id:string)=>known.has(id);
 for(const v of w.villagers){if(v.partnerId&&(!live.has(v.partnerId)||!w.villagers.some(p=>p.id===v.partnerId&&p.partnerId===v.id)))fail();if(v.parentIds.some(p=>!historic(p)))fail();}
 for(const h of d.hauling.values())if(h.target&&!d.nodes.some(n=>n.id===h.target!.nodeId))fail();
 if(d.kitchen){if(w.food>d.kitchen.capacity)fail();for(const [i,id] of d.kitchen.reservations)if(i>=d.kitchen.seats.length||!alive(id))fail();}
 if(d.workshop){for(const o of d.workshop.orders)if(!alive(o.recipient))fail();for(const id of d.workshop.equipment.keys())if(!alive(id))fail();}
 for(const a of [...(d.archery?.lanes??[]),...(d.mace?.stations??[]),...(d.farm?.plots??[]),...(d.fauna?.animals??[])])if(!alive(a.owner))fail();
 if(d.pen)for(const [id,t] of d.pen.tasks)if(!alive(id)||!animals.has(t.animalId)||t.slot>=d.pen.slots.length)fail();
 if(d.social){for(const b of d.social.bonds.values())if(b.ids[0]===b.ids[1]||!b.ids.every(historic))fail();const meetings=activeMeetings(d.social),ids=new Set<string>(),cells=new Set<string>();if(meetings.length>MAX_SOCIAL_MEETINGS)fail();for(const m of meetings){for(const id of m.ids){if(!alive(id)||ids.has(id))fail();ids.add(id);}if(Math.abs(m.points[0].x-m.points[1].x)+Math.abs(m.points[0].z-m.points[1].z)!==1)fail();for(const p of m.points){const k=p.x+','+p.z;if(cells.has(k))fail();cells.add(k);}}}
 if(d.families){for(const [id,p] of d.families.pregnancies)if(!buildings.has(id)||p.buildingId!==id||!p.parents.every(alive)||!p.parents.includes(p.motherId))fail();for(const v of d.families.nurseries.values())if(!v.parents.every(historic)||!alive(v.caregiver))fail();}
 if(d.lifecycle)for(const id of d.lifecycle.nextYear.keys())if(!alive(id))fail();
}
export function importBackup(text:string):Snapshot{
 if(new TextEncoder().encode(text).byteLength>MAX_BACKUP_BYTES)throw new Error('La copia supera el límite de 2 MB');
 try{const envelope=obj(JSON.parse(text));if(Object.keys(envelope).length!==3||envelope.format!==BACKUP_FORMAT||envelope.version!==1)fail();const snapshot=schema(envelope.snapshot) as Snapshot;validateSnapshot(snapshot);references(snapshot);return snapshot;}catch{return fail();}
}
