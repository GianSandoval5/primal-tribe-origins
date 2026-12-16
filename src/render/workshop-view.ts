import {recipes,hasTool,orderTool,tierAvailable,type Tool,type ToolTier,type Workshop,type ToolOrder} from '../simulation/workshop.ts';
import type {TechnologyWorld} from '../simulation/technology.ts';
import {lifeStage} from '../simulation/identity.ts';
import type {Villager,World} from '../simulation/world.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
export function toolForWorker(v:Villager,tier:ToolTier='piedra'):Tool|null {
 return (Object.keys(recipes) as Tool[]).find(t=>recipes[t].job===v.job&&recipes[t].tier===tier)??null;
}
export function workerToolView(w:Workshop|null,v:Villager,tier:ToolTier='piedra',world:TechnologyWorld={}){
 const tool=toolForWorker(v,tier),eligible=['adulto','anciano'].includes(lifeStage(v.ageYears));
 const order=tool?w?.orders.find(o=>o.recipient===v.id&&o.tool===tool):undefined;
 const equipped=tool!==null&&hasTool(w,v.id,tool);
 return {tool,equipped,order,canRequest:!!w&&eligible&&tierAvailable(tier,world)&&tool!==null&&!equipped&&!order};
}
export function requestWorkerTool(w:Workshop|null,world:World,id:string,tier:ToolTier='piedra'):boolean {
 const v=world.villagers.find(v=>v.id===id);
 if(!w||!v)return false;
 const state=workerToolView(w,v,tier,world);
 return state.canRequest&&state.tool!==null&&orderTool(w,`tool-${id}-${state.tool}`,id,state.tool,world);
}
export function toolOrderView(o:ToolOrder){
 return {percent:o.status==='pending'?Math.min(100,Math.floor(o.progress/recipes[o.tool].work*100)):100,label:o.status==='pending'?'En fabricación':o.status==='ready'?'Lista para recoger':'Entregada'};
}
export function carriedTool(w:Workshop|null,v:Villager):Tool|null {
 if(v.activity!=='trabajar')return null;
 for(const tier of ['hierro','bronce','cobre','piedra'] as const){const tool=toolForWorker(v,tier);if(tool&&hasTool(w,v.id,tool))return tool;}return null;
}
export function isCrafting(v:Villager,a:AgentTravel,moving:boolean):boolean {
 return v.job==='artesano'&&v.activity==='trabajar'&&a.executing&&a.crafting===true&&!moving;
}
