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
