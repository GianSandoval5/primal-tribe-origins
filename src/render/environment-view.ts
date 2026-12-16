import type {Environment,Season} from '../simulation/environment.ts';
import {terrainHeight} from '../world/terrain.ts';
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export function ambientView(e:Environment,reducedMotion=false){
 const night=1-e.daylight,cloud=e.cloud,rain=e.rain,flash=reducedMotion?0:e.lightning;
 return {sunIntensity:mix(.07,2.5,e.daylight)*(1-cloud*.68)+flash*.55,hemisphereIntensity:mix(.42,1.15,e.daylight)*(1-cloud*.25)+flash*.25,fireIntensity:night*8+rain*2,fogNear:mix(65,24,rain),fogFar:mix(140,76,rain),cloudOpacity:.12+cloud*.8,starOpacity:night*(1-cloud),sunOffset:[Math.cos(e.sunAngle)*38,Math.max(12,Math.sin(e.sunAngle)*48),16] as const,rainOpacity:rain*.68,flash};
}
const seasonColors:Record<Season,number>={primavera:0xffffff,verano:0xe3d18e,otoño:0xe9a963,invierno:0xa5b9b7};
export function foliageColor(season:Season){return seasonColors[season];}
export function rainCount(mobile:boolean){return mobile?420:1000;}
const wrap=(n:number,s:number)=>((n%s)+s)%s;
export interface Drop {x:number;y:number;z:number;endX:number;endY:number;endZ:number}
// Reused output prevents allocating a thousand objects per frame. Rain stays in world space around the camera target.
export function rainDrop(i:number,time:number,e:Environment,cx:number,cz:number,out:Drop):Drop{
 const span=42,dx=Math.cos(e.windAngle)*e.wind,dz=Math.sin(e.windAngle)*e.wind;
 const x=cx+wrap(i*17.137+time*dx*3-cx,span)-span/2,z=cz+wrap(i*11.971+time*dz*3-cz,span)-span/2;
 const ground=terrainHeight(x,z),y=ground+wrap(i*7.317-time*13,19)+.1,length=.38+e.rain*.42;
 out.x=x;out.y=y;out.z=z;out.endX=x+dx*length*.8;out.endZ=z+dz*length*.8;out.endY=Math.max(ground+.05,y-length);return out;
}
