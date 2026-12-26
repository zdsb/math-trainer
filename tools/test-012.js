'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
let c=vm.createContext({document:{addEventListener(){},getElementById(){return null}},localStorage:{getItem(){return null},setItem(){}},console});c.window=c;
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js','assets/js/engine/number-theory.js','assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/number-models.js','assets/js/lesson.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
let {NumberEngine:N,NumberModels:M,TaskEngine:T,Learning:L,LEARNING_DATA:D}=c,checks=0;
for(let n=1;n<=5000;n++){
 let factors=M.factor(n),g=M.groups(n);assert(factors.every(N.isPrime));assert.equal(factors.reduce((a,b)=>a*b,1),n);let a=g.at(-1)?.all||[1];assert.deepEqual([...a].sort((a,b)=>a-b),[...N.divisors(n)]);assert.equal(new Set(a).size,a.length);assert.equal(g.reduce((p,x)=>p*(x.e+1),1),a.length);checks++;
}
let l=D.lessons['grade-06.mathematics.t005'];assert(l);
for(let cfg of l.tasks)for(let i=0;i<100;i++){let t=T.generate(cfg,Math.imul(i+1,2654435761)>>>0);assert(T.check(t,T.correctSample(t)),cfg.id);assert(!T.check(t,'INVALID'));if(t.type==='fields')assert.equal(t.labels.length,t.answer.length);if(t.type==='number'&&['gcd','gcdDivides'].includes(cfg.parameters.mode)&&cfg.sourceNumber!==142){let ns=t.prompt.match(/\d+/g).map(Number);assert.equal(t.answer,ns.reduce(N.gcd))}checks++}
for(let l of Object.values(D.lessons)){assert(l.theory.sections.at(-1).blocks.some(b=>b.type==='summary'));assert(!L.theory(l,true).includes('Головне в темі'))}
assert(L.theory(D.lessons['grade-06.mathematics.t004']).includes('data-number-model="factor"'));assert(L.reference('prime-factors').includes('data-number-model="factor"'));assert(L.reference('find-divisors').includes('data-number-model="divisors"'));assert(L.reference('gcd-method').includes('data-number-model="gcd"'));
assert(L.reference('formulas','factors').includes('НСД'));assert(D.lessons['grade-06.mathematics.t004'].theory.afterTitle);
for(let n of [139,165]){let h=fs.readFileSync('interactive/wise-owl/grade-06/task-'+n+'.html','utf8');for(let id of ['owl-check','owl-research','owl-guide','owl-proof','owl-repeat','owl-question','owl-proof-section'])assert(h.includes('id="'+id+'"'),id);assert(!h.includes('<footer'));for(let m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1])}
let target=fs.readFileSync('interactive/wise-owl/grade-06/task-071.html','utf8');assert(target.includes('target-mini'));assert(/lesson-data\.js\?v=\d+/.test(fs.readFileSync('index.html','utf8')));
console.log('012: '+checks+' checks; all divisors, gcd, inventories, linked models and source scripts passed.');
// Exercise shared model controls using the markup renderer and minimal DOM.
function model(kind,n){let inputs={'[data-nm-input]':{value:n},'[data-nm-answer]':{value:''},'[data-nm-second]':{value:42},'.nm-feedback':{textContent:''}},el={dataset:{numberModel:kind,start:String(n)},innerHTML:'',querySelector:k=>inputs[k],querySelectorAll:k=>k==='[data-nm-number]'?[inputs['[data-nm-input]'],inputs['[data-nm-second]']]:[]};M.mount({querySelectorAll:()=>[el]});return {el,inputs,click:a=>M.click({dataset:{nm:a},closest:()=>el})}}
let fm=model('factor',2940);fm.click('next');assert(fm.el.innerHTML.includes('1470'));fm.click('all');assert(fm.el.innerHTML.includes('розкладання завершено'));fm.click('self');fm.inputs['[data-nm-answer]'].value='7';fm.click('check');assert(fm.inputs['.nm-feedback'].textContent.includes('Перевір'));fm.inputs['[data-nm-answer]'].value='2';fm.click('check');assert(fm.el.innerHTML.includes('1470'));
let dm=model('divisors',210);dm.click('all');assert(dm.el.innerHTML.includes(' = 16.'));dm.click('self');dm.inputs['[data-nm-answer]'].value='2';dm.click('check');assert(dm.el.innerHTML.includes('Крок 1'));
let gm=model('gcd',28);gm.inputs['[data-nm-input]'].value=180;gm.inputs['[data-nm-second]'].value=840;gm.click('start');assert(gm.el.innerHTML.includes('<strong>60</strong>'));console.log('012 model demonstration, independent checks, backward/reset and GCD control passed.');
