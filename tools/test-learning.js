'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const ctx=vm.createContext({window:{},document:{addEventListener(){},getElementById(){return null}},localStorage:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});
ctx.window=ctx;
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js','assets/js/engine/number-theory.js','assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/lesson.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const {NumberEngine:N,TaskEngine:T,LEARNING_DATA:D,CURRICULUM:C,ProgressEngine:P,Learning:UI,ReferenceUI:R}=ctx.window;
let total=0,types=new Set;
assert.deepEqual([...N.divisors(24)],[1,2,3,4,6,8,12,24]);
for(const l of Object.values(D.lessons)){
 const [g,s,t]=l.theory.id.split('.');
 assert(C.find(c=>c.grade===Number(g.slice(6))&&c.subject===s).sections.some(sec=>sec.topics.some(topic=>topic.id===t)));
 const blocks=l.theory.sections.flatMap(s=>s.blocks),ids=new Set();
 for(const [,kind,id] of JSON.stringify(l.theory).matchAll(/\[(obj|ref|formula):([^|\]]+)(?:\|[^\]]+)?\]/g))assert((kind==='obj'?blocks:kind==='ref'?D.references:D.formulas).some(o=>o.id===id),id);
 for(const c of l.tasks){assert(!ids.has(c.id));ids.add(c.id);for(let i=0;i<200;i++){
  const seed=(Math.imul(2654435761,i)+12345)>>>0,q=T.generate(c,seed),raw=T.correctSample(q);
  assert(T.check(q,raw),c.id+' '+JSON.stringify(q));assert.deepEqual(q,T.generate(c,seed));assert(q.prompt&&q.hint&&q.solution);if(q.type!=='guided')assert(q.hints.length&&q.hints.every(h=>typeof h==='string'&&h.length));if(['filter','filter10'].includes(c.parameters?.mode))assert.equal(q.type,'select');assert(!T.check(q,'INVALID'),c.id);types.add(q.type);total++;
 }}
 const expected=Array.from({length:39},(_,i)=>i+1);assert.deepEqual([...new Set(l.tasks.filter(x=>x.rubric!=='oral').map(x=>x.sourceNumber))],expected);assert.deepEqual([...new Set(l.tasks.filter(x=>x.rubric==='oral').map(x=>x.sourceNumber))],[1,2,3,4,5]);
 let items={};let s0=P.summarize(l,items);assert.equal(s0.percent,0);
 for(let t of l.tasks)items[t.id]={solved:7,guidedDone:true,generated:8,activeMs:2000,elapsedMs:3000};let st=P.summarize(l,items);assert.equal(st.percent,100);assert.equal(st.points,st.max);assert.equal(st.bonus,st.bonusMax);assert.equal(st.activeMs,2000*l.tasks.length);assert.equal(st.extra,6*l.tasks.length);assert.equal(st.total,l.tasks.filter(t=>P.category(t)==='score').length);
 assert(UI.theory(l).includes('object-divisor-model'));assert(!UI.theory(l).includes('[ref:'));assert(UI.theory(l,true).includes('summary-mode'));assert(UI.practiceView(l).includes('stats-dialog'));assert(UI.account(C).includes('/v5-oral-01-01'));
}
for(let r of D.references)assert(UI.reference(r.id).includes(r.title),r.id);
assert(UI.reference('formulas').includes('data-ref-example')&&!UI.reference('formulas').includes('Як застосовувати формули'));assert(UI.reference('symbols').includes('data-key="⋮"'));
assert(Math.abs(R.unitsOf('volume').find(x=>x[1]==='л')[2]/R.unitsOf('volume').find(x=>x[1]==='см³')[2]-1000)<1e-8);
assert(UI.reference('primes').includes('<option>1000</option>'));
assert(R.relation(R.unitsOf('speed').find(u=>u[1]==='км/год'),'speed').includes('0,278'));
assert(R.relation(R.unitsOf('speed').find(u=>u[1]==='км/год'),'speed').includes('math-frac'));
assert.equal(R.unitsOf('length').find(u=>u[1]==='Å')[2],1e-10);
assert(R.unitsOf('dataRate').length>=5);
for(let l of Object.values(D.lessons)){assert(UI.theory(l,true).includes('data-summary-save'));assert(!UI.theory(l).includes('data-summary-save'));assert(UI.practiceView(l).includes('data-filter="status"'))}
console.log(total+' generated cases passed, '+types.size+' answer modes; inventory, references, links and scoring OK.');
