'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const ctx=vm.createContext({document:{addEventListener(){},getElementById(){return null}},localStorage:{getItem(){return null},setItem(){}},console});
ctx.window=ctx;
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/engine/number-theory.js',...require('./modules.cjs'),'assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/story-models.js','assets/js/lesson.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const {TaskEngine:T,LEARNING_DATA:D,ReferenceUI:R,Learning:UI}=ctx,lesson=Object.values(D.lessons)[0];
const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>i+a),yes=x=>x?'Так':'Ні',eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let count=0;
for(const c of lesson.tasks)for(let i=0;i<200;i++){
 let t=T.generate(c,(Math.imul(2654435761,i)+12345)>>>0),p=c.parameters,m=p.mode,j=p.part||0,n=[...t.prompt.matchAll(/\d+(?:,\d+)?/g)].map(x=>Number(x[0].replace(',','.'))),a=t.answer,expect;
 switch(m){
 case 'divide':expect=n[0]/n[1];break;
 case 'divisor':expect=n[0]/n[1];break;
 case 'dividend':expect=n[0]*n[1];break;
 case 'oralDecimal':expect=j<2?n[0]-n[1]:j<4?n[0]*n[1]:n[0]/n[1];break;
 case 'oralRem':expect=n[0]*n[1]+n[2];break;
 case 'truth':expect=yes(j<4?n[1]%n[0]===0:n[0]%n[1]===0);break;
 case 'filter':case 'filter10':{let v=t.options,tail=n.slice(v.length);expect=v.filter(x=>m==='filter10'?(j?x%tail[0]!==0:x%tail[0]===0):[()=>tail[0]%x===0,()=>x%tail[0]===0,()=>tail[0]%x===0&&tail[1]%x===0,()=>tail[0]%x===0&&x%tail[1]===0][j]());break}
 case 'extreme':expect=j===1?1:n[0];break;
 case 'divisors':expect=range(1,n[0]).filter(x=>n[0]%x===0);break;
 case 'sharing':expect=yes(n[0]%n[1]===0);break;
 case 'any':case 'anyCommon':{let k=m==='any'?n.at(-1):n.at(-2),b=n.at(-1),l=range(1,k*b).find(x=>x%k===0&&x%b===0);assert.equal(a.k,m==='any'?k:l);assert.equal(a.count,p.count||1);break}
 case 'common':expect=range(1,Math.min(...n)).filter(x=>n.every(k=>k%x===0));break;
 case 'digits':case 'interval':expect=range(n[1]+(m==='interval'?1:0),n[2]-(m==='interval'?1:0)).filter(x=>p.divisor?n[0]%x===0:x%n[0]===0);break;
 case 'bound':{let [x,y,b]=n,vals=range(1,b-1).filter(z=>z%x===0&&z%y===0);assert.equal(a.count,p.upper?String(vals.length):'Безліч');assert.equal(a.k,range(1,x*y).find(z=>z%x===0&&z%y===0));break}
 case 'implication':{let ds=n.slice(0,-1),z=n.at(-1);expect=yes(range(1,ds.reduce((x,y)=>x*y,1)*z).every(x=>!ds.every(y=>x%y===0)||x%z===0));break}
 case 'residue':expect=range(0,n[0]-1).find(x=>(n[1]+(p.diff?-x:x))%n[0]===0);break;
 case 'expression':{let coeff=n[0],mod=n.at(-1),off=p.offset?n[1]:0;let valid=range(1,mod*4).filter(x=>(coeff*x+off)%mod===0);let period=valid[0];expect=period===1?'Усі натуральні n':'n кратне '+period;assert(valid.every(x=>x%period===0));assert(p.offset||!t.hints[0].includes('доданок'));assert(!t.solution.includes('Доданок 0'));break}
 case 'simplify':expect=n[0]*n[1]*n[2]*n[3];break;
 case 'equation':expect=n[2]/(n[0]+n[1]);break;
 case 'vegetables':expect=(n[0]-n[1]*n[2])/n[3];break;
 case 'prep':expect=[Math.floor(n[0]/n[1]),n[0]%n[1]];break;
 case 'proof':assert(range(1,9).every(x=>Number(String(x).repeat(p.digits))%n.at(-1)===0));break;
 case 'digitPuzzle':{let factor=p.remove?17:41,vals=range(1,9).map(x=>x*factor).filter(x=>x<100&&String(x).includes(String(x/factor)));assert(t.questions[2].answer===vals.join(' і '));break}
 case 'sumGiven':case 'sumNeither':assert.equal(t.questions[1].answer,m==='sumGiven'&&j===0?'Так, може':'Ні');break;
 case 'owl':assert.equal(t.questions.at(-1).answer,'Тетраедр');break;
 default:throw Error(m);
 }
 if(expect!==undefined)assert(typeof expect==='number'?Math.abs(expect-a)<1e-8:eq(expect,a),c.id+' '+t.prompt+' expected '+JSON.stringify(expect)+' got '+JSON.stringify(a));
 if(t.questions)assert(t.questions.every(q=>q.options.includes(q.answer)&&new Set(q.options).size===q.options.length));
 assert(!UI.solution(t).includes('solve-arrow'));
 count++;
}
const val=(s,p)=>Array.from(R.powerValue(s,p).result,String);
assert.deepEqual(val('-0,5',2),['1','4']);assert.deepEqual(val('-0,5',3),['-1','8']);assert.deepEqual(val('1/3',3),['1','27']);assert.deepEqual(val('+.5',2),['1','4']);assert.deepEqual(val('0',3),['0','1']);assert.deepEqual(val('123456789',3),['1881676371789154860897069','1']);assert.throws(()=>R.powerValue('1/0',2));assert.equal(R.powerDecade(20n),11n);assert.equal(R.powerDecade(21n),21n);
assert(UI.reference('squares').includes('data-power="2"'));assert(UI.reference('cubes').includes('data-power="3"'));assert(UI.reference('primes').includes('twin-prime'));
// Test the actual browser-independent formula generator, not a reimplementation.
const js=fs.readFileSync('assets/js/rhombus.js','utf8');
vm.runInContext(js.slice(js.indexOf('const F='),js.indexOf("$('calc-mode').innerHTML"))+'\n'+js.slice(js.indexOf('function formulaExerciseFor'),js.indexOf('function formulaTaskNew')),ctx);
for(let i=0;i<12;i++)for(let j=0;j<300;j++){
 let t=vm.runInContext('formulaExerciseFor('+i+')',ctx),v=t.values,m=vm.runInContext('modes['+i+']',ctx);
 assert(!m.valid||m.valid(v));assert(t.answer>0&&Number.isInteger(t.answer));let expected=[()=>4*v[0],()=>v[0]/4,()=>v[0]*v[1],()=>v[0]/v[1],()=>v[0]/v[1],()=>v[0]*v[1]/2,()=>2*v[0]/v[1],()=>180-v[0],()=>v[0]/2,()=>2*v[0],()=>v[0]/2,()=>2*v[0]][i]();assert.equal(t.answer,expected);
}
console.log('008: '+count+' independent task-oracle cases; exact power arithmetic; 3600 rhombus formula cases passed.');
const stub=()=>({value:'',textContent:'',innerHTML:'',disabled:false,insertAdjacentHTML(pos,s){this.innerHTML+=s},addEventListener(){},querySelector(){return null}});
const nodes={};for(let id of ['power-page','power-table','power-range','power-input','power-result','power-model'])nodes[id]=stub();
nodes['power-page'].dataset={power:'2'};nodes['power-input'].value='3';let prev=stub(),home=stub();nodes['power-page'].querySelector=s=>s.includes('prev')?prev:home;
ctx.document.getElementById=id=>nodes[id]||null;
let root={querySelector(){return null}};R.mount(root);
assert.equal(nodes['power-range'].textContent,'1 – 10');assert(prev.disabled&&home.disabled);
R.click({dataset:{powerNav:'next'}});assert.equal(nodes['power-range'].textContent,'11 – 20');
R.click({dataset:{powerNumber:'12'}});assert(nodes['power-result'].innerHTML.includes('144'));
nodes['power-input'].value='123';root.onrefinput({target:{id:'power-input',matches(){return false}}});assert.equal(nodes['power-range'].textContent,'121 – 130');
R.click({dataset:{powerNav:'home'}});assert.equal(nodes['power-range'].textContent,'1 – 10');
nodes['power-page'].dataset.power='3';nodes['power-input'].value='0,5';root.onrefinput({target:{id:'power-input',matches(){return false}}});assert(nodes['power-result'].innerHTML.includes('0,125'));
console.log('008: shared table event handlers and calculator synchronization passed.');
