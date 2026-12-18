import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFoundingWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,placeSpatialBuilding,requestSpatialUpgrade,stepSpatial} from '../src/simulation/spatial.ts';
import {preparePlayableCamp} from '../src/simulation/settlement.ts';
import {createChief} from '../src/simulation/chief.ts';
import {previewRelocation,relocateBuilding,demolishBuilding} from '../src/simulation/building-management.ts';
import {captureSnapshot,restoreSnapshot,validateSnapshot} from '../src/persistence/snapshot.ts';
import {deposit,quantity} from '../src/simulation/inventory.ts';
import {reconcileServices,validServices,practiceLanes} from '../src/simulation/services.ts';
import {activatePenExtension,validExpandedPen} from '../src/simulation/pen-expansion.ts';
import {storageCapacity} from '../src/simulation/storage.ts';
import {buildingStages,type Building,type BuildingKind,type Rotation} from '../src/simulation/construction.ts';

function setup(){const w=createFoundingWorld(),s=createSpatialWorld(w),chief=createChief(w);preparePlayableCamp(w,s,true);return {w,s,chief};}
type S=ReturnType<typeof setup>['s'];
function place(s:S,id:string,kind:BuildingKind):Building{
 for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++)for(const r of [0,1,2,3] as const){const b=placeSpatialBuilding(s,id,kind,{x,z},r);if(b)return b;}
 throw new Error('No site for '+kind);
}
function target(s:S,b:Building):{center:{x:number;z:number};rotation:Rotation}{
 for(let x=10;x>=-10;x--)for(let z=10;z>=-10;z--)for(const rotation of [1,2,3,0] as const){const center={x,z};if(Math.abs(x-b.center.x)+Math.abs(z-b.center.z)>5&&previewRelocation(s,b,center,rotation).ok)return {center,rotation};}
 throw new Error('No relocation site');
}
test('moving a partially built hut retains ID, stage, work and acopio; rejection is atomic and save restores geometry',()=>{
 const {w,s,chief}=setup(),b=place(s,'test-hut','cabaña');b.stage=1;b.work=1;deposit(b.materials,'madera',2);
 const original={...b.center},saved=captureSnapshot(w,s,chief);
 assert.equal(previewRelocation(s,b,s.depot.position,0).ok,false);assert.deepEqual(captureSnapshot(w,s,chief),saved);
 const t=target(s,b);assert.ok(previewRelocation(s,b,t.center,t.rotation).ok);assert.deepEqual(captureSnapshot(w,s,chief),saved);
 assert.ok(relocateBuilding(w,s,b,t.center,t.rotation).ok);assert.equal(b.id,'test-hut');assert.equal(b.stage,1);assert.equal(b.work,1);assert.equal(quantity(b.materials,'madera'),2);assert.deepEqual(b.center,t.center);assert.ok(s.grid.walkable(original));assert.equal(s.grid.walkable(b.center),false);
 const snap=captureSnapshot(w,s,chief);validateSnapshot(snap);const resumed=restoreSnapshot(snap);assert.deepEqual(captureSnapshot(resumed.world,resumed.spatial,resumed.chief),snap);stepSpatial(resumed.world,resumed.spatial,resumed.chief,true);
});
test('demolition refuses occupied sites and recovers only unspent materials',()=>{
 const {w,s,chief}=setup(),b=place(s,'test-hut','cabaña');b.stage=1;deposit(b.materials,'piedra',3);
 const a=[...s.agents.values()][0]!,old={...a.position};a.position={...b.access};a.previous={...b.access};const before=captureSnapshot(w,s,chief);
 assert.equal(demolishBuilding(w,s,b).ok,false);assert.deepEqual(captureSnapshot(w,s,chief),before);
 a.position=old;a.previous=old;const stone=quantity(s.depot.inventory,'piedra');assert.ok(demolishBuilding(w,s,b).ok);assert.equal(quantity(s.depot.inventory,'piedra'),stone+3);assert.ok(!s.buildings.includes(b));assert.ok(s.grid.walkable(b.center));validateSnapshot(captureSnapshot(w,s,chief));
});
test('completed services relocate and demolish without orphaned kitchen or training geometry',()=>{
 const {w,s,chief}=setup(),k=place(s,'test-kitchen','cocina');k.stage=buildingStages(k.kind).length;
 const range=place(s,'test-range','campo de tiro');range.stage=6;reconcileServices(s,w);
 const t=target(s,k);assert.ok(relocateBuilding(w,s,k,t.center,t.rotation).ok);assert.deepEqual(s.kitchen?.hearth,k.center);assert.ok(validServices(s));
 const r=target(s,range);assert.ok(relocateBuilding(w,s,range,r.center,r.rotation).ok);assert.deepEqual(s.archery?.lanes.find(l=>l.id===practiceLanes(range)[0]!.id)?.stand,practiceLanes(range)[0]!.stand);assert.ok(validServices(s));
 assert.ok(demolishBuilding(w,s,k).ok);assert.ok(demolishBuilding(w,s,range).ok);assert.equal(s.kitchen,null);assert.ok(validServices(s));validateSnapshot(captureSnapshot(w,s,chief));
});
test('corral geometry follows relocation, demolition removes slots and storage capacity is reconciled',()=>{
 const {w,s,chief}=setup(),b=place(s,'test-pen','corral');b.stage=6;assert.ok(s.pen&&activatePenExtension(s.pen,b));const t=target(s,b);assert.ok(relocateBuilding(w,s,b,t.center,t.rotation).ok);assert.ok(validExpandedPen(s.pen,s.buildings));assert.ok(demolishBuilding(w,s,b).ok);assert.equal(s.pen.slots.length,3);assert.equal(s.pen.cells.length,9);
 const store=place(s,'test-store','almacén');store.stage=6;s.depot.inventory.capacity+=storageCapacity(store);const capacity=s.depot.inventory.capacity;assert.ok(demolishBuilding(w,s,store).ok);assert.equal(s.depot.inventory.capacity,capacity-storageCapacity(store));validateSnapshot(captureSnapshot(w,s,chief));
});
test('fixed chief estate is large and exclusive, legacy compact estate can grow on relocation without upgrading',()=>{
 const {w,s,chief}=setup(),b=s.buildings.find(b=>b.kind==='casa del jefe')!;assert.equal(b.footprint.length,15);assert.equal(requestSpatialUpgrade(s,b).ok,false);assert.equal(b.level,1);
 // Existing compact saves are still valid; relocating uses the new fixed footprint.
 b.footprint=b.footprint.filter(p=>Math.abs(p.x-b.center.x)<=1&&Math.abs(p.z-b.center.z)<=1);validateSnapshot(captureSnapshot(w,s,chief));const t=target(s,b);assert.ok(relocateBuilding(w,s,b,t.center,t.rotation).ok);assert.equal(b.footprint.length,15);assert.equal(b.level,1);validateSnapshot(captureSnapshot(w,s,chief));
});
test('moving an armory preserves orders; demolishing preserves completed weapons and cancels unfinished orders',()=>{
 const {w,s,chief}=setup(),b=place(s,'test-armory','armería');b.stage=6;assert.ok(s.arsenal);
 s.arsenal.order={weapon:'lanza de piedra',progress:2,carrier:null};const t=target(s,b);assert.ok(relocateBuilding(w,s,b,t.center,t.rotation).ok);assert.equal(s.arsenal.order.progress,2);s.arsenal.order.progress=3;
 assert.ok(demolishBuilding(w,s,b).ok);assert.equal(s.arsenal.stock.get('lanza de piedra'),1);assert.equal(s.arsenal.order,null);validateSnapshot(captureSnapshot(w,s,chief));
 const next=place(s,'test-armory-2','armería');next.stage=6;s.arsenal.order={weapon:'mazo de piedra',progress:1,carrier:null};assert.ok(demolishBuilding(w,s,next).ok);assert.equal(s.arsenal.stock.has('mazo de piedra'),false);assert.equal(s.arsenal.order,null);validateSnapshot(captureSnapshot(w,s,chief));
});
