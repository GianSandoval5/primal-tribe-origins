import {renderQuality} from './scene-view.ts';
export const graphicsModes=['auto','ahorro','alta'] as const;
export type GraphicsMode=typeof graphicsModes[number];
export function graphicsSettings(width:number,deviceRatio:number,mode:GraphicsMode){
 const safeRatio=Number.isFinite(deviceRatio)?Math.max(1,deviceRatio):1;
 if(mode==='ahorro')return {pixelRatio:1,shadowSize:512,shadows:false};
 if(mode==='alta')return {pixelRatio:Math.min(safeRatio,2),shadowSize:2048,shadows:true};
 return {...renderQuality(width,safeRatio),shadows:true};
}
export interface FrameSample {frames:number;seconds:number;simulationMs:number;simulationTicks:number}
export const createFrameSample=():FrameSample=>({frames:0,seconds:0,simulationMs:0,simulationTicks:0});
export function addFrame(s:FrameSample,seconds:number,simulationMs:number,ticks:number):void{
 if(!Number.isFinite(seconds)||seconds<=0||seconds>1)return;
 s.frames++;s.seconds+=seconds;
 if(Number.isFinite(simulationMs)&&simulationMs>=0&&Number.isSafeInteger(ticks)&&ticks>0){s.simulationMs+=simulationMs;s.simulationTicks+=ticks;}
}
export function frameReport(s:FrameSample){return {fps:s.seconds>0?Math.round(s.frames/s.seconds):0,tickMs:s.simulationTicks?Math.round(s.simulationMs/s.simulationTicks*10)/10:null};}

export type AdaptiveTier=0|1|2;
export interface AdaptiveQuality {tier:AdaptiveTier;slow:number;fast:number}
export const createAdaptiveQuality=():AdaptiveQuality=>({tier:0,slow:0,fast:0});
// Each report covers about two seconds. Hysteresis avoids quality oscillation.
export function adaptQuality(state:AdaptiveQuality,fps:number):boolean{
 if(!Number.isFinite(fps)||fps<=0)return false;
 if(fps<28){state.slow++;state.fast=0;}else if(fps>=50){state.fast++;state.slow=0;}else{state.slow=0;state.fast=0;}
 if(state.slow>=2&&state.tier<2){state.tier=(state.tier+1) as AdaptiveTier;state.slow=0;return true;}
 if(state.fast>=5&&state.tier>0){state.tier=(state.tier-1) as AdaptiveTier;state.fast=0;return true;}
 state.slow=Math.min(state.slow,2);state.fast=Math.min(state.fast,5);return false;
}
export function adaptiveSettings(width:number,ratio:number,mode:GraphicsMode,tier:AdaptiveTier){
 const base=graphicsSettings(width,ratio,mode);
 if(mode!=='auto'||tier===0)return base;
 if(tier===2)return graphicsSettings(width,ratio,'ahorro');
 return {pixelRatio:Math.min(base.pixelRatio,1.1),shadowSize:Math.min(base.shadowSize,1024),shadows:true};
}
export function animationInterval(distance:number,mode:GraphicsMode,tier:AdaptiveTier,selected:boolean,population:number){
 if(selected||mode==='alta'||distance<12)return 0;
 const constrained=mode==='ahorro'||mode==='auto'&&tier>0||population>=80;
 if(distance>=32)return constrained?125:66;
 if(distance>=20)return constrained?66:33;
 return constrained?33:0;
}
export function shouldAnimate(now:number,last:number,interval:number,force=false){return force||interval===0||now-last>=interval;}
