import type {Activity} from '../simulation/world.ts';
import type {KitchenAction} from './kitchen-view.ts';
export type MotionAction='idle'|'walk'|'sleep'|'eat'|'sit'|'cook'|'carry'|'work'|'talk'|'strike'|'aim'|'gather'|'fish'|'care'|'ceremony'|'swim'|'rock'|'hammock';
export interface JointPose {leftElbow:number;rightElbow:number;leftWrist:number;rightWrist:number;leftAnkle:number;rightAnkle:number;leftSpread:number;rightSpread:number}
export function motionAction(activity:Activity,moving:boolean,kitchen:KitchenAction):MotionAction{
 if(kitchen==='serving')return 'carry';
 if(moving)return 'walk';
 if(kitchen==='dining'||activity==='comer')return 'eat';
 if(kitchen==='waiting')return 'sit';
 if(kitchen==='cooking')return 'cook';
 if(activity==='dormir')return 'sleep';
 return activity==='trabajar'?'work':'idle';
}
export function jointPose(action:MotionAction,time:number):JointPose{
 const wave=Math.sin(time*5),step=Math.sin(time*8);
 const neutral:JointPose={leftElbow:.09,rightElbow:.09,leftWrist:0,rightWrist:0,leftAnkle:0,rightAnkle:0,leftSpread:-.075,rightSpread:.075};
 switch(action){
  case 'walk':return {...neutral,leftElbow:.22+.12*step,rightElbow:.22-.12*step,leftAnkle:.16*step,rightAnkle:-.16*step};
  case 'eat':return {...neutral,leftElbow:.55,rightElbow:.65+.15*wave,rightWrist:.10*wave,leftSpread:-.05,rightSpread:.05};
  case 'sit':return {...neutral,leftElbow:.36,rightElbow:.36};
  case 'carry':return {...neutral,leftElbow:.45,rightElbow:.38,leftWrist:-.08,rightWrist:-.08};
  case 'cook':return {...neutral,leftElbow:.36,rightElbow:.42+.15*wave,rightWrist:.18*wave};
  case 'talk':return {...neutral,leftElbow:.45+.18*wave,rightElbow:.48-.20*wave,leftSpread:-.15,rightSpread:.18,rightWrist:.12*wave};
  case 'strike':return {...neutral,leftElbow:.28,rightElbow:.35+.22*wave,rightWrist:.14*wave};
  case 'aim':return {...neutral,leftElbow:.06,rightElbow:.72,leftSpread:-.16,rightSpread:.22};
  case 'gather':return {...neutral,leftElbow:.38,rightElbow:.30+.18*wave,rightWrist:.16*wave};
  case 'fish':return {...neutral,leftElbow:.34,rightElbow:.46+.12*wave};
  case 'care':return {...neutral,leftElbow:.42,rightElbow:.40+.10*wave};
  case 'ceremony':return {...neutral,leftElbow:.15,rightElbow:.15,leftSpread:-.26,rightSpread:.26};
  case 'swim':return {...neutral,leftElbow:.25+.20*wave,rightElbow:.25-.20*wave,leftSpread:-.32,rightSpread:.32};
  case 'rock':case 'hammock':return {...neutral,leftElbow:.30,rightElbow:.30};
  case 'work':return {...neutral,leftElbow:.28,rightElbow:.31+.15*wave};
  case 'sleep':return {...neutral,leftElbow:.08,rightElbow:.08};
  default:return neutral;
 }
}
