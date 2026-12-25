'use strict';
// Run with node tools/test-learning.js from the repository root.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const ctx=vm.createContext({window:{}});
for(const f of ['assets/js/engine/number-theory.js','assets/js/engine/tasks.js','assets/data/lesson-data.js','assets/data/curriculum.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const {NumberEngine:N,TaskEngine:T,LEARNING_DATA:D,CURRICULUM:C}=ctx.window;
let total=0,types=new Set;
assert.deepEqual([...N.divisors(24)],[1,2,3,4,6,8,12,24]);
assert.deepEqual([...N.commonDivisors(12,18)],[1,2,3,6]);
assert.equal(N.lcm(4,6),12);assert.equal(N.isPrime(1),false);assert.equal(N.isPrime(97),true);
for(const l of Object.values(D.lessons)){
 const [g,s,t]=l.theory.id.split('.');
 assert(C.find(c=>c.grade===Number(g.slice(6))&&c.subject===s).sections.some(sec=>sec.topics.some(topic=>topic.id===t)));
 const media=l.theory.sections.flatMap(s=>s.blocks).filter(b=>b.type==='media');
 const tokens=JSON.stringify(l.theory).matchAll(/\[(obj|ref|formula):([^|\]]+)(?:\|[^\]]+)?\]/g);
 for(const [,kind,id] of tokens)assert((kind==='obj'?media:kind==='ref'?D.references:D.formulas).some(o=>o.id===id),id);
 const numbers=new Set;
 for(const c of l.tasks){
  assert(!numbers.has(c.number));numbers.add(c.number);assert(T.generators.includes(c.generator));
  let prompts=new Set;
  for(let i=0;i<200;i++){
   const seed=(Math.imul(2654435761,i)+12345)>>>0;
   const q=T.generate(c,seed),raw=T.correctSample(q);
   assert(T.check(q,raw),c.id+' '+JSON.stringify(q));
   assert.deepEqual(q,T.generate(c,seed));assert(q.prompt&&q.hint&&q.solution);
   assert.equal(T.check(q,q.type==='fields'||q.type==='select'?['999999']:q.type==='choice'?'INVALID':'INVALID'),false,c.id);
   prompts.add(q.prompt);types.add(q.type);total++;
  }
  assert(prompts.size>1,'Static generator: '+c.id);
 }
}
console.log(total+' generated cases passed; '+types.size+' answer modes.');

// Detailed explanations, valid/invalid inputs, meaningful variant distribution.
const l=Object.values(D.lessons)[0],cfg=n=>l.tasks.find(t=>t.number===n);
let modes=new Set,empty=0,nonempty=0,finiteCounts=new Set;
for(let i=0;i<300;i++){
 const seed=(Math.imul(2654435761,i)+12345)>>>0;
 for(const c of l.tasks){let q=T.generate(c,seed);assert(q.steps.length>=3,c.id);for(const s of q.steps){assert(s.label&&s.text,c.id);if(s.rows)assert(s.headers&&s.rows.length)}if(c.number===38){modes.add(q.type);if(q.type==='number')finiteCounts.add(q.answer)}if(c.number===37){q.answer.length?nonempty++:empty++;assert(q.steps.some(s=>Array.isArray(s.rows)));}}
}
assert(modes.has('choice')&&modes.has('number'));assert(finiteCounts.size>1);assert(empty&&nonempty);
for(const n of [22,29,33]){
 const q=T.generate(cfg(n),12345),sample=Number(T.correctSample(q)),p=q.answer;
 let another=p.kind==='counterexample'?p.a*(Math.floor(p.b/p.a)+1):sample+N.lcm(p.a,p.b);
 assert(T.check(q,sample+' '+another));assert(T.check(q,sample+', '+another));assert(T.check(q,sample+'; '+another));
 const bad=p.kind==='counterexample'?p.b:0;
 assert(!T.check(q,sample+' '+bad));
 assert.equal(T.analyze(q,sample+' '+bad).rows.filter(r=>r.ok).length,1);
}
const sampleSet=T.generate(cfg(8),123);assert(T.check(sampleSet,[...sampleSet.answer].reverse().join(' ')));assert(!T.check(sampleSet,'1'));assert(!T.check(sampleSet,'abc'));
// Shared progress engine and actual view generation using the browser-independent DOM surface.
const htmlCtx=vm.createContext({window:{},document:{addEventListener(){},getElementById(){return null}},localStorage:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js','assets/js/engine/number-theory.js','assets/js/engine/tasks.js','assets/js/progress.js','assets/js/lesson.js'])vm.runInContext(fs.readFileSync(f,'utf8'),htmlCtx);
const W=htmlCtx.window,L=Object.values(W.LEARNING_DATA.lessons)[0],P=W.ProgressEngine,UI=W.Learning;
const scoring=W.MathTrainerSettings.scoring,items={};let stats=P.summarize(L,items);assert.equal(stats.percent,0);
for(const c of L.tasks.filter(c=>!scoring[c.level].required))items[c.id]={solved:3};stats=P.summarize(L,items);assert.equal(stats.percent,0);assert.equal(stats.bonus,stats.bonusMax);
for(const c of L.tasks.filter(c=>scoring[c.level].required))items[c.id]={solved:7};stats=P.summarize(L,items);assert.equal(stats.percent,100);assert.equal(stats.done,44);assert.equal(stats.points,stats.max);
const expected=L.tasks.reduce((a,t)=>a+(scoring[t.level].required?scoring[t.level].weight:0),0);assert.equal(stats.max,expected);
assert(UI.theory(L).includes('href="#reference/symbols"'));assert(UI.theory(L).includes('object-divisor-model'));assert(!UI.theory(L).includes('[ref:'));let brief=UI.theory(L,true);assert(brief.includes('summary-mode')&&!brief.includes('data-model="divisor"')&&!brief.includes('block-warning')&&!brief.includes('lesson-intro')&&brief.includes('⋮'));
assert(UI.practiceView(L,'task-33').includes('stats-dialog'));assert(UI.account(W.CURRICULUM).includes('/task-01'));assert(UI.account(W.CURRICULUM,7,'algebra').includes('Немає доступних тем'));
for(const r of W.LEARNING_DATA.references)assert(UI.reference(r.id).includes(r.title),r.id);
assert(UI.reference('symbols').includes('24 ⋮ 6'));
console.log('Detailed solutions, meaningful variants, multiple responses, scoring and view rendering passed. Required max points: '+expected+'; bonus max: '+stats.bonusMax+'; expression solutions/no solutions: '+nonempty+'/'+empty+'.');
