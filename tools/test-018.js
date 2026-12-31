'use strict';
const assert=require('node:assert/strict'),{lessons,T,ctx,storage}=require('./runtime.cjs')(),P=ctx.ProgressEngine,C=ctx.ControlTest,L=ctx.Learning;
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const frac=s=>{let [a,b]=s.split('/').map(Number);return [a,b]};
const value=(s,d)=>{let [a,b]=s.trim().split(' ');if(b){let [n,k]=frac(b);assert.equal(k,d);return Number(a)*d+n}if(a.includes('/')){let [n,k]=frac(a);assert.equal(k,d);return n}return Number(a)*d};
let groups=0,count=0;
for(const l of lessons){
 const units=T.units(l),source=units.flatMap(c=>c.members||[c]);assert.equal(source.length,l.tasks.length);assert.equal(new Set(source.map(c=>c.id)).size,l.tasks.length);
 for(const c of units.filter(c=>c.members)){
  groups++;assert(c.members.every(m=>m.rubric===c.rubric&&m.sourceNumber===c.sourceNumber&&m.level===c.level&&m.work===c.work));
  for(let i=0;i<65;i++){
   let seed=Math.imul(i+1,2654435761)>>>0,t=T.generate(c,seed),raw=T.correctSample(t),keys=t.batchRows.map((r,j)=>T.conditionKey(c.members[j],r.task));
   assert.equal(t.batchRows.length,c.members.length,c.id);assert.equal(new Set(keys).size,keys.length,c.id);
   assert(T.check(t,raw),c.id);assert.equal(T.analyze(t,raw).credit,1);assert(!T.check(t,[]));assert.equal(T.analyze(t,[]).credit,0);
   let partial=raw.map((v,j)=>j<t.batchRows[0].length?v:'');let a=T.analyze(t,partial);assert(!a.ok,c.id);assert.equal(a.credit,1/t.batchRows.length,c.id);
   assert.equal(T.validate(t,partial,true),null,c.id);
   assert(!t.hints.some(x=>!x.trim()));assert.equal(t.steps.at(-1).label,'Інші пункти');assert(t.steps[0].text.includes('Розглянемо пункт'));
   if(c.batchPlan.pattern)assert(t.batchRows.every(r=>r.display!==r.task.prompt),c.id);
   if(c.id==='t009-oral-001-01-group'){let total=Number(t.prompt.match(/займає (\d+)/)[1]);let times=t.batchRows.map(r=>Number(r.display.match(/\d+/)[0]));assert.equal(new Set(times).size,4);for(let j=0;j<times.length;j++){let k=gcd(total,times[j]);assert.deepEqual(Array.from(t.batchRows[j].task.answer),[times[j]/k,total/k])}}
   if(c.id==='t009-exercises-232-01-group')for(let row of t.batchRows){let den=row.display.match(/\d+\/\d+/g).map(f=>frac(f)[1]);assert.equal(row.task.answer,den.reduce(lcm))}
   if(c.id==='t009-preparation-261-01-group')for(let row of t.batchRows){let m=row.display.match(/^(.+) ([+−]) (.+)$/u),d=Number(row.display.match(/\/(\d+)/)[1]);let n=value(m[1],d)+(m[2]==='+'?1:-1)*value(m[3],d),g=gcd(n,d);assert(n>0);assert.deepEqual(Array.from(row.task.answer),[n/g,d/g])}
   count++;
  }
  let t=T.generate(c,11),markup=L.answerControls(t,{draft:T.correctSample(t)});assert(markup.includes('batch-grid'));assert.equal((markup.match(/class="batch-row"/g)||[]).length,c.members.length);
  const old={};for(let m of c.members)old[m.id]={solved:1,activeMs:100};assert(P.done(P.groupRecord(c,old)));assert.equal(P.groupRecord(c,old).activeMs,100*c.members.length);
  delete old[c.members[0].id];assert(!P.done(P.groupRecord(c,old)));assert.equal(P.groupRecord(c,old).bestScore,(c.members.length-1)/c.members.length);
  // Saving a completed grouped record supersedes the fallback without deleting the originals.
  old[c.id]={solved:1,activeMs:42};assert.equal(P.groupRecord(c,old).activeMs,42);
  let test=C.record(l,[c]);test.items[0].draft=T.correctSample(test.items[0].task);assert.equal(C.score(l,test).correct,1);
  const historical=C.record(l,[c.members[0]]);historical.items[0].draft=T.correctSample(historical.items[0].task);assert.equal(C.score(l,historical).correct,1);
 }
}
const l=lessons[8],c=l.tasks.find(x=>x.id==='t009-exercises-242-01');
const conditions=new Set();for(let i=0;i<100;i++){let t=T.generate(c,Math.imul(i,2654435761)>>>0);assert(!t.fixed);conditions.add(t.prompt);let fs=t.ordering.map(x=>frac(x.label)),values=fs.map(([a,b])=>a/b);assert.equal(new Set(values).size,4);assert(values.some((x,j)=>j&&values[j-1]>x));assert.deepEqual(Array.from(t.answer),[...t.ordering].sort((a,b)=>{let [x,y]=frac(a.label),[u,v]=frac(b.label);return x*v-u*y}).map(x=>x.value))}
assert(conditions.size>80);
assert(L.theory(l).includes('data-reviewed-model="fractions.properties"'));
let html=L.practiceView(l,'t009-oral-001-01');assert(html.includes('stats-dialog'));
console.log('018:',groups,'grouped units;',count,'generated sets; partial/full scoring, legacy records, historical tests, 242, 261, 232 and oral-1 independently checked.');
