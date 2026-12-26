'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let ctx=vm.createContext({document:{addEventListener(){},getElementById(){return null}},localStorage:{getItem(){return null},setItem(){}},console});ctx.window=ctx;
for(let f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/engine/number-theory.js','assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/lesson.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
let {LEARNING_DATA:D,TaskEngine:T,NumberEngine:N,Learning:L}=ctx,l=D.lessons['grade-06.mathematics.t004'];
let checked=0;
for(let c of l.tasks)for(let i=0;i<100;i++){let t=T.generate(c,Math.imul(i+1,1789871)>>>0);if(t.type==='factor'){let n=Number(t.prompt.match(/\d+/)[0]);assert.equal(t.answer.reduce((a,b)=>a*b,1),n);assert(t.answer.every(N.isPrime));assert(T.check(t,t.answer.slice().reverse().join(' · ')));assert(!T.check(t,'1 '+t.answer.join(' ')));checked++}if(t.type==='dualSet'){let n=Number(t.prompt.match(/\d+/)[0]);assert.deepEqual([...t.answer[0]],[...N.divisors(n)]);assert(t.answer[1].every(N.isPrime));checked++}}
for(let k of [2,5,10,25,100,8])for(let i=0;i<100;i++){let t=T.generate({generator:'primeBook',parameters:{mode:'lastRule',divisor:k}},Math.imul(i+1,26648891)>>>0);let n=+t.prompt.match(/\d+/)[0];assert.equal(t.answer,n%k===0?'Так':'Ні');checked++}
let pr=D.lessons['grade-06.mathematics.t002'];assert(L.theory(pr).includes('block-language'));assert(!L.theory(pr,true).includes('block-language'));assert(L.theory(pr).includes('formula-digits.last10'));assert(L.theory(pr).includes('lesson-to-practice'));assert(L.reference('coprime-method').includes('coprime-output'));
for(let id of ['071','105','139','165']){let html=fs.readFileSync('interactive/wise-owl/grade-06/task-'+id+'.html','utf8');assert(html.includes('wise-owl.js'));assert(html.includes('owl-check'));assert(!html.includes('<footer'));for(let m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);}
assert.deepEqual([...new Set(l.tasks.filter(x=>x.rubric!=='oral').map(x=>x.sourceNumber))],Array.from({length:34},(_,i)=>i+106));
console.log('011: '+checked+' independent mathematical checks, new lesson links, language blocks, original owl scripts and inventory passed.');
