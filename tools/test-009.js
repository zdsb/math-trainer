'use strict';
// Independent arithmetic/specification tests for lesson 2 and the shared interfaces.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const ctx=vm.createContext({document:{addEventListener(){},getElementById(){return null}},localStorage:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}},console});ctx.window=ctx;
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/engine/number-theory.js',...require('./modules.cjs'),'assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/story-models.js','assets/js/lesson.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const {LEARNING_DATA:D,TaskEngine:T,Learning:UI,ReferenceUI:R,ProgressEngine:P,CURRICULUM:C}=ctx,l=D.lessons['grade-06.mathematics.t002'],first=D.lessons['grade-06.mathematics.t001'];
const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i),yes=x=>x?'Так':'Ні',par=x=>x%2===0?'Парне':'Непарне',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let total=0;
for(let c of l.tasks)for(let j=0;j<260;j++){
 let p=c.parameters,i=p.part,m=p.mode,t=T.generate(c,(Math.imul(j+1,2654435761)+1291)>>>0),s=t.prompt,ns=[...s.matchAll(/\d+(?:,\d+)?/g)].map(x=>Number(x[0].replace(',','.'))),a=t.answer,expected;
 switch(m){
 case 'oralTruth':expected=yes(i<2?ns[1]%ns[0]===0:ns[0]%ns[1]===0);break;
 case 'oralMultiples':{let k=ns[0];assert(T.check(t,[k,2*k,3*k,4*k].join(' ')));assert(!T.check(t,[k,k,k,k].join(' ')));assert(!T.check(t,[k,2*k,3*k,4*k+1].join(' ')));break}
 case 'oralDivisors':expected=range(1,ns[0]).filter(x=>ns[0]%x===0);break;
 case 'classify':expected=[...t.options].filter(x=>p.set===42?i===0?x%2===1:i===1?x%10===0:x%5===0&&x%10!==0:p.set===43?x%[2,5,10][i]===0:x%2===0);break;
 case 'packs':expected=yes(ns[1]%5===0);break;
 case 'parityExamples':{let ok=x=>x>=a.lo&&x<=a.hi&&x%2===(i<2?0:1)&&(x%5===0)===(i%2===1);let vals=range(a.lo,a.hi).filter(ok);assert(vals.length>=2);assert(T.check(t,vals.slice(0,2).join(' ')));assert(!T.check(t,vals[0]+' '+vals[0]));assert(!T.check(t,vals[0]+' '+vals[1]+' '+(a.hi+10)));break}
 case 'parityTruth':expected=yes([true,false,true,false,true,true,false][i]);break;
 case 'parityTable':expected=['Парне','Парне','Непарне','Парне','Непарне'][i];break;
 case 'intervalDigits':expected=range(ns[0]+1,ns[1]-1).filter(x=>p.kind===47?x%2===1:x%({48:2,49:5,50:10}[p.kind])===0);break;
 case 'permutations':{let ds=s.match(/цифри (.*?), кожну/)[1].split(', ').sort().join('');expected=range(1000,9999).filter(x=>x%5===0&&String(x).split('').sort().join('')===ds);break}
 case 'appendDigit':expected=range(0,9).filter(x=>(ns[0]*10+x)%ns[1]===0);break;
 case 'maxDigits':{let [len,k,ban]=ns,found;for(let x=10**len-1;x>=10**(len-1);x--){let z=String(x);if(x%k===0&&new Set(z).size===len&&(ban===undefined||!z.includes(String(ban)))){found=x;break}}expected=found;break}
 case 'discover':expected=range(1,ns[0]).map(x=>x*ns[1]);break;
 case 'extremeExpression':{let k=ns[1],v=range(p.plus?100:10,p.plus?999:99).filter(x=>(x+(p.plus?ns[0]:-ns[0]))%k===0);expected=p.plus?v[0]:v.at(-1);break}
 case 'repdigit':expected=yes(p.kind===58&&i===0);break;
 case 'sumProduct':expected=i?'Ні':'Парне';break;
 case 'manyParity':expected=par(ns[1]);break;
 case 'productFromSum':expected=yes(ns[0]%2!==ns[1]%2);break;
 case 'oddGroups':expected=yes(ns[0]>=ns[1]&&ns[0]%2===ns[1]%2);break;
 case 'rectangle':expected=yes(range(1,Math.floor(Math.sqrt(ns.at(-1)))).some(x=>x*(x+1)===ns.at(-1)));break;
 case 'algebraParity':{let vals=range(1,20).map(n=>i===0?2*n:i===1?2*n+1:i===2?n*(n+1):(2*n-1)*(2*n+ns.at(-1)));assert(vals.every(x=>par(x)===par(vals[0])));expected=par(vals[0]);break}
 case 'pigeonhole':expected='Так';break;
 case 'factorialZeros':{let n=ns.at(-1),product=range(1,n).reduce((x,y)=>x*BigInt(y),1n);expected=(String(product).match(/0*$/)||[''])[0].length;break}
 case 'signPuzzle':{let target=ns.at(-1),found=false;for(let mask=0;mask<256;mask++){let v=1;for(let k=2;k<=9;k++)v+=(mask>>(k-2)&1?-1:1)*k;if(v===target)found=true}assert.equal(t.questions.at(-1).answer,yes(found));break}
 case 'reviewRatio':{let [sum,k]=ns;expected=[sum/(k+1),sum*k/(k+1)];break}
 case 'reviewDiff':{let [sum,k]=ns;expected=[(sum-k)/2,(sum+k)/2];break}
 case 'reviewDecimals':expected=(ns[0]*ns[1]-ns[2]/ns[3]-ns[4])/(i===0?ns[5]:1);break;
 case 'owlGrid':{let g=t.owlGrid,[x,y,z,w]=[g[0],g[2],g[6],g[8]],target=[x,x+y,y,x+z,x+y+z+w,y+w,z,z+w,w];assert.equal(t.questions.at(-1).answer,yes(same(target,g)));break}
 default:throw Error(m);
 }
 if(expected!==undefined)assert(typeof expected==='number'?Math.abs(expected-a)<1e-8:same(expected,a),c.id+' '+s+' expected '+JSON.stringify(expected)+' got '+JSON.stringify(a));
 assert(T.check(t,T.correctSample(t)));assert(!T.check(t,'INVALID'));assert(t.steps.every(x=>x.label&&x.text));if(t.questions)assert(t.questions.every(q=>q.options.includes(q.answer)&&new Set(q.options).size===q.options.length));total++;
}
for(let mode of ['unitsDigit','evenDigit','oddDigit','twoDigits'])for(let seed=0;seed<100;seed++){let t=T.generate({generator:'lastDigitBook',parameters:{mode}},seed),nums=[...t.prompt.matchAll(/\d+/g)].map(x=>+x[0]);assert(same(t.answer,[Math.floor(nums[0]/nums[1]),nums[0]%nums[1]]))}
assert.notEqual(P.key(l),P.key(first));assert(UI.theory(first).includes('#course/6/mathematics/t002'));assert(UI.theory(l).includes('#course/6/mathematics/t001'));
assert(UI.theory(l).includes('object-last-digit-model')&&UI.theory(l).includes('object-parity-model'));assert(UI.theory(l,true).includes('formula-parity.even'));assert(UI.reference('formulas').includes('formula-divisibility.last-two'));assert(UI.reference('divisibility-rules').includes('digit-reference-input'));assert(UI.reference('natural').includes('Парне число'));assert(UI.account(C).includes('/t002/'));assert(Number(ctx.MathTrainerSettings.buildVersion)>=9);
for(let p of [2,3])for(let n=1;n<=10;n++){let svg=R.powerGrid(p,n);assert.equal((svg.match(/<line /g)||[]).length,(p===2?2:6)*(n-1));assert.equal((svg.match(/<polygon /g)||[]).length,p===2?1:3)}
const stub=()=>({value:'',innerHTML:'',textContent:'',disabled:false,querySelector(){return null}});
let nodes=Object.fromEntries(['power-page','power-table','power-range','power-input','power-result','power-model'].map(id=>[id,stub()]));nodes['power-page'].dataset={power:'3'};nodes['power-page'].querySelector=()=>stub();nodes['power-input'].value='23';ctx.document.getElementById=id=>nodes[id]||null;
let root={querySelector(){return null}};R.mount(root);
assert(nodes['power-model'].innerHTML.includes('3³ = 27')&&nodes['power-model'].innerHTML.includes('умовна модель'));assert(nodes['power-result'].innerHTML.includes('12\u202f167'));assert.equal((nodes['power-model'].innerHTML.match(/<line /g)||[]).length,12);
R.click({dataset:{powerNumber:'30'}});assert(nodes['power-model'].innerHTML.includes('10³ = 1000'));assert.equal((nodes['power-model'].innerHTML.match(/<line /g)||[]).length,54);
nodes['power-page'].dataset.power='2';R.click({dataset:{powerNumber:'23'}});assert(nodes['power-model'].innerHTML.includes('3² = 9'));assert(nodes['power-result'].innerHTML.includes('529'));assert.equal((nodes['power-model'].innerHTML.match(/<line /g)||[]).length,4);
nodes['power-input'].value='1/2';root.onrefinput({target:{id:'power-input',matches(){return false}}});assert(nodes['power-model'].innerHTML.includes('без поділу'));assert(nodes['power-result'].innerHTML.includes('0,25'));
console.log('009: '+total+' independent topic-2 cases, 400 formula examples, cross-links, progress isolation and power-model subdivisions passed.');
