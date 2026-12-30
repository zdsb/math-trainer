'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const c=vm.createContext({document:{addEventListener(){},getElementById(){return null}},localStorage:{getItem(){return null},setItem(){}},console});c.window=c;
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/engine/number-theory.js',...require('./modules.cjs'),'assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/model-ui.js','assets/js/number-models.js','assets/js/story-models.js','assets/js/lesson.js','assets/js/control-test.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const {TaskEngine:T,NumberEngine:N,Learning:L,NumberModels:M,LEARNING_DATA:D,ProgressEngine:P}=c;
const lessons=Object.values(D.lessons),six=lessons[5],nine=lessons[8];
assert(nine.theory.id.endsWith('t009'));
assert(L.reference('compare-fractions').includes('data-number-model="compare"'));
assert(L.reference('formulas','fractions').includes('fraction.common'));
assert(L.theory(lessons[7]).includes('t009'));
assert(L.theory(nine).includes('#reference/compare-fractions'));
assert.equal(nine.tasks.length,98);
const sample=(cfg,i)=>T.generate(cfg,Math.imul(i+1,2654435761)>>>0);
const prod=s=>s.split(' · ').reduce((p,k)=>{let [a,b=1]=k.split('^');return p*a**b},1);
let checks=0;
for(const lesson of lessons)for(const cfg of lesson.tasks){
 const cases=new Set();
 for(let i=0;i<48;i++){
  const t=sample(cfg,i),n=cfg.sourceNumber,a=t.answer,mode=cfg.parameters.mode;
  assert(T.check(t,T.correctSample(t)),cfg.id);
  assert(!/undefined|NaN|Infinity/.test(t.prompt+JSON.stringify(t.steps)),cfg.id);
  if(!i){assert(!L.solution(t).includes('NaN'),cfg.id);L.answerControls(t,{})}
  cases.add(t.prompt);checks++;
  if(lesson===six){
   if(mode==='lcm'){let xs=t.prompt.match(/\d+/g);assert.equal(new Set(xs).size,xs.length)}
   if(mode==='both'){
    let [x,y]=t.prompt.split(': ')[1].slice(0,-1).split('; ').map(x=>prod(x.split(' = ')[1]));
    assert(x!==y);assert.equal(a[0],N.gcd(x,y));assert.equal(a[1],N.lcm(x,y));
    assert(t.hints.length>=2);assert(!t.steps.some(s=>/= (\d+) = \1$/.test(s.math)));
   }
   if(mode==='candy'){let [x,y,lo,hi]=t.prompt.match(/\d+/g).map(Number);assert(x!==y&&t.hints.length>=3);let d=N.lcm(x,y);assert(a>lo&&a<hi&&a%d===0&&a-d<=lo&&a+d>=hi)}
   if(mode==='bird')assert(t.steps[0].text.includes('хвилин'));
   if(t.ray){let [d,...xs]=a;assert.equal(d,new Set(t.ray.map(f=>+f.split('/')[1])).has(d)?d:0);
    assert(new Set(xs).size<xs.length);t.ray.forEach((f,j)=>{let [u,v]=f.split('/');assert.equal(u*d,v*xs[j])});
    let raw=T.correctSample(t);raw[1]='0';assert(!T.check(t,raw));assert(T.analyze(t,raw).credit>0);
    assert.equal(L.solution(t).split('class="ray-stack"').length-1,new Set(xs).size);
   }
  }
  if(lesson===nine){
   let fs=[...t.prompt.matchAll(/(\d+)\/(\d+)/g)].map(m=>[+m[1],+m[2]]);
   if(n===232)assert.equal(a,N.lcm(fs[0][1],fs[1][1]));
   if([233,234,236,237].includes(n))fs.forEach(([u,v],j)=>assert.equal(u*a[2*j+1],v*a[2*j]));
   if([238,239].includes(n)){let [[u,v],[w,z]]=fs;assert.equal(a,['<','=','>'][1+Math.sign(u*z-v*w)])}
   if(n===243)assert.equal(a.join(''),'БІЛОКУР');
   if(n===253&&cfg.sourcePart===1){assert(T.check(t,['9','20','1','2']));assert(!T.check(t,['1','2','2','4']));assert(!T.check(t,['3','7','4','7']))}
   if(n===259){let [price,coins]=t.prompt.match(/\d+/g).map(Number).filter(x=>x!==10);let best=0;for(let j=1;j*price<=10*coins;j++)if(j*price%10===0)best=j;assert.equal(best,a)}
  }
 }
 if(lesson===six&&[175,186].includes(cfg.sourceNumber))assert(cases.size>=3);
}
let el={dataset:{numberModel:'compare',start:'7'}};
M.mount({querySelectorAll:()=>[el]});assert(el.innerHTML.includes('21')&&el.innerHTML.includes('22'));
el.querySelectorAll=()=>[1,2,3,6].map(value=>({value}));
M.click({dataset:{nm:'compare'},closest:()=>el});assert.equal(el.innerHTML.split('class="filled"').length-1,6);
console.log('016:',checks,'generated cases and interactive comparison passed.');
