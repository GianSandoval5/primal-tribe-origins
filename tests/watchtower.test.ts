import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildingCost,placeBuilding,planBuild,executeBuild,completed,requestUpgrade,sleepBonus,type Building} from '../src/simulation/construction.ts';
import {createInventory,deposit} from '../src/simulation/inventory.ts';
import {canPlaceWatchtower,supportingTowers,towerSupport,MAX_WATCHTOWERS} from '../src/simulation/watchtower.ts';
import {createRaids,tickRaids} from '../src/simulation/incursions.ts';
import {buildingGrid} from '../src/simulation/interiors.ts';
const grid={min:-47,max:47,walkable:()=>true};
function tower(){return placeBuilding([],grid,'t','torre de vigilancia',{x:-5,z:0},3)!;}
test('tower uses real construction stages, exact cost and never becomes a home',()=>{const b=tower();assert.ok(b);const cost=buildingCost(b.kind);assert.deepEqual(cost,{madera:18,piedra:6,work:19});const bag=createInventory(12),depot={position:{x:0,z:8},inventory:createInventory(80)};deposit(depot.inventory,'madera',cost.madera);deposit(depot.inventory,'piedra',cost.piedra);for(let i=0;i<100&&!completed(b);i++){const a=planBuild(b,bag,depot);assert.notEqual(a.kind,'wait');if(a.kind!=='wait')assert.ok(executeBuild(b,bag,depot,a.goal,a));}assert.ok(completed(b));assert.deepEqual(depot.inventory.items,{});assert.equal(requestUpgrade(b),false);assert.equal(sleepBonus(b),0);assert.equal(buildingGrid(grid,[b]).walkable(b.center),false);assert.equal(buildingGrid(grid,[b]).walkable(b.access),true);});
test('only complete occupied nearby towers contribute once',()=>{const b=tower();const incident={...b.access};assert.equal(towerSupport([b],incident,[b.access]),0);b.stage=6;assert.equal(supportingTowers([b],incident).length,1);assert.equal(towerSupport([b],incident,[]),0);assert.equal(towerSupport([b],incident,[b.access,b.access]),1);assert.equal(towerSupport([b],{x:47,z:47},[b.access]),0);assert.equal(canPlaceWatchtower(Array.from({length:MAX_WATCHTOWERS},()=>b)),false);assert.equal(canPlaceWatchtower([]),true);});
test('manned tower doubles a guard contribution, no unoccupied bonus',()=>{const b=tower();b.stage=6;const p=b.access,s=createRaids(0);tickRaids(s,120,[p],[]);for(let i=121;i<123;i++)assert.equal(tickRaids(s,i,[p],[p],towerSupport([b],p,[p])),null);assert.equal(s.active!.defense,4);assert.equal(tickRaids(s,123,[p],[p],towerSupport([b],p,[p])),'repelled');});
