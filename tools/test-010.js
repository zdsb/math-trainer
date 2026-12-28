'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const ctx=vm.createContext({document:{addEventListener(){},getElementById(){return null}},localStorage:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}},console});ctx.window=ctx;
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/engine/number-theory.js',...require('./modules.cjs'),'assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/story-models.js','assets/js/lesson.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const {LEARNING_DATA:D,TaskEngine:T,Learning:UI,ReferenceUI:R}=ctx;let count=0;for(let l of Object.values(D.lessons))for(let c of l.tasks)for(let j=0;j<90;j++){let t=T.generate(c,(Math.imul(j+1,2654435761)+1291)>>>0);assert(t.steps.length, c.id);assert(T.check(t,T.correctSample(t)),c.id+' '+t.prompt);assert(!/undefined|NaN/.test(t.prompt+' '+t.solution),c.id+' '+t.solution);if(t.type==='choice')assert(t.options.includes(t.answer),c.id);if(t.questions)for(let q of t.questions)assert(q.options.includes(q.answer),c.id);count++}
const l=D.lessons['grade-06.mathematics.t003'];assert.equal(l.tasks.filter(t=>t.sourceNumber>=72&&t.sourceNumber<=105).length>34,true);for(let n=72;n<=105;n++)assert(l.tasks.some(t=>t.sourceNumber===n),String(n));
let owl=D.lessons['grade-06.mathematics.t002'].tasks.find(t=>t.sourceNumber===71);let t=T.generate(owl,0);assert.equal(t.answer,'Ні');assert.equal(t.owlGrid.join(','),'4,6,5,7,18,9,6,10,7');let history={};history[T.conditionKey(owl,t)]=1;assert.equal(T.chooseVariant(owl,history,[],null,()=>0).seed,0);let football=l.tasks.find(t=>t.sourceNumber===105);assert.equal(T.generate(football,1).answer,'Ні');for(let f of D.formulas.filter(x=>x.id.startsWith('digits.')))assert(Object.values(D.lessons).some(l=>l.theory.sections.some(s=>s.blocks.some(b=>b.id===f.id))||l.theory.afterLessons?.some(b=>b.id===f.id)),f.id);
console.log('Generated and checked '+count+' variants across '+Object.keys(D.lessons).length+' topics; topic 3 has '+l.tasks.length+' task entries.');
// Independent checks of topic 3 selection and numeric solution logic.
let independent=0;
for(let c of l.tasks)for(let j=0;j<80;j++){let t=T.generate(c,(Math.imul(j+1,1597334677)+167)>>>0),p=c.parameters,n=p.number,i=p.part,nums=[...t.prompt.matchAll(/\d+/g)].map(x=>+x[0]),actual=null;switch(p.mode){
case 'filter':{let k=n===3?3:i===0?3:i===1?9:n===79?6:45;actual=t.options.filter(x=>x%k===0&&(n!==3||x%2===1));break}
case 'sumTable':{let x=t.number;actual=[String(x).split('').reduce((a,b)=>a+Number(b),0),x%t.divisor===0?'Так':'Ні'];break}
case 'oneDigit':case 'missing':{let pat=t.prompt.match(/\d*\*\d*/)[0],k=n===76||n===84?9:n===86?15:n===88?6:3;actual=t.options.filter(d=>{let x=Number(pat.replace('*',d));return x%k===0&&(n!==87||x%2===1)});break}
case 'sharing':{actual=nums[0]%(n===77?3:9)===0?'Так':'Ні';break}
case 'interval':{let [k,lo,hi]=nums;actual=Array.from({length:hi-lo-1},(_,j)=>lo+j+1).filter(v=>v%k===0);break}
case 'add':{let [x,k]=nums;actual=(k-x%k)%k;break}
case 'twoDigits':{let pat=t.prompt.match(/\d*\*\d*\*\d*/)[0],k=n===93?15:n===94?45:n===95?18:9;actual=[];for(let a=0;a<10;a++)for(let b=0;b<10;b++){let x=Number(pat.replace('*',a).replace('*',b));if(x>=1000&&x<=9999&&x%k===0)actual.push(x)}actual.sort((a,b)=>a-b);break}
case 'extraRule':actual=nums[0]%p.divisor===0?'Так':'Ні';break;
}if(actual!==null){assert.equal(JSON.stringify(t.answer),JSON.stringify(actual),c.id+' '+t.prompt);independent++}}
console.log(independent+' independent topic-3 arithmetic and selection checks passed.');
