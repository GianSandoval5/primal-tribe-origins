import {supportsExpansion} from '../simulation/footprint.ts';
import {buildingStages,completed,hutUpgrades,type Building} from '../simulation/construction.ts';
import {quantity} from '../simulation/inventory.ts';
export function constructionView(b:Building){
 const stages=buildingStages(b.kind);
 const total=stages.reduce((n,s)=>n+s.work,0);
 const done=stages.slice(0,b.stage).reduce((n,s)=>n+s.work,0)+(completed(b)?0:Math.min(b.work,stages[b.stage]!.work));
 return {stage:completed(b)?'terminada':stages[b.stage]!.name,percent:Math.floor(done/total*100),marked:b.stage>=1,base:b.stage>=2,posts:b.stage>=3,walls:b.stage>=4,roof:b.stage>=5,finished:completed(b),wood:quantity(b.materials,'madera'),stone:quantity(b.materials,'piedra')};
}
export function upgradeView(b:Building){
 const next=b.kind==='casa del jefe'||!supportsExpansion(b.kind)||b.level===5?null:hutUpgrades[(b.level+1) as 2|3|4|5];
 const active=b.upgrade!==null;
 return {level:b.level,active,next,percent:active?Math.floor(Math.min(b.work,hutUpgrades[b.upgrade!].work)/hutUpgrades[b.upgrade!].work*100):0,canRequest:completed(b)&&!active&&next!==null};
}
export function roofVisible(b:Building,opened:boolean,occupied:boolean):boolean {
 return constructionView(b).roof&&!(completed(b)&&(opened||occupied));
}
export function bedPose(b:Building){
 const dx=(b.access.x-b.center.x)/2,dz=(b.access.z-b.center.z)/2;
 return {x:b.center.x-dx*.83,z:b.center.z-dz*.83,yaw:b.rotation*Math.PI/2};
}
