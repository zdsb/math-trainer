'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const c=vm.createContext({document:{addEventListener(){},getElementById(){return null}},localStorage:{getItem(){return null},setItem(){}},console});c.window=c;
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/engine/number-theory.js',...require('./modules.cjs'),'assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/number-models.js','assets/js/story-models.js','assets/js/lesson.js','assets/js/control-test.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const {TaskEngine:T,NumberEngine:N,Learning:L,NumberModels:M,LEARNING_DATA:D,ProgressEngine:P}=c;
let l7=D.lessons['grade-06.mathematics.t007'],l8=D.lessons['grade-06.mathematics.t008'],l6=D.lessons['grade-06.mathematics.t006'];assert.equal(l8.tasks.length,104);assert.equal(l6.theory.chapterSummary.length,15);
assert(L.chapterSummary(l6).includes('#reference/lcm-method'));assert(L.theory(l7).includes('data-number-model="pie"'));assert(L.theory(l8).includes('data-number-model="reduce"'));assert(L.reference('fraction-reduction').includes('data-number-model="reduce"'));assert(L.reference('formulas','fractions').includes('fraction.reduce'));
let checks=0;
for(let cfg of l8.tasks)for(let i=0;i<100;i++){let t=T.generate(cfg,(Math.imul(i+1,2654435761))>>>0);assert(T.check(t,T.correctSample(t)));let m=cfg.parameters.mode;
if(t.fractionPairs){assert.equal(N.gcd(...t.answer),1);assert(t.answer.every(x=>Number.isSafeInteger(x)&&x>0));assert(L.answerControls(t,{}).includes('fraction-field'))}
if(m==='reduce'){let [a,b]=t.prompt.match(/(\d+)\/(\d+)/).slice(1).map(Number);assert.equal(a*t.answer[1],b*t.answer[0]);assert.equal(t.answer[0],a/N.gcd(a,b))}
if(m==='irreducible')for(let v of t.options){let [a,b]=v.split('/').map(Number);assert.equal(t.answer.includes(v),N.gcd(a,b)===1)}
if(m==='group')for(let v of t.options){let [a,b,c,d]=v.match(/\d+/g).map(Number);assert.equal(t.answer.includes(v),a*d===b*c)}
if(m==='owlPages')assert.equal(P.category(cfg),'owl');checks++}
let identify=T.generate(l7.tasks[0],1);assert.equal(identify.hints.length,0);
let triple=T.generate(l7.tasks.find(x=>x.sourceNumber===192),1);assert.equal((L.answerControls(triple,{}).match(/class="fraction-field"/g)||[]).length,3);assert.equal(triple.steps.at(-1).label,'Відповідь');
let angle=T.generate(l7.tasks.find(x=>x.sourceNumber===202),1);assert(!L.promptMarkup(angle).includes(', BD'));assert(L.promptMarkup(angle,{hintIndex:2}).includes(', BD'));assert(L.promptMarkup(angle,{revealed:true}).includes((90+angle.diagram.deg)+'°'));
for(let n of [203,204]){let t=T.generate(l7.tasks.find(x=>x.sourceNumber===n),1),m=t.motion;assert(L.solution(t).includes('motion-diagram'));assert.equal(m.kind==='catch'?m.v*m.time:m.v*m.time+m.s*(m.delay+m.time),m.dist)}
assert(L.math('(19 · (11 + 5))/(38 · (20 − 8))').includes('math-frac'));
let el={dataset:{numberModel:'pie',start:'1'},innerHTML:''};M.mount({querySelectorAll:()=>[el]});for(let k of [3,6,9]){assert.equal((el.innerHTML.match(/<path /g)||[]).length,k);if(k<9)M.click({dataset:{nm:'pie-next'},closest:()=>el})}
let h=fs.readFileSync('interactive/wise-owl/grade-06/task-231.html','utf8');for(let id of ['owl-check','owl-research','owl-guide','owl-proof','owl-repeat','owl-feedback','owl-hypothesis','owl-question','owl-proof-section','owl-numeric'])assert(h.includes('id="'+id+'"'));assert(!h.includes('<footer'));for(let m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
console.log('015: '+checks+' independent generator cases; chapter summary, formula rendering, fraction controls, pie, angle/motion diagrams, owl integration passed.');
