import {createArsenal} from './arsenal.ts';
import {enableHusbandry} from './husbandry.ts';
import {enableTableService} from './table-service.ts';
import {enableWorkshop,enableArchery,enableMace,enableFauna,enableFarm,enablePen,enableTerritory,enableSocial,enableHomes,enableFamilies,enableLifecycle,enableFishing,enableFounderResidence,refreshWildFruit,type SpatialWorld} from './spatial.ts';
import type {World} from './world.ts';

// The browser game starts without a kitchen. Historic open-air kitchens are retired without losing food.
export function preparePlayableCamp(w:World,s:SpatialWorld,newGame:boolean):void{
 // Only communal stock is unbounded; personal bags and building materials retain limits.
 s.depot.inventory.unlimited=true;
 if(newGame){
  w.food=0;
  for(const v of w.villagers)if(v.job==='cocinero')v.job='sin asignar';
  enableWorkshop(s);enableArchery(s);enableMace(s);enableFauna(s);enableFarm(s);enablePen(s);
  if(s.pen)enableHusbandry(s.pen);
  enableTerritory(s);enableSocial(s);enableHomes(s);enableFamilies(s);enableLifecycle(s);
 }
 if(s.kitchen&&!s.kitchen.buildingId){
  w.food+=(s.kitchen.service?.carrying.size??0)+(s.kitchen.service?.served.size??0);
  s.kitchen=null;
  for(const v of w.villagers)if(v.activity==='comer')v.activity=v.ageYears<18||v.job==='sin asignar'?'descansar':'trabajar';
  for(const a of s.agents.values())if(a.tableAction!==undefined){a.tableAction=null;a.route=null;a.nextIndex=0;}
 }
 if(s.kitchen)enableTableService(s.kitchen,w.food);
 if(!s.fishing)enableFishing(s);
 if(newGame)enableFounderResidence(s);
 s.arsenal??=createArsenal();
 refreshWildFruit(s);
}
