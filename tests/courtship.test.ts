import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../src/simulation/world.ts';
import {createSpatialWorld,enableSocial} from '../src/simulation/spatial.ts';
import {createSocial,recordConversation,romanceStage,courtshipScore,planMeeting,activeMeetings,bondFor} from '../src/simulation/social.ts';
import {socialDialogue,affectionateGesture} from '../src/render/dialogue.ts';
const grid={min:-47,max:47,walkable:()=>true};
function encounter(w:ReturnType<typeof createWorld>,s:ReturnType<typeof createSocial>,a:string,b:string){
 s.meeting={ids:[a,b],points:[{x:2,z:2},{x:3,z:2}],started:w.tick,talkTicks:0};
 for(let i=0;i<3;i++)assert.ok(recordConversation(s,w,new Set([a,b])));w.tick+=20;
}
test('courtship progresses from acquaintance to friendship, interest, courtship and couple',()=>{
 const w=createWorld(),s=createSocial(),a=w.villagers[0]!,b=w.villagers[1]!;
 assert.equal(romanceStage(w,s,a,b),'Conocidos');
 for(const stage of ['Amistad','Interés mutuo','Cortejo','Pareja']){encounter(w,s,a.id,b.id);assert.equal(romanceStage(w,s,a,b),stage);}
 assert.equal(a.partnerId,b.id);assert.equal(b.partnerId,a.id);
});
test('mutual familiarity prioritizes continuing courtship without preventing independent pairs',()=>{
 const w=createWorld(),s=createSocial(),a=w.villagers[0]!,b=w.villagers[1]!,c=w.villagers.find(v=>v.sex===b.sex&&v.id!==b.id)!;
 encounter(w,s,a.id,b.id);encounter(w,s,a.id,b.id);
 assert.ok(courtshipScore(s,w,a,b)>courtshipScore(s,w,a,c));
 const positions=new Map(w.villagers.map((v,i)=>[v.id,{x:6+i%4,z:6+Math.floor(i/4)}]));
 planMeeting(s,w,grid,positions,[],false,null);assert.ok(activeMeetings(s).some(m=>m.ids.includes(a.id)&&m.ids.includes(b.id)));assert.equal(activeMeetings(s).length,2);
});
test('romantic stages and scores exclude minors, relatives and already committed nonpartners',()=>{
 const w=createWorld(),s=createSocial(),a=w.villagers[0]!,b=w.villagers[1]!;
 b.ageYears=17;assert.equal(romanceStage(w,s,a,b),null);assert.equal(courtshipScore(s,w,a,b),0);
 b.ageYears=25;b.parentIds=[a.id];assert.equal(romanceStage(w,s,a,b),null);
 b.parentIds=[];a.partnerId='someone';assert.equal(romanceStage(w,s,a,b),null);
});
test('hearts and affectionate gesture require real conversation and mutual courtship',()=>{
 const w=createWorld(),sp=createSpatialWorld(w,grid,[]);enableSocial(sp);const s=sp.social!,a=w.villagers[0]!,b=w.villagers[1]!;
 for(let i=0;i<3;i++)encounter(w,s,a.id,b.id);
 s.meeting={ids:[a.id,b.id],points:[{x:2,z:2},{x:3,z:2}],started:w.tick,talkTicks:1};
 const x=sp.agents.get(a.id)!,y=sp.agents.get(b.id)!;x.position={x:2,z:2};y.position={x:3,z:2};x.socialPartner=b.id;y.socialPartner=a.id;x.executing=y.executing=true;x.socialAction=y.socialAction='talking';
 assert.ok(affectionateGesture(a,w,sp));assert.ok([socialDialogue(a,w,sp),socialDialogue(b,w,sp)].some(p=>p?.startsWith('♥')));
 y.socialAction='walking';assert.equal(affectionateGesture(a,w,sp),false);
 assert.equal(bondFor(s,a.id,b.id)?.encounters,3);
});
