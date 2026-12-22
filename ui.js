'use strict';
const el=id=>document.getElementById(id);
const examples=[['A:5:0,B:9:1,C:3:3,D:4:6',4],['A:10:0,B:20:2,C:5:7',4],
  ['A:7:0,B:2:2,C:6:3,D:3:7',3],['A:3:0,B:1:0,C:2:0',2],['A:2:2,B:3:7',2]];
let result,selected='RR';
const palette=['#28548f','#087c79','#a2590d','#75549e','#a93857','#395e45','#72563c','#385968'];
function table(headers,rows){
  return '<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
function detail(){
  for(const button of el('tabs').children)button.setAttribute('aria-pressed',String(selected===button.textContent));
  el('detail').innerHTML=table(['Процесс','Ирэх','Ажиллах','Эхлэх','Дуусах','Эргэлт','Хүлээлт','Анхны хариу'],
    result[selected].rows.map(r=>[r.name,r.arrival,r.run,r.start,r.finish,r.ta,r.wt,r.response]));
}
function calculate(){
  try{
    result=simulate(el('proc').value,el('quantum').value);
  }catch(err){el('error').textContent=err.message;el('results').hidden=true;return;}
  el('results').hidden=false; el('error').textContent='';
  const colors=new Map(result.FCFS.rows.map((r,i)=>[r.name,palette[i]]));
  colors.set('-','#68798d');
  const entries=Object.entries(result), end=result.FCFS.parts.slice(-1)[0].end;
  const unit=Math.max(...entries.flatMap(([,r])=>r.parts.map(s=>Math.max(30,10*s.name.length+9)/(s.end-s.start))));
  el('timeline').style.minWidth=(end*unit+120)+'px';
  el('timeline').innerHTML=entries.map(([alg,r])=>'<div class="track"><b>'+alg+(alg==='RR'?' Q='+el('quantum').value:'')+'</b><div class="strip">'+
    r.parts.map(s=>'<div class="segment" style="background:'+colors.get(s.name)+';flex:'+ (s.end-s.start)+' 1 0" title="'+s.name+' '+s.start+'–'+s.end+'">'+(s.name==='-'?'–':s.name)+'<small>'+s.start+'</small></div>').join('')+
    '<span class="end">'+end+'</span></div></div>').join('');
  el('steps').innerHTML=entries.map(([a,r])=>'<p>'+a+' '+r.parts.map(s=>(s.name==='-'?'Сул':s.name)+' '+s.start+'–'+s.end).join(' / ')+'</p>').join('');
  const min=Math.min(...entries.map(([,r])=>r.wt));
  el('compare').innerHTML=table(['Алгоритм','Дундаж эргэлт','Дундаж хүлээлт','Дундаж анхны хариу','Сэлгэлт'],entries.map(([a,r])=>[a,r.ta.toFixed(2),r.wt.toFixed(2),r.response.toFixed(2),r.switches]));
  const winners=[];
  entries.forEach(([alg,r],i)=>{if(r.wt===min){el('compare').querySelectorAll('tbody tr')[i].cells[2].className='best';winners.push(alg);}});
  el('finding').textContent='Хамгийн бага дундаж хүлээлт '+min.toFixed(2)+' нэгж ('+winners.join(', ')+'). Сэлгэлтийг gantt.ps1-ийн адил сул бус блокийн тооноос нэгийг хасаж тооцов.';
  detail();
}
function loadExample(){
  const sample=examples[el('preset').selectedIndex];
  if(!sample)return;
  el('proc').value=sample[0];el('quantum').value=sample[1];calculate();
}
el('form').noValidate=true;
el('form').onsubmit=e=>{e.preventDefault();calculate();};
el('preset').onchange=loadExample;
for(const id of ['proc','quantum'])el(id).oninput=()=>{el('preset').selectedIndex=5;el('results').hidden=true;el('error').textContent='';};
for(const b of el('tabs').children)b.onclick=()=>{selected=b.textContent;detail();};
loadExample();
