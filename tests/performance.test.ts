import {test} from 'node:test';
import assert from 'node:assert/strict';
import {graphicsSettings,createFrameSample,addFrame,frameReport,createAdaptiveQuality,adaptQuality,adaptiveSettings,animationInterval,shouldAnimate} from '../src/render/performance.ts';
test('graphics modes preserve auto caps, lower mobile rendering cost and bound invalid pixel ratios',()=>{assert.deepEqual(graphicsSettings(390,3,'auto'),{pixelRatio:1.25,shadowSize:1024,shadows:true});assert.deepEqual(graphicsSettings(390,3,'ahorro'),{pixelRatio:1,shadowSize:512,shadows:false});assert.deepEqual(graphicsSettings(1400,4,'alta'),{pixelRatio:2,shadowSize:2048,shadows:true});assert.equal(graphicsSettings(390,NaN,'auto').pixelRatio,1);});
test('frame report measures actual samples, ignores suspended gaps and reports absent simulation',()=>{const s=createFrameSample();assert.deepEqual(frameReport(s),{fps:0,tickMs:null});for(let i=0;i<60;i++)addFrame(s,1/60,i===0?8:0,i===0?1:0);addFrame(s,8,1000,1);addFrame(s,NaN,0,0);assert.deepEqual(frameReport(s),{fps:60,tickMs:8});assert.deepEqual(frameReport(createFrameSample()),{fps:0,tickMs:null});});

test('automatic graphics decreases quality after sustained low FPS and restores slowly',()=>{
 const s=createAdaptiveQuality();assert.equal(adaptQuality(s,24),false);assert.ok(adaptQuality(s,24));assert.equal(s.tier,1);
 assert.equal(adaptQuality(s,40),false);assert.equal(adaptQuality(s,22),false);assert.ok(adaptQuality(s,22));assert.equal(s.tier,2);
 for(let i=0;i<4;i++)assert.equal(adaptQuality(s,55),false);assert.ok(adaptQuality(s,55));assert.equal(s.tier,1);
 assert.deepEqual(adaptiveSettings(390,3,'auto',2),graphicsSettings(390,3,'ahorro'));assert.deepEqual(adaptiveSettings(390,3,'alta',2),graphicsSettings(390,3,'alta'));assert.equal(adaptiveSettings(1400,2,'auto',1).shadowSize,1024);
});
test('distance-based animation cadence preserves nearby and selected poses and forces tick refresh',()=>{
 assert.equal(animationInterval(50,'ahorro',2,true,120),0);assert.equal(animationInterval(4,'ahorro',2,false,120),0);assert.equal(animationInterval(50,'alta',2,false,120),0);
 assert.equal(animationInterval(50,'auto',0,false,14),66);assert.equal(animationInterval(50,'auto',0,false,100),125);assert.equal(shouldAnimate(100,50,125),false);assert.ok(shouldAnimate(100,50,125,true));assert.ok(shouldAnimate(200,50,125));assert.ok(shouldAnimate(0,-Infinity,125));
});
