'use strict';
const assert=require('node:assert/strict');
const {simulate}=require('./scheduler.js');
const main='A:5:0,B:9:1,C:3:3,D:4:6';
const summary=r=>[r.ta.toFixed(2),r.wt.toFixed(2),r.switches].join('/');
const intervals=r=>r.parts.map(s=>s.name+' '+s.start+'-'+s.end).join(', ');
const checked=[
  [4,'FCFS','11.75/6.50/3','A 0-5, B 5-14, C 14-17, D 17-21'],
  [4,'SJF','9.00/3.75/3','A 0-5, C 5-8, D 8-12, B 12-21'],
  [4,'RR','12.50/7.25/5','A 0-4, B 4-8, C 8-11, A 11-12, D 12-16, B 16-21'],
  [1,'RR','13.75/8.50/18','A 0-1, B 1-2, A 2-3, B 3-4, C 4-5, A 5-6, B 6-7, C 7-8, D 8-9, A 9-10, B 10-11, C 11-12, D 12-13, A 13-14, B 14-15, D 15-16, B 16-17, D 17-18, B 18-21'],
  [50,'RR','11.75/6.50/3','A 0-5, B 5-14, C 14-17, D 17-21']
];
console.log('Reference: gantt.ps1, saved PowerShell output in Part 1, page 4. TA/WT/switches');
for(const [q,alg,expected,gantt] of checked){
  const r=simulate(main,q)[alg];
  assert.equal(summary(r),expected);assert.equal(intervals(r),gantt);
  console.log('PASS',alg,'Q='+q,summary(r),intervals(r));
}
console.log('Additional hand-calculated examples: FCFS, SJF, RR (TA/WT)');
for (const [s,q,expected] of [
  ['A:10:0,B:20:2,C:5:7',4,['22.00/10.33','17.00/5.33','23.67/12.00']],
  ['A:7:0,B:2:2,C:6:3,D:3:7',3,['9.25/4.75','8.50/4.00','10.50/6.00']],
  ['A:3:0,B:1:0,C:2:0',2,['4.33/2.33','3.33/1.33','4.67/2.67']]
]){
  const actual=Object.values(simulate(s,q)).map(r=>r.ta.toFixed(2)+'/'+r.wt.toFixed(2));
  assert.deepEqual(actual,expected);
  console.log('PASS',s,'Q='+q,actual.join(' '));
}
for(const r of Object.values(simulate('B:2:2,A:3:7',2))){
  assert.equal(intervals(r),'- 0-2, B 2-4, - 4-7, A 7-10');
  assert.equal(r.wt,0);
}
assert.equal(intervals(simulate('X:3:0,Y:1:2',2).RR),'X 0-2, Y 2-3, X 3-4');
assert.equal(intervals(simulate('Z:3:0,A:3:0',2).SJF),'Z 0-3, A 3-6');
console.log('PASS idle CPU, quantum boundary, tie order');
const errors=[['',1],['A:0:0,B:1:0',1],['A:1:-1,B:3:3',1],['A:1:0,a:3:3',1],[main,0],[main,51],[main,1.5],['A:2:0',2],['A:1:0,,B:1:0',3],['A:61:0,B:1:0',2],['A:1:101,B:1:0',2]];
for(const args of errors) assert.throws(()=>simulate(...args));
console.log('PASS',errors.length,'invalid inputs');
