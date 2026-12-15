import {hutStages,completed,type Building} from '../simulation/construction.ts';
import {quantity} from '../simulation/inventory.ts';
export function constructionView(b:Building){
 const total=hutStages.reduce((n,s)=>n+s.work,0);
 const done=hutStages.slice(0,b.stage).reduce((n,s)=>n+s.work,0)+(completed(b)?0:Math.min(b.work,hutStages[b.stage]!.work));
 return {stage:completed(b)?'terminada':hutStages[b.stage]!.name,percent:Math.floor(done/total*100),marked:b.stage>=1,base:b.stage>=2,posts:b.stage>=3,walls:b.stage>=4,roof:b.stage>=5,finished:completed(b),wood:quantity(b.materials,'madera'),stone:quantity(b.materials,'piedra')};
}
