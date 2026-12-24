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
