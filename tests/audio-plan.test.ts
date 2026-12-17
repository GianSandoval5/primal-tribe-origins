import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld} from '../src/simulation/spatial.ts';
import {placeBuilding} from '../src/simulation/construction.ts';
import {audioScene,activitySounds,soundDistance,readAudioSettings,defaultAudioSettings} from '../src/render/audio-plan.ts';
import {riverCenter} from '../src/world/terrain.ts';
const grid={min:-47,max:47,walkable:()=>true};
test('volume preferences validate, clamp and use defaults for invalid input',()=>{
 assert.deepEqual(readAudioSettings(null),defaultAudioSettings());assert.deepEqual(readAudioSettings({master:2,ambient:-1,music:NaN,effects:'bad'}),{master:1,ambient:0,music:.45,effects:.5});
});
test('ambient audio follows camera and nightclub needs a physically present DJ at night',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]),b=placeBuilding(s.buildings,s.grid,'club','discoteca',{x:10,z:0},0)!;b.stage=6;
 const dj=w.villagers[0]!,a=s.agents.get(dj.id)!;w.tick=135;dj.job='DJ';dj.activity='trabajar';a.position=b.center;a.executing=true;
 assert.equal(audioScene(w,s,b.center).club,0);a.clubAction='mixing';assert.equal(audioScene(w,s,b.center).club,1);assert.equal(audioScene(w,s,{x:-30,z:0}).club,0);
 assert.equal(audioScene(w,s,{x:riverCenter(0),z:0}).river,1);w.tick=0;assert.equal(audioScene(w,s,b.center).club,0);assert.ok(audioScene(w,s,b.center).daylight>=0);
});
test('activity sound uses physical actions, distance, pan and caps concurrent effects',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);for(const v of w.villagers){const a=s.agents.get(v.id)!;a.position={x:2,z:0};a.executing=true;a.buildAction='work';}
 assert.equal(activitySounds(w,s,{x:0,z:0}).length,4);assert.ok(activitySounds(w,s,{x:0,z:0}).every(e=>e.kind==='build'&&e.pan>0&&e.gain<1));assert.equal(activitySounds(w,s,{x:40,z:40}).length,0);assert.equal(soundDistance({x:0,z:0},{x:0,z:0}),1);
});
