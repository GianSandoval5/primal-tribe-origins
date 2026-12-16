import type {World,Villager} from './world.ts';
export interface LeadershipTerm {villagerId:string;name:string;startTick:number;endTick:number|null;reason:'founder'|'chosen'|'succession'}
export interface ChiefState {id:string|null;history:LeadershipTerm[]}
export function eligibleChief(v:Villager){return Number.isFinite(v.ageYears)&&v.ageYears>=18;}
export function currentChief(world:World,state:ChiefState):Villager|undefined{return world.villagers.find(v=>v.id===state.id&&eligibleChief(v));}
function appoint(world:World,state:ChiefState,v:Villager,reason:LeadershipTerm['reason']){
 const active=state.history.at(-1);if(active&&active.endTick===null)active.endTick=world.tick;
 state.id=v.id;state.history.push({villagerId:v.id,name:v.name,startTick:world.tick,endTick:null,reason});
}
export function createChief(world:World):ChiefState{const state:ChiefState={id:null,history:[]};const founder=world.villagers.find(eligibleChief);if(founder)appoint(world,state,founder,'founder');return state;}
export function chooseChief(world:World,state:ChiefState,id:string):boolean{
 const v=world.villagers.find(v=>v.id===id&&eligibleChief(v));if(!v||state.id===id)return false;
 appoint(world,state,v,'chosen');return true;
}
export function renameChief(world:World,state:ChiefState,input:string):boolean{
 const v=currentChief(world,state),name=input.trim().normalize('NFC');
 if(!v||name.length<2||name.length>32||/[\p{Cc}\p{Cf}]/u.test(name))return false;
 v.name=name;const active=state.history.at(-1);if(active?.villagerId===v.id&&active.endTick===null)active.name=name;return true;
}
export function reconcileChief(world:World,state:ChiefState):void{
 if(currentChief(world,state))return;
 const previous=state.id??state.history.at(-1)?.villagerId;
 const candidates=world.villagers.filter(eligibleChief).sort((a,b)=>Number(b.parentIds.includes(previous??''))-Number(a.parentIds.includes(previous??''))||b.work-a.work||b.ageYears-a.ageYears||a.id.localeCompare(b.id));
 if(candidates[0]){appoint(world,state,candidates[0],'succession');return;}
 const active=state.history.at(-1);if(active&&active.endTick===null)active.endTick=world.tick;state.id=null;
}
