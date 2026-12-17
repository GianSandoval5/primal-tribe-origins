import type {Villager} from '../simulation/world.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
export type Emotion='sereno'|'alegre'|'concentrado'|'preocupado'|'cansado'|'asustado'|'dormido';
export interface Expression {emotion:Emotion;talking:boolean;chewing:boolean}
export function expressionFor(v:Villager,a?:AgentTravel):Expression{
 const moving=!!a&&(a.position.x!==a.previous.x||a.position.z!==a.previous.z);
 const sleeping=v.activity==='dormir'&&!moving&&(!a||a.executing);
 const talking=a?.socialAction==='talking'&&!moving&&a.executing;
 const chewing=v.activity==='comer'&&!moving&&(!a||a.executing);
 const emotion:Emotion=sleeping?'dormido':a?.refugeAction==='walking'?'asustado':v.energy<=20?'cansado':v.hunger>=75||(v.health??100)<45?'preocupado':talking||chewing||a?.chiefLeisure||a?.clubAction==='dancing'||a?.clubAction==='swimming'||a?.clubAction==='mixing'?'alegre':v.activity==='trabajar'?'concentrado':'sereno';
 return {emotion,talking:!!talking,chewing};
}
export function facialPose(state:Expression,time:number,seed=0){
 const blink=(time+(seed%19)*.19)%3.7;
 const eyes=state.emotion==='dormido'?.08:blink<.13?Math.max(.08,Math.abs(blink-.065)/.065):state.emotion==='cansado'?.55:state.emotion==='asustado'?1.13:1;
 const smile=state.emotion==='alegre'?.016:state.emotion==='preocupado'||state.emotion==='asustado'?-.012:0;
 const brow=state.emotion==='asustado'?.016:state.emotion==='preocupado'?.009:state.emotion==='concentrado'?-.008:0;
 const angle=state.emotion==='concentrado'?-.28:state.emotion==='preocupado'?.24:0;
 const speaking=state.talking?(Math.sin(time*9+seed%11)>-.2?.55:.10):state.chewing?.12+.20*Math.abs(Math.sin(time*5)):0;
 return {eyes,smile,brow,angle,mouth:state.emotion==='dormido'?0:Math.max(speaking,state.emotion==='asustado'?.28:0)};
}
