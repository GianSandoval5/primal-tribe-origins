export type CameraMode='aldea'|'cerca'|'panorámica';
export const cameraModes:CameraMode[]=['aldea','cerca','panorámica'];
export interface CameraPreset {offset:readonly [number,number,number];targetY:number}
export function cameraPreset(mode:CameraMode):CameraPreset{
 switch(mode){
  case 'aldea':return {offset:[18,12,21] as const,targetY:1};
  case 'cerca':return {offset:[9,5,11] as const,targetY:1};
  case 'panorámica':return {offset:[28,31,32] as const,targetY:0};
 }
}
export function renderQuality(width:number,deviceRatio:number){
 const mobile=width<=650;
 return {pixelRatio:Math.min(Math.max(1,deviceRatio),mobile?1.25:1.75),shadowSize:mobile?1024:2048};
}
export function panelInitiallyOpen(width:number){return width>650;}
