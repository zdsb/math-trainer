'use strict';
const assert=require('node:assert/strict'),{ctx,lessons,T}=require('./runtime.cjs')(),L=ctx.Learning;
const all=lessons.flatMap(l=>l.tasks.map(c=>({...c,topicId:l.theory.id}))),gcd=(a,b)=>b?gcd(b,a%b):a;
for(const c of all){assert(c.categories?.length,c.id);assert(['class','home','oral'].includes(c.work),c.id);if(c.rubric==='oral')assert.equal(c.work,'oral')}
let application=all.filter(c=>c.rubric==='application');assert.deepEqual([...new Set(application.map(c=>c.sourceNumber))].sort((a,b)=>a-b),[136,137,138,259,260]);
let filters={topics:lessons.map(l=>l.theory.id),categories:'all',rubric:['application'],level:'all',work:'all',status:'all',credit:'all'};
assert.deepEqual(all.filter(c=>L.matchesTask(c,filters,c.topicId)).map(c=>c.id),application.map(c=>c.id));
let n=0,balanced=0,groupPromotions=0;
for(let c of all.filter(c=>[13,14].includes(c.sourceNumber)||['filter10','classifySet','reviewMultiple'].includes(c.parameters.mode)))for(let i=0;i<100;i++){
 let t=T.generate(c,Math.imul(i+1,2654435761)>>>0);assert(T.check(t,T.correctSample(t)),c.id);
 if(c.parameters.sourcePair){let [a,b]=t.prompt.match(/\d+/g).map(Number),g=gcd(a,b),[u,v]=c.parameters.sourcePair;assert.notEqual(a,b);assert(a<=Math.ceil(u*1.3)&&b<=Math.ceil(v*1.2));assert.deepEqual([...t.answer],Array.from({length:g},(_,i)=>i+1).filter(x=>g%x===0))}
 if(t.type==='select'){assert(t.options.length>=2*t.answer.length,c.id);balanced++}n++;
}
for(let l of lessons)for(let c of T.units(l).filter(c=>c.members))for(let i=0;i<12;i++){
 let t=T.generate(c,i*196613);if(t.batchRows.some(r=>r.task.autoSet)&&t.batchRows.every(r=>r.task.autoSet||r.task.type==='set')){assert(t.batchRows.every(r=>r.task.autoSet));groupPromotions++}for(let row of t.batchRows)if(row.task.type==='set')assert(row.task.answer.length<=6);assert(T.check(t,T.correctSample(t)));n++;
}
const book=all.find(c=>c.sourceNumber===69&&c.parameters.mode==='reviewDiff');assert(book);let t=T.generate(book,1234);assert.equal(t.storyRelation.total,t.storyRelation.x*2+t.storyRelation.delta);assert(L.solution(t).includes('relation-diagram'));
const theory=L.theory(lessons.find(l=>l.theory.id.endsWith(".t011")));assert(theory.includes('Модель 17'));assert(theory.includes('object-fraction-multiply-model'));assert(theory.includes('math-accent-1'));assert(theory.includes('application-diagram'));
for(let f of ctx.LEARNING_DATA.formulas.filter(f=>f.id.startsWith('applied.'))){assert(f.derived?.length&&f.example);assert(L.formula(f,true).includes('formula-derived'))}
const ref=L.reference('fraction-multiplication');assert(ref.includes('data-reviewed-model="fractions.operations"'));let stories=all.filter(c=>c.categories.includes('story')),covered=0;
for(let c of stories){let t=T.generate(c,1234);let h=L.solution(t);if(t.storyModel){assert(h.includes('relation-diagram'),c.id);assert(!/NaN|undefined|Infinity/.test(h),c.id)}if(t.quantitySpec||t.storyModel||t.storyRelation||t.storyBars||t.storyGroups||t.workDiagram||t.motion)covered++}
console.log('021:',n,'focused generated cases;',balanced,'balanced choices;',groupPromotions,'uniform group promotions; source metadata, filter, model, reference, diagram; model coverage',covered+'/'+stories.length);
