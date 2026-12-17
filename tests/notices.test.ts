import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,enableKitchen} from '../src/simulation/spatial.ts';
import {deposit} from '../src/simulation/inventory.ts';
import {resourceNotice} from '../src/simulation/notices.ts';
test('resource notice requires actual shortage or waiting; no alert while travelling',()=>{const w=createWorld(),v=w.villagers[0]!,s=createSpatialWorld(w,undefined,[]);enableKitchen(s);v.job='cocinero';v.activity='trabajar';const a=s.agents.get(v.id)!;assert.equal(resourceNotice(v,w,s),null);a.blocked=true;assert.equal(resourceNotice(v,w,s),'¡Sin ingredientes!');deposit(s.depot.inventory,'peces',1);assert.equal(resourceNotice(v,w,s),null);v.job='leñador';assert.equal(resourceNotice(v,w,s),'¡Sin árboles!');v.activity='esperar alimento';v.hunger=90;w.food=0;assert.equal(resourceNotice(v,w,s),'¡Sin comida!');});
