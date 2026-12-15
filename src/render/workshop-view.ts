import {recipes,hasTool,orderTool,type Tool,type Workshop,type ToolOrder} from '../simulation/workshop.ts';
import {lifeStage} from '../simulation/identity.ts';
import type {Villager,World} from '../simulation/world.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
export function toolForWorker(v:Villager):Tool|null {
 return (Object.keys(recipes) as Tool[]).find(t=>recipes[t].job===v.job)??null;
}
export function workerToolView(w:Workshop|null,v:Villager){
 const tool=toolForWorker(v),eligible=['adulto','anciano'].includes(lifeStage(v.ageYears));
 const order=tool?w?.orders.find(o=>o.recipient===v.id&&o.tool===tool):undefined;
 const equipped=tool!==null&&hasTool(w,v.id,tool);
 return {tool,equipped,order,canRequest:!!w&&eligible&&tool!==null&&!equipped&&!order};
}
export function requestWorkerTool(w:Workshop|null,world:World,id:string):boolean {
 const v=world.villagers.find(v=>v.id===id);
 if(!w||!v)return false;
 const state=workerToolView(w,v);
 return state.canRequest&&state.tool!==null&&orderTool(w,`tool-${id}-${state.tool}`,id,state.tool);
}
export function toolOrderView(o:ToolOrder){
 return {percent:o.status==='pending'?Math.min(100,Math.floor(o.progress/recipes[o.tool].work*100)):100,label:o.status==='pending'?'En fabricación':o.status==='ready'?'Lista para recoger':'Entregada'};
}
export function carriedTool(w:Workshop|null,v:Villager):Tool|null {
 const tool=toolForWorker(v);
 return v.activity==='trabajar'&&tool&&hasTool(w,v.id,tool)?tool:null;
}
export function isCrafting(v:Villager,a:AgentTravel,moving:boolean):boolean {
 return v.job==='artesano'&&v.activity==='trabajar'&&a.executing&&a.crafting===true&&!moving;
}
