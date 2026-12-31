'use strict';
const assert=require('node:assert/strict'),{ctx,T,lessons,storage}=require('./runtime.cjs')(),L=ctx.Learning;
const all=lessons.flatMap(l=>l.tasks),newLesson=lessons.find(l=>l.theory.id.endsWith('.t012')),old=lessons.find(l=>l.theory.id.endsWith('.t011'));
const parse=s=>{let [a,b]=s.trim().split(' ');if(b){let [n,d]=b.split('/').map(Number);return [Number(a)*d+n,d]}let [n,d=1]=a.split('/').map(Number);return [n,d]};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),reduce=(a,b)=>[a/gcd(a,b),b/gcd(a,b)],value=([a,b])=>a/b;
let cases=0;
for(const c of all.filter(c=>c.generator==='multiplyBook'&&[330,331,334,335,347,348,352,326].includes(c.sourceNumber)||c.generator==='partBook')){
 for(let i=0;i<160;i++){
  const t=T.generate(c,Math.imul(i+1,2654435761)>>>0);
  assert(T.check(t,T.correctSample(t)),c.id);
  assert(!/NaN|undefined|Infinity/.test(t.prompt+JSON.stringify(t.steps)),c.id);
  if(c.generator==='multiplyBook'&&[330,331,352].includes(c.sourceNumber)){
   let ms=[...t.prompt.matchAll(/(\d+(?: \d+\/\d+|\/\d+)?) грн/g)].map(m=>parse(m[1]));assert(ms.length>=1);for(let [,d] of ms)assert.equal(100%d,0,c.id);
   assert.equal(100%Number(t.answer.at(-1)),0,c.id);
   if(c.sourceNumber!==352){let a=ms[0],b=parse(t.prompt.match(/Скільки коштують (\d+(?: \d+\/\d+|\/\d+)?) кг/)[1]);assert.deepEqual([...t.answer],reduce(a[0]*b[0],a[1]*b[1]))}
  }
  if(c.generator==='multiplyBook'&&[334,335].includes(c.sourceNumber)){let m=t.prompt.match(/\(([^)]+)\)\^(\d+)/),[a,b]=parse(m[1]),k=+m[2];assert.deepEqual([...t.answer],reduce(a**k,b**k));assert(t.steps.some(s=>s.math.includes(Array(k).fill(a).join(' · '))&&s.math.includes(Array(k).fill(b).join(' · '))),c.id)}
  if(c.generator==='multiplyBook'&&[347,348].includes(c.sourceNumber)){assert(!/\d+\/\d+[a-z]/.test(t.prompt));assert(!/math-frac"><span>[^<]+<\/span><span>\d+[a-z]/.test(L.math(t.prompt)));assert.equal(t.answer.length,2*((c.sourceNumber===347?c.parameters.part>=2:c.parameters.part===1)?3:2))}
  if(newLesson.tasks.includes(c)&&[369,370].includes(c.sourceNumber)&&c.rubric==='exercises'){
   let m=t.prompt.match(/^Знайди (.+) від числа (.+)\.$/);let f=m[1].includes('%')?[parseInt(m[1]),100]:m[1].includes(',')?[Number(m[1].replace(',','.'))*100,100]:parse(m[1]);let a=parse(m[2]);assert(Math.abs(value(t.answer)-value(f)*value(a))<1e-9,c.id)
  }
  if(t.storyModel){let h=L.solution(t);assert(h.includes('relation-diagram'),c.id);assert(!/NaN|undefined|Infinity/.test(h),c.id)}
  cases++;
 }
}
for(const n of [366,367]){let unit=T.units(old).find(c=>c.sourceNumber===n);assert(unit.members.length>1);for(let i=0;i<20;i++){let t=T.generate(unit,i*198761+4);assert.equal(t.batchRows.length,unit.members.length);assert(T.check(t,T.correctSample(t)));assert(t.batchRows.every(r=>r.display!==r.task.prompt))}}
assert.equal(newLesson.tasks.length,50);assert.equal(T.units(newLesson).length,38);
let f=ctx.StoryModels.label(100,20,'10 2/11 км/год');assert(f.includes('aria-label="10 2/11 км/год"'));assert(f.includes('>2</text>')&&f.includes('>11</text>')&&f.includes('<path'));
assert(L.math('2/3 x').includes('</span></span> '));
assert(L.theory(newLesson).includes('object-fraction-of-number-model'));assert(L.reference('fraction-of-number').includes('data-reviewed-model="fractions.operations"'));assert(L.reference('story-models').includes('relation-diagram'));
assert(!ctx.ResultsStore.needsMigration());storage.set('math-trainer.results-schema','1');storage.set('math-trainer.practice.'+newLesson.theory.id,JSON.stringify({items:{}}));assert(ctx.ResultsStore.needsMigration());assert.equal(ctx.ResultsStore.snapshot().schema,1);
console.log('022:',cases,'generated cases; money, powers, coefficients, §12, shared graphics, group plans, storage version.');
