import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,createFoundingWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,enableSocial,stepSpatial} from '../src/simulation/spatial.ts';
import {createSocial,activeMeetings,planMeeting,recordConversation,cancelMeetings,bondFor} from '../src/simulation/social.ts';
import {captureSnapshot} from '../src/persistence/snapshot.ts';
import {createChief} from '../src/simulation/chief.ts';
import {exportBackup} from '../src/persistence/backup.ts';
import {importBackup} from '../src/persistence/import.ts';
import {socialDialogue} from '../src/render/dialogue.ts';
const grid={min:-47,max:47,walkable:(p:{x:number;z:number})=>Math.abs(p.x)<=47&&Math.abs(p.z)<=47};
const setup=()=>{const w=createFoundingWorld(),s=createSocial(),positions=new Map(w.villagers.map((v,i)=>[v.id,{x:6+i%4,z:6+Math.floor(i/4)}]));return {w,s,positions};};
test('planner allows three simultaneous conversations with unique participants and cells',()=>{
 const {w,s,positions}=setup();planMeeting(s,w,grid,positions,[],false,null);
 const meetings=activeMeetings(s);assert.equal(meetings.length,3);assert.equal(new Set(meetings.flatMap(m=>m.ids)).size,6);assert.equal(new Set(meetings.flatMap(m=>m.points.map(p=>p.x+','+p.z))).size,6);
 const canceled=meetings[1]!;cancelMeetings(s,m=>m.ids.includes(canceled.ids[0]),w.tick);assert.equal(activeMeetings(s).length,2);assert.ok(activeMeetings(s).includes(meetings[0]!));
});
test('eight-founder legacy world limits social activity to two pairs',()=>{
 const w=createWorld(),s=createSocial(),positions=new Map(w.villagers.map((v,i)=>[v.id,{x:6+i%4,z:6+Math.floor(i/4)}]));
 planMeeting(s,w,grid,positions,[],false,null);
 assert.equal(activeMeetings(s).length,2);
});
test('parallel encounters progress independently and completion preserves other meetings',()=>{
 const {w,s,positions}=setup();planMeeting(s,w,grid,positions,[],false,null);const [a,b]=activeMeetings(s);
 for(let i=0;i<3;i++)assert.ok(recordConversation(s,w,new Set(a!.ids),undefined,a!));
 assert.equal(bondFor(s,...a!.ids)!.encounters,1);assert.ok(activeMeetings(s).includes(b!));assert.equal(b!.talkTicks,0);
 assert.equal(recordConversation(s,w,new Set([b!.ids[0]]),undefined,b!),false);
});
test('spatial encounters and dialogue survive JSON backup while old saves remain supported',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]),c=createChief(w);enableSocial(s);
 const positions=new Map([...s.agents].map(([id,a])=>[id,a.position]));planMeeting(s.social!,w,grid,positions,[],false,null);
 const meetings=activeMeetings(s.social);assert.ok(meetings.length>1);
 const snap=captureSnapshot(w,s,c);assert.deepEqual(importBackup(exportBackup(snap)),snap);
 const old=structuredClone(snap);delete old.spatial.social!.additionalMeetings;assert.deepEqual(importBackup(exportBackup(old)),old);
 const a=meetings[0]!,v=w.villagers.find(v=>v.id===a.ids[0])!,other=w.villagers.find(v=>v.id===a.ids[1])!;
 for(const [person,partner] of [[v,other],[other,v]] as const){const agent=s.agents.get(person.id)!;agent.socialAction='talking';agent.socialPartner=partner.id;agent.executing=true;}
 a.talkTicks=1;assert.equal([socialDialogue(v,w,s),socialDialogue(other,w,s)].filter(Boolean).length,1);
 a.talkTicks=2;assert.equal([socialDialogue(v,w,s),socialDialogue(other,w,s)].filter(Boolean).length,1);
});
test('simulation produces multiple active social pairs without changing jobs',()=>{
 const w=createWorld(),s=createSpatialWorld(w,grid,[]);enableSocial(s);const jobs=w.villagers.map(v=>v.job);let parallel=false;
 for(let i=0;i<100;i++){w.food=60;for(const v of w.villagers){v.hunger=0;v.energy=100;}stepSpatial(w,s);if([...s.agents.values()].filter(a=>a.socialAction==='talking').length>=4){parallel=true;break;}}
 assert.ok(parallel);assert.deepEqual(w.villagers.map(v=>v.job),jobs);
});
