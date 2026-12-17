import {HISTORY_INTERVAL,historySeries,type HistoryMetric,type HistorySample} from '../simulation/history.ts';

const metrics:Record<HistoryMetric,string>={prepared:'Platos preparados',raw:'Alimentos crudos',wood:'Madera',stone:'Piedra',population:'Población total',children:'Menores de 18 años',adults:'Adultos de 18 a 59 años',elders:'60 años o más'};

export function mountHistoryPanel(){
 const root=document.createElement('details'),title=document.createElement('summary');title.textContent='Historial de la tribu';
 const range=document.createElement('select'),metric=document.createElement('select');
 range.setAttribute('aria-label','Periodo del historial');metric.setAttribute('aria-label','Indicador histórico');
 for(const [value,label] of [['60','Últimos 60 ciclos'],['300','Últimos 300 ciclos'],['all','Todo el historial disponible']]){
  const o=document.createElement('option');o.value=value!;o.textContent=label!;range.append(o);
 }
 range.value='all';
 for(const [value,label] of Object.entries(metrics)){const o=document.createElement('option');o.value=value;o.textContent=label;metric.append(o);}
 metric.value='population';
 const chart=document.createElement('canvas'),summary=document.createElement('p'),note=document.createElement('small');
 chart.className='history-chart';chart.width=480;chart.height=220;chart.setAttribute('role','img');
 note.textContent='Una muestra cada '+HISTORY_INTERVAL+' ciclos. Incluye el valor actual; se conserva con la partida.';
 root.append(title,range,metric,summary,chart,note);
 let history:readonly HistorySample[]|undefined,current:HistorySample|undefined,key='';
 function refresh(){
  if(!current||!root.open)return;
  const selected=metric.value as HistoryMetric,points=historySeries(history,current,range.value==='all'?Infinity:Number(range.value)),first=points[0]!,last=points.at(-1)!;
  const next=JSON.stringify([selected,range.value,points.map(p=>[p.tick,p[selected]])]);if(next===key)return;key=next;
  const values=points.map(p=>p[selected]),low=Math.min(...values),high=Math.max(...values),delta=last[selected]-first[selected];
  summary.textContent=metrics[selected]+' · Actual: '+last[selected]+(points.length>1?' · Cambio: '+(delta>0?'+':'')+delta+' · Mín.: '+low+' · Máx.: '+high+' · '+(last.tick-first.tick)+' ciclos':' · Aún no hay suficientes muestras.');
  chart.setAttribute('aria-label',summary.textContent+' · Tiempo '+first.tick+' a '+last.tick);
  const ctx=chart.getContext('2d');if(!ctx)return;
  const width=chart.width,height=chart.height,left=68,right=width-18,top=16,bottom=height-38,max=Math.max(1,high),span=Math.max(1,last.tick-first.tick);
  const x=(tick:number)=>left+(tick-first.tick)/span*(right-left),y=(value:number)=>bottom-value/max*(bottom-top);
  ctx.clearRect(0,0,width,height);ctx.strokeStyle='#82936d';ctx.fillStyle='#f0d5a0';ctx.font='17px sans-serif';ctx.textBaseline='middle';
  ctx.textAlign='right';
  for(const val of [0,max/2,max]){ctx.beginPath();ctx.moveTo(left,y(val));ctx.lineTo(right,y(val));ctx.stroke();ctx.fillText(Number.isInteger(val)?String(val):val.toFixed(1),left-8,y(val),left-10);}
  ctx.textBaseline='top';ctx.textAlign='left';ctx.fillText('T '+first.tick,left,bottom+9,right-left);if(points.length>1){ctx.textAlign='right';ctx.fillText('T '+last.tick,right,bottom+9,right-left);}
  ctx.lineWidth=4;ctx.strokeStyle='#b9df90';ctx.beginPath();
  points.forEach((p,i)=>{if(i===0)ctx.moveTo(x(p.tick),y(p[selected]));else ctx.lineTo(x(p.tick),y(p[selected]));});ctx.stroke();
  ctx.fillStyle='#b9df90';ctx.beginPath();ctx.arc(x(last.tick),y(last[selected]),5,0,Math.PI*2);ctx.fill();ctx.lineWidth=1;
 }
 root.ontoggle=refresh;range.onchange=refresh;metric.onchange=refresh;
 return {root,update(samples:readonly HistorySample[]|undefined,now:HistorySample){history=samples;current=now;refresh();}};
}
