export const DAY_TICKS=240;
export const SEASON_DAYS=6;
export const WEATHER_TICKS=80;
export const TRANSITION_TICKS=10;
export type Season='primavera'|'verano'|'otoño'|'invierno';
export type Weather='despejado'|'nublado'|'lluvia'|'tormenta';
export const seasons:readonly Season[]=['primavera','verano','otoño','invierno'];
export const weatherKinds:readonly Weather[]=['despejado','nublado','lluvia','tormenta'];
const profiles:Record<Weather,{cloud:number;rain:number;wind:number}>={despejado:{cloud:.12,rain:0,wind:.12},nublado:{cloud:.85,rain:0,wind:.32},lluvia:{cloud:1,rain:.65,wind:.48},tormenta:{cloud:1,rain:1,wind:1}};
const weights:Record<Season,readonly number[]>={primavera:[40,25,25,10],verano:[65,20,10,5],otoño:[30,35,25,10],invierno:[20,35,30,15]};
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const blend=(a:number,b:number,t:number)=>a+(b-a)*t;
function random(index:number,salt:number){let x=(index^salt)>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296;}
export function seasonAt(tick:number):Season{return seasons[Math.floor(tick/(DAY_TICKS*SEASON_DAYS))%seasons.length]!;}
export function weatherAtPeriod(period:number):Weather{
 if(period<=0)return 'despejado';
 let roll=random(period,42)*100;const chance=weights[seasonAt(period*WEATHER_TICKS)];
 for(let i=0;i<chance.length;i++){roll-=chance[i]!;if(roll<0)return weatherKinds[i]!;}return 'tormenta';
}
export interface Environment {day:number;hour:number;season:Season;weather:Weather;daylight:number;twilight:number;cloud:number;rain:number;wind:number;windAngle:number;lightning:number;sunAngle:number}
// Derived only from the simulation clock: pause, restore and reload never reroll the weather.
export function environmentAt(tick:number,fraction=0):Environment{
 if(!Number.isSafeInteger(tick)||tick<0||!Number.isFinite(fraction))throw new Error('Reloj ambiental inválido');
 const time=tick+clamp(fraction),day=Math.floor(tick/DAY_TICKS)+1,hour=((time/DAY_TICKS*24+6)%24);
 const angle=(hour-6)*Math.PI/12,solar=Math.sin(angle),daylight=clamp((solar+.08)/.55),twilight=clamp(1-Math.abs(solar)/.32);
 const period=Math.floor(time/WEATHER_TICKS),offset=time-period*WEATHER_TICKS,weather=weatherAtPeriod(period),previous=weatherAtPeriod(period-1);
 const t=clamp(offset/TRANSITION_TICKS),smooth=t*t*(3-2*t),a=profiles[previous],b=profiles[weather];
 const wind=blend(a.wind,b.wind,smooth),windAngle=random(period,712)*Math.PI*2;
 const flashAt=18+random(period,99)*42;
 // One soft light pulse per storm period, without rapid or repeated flashes.
 const lightning=weather==='tormenta'?Math.max(0,1-Math.abs(offset-flashAt)/1.6):0;
 return {day,hour,season:seasonAt(tick),weather,daylight,twilight,cloud:blend(a.cloud,b.cloud,smooth),rain:blend(a.rain,b.rain,smooth),wind,windAngle,lightning,sunAngle:angle};
}
// Advisory only: uses the same rain thresholds as natural irrigation and crop slowdown.
// The renderer receives fractional time, so the next simulation tick can still differ.
export function environmentAdvisories(e:Pick<Environment,'season'|'rain'>):string[]{
 const messages:string[]=[];
 if(e.rain>=.85)messages.push('Visibilidad reducida');
 if(e.rain>=.55)messages.push('Riego natural');
 if(e.season==='invierno'||e.rain>=.85)messages.push('Cultivos lentos');
 return messages;
}
export function environmentLabel(e:Environment):string{
 const hours=Math.floor(e.hour),minutes=Math.floor((e.hour-hours)*60+1e-7);return 'Día '+e.day+' · '+String(hours).padStart(2,'0')+':'+String(Math.min(59,minutes)).padStart(2,'0')+' · '+e.season+' · '+e.weather+environmentAdvisories(e).map(message=>' · '+message).join('');
}
