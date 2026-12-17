import {audioChannels,defaultAudioSettings,readAudioSettings,clampVolume,audioScene,activitySounds,type AudioChannel,type AudioSettings} from './audio-plan.ts';
import type {World} from '../simulation/world.ts';
import type {SpatialWorld} from '../simulation/spatial.ts';
import type {Point} from '../world/navigation.ts';
type Layer={gain:GainNode;source:AudioBufferSourceNode};
export class GameAudio{
 private context:AudioContext|null=null;
 private buses:Record<AudioChannel,GainNode>|null=null;
 private layers:Layer[]=[];
 private lastTick=-1;
 private beat=0;
 private nextBeat=0;
 private paused=true;
 private enabling=false;
 settings:AudioSettings=defaultAudioSettings();
 constructor(){try{this.settings=readAudioSettings(JSON.parse(localStorage.getItem('primal-audio-settings')??'null'));}catch{/* storage unavailable */}}
 get enabled(){return this.context!==null;}
 get running(){return this.context?.state==='running';}
 async enable(){
  if(this.enabling)return false;this.enabling=true;
  try{
   if(!this.context){
    const c=new AudioContext();this.context=c;
    const master=c.createGain(),ambient=c.createGain(),music=c.createGain(),effects=c.createGain();
    this.buses={master,ambient,music,effects};master.connect(c.destination);for(const n of [ambient,music,effects])n.connect(master);
    for(const channel of audioChannels)this.buses[channel].gain.value=channel==='master'?0:this.settings[channel];
    const buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate),samples=buffer.getChannelData(0);let seed=714,previous=0;
    for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;previous=.88*previous+.12*(seed/4294967296*2-1);samples[i]=previous;}
    for(const [type,hz] of [['lowpass',380],['bandpass',1100],['highpass',2200]] as const){
     const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();source.buffer=buffer;source.loop=true;filter.type=type;filter.frequency.value=hz;gain.gain.value=0;source.connect(filter).connect(gain).connect(ambient);source.start();this.layers.push({source,gain});
    }
   }
   await this.context.resume();this.nextBeat=this.context.currentTime;return this.context.state==='running';
  }catch{await this.dispose();return false;}finally{this.enabling=false;}
 }
 private fade(node:GainNode,value:number){const c=this.context;if(c)node.gain.setTargetAtTime(value,c.currentTime,.08);}
 setVolume(channel:AudioChannel,value:number){this.settings[channel]=clampVolume(value);if(this.buses)this.fade(this.buses[channel],channel==='master'&&this.paused?0:this.settings[channel]);try{localStorage.setItem('primal-audio-settings',JSON.stringify(this.settings));}catch{/* storage unavailable */}}
 setPaused(value:boolean){if(value===this.paused)return;this.paused=value;if(this.buses)this.fade(this.buses.master,value?0:this.settings.master);if(this.context&&!value)this.nextBeat=this.context.currentTime;}
 private tone(bus:'music'|'effects'|'ambient',hz:number,length:number,volume:number,type:OscillatorType='sine',pan=0,endHz=hz){
  const c=this.context,b=this.buses;if(!c||!b||this.paused||volume<=0)return;
  const now=c.currentTime,osc=c.createOscillator(),gain=c.createGain(),stereo=c.createStereoPanner();
  osc.type=type;osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(Math.max(20,endHz),now+length);
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,volume),now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+length);
  stereo.pan.value=pan;osc.connect(gain).connect(stereo).connect(b[bus]);osc.onended=()=>{osc.disconnect();gain.disconnect();stereo.disconnect();};osc.start(now);osc.stop(now+length+.02);
 }
 update(w:World,s:SpatialWorld,listener:Point,paused:boolean){
  this.setPaused(paused);const c=this.context;if(!c||!this.running||paused||!this.buses)return;
  const scene=audioScene(w,s,listener);
  const volumes=[.12*scene.wind,.23*scene.river,.24*scene.rain];
  this.layers.forEach((layer,i)=>this.fade(layer.gain,volumes[i]??0));
  if(w.tick!==this.lastTick){this.lastTick=w.tick;
   const pitches={build:140,gather:220,forge:310,practice:120,water:420,defense:85};
   for(const e of activitySounds(w,s,listener))this.tone('effects',pitches[e.kind],.16,.055*e.gain,e.kind==='water'?'sine':'triangle',e.pan,pitches[e.kind]*.65);
   if(scene.daylight>.55&&scene.rain<.45&&w.tick%7===0){this.tone('ambient',1380,.18,.025,'sine',.4,2200);}
   else if(scene.daylight<.25&&w.tick%9===0)this.tone('ambient',2600,.10,.012,'sine',-.3,2200);
  }
  if(c.currentTime>=this.nextBeat){
   const party=scene.club>.08,step=this.beat++%8;this.nextBeat=c.currentTime+(party?.48:.84);
   if(party){this.tone('music',100,.22,.13*scene.club,'sine',0,42);if(step%2===1)this.tone('music',330,.12,.025*scene.club,'triangle');this.tone('music',[110,130.81,146.83,164.81][step%4]!,.35,.045*scene.club,'triangle');}
   else{const scale=scene.daylight>.45?[146.83,174.61,196,220,261.63]:[110,130.81,146.83,164.81,196];this.tone('music',scale[[0,2,1,3,2,4,3,1][step]!]!,.65,.026,'sine',step%2?.22:-.22);if(step%4===0)this.tone('music',65,.38,.035,'sine',0,36);}
  }
 }
 async dispose(){const c=this.context;this.context=null;this.buses=null;for(const layer of this.layers){try{layer.source.stop();}catch{/* already stopped */}layer.source.disconnect();layer.gain.disconnect();}this.layers=[];this.paused=true;this.lastTick=-1;if(c&&c.state!=='closed')try{await c.close();}catch{/* browser ended context */}}
}
export function mountAudioPanel(root:HTMLElement,audio:GameAudio){
 const heading=document.createElement('h2');heading.textContent='Sonido del juego';const toggle=document.createElement('button'),status=document.createElement('p');toggle.type='button';toggle.textContent='Activar sonido';status.setAttribute('role','status');status.textContent='El sonido comienza solo cuando lo activas.';root.append(heading,toggle,status);
 toggle.onclick=async()=>{toggle.disabled=true;if(audio.enabled){await audio.dispose();toggle.textContent='Activar sonido';status.textContent='Sonido desactivado.';}else{const ok=await audio.enable();toggle.textContent=ok?'Silenciar sonido':'Activar sonido';status.textContent=ok?'Sonido activado.':'No se pudo activar el audio en este navegador.';}toggle.disabled=false;};
 const names={master:'Volumen general',ambient:'Naturaleza y ambiente',music:'Música',effects:'Efectos de actividades'};
 for(const channel of audioChannels){const label=document.createElement('label'),input=document.createElement('input');label.textContent=names[channel];input.type='range';input.min='0';input.max='100';input.value=String(Math.round(audio.settings[channel]*100));input.oninput=()=>audio.setVolume(channel,Number(input.value)/100);label.append(input);root.append(label);}
}
