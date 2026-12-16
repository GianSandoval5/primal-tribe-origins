import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cameraPreset,cameraModes,renderQuality,panelInitiallyOpen} from '../src/render/scene-view.ts';
test('all camera presets have finite offsets and closer views use lower elevation',()=>{for(const mode of cameraModes)assert.ok(cameraPreset(mode).offset.every(Number.isFinite));assert.ok(cameraPreset('cerca').offset[1]<cameraPreset('aldea').offset[1]);assert.ok(cameraPreset('aldea').offset[1]<cameraPreset('panorámica').offset[1]);});
test('mobile rendering limits density and shadow resolution without hiding world',()=>{assert.deepEqual(renderQuality(390,3),{pixelRatio:1.25,shadowSize:1024});assert.deepEqual(renderQuality(1200,3),{pixelRatio:1.75,shadowSize:2048});assert.equal(renderQuality(390,1).pixelRatio,1);assert.equal(panelInitiallyOpen(650),false);assert.equal(panelInitiallyOpen(651),true);});

test('camera offsets satisfy a three-coordinate setter for every mode',()=>{const set=(x:number,y:number,z:number)=>[x,y,z];for(const mode of cameraModes){const preset=cameraPreset(mode);assert.deepEqual(set(...preset.offset),[...preset.offset]);}});
