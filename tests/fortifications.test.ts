import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildingCost,requestUpgrade,sleepBonus,type Building,type BuildingKind} from '../src/simulation/construction.ts';
import {createInventory} from '../src/simulation/inventory.ts';
import {buildingGrid} from '../src/simulation/interiors.ts';
import {hostileGrid,refugeGoal,canPlaceFortification,MAX_REFUGES} from '../src/simulation/fortifications.ts';
import {findPath} from '../src/world/navigation.ts';
function building(kind:BuildingKind,stage=6):Building{return {id:'b',kind,center:{x:0,z:0},rotation:0,footprint:Array.from({length:9},(_,i)=>({x:i%3-1,z:Math.floor(i/3)-1})),access:{x:0,z:2},level:1,upgrade:null,stage,work:0,materials:createInventory(18)};}
const grid={min:-4,max:4,walkable:(p:{x:number;z:number})=>Math.abs(p.x)<=1};
test('wall blocks its entire footprint, gate allows only friendly axial passage when complete',()=>{const from={x:0,z:3},to={x:0,z:-3},wall=building('muralla'),gate=building('puerta defensiva',5);assert.equal(findPath(buildingGrid(grid,[wall]),from,to),null);assert.equal(findPath(buildingGrid(grid,[gate]),from,to),null);gate.stage=6;const friendly=buildingGrid(grid,[gate]);assert.ok(findPath(friendly,from,to));assert.equal(friendly.walkable({x:1,z:0}),false);assert.equal(findPath(hostileGrid(friendly,[gate]),from,to),null);assert.equal(requestUpgrade(gate),false);assert.equal(sleepBonus(gate),0);});
test('refuge offers a reachable single cell only after completion and excludes reservations',()=>{const b=building('refugio',5),from={x:0,z:3};assert.equal(refugeGoal([b],buildingGrid(grid,[b]),from,[]),null);b.stage=6;const g=buildingGrid(grid,[b]);assert.deepEqual(refugeGoal([b],g,from,[]),b.center);assert.equal(refugeGoal([b],g,from,[b.center]),null);assert.equal(hostileGrid(g,[b]).walkable(b.center),false);assert.equal(canPlaceFortification(Array.from({length:MAX_REFUGES},()=>b),'refugio'),false);assert.deepEqual(buildingCost('muralla'),{madera:4,piedra:14,work:16});});
