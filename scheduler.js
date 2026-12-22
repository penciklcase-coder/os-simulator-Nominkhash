'use strict';
// A process is written as name:run:arrival. Keep its position to break ties.
function validate(raw, quantum) {
  const q = Number(quantum);
  if (!Number.isInteger(q) || q < 1 || q > 50) throw Error('Q нь 1–50 хоорондох бүхэл тоо байна.');
  if (!raw.trim()) throw Error('Процессын мэдээллээ оруулна уу.');
  const names = new Set();
  const jobs = raw.trim().split(/,|\r?\n/).map((part, order) => {
    const match = /^([A-Za-z][A-Za-z0-9]{0,5}):(\d+):(\d+)$/.exec(part.trim());
    if (!match) throw Error('Процесс бүрийг A:5:0 хэлбэрээр бичнэ үү. Мөр '+(order+1)+'-ийг шалгаарай.');
    const name=match[1].toUpperCase(), run=Number(match[2]), arrival=Number(match[3]);
    if (names.has(name)) throw Error(name+' нэр давхардсан байна.');
    names.add(name);
    if (run<1 || run>60 || arrival>100) throw Error(name+' процессын ажиллах хугацаа 1–60, ирэх хугацаа 0–100 байна.');
    return {name,run,arrival,order};
  });
  if (jobs.length<2 || jobs.length>8) throw Error('2–8 процесс оруулна уу.');
  return {jobs,q};
}
function byArrival(a,b) {return a.arrival-b.arrival || a.order-b.order;}
function timeline(){
  const parts=[];
  let time=0;
  function use(name, duration){
    if (duration<=0) return;
    const last=parts[parts.length-1];
    if(last && last.name===name) last.end+=duration;
    else parts.push({name,start:time,end:time+duration});
    time+=duration;
  }
  return {parts,use,get time(){return time;},idleUntil(t){use('-',t-time);}};
}
function fcfs(jobs){
  const cpu=timeline();
  for (const job of [...jobs].sort(byArrival)){
    cpu.idleUntil(job.arrival);
    cpu.use(job.name,job.run);
  }
  return cpu.parts;
}
function sjf(jobs){
  const cpu=timeline(), pending=[...jobs].sort(byArrival);
  while(pending.length){
    cpu.idleUntil(pending[0].arrival);
    let best=0;
    for(let i=1;i<pending.length && pending[i].arrival<=cpu.time;i++){
      if(pending[i].run<pending[best].run) best=i;
    }
    const [job]=pending.splice(best,1);
    cpu.use(job.name,job.run);
  }
  return cpu.parts;
}
function roundRobin(jobs,q){
  if (!Number.isInteger(q) || q<1 || q>50) throw Error('Q буруу байна.');
  const cpu=timeline(), ready=[], incoming=jobs.map(j=>({...j,left:j.run})).sort(byArrival);
  function receive(){
    while(incoming.length && incoming[0].arrival<=cpu.time) ready.push(incoming.shift());
  }
  while(incoming.length || ready.length){
    if(!ready.length){cpu.idleUntil(incoming[0].arrival); receive();}
    const job=ready.shift(), slice=Math.min(job.left,q);
    cpu.use(job.name,slice);
    job.left-=slice;
    // A process arriving exactly at the boundary joins before the interrupted job.
    receive();
    if(job.left) ready.push(job);
  }
  return cpu.parts;
}
function measure(jobs,parts){
  const rows=jobs.map(job=>{
    const spans=parts.filter(s=>s.name===job.name);
    const start=spans[0].start,finish=spans[spans.length-1].end;
    const ta=finish-job.arrival,wt=ta-job.run;
    return {...job,start,finish,ta,wt,response:start-job.arrival};
  });
  const mean=key=>rows.reduce((s,r)=>s+r[key],0)/rows.length;
  return {parts,rows,ta:mean('ta'),wt:mean('wt'),response:mean('response'),
    switches:parts.filter(p=>p.name!=='-').length-1};
}
function simulate(raw,quantum){
  const {jobs,q}=validate(raw,quantum);
  return {FCFS:measure(jobs,fcfs(jobs)),SJF:measure(jobs,sjf(jobs)),RR:measure(jobs,roundRobin(jobs,q))};
}
if(typeof module!=='undefined') module.exports={simulate,validate,fcfs,sjf,roundRobin,measure};
