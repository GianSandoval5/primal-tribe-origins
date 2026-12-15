import type {Activity} from '../simulation/world.ts';
export interface Pose { leftArm:number; rightArm:number; leftLeg:number; rightLeg:number; tilt:number; lift:number }
export function villagerPose(activity:Activity, moving:boolean, time:number):Pose {
 const swing=Math.sin(time*8)*.55;
 if(moving) return {leftArm:-swing,rightArm:swing,leftLeg:swing,rightLeg:-swing,tilt:0,lift:0};
 if(activity==='dormir') return {leftArm:0,rightArm:0,leftLeg:0,rightLeg:0,tilt:Math.PI/2,lift:.24};
 if(activity==='comer') return {leftArm:-.5,rightArm:-1.2+Math.sin(time*4)*.35,leftLeg:0,rightLeg:0,tilt:0,lift:0};
 if(activity==='trabajar') return {leftArm:-.4,rightArm:-.7+Math.sin(time*5)*.35,leftLeg:0,rightLeg:0,tilt:0,lift:0};
 return {leftArm:0,rightArm:0,leftLeg:0,rightLeg:0,tilt:0,lift:0};
}
export function isSelectionTap(dx:number,dy:number):boolean {return Math.hypot(dx,dy)<=8;}
