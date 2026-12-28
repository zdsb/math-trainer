'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
let c=vm.createContext({document:{addEventListener(){},getElementById(){return null}},localStorage:{getItem(){return null},setItem(){}},console});c.window=c;
for(let f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/engine/number-theory.js',...require('./modules.cjs'),'assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/number-models.js','assets/js/story-models.js','assets/js/lesson.js','assets/js/control-test.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const {TaskEngine:T,ProgressEngine:P,NumberModels:M,Learning:L,ControlTest:C,LEARNING_DATA:D}=c;
let l=D.lessons['grade-06.mathematics.t007']; assert.equal(l.tasks.length,71);
assert(L.theory(l).includes('data-number-model="fraction"'));assert(L.reference('formulas','fractions').includes('fraction.scale')); assert(L.reference('gcd-method').includes('data-multi="1"'));assert(L.reference('lcm-method').includes('data-multi="1"'));
assert(L.math('(x + 3)/65 = 4/13').includes('math-frac'));
let q={type:'set',answer:[1,2,4,8]};assert.equal(T.analyze(q,' 1, 2  4 ').credit,.75);assert.equal(T.analyze(q,'1 1 2 3').credit,.25);assert.equal(T.analyze(q,'  ').kind,'format');assert.equal(T.analyze(q,'2a').kind,'format');assert.equal(T.analyze(q,'немає').kind,'format');
let pair={type:'fields',answer:[6,'Так'],labels:['Число','Висновок'],fieldTypes:['number','boolean']};assert.equal(T.analyze(pair,['6','Ні']).credit,.5);assert.equal(T.analyze(pair,['6','']).credit,.5);assert.equal(T.analyze(pair,['6a','Так']).kind,'format');assert.equal(T.validate(pair,['','Так'],true),null);
let required=l.tasks.find(P.required),s=P.summarize(l,{[required.id]:{bestScore:.5}});assert.equal(s.done,0);assert(s.points>0&&s.percent<100);
let n=l.tasks.filter(P.required),selection=C.select(l,7,{candidates:n,word:true,unique:true});assert(selection.length>0&&selection.every(x=>n.includes(x)));assert.equal(new Set(selection.map(C.group)).size,selection.length);
let known=0;for(let lesson of Object.values(D.lessons))for(let task of lesson.tasks)for(let i=0;i<30;i++){let x=T.generate(task,(Math.imul(i,2654435761)+12345)>>>0);if(x.type==='set')assert(x.answer.length<=10);if(x.type==='bound'){assert.equal(x.fieldOptions[1].length,4);assert(T.check(x,T.correctSample(x)));known++}}
assert(known>0);
function mock(kind){let vals=[48,36,60,84,120].map(value=>({value})),msg={},el={dataset:{numberModel:kind,start:'48',multi:'1'},innerHTML:'',querySelectorAll(k){return k==='[data-nm-number]'?vals:[]},querySelector(k){return k==='.nm-feedback'?msg:null}};M.mount({querySelectorAll:()=>[el]});M.click({dataset:{nm:'start'},closest:()=>el});return el.innerHTML}
assert(mock('gcd').includes('<strong>12</strong>'));assert(mock('lcm').includes('<strong>5040</strong>'));
for(let n of [39,205]){let html=fs.readFileSync('interactive/wise-owl/grade-06/task-'+String(n).padStart(3,'0')+'.html','utf8');for(let id of ['owl-check','owl-research','owl-guide','owl-proof','owl-repeat','owl-feedback','owl-hypothesis','owl-question','owl-proof-section'])assert(html.includes('id="'+id+'"'),id);assert(!html.includes('<footer'));for(let m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);}
console.log('014: fraction lesson, 2–5 number models, exact fractions, partial scores, validation, test selection, manual list cap and owl links passed.');
