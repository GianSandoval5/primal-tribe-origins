import {test} from 'node:test';
import assert from 'node:assert/strict';
import {constructionView} from '../src/render/construction-view.ts';
import {placeHut,hutStages} from '../src/simulation/construction.ts';
import {deposit} from '../src/simulation/inventory.ts';
const make=()=>placeHut([],{min:-10,max:10,walkable:()=>true},'hut',{x:4,z:0},0)!;
test('visual stages reveal only completed construction parts',()=>{const b=make();for(let stage=0;stage<=hutStages.length;stage++){b.stage=stage;const v=constructionView(b);assert.deepEqual([v.marked,v.base,v.posts,v.walls,v.roof,v.finished],Array.from({length:6},(_,i)=>stage>i));}assert.equal(constructionView(b).percent,100);});
test('progress is monotonic including work within a stage',()=>{const b=make();let last=0;for(let i=0;i<hutStages.length;i++){b.stage=i;for(let work=0;work<hutStages[i]!.work;work++){b.work=work;const n=constructionView(b).percent;assert.ok(n>=last&&n<100);last=n;}}});
test('site stock comes from actual inventory',()=>{const b=make();deposit(b.materials,'madera',2);deposit(b.materials,'piedra',4);const v=constructionView(b);assert.equal(v.wood,2);assert.equal(v.stone,4);assert.equal(v.stage,'marcado');});
