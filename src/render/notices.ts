import * as THREE from 'three';
import type {ResourceNotice} from '../simulation/notices.ts';
import {dialogueLines,type DialogueLine} from './dialogue.ts';
type BubbleLabel=ResourceNotice|DialogueLine;
const dialogueSet=new Set<string>(dialogueLines);
const textures=new Map<BubbleLabel,THREE.CanvasTexture>();
function texture(label:BubbleLabel){
 let existing=textures.get(label);if(existing)return existing;
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=96;
 const ctx=canvas.getContext('2d')!;const social=dialogueSet.has(label),romantic=label.startsWith('♥');ctx.fillStyle=romantic?'#fae0da':social?'#f3e7cb':'#352a24';ctx.strokeStyle=romantic?'#be6375':social?'#73936a':'#e8be70';ctx.lineWidth=5;
 ctx.beginPath();ctx.roundRect(5,5,374,70,14);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(176,75);ctx.lineTo(192,93);ctx.lineTo(208,75);ctx.closePath();ctx.fill();
 ctx.fillStyle=romantic?'#84364e':social?'#26372b':'#fce8bd';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 28px sans-serif';ctx.fillText(label,192,40,355);
 existing=new THREE.CanvasTexture(canvas);existing.colorSpace=THREE.SRGBColorSpace;textures.set(label,existing);return existing;
}
export function createNotice(){const material=new THREE.SpriteMaterial({transparent:true,depthWrite:false});const sprite=new THREE.Sprite(material);sprite.scale.set(2.45,.61,1);sprite.position.set(0,2.45,0);sprite.visible=false;return sprite;}
export function updateNotice(sprite:THREE.Sprite,label:BubbleLabel|null){sprite.visible=!!label;if(label){const map=texture(label);if(sprite.material.map!==map){sprite.material.map=map;sprite.material.needsUpdate=true;}}}
