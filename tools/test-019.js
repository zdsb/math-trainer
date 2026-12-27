'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),{ctx,lessons,T}=require('./runtime.cjs')(),L=ctx.Learning;
const l=lessons.find(x=>x.theory.id.endsWith('.t010')),old=lessons.find(x=>x.theory.id.endsWith('.t009'));
assert(l);assert.deepEqual([...new Set(l.tasks.filter(x=>x.rubric!=='oral').map(x=>x.sourceNumber))],Array.from({length:54},(_,i)=>264+i));
const g=(a,b)=>b?g(b,a%b):a<0n?-a:a;
const q=(a,b=1n)=>{let d=g(a,b);return [a/d,b/d]};
const add=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]);
function val(s){s=s.trim().replace(',','.');if(/^\d+ \d+\/\d+$/.test(s)){let [w,f]=s.split(' ');return add(q(BigInt(w)),val(f))}if(s.includes('/')){let [a,b]=s.split('/').map(BigInt);return q(a,b)}if(s.includes('.')){let [a,b]=s.split('.');return q(BigInt(a+b),10n**BigInt(b.length))}return q(BigInt(s))}
function evaluate(s){let tokens=s.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?|[()+−]/g),i=0;function atom(){if(tokens[i]==='('){i++;let z=expr();assert.equal(tokens[i++],')');return z}return val(tokens[i++])}function expr(){let a=atom();while(i<tokens.length&&tokens[i]!==')'){let op=tokens[i++],b=atom();assert(['+','−'].includes(op));a=add(a,op==='+'?b:neg(b))}return a}let a=expr();assert.equal(i,tokens.length);return a}
function answer(t){return t.mixedAnswer?add(q(BigInt(t.answer[0])),q(BigInt(t.answer[1]),BigInt(t.answer[2]))):q(BigInt(t.answer[0]),BigInt(t.answer[1]))}
let cases=0,independent=0;
for(let c of l.tasks){let seen=new Set();for(let k=0;k<100;k++){let t=T.generate(c,Math.imul(k+1,2654435761)>>>0),n=c.sourceNumber,s=t.prompt,a=t.answer;seen.add(T.conditionKey(c,t));assert(T.check(t,T.correctSample(t)),c.id);assert.equal(t.steps.at(-1).label,'Відповідь');assert(t.hints.every(h=>h.trim()));if(t.fractionPairs||t.mixedAnswer){assert(a.every(Number.isSafeInteger));assert(a.every(x=>x>=0));assert(!T.check(t,a.map((x,i)=>i===(t.mixedAnswer?2:1)?'0':String(x))));assert(!T.check(t,a.map((x,i)=>i===0?'abc':String(x))))}
 let expr=s.match(/^(?:Обчисли(?: зручним способом)? |Скороти дроби та обчисли |Перетвори десятковий дріб на звичайний та обчисли )(.+?)\.(?: Запиши нескоротний результат\.)?$/u);
 if(expr&&n!==282&&n!==305&&n!==306&&n>=264&&n<=300){assert.deepEqual(answer(t),evaluate(expr[1]),c.id+' '+s);independent++}
 if(n===1&&c.rubric==='oral'){let f=val(s.match(/становить (.+) год/)[1]);assert.equal(a,Number(mul(f,q(60n))[0]));independent++}
 if([276,277,284,285].includes(n)){let eq=s.match(/рівняння (.+) = (.+?)\./),x=answer(t),left=eq[1].replace('x',x[0]>=x[1]&&x[0]%x[1]?String(x[0]/x[1])+' '+String(x[0]%x[1])+'/'+x[1]:x[0]+'/'+x[1]);assert.deepEqual(evaluate(left),val(eq[2]),c.id);independent++}
 if([267,268].includes(n)||n===3&&c.rubric==='oral'){let fs=s.match(/\d+\/\d+/g).map(val),x=add(fs[0],neg(fs[1]));assert.deepEqual(q(x[0]<0n?-x[0]:x[0],x[1]),q(BigInt(a[1]),BigInt(a[2])));independent++}
 if(n===269||n===270){let fs=s.match(/(?:\d+ )?\d+\/\d+/g).map(val);assert.deepEqual(answer(t),add(add(fs[0],fs[0]),n===269?neg(fs[1]):fs[1]));independent++}
 if(n===280||n===281){let fs=s.match(/\d+ \d+\/\d+/g).map(val),[x,y]=[0,3].map(j=>add(q(BigInt(a[j])),q(BigInt(a[j+1]),BigInt(a[j+2]))));assert.deepEqual(x,add(fs[0],n===280?fs[1]:neg(fs[1])));assert.deepEqual(y,add(n===280?fs[0]:x,neg(fs[1])));independent++}
 if(n===288||n===289){let [total,p1,p2]=s.match(/\d+ \d+\/\d+|\d+(?= (?:кг|хв))/g).map(val),xs=[0,3,6].map(j=>add(q(BigInt(a[j])),q(BigInt(a[j+1]),BigInt(a[j+2]))));assert.deepEqual(xs.reduce(add),total);assert.deepEqual(add(xs[0],xs[1]),p1);assert.deepEqual(add(xs[n===288?0:1],xs[2]),p2);independent++}
 if(n===290||n===291){let fs=s.match(/\d+\/\d+/g).map(val);assert.deepEqual(answer(t),add(q(1n),neg(fs.reduce(add))));independent++}
 if(n>=292&&n<=298){let ns=s.match(/\d+/g).map(BigInt),[a,b,c]=ns,r=add(q(1n,a),[295,297,298].includes(n)?neg(q(1n,b)):q(1n,b));if(n===293)r=add(r,q(1n,c));if([292,293].includes(n))r=mul(r,q(ns.at(-1)));if([294,295,296].includes(n))r=add(q(1n),neg(r));assert.deepEqual(answer(t),r,'Робота '+n);independent++}
 if(n===313){let fs=s.match(/\d+\/\d+/g).map(val);assert.deepEqual(answer(t),mul(fs[0],fs[1]));independent++}
 if(n===301){let [x,y]=s.match(/\d+\/\d+/g).map(val);assert(x[0]*y[1]<y[0]*x[1]);assert.equal(a,'<');independent++}
 if(n===302){let rhs=val(s.match(/= (.+)\./)[1]),x=BigInt(a);assert.deepEqual(add(q(x),q(s.includes('−')?-1n:1n,x)),rhs);independent++}
 if(n===303){let [d,e]=[...s.matchAll(/[ab]\/(\d+)/g)].map(m=>BigInt(m[1])),rhs=val(s.match(/= (.+)\./)[1]),[x,y]=a.map(BigInt);assert.deepEqual(add(q(x,d),neg(q(y,e))),rhs);for(let j=1n;j<x;j++)assert((j*e*rhs[1]-rhs[0]*d*e)%(d*rhs[1])!==0n||(j*e*rhs[1]-rhs[0]*d*e)<=0n);independent++}
 if(n===305||n===306){let [k0,start,second]=s.match(/\d+/g).map(BigInt);let d=second-start,values=[0n,1n];let terms=[...s.matchAll(/(\d+)\/\((\d+) · (\d+)\)/g)];let last=BigInt(terms.at(-1)[3]);for(let j=start;j<last;j+=d)values=add(values,q(k0,j*(j+d)));assert.deepEqual(answer(t),values);independent++}
 if(n===312){let {w,h,a,b}=t.areaGrid;assert.deepEqual(answer(t),q(BigInt(a*b),BigInt(w*h)));assert(L.promptMarkup(t).includes('<svg'));independent++}
 if(n===317){assert.equal(a,'Сашко');independent++}
 cases++}if(![282,317].includes(c.sourceNumber))assert(seen.size>=3,c.id+' variations')}
for(let c of T.units(l).filter(x=>x.members)){let t=T.generate(c,1234),html=L.answerControls(t,{draft:T.correctSample(t)});assert(html.includes('batch-grid'));assert.equal((html.match(/class="batch-row"/g)||[]).length,c.members.length)}
assert(L.answerControls(T.generate(T.units(old).find(x=>x.id==='t009-oral-001-01-group'),41),{}).includes('batch-table'));
assert(L.theory(l).includes('data-number-model="fractionAdd"'));assert(L.reference('fraction-addition').includes('data-number-model="fractionAdd"'));assert(ctx.LEARNING_DATA.owls.some(o=>o.path==='wise-owl/263')&&ctx.LEARNING_DATA.owls.some(o=>o.path==='wise-owl/317'));
for(let n of [263,317]){let f=fs.readFileSync('interactive/wise-owl/grade-06/task-'+n+'.html','utf8');for(let id of ['owl-check','owl-guide','owl-proof','owl-repeat','owl-question'])assert(f.includes('id="'+id+'"'));assert(f.includes('wise-owl.js'))}
const node={innerHTML:'',dataset:{numberModel:'compare',start:'7'},querySelectorAll(sel){return sel==='[data-nm-number]'?fields:[]},querySelector(){return status}},fields=[7,8,11,12].map(value=>({value:String(value),setAttribute(){},removeAttribute(){}})),status={textContent:''};
ctx.NumberModels.mount({querySelectorAll:()=>[node]});assert(node.innerHTML.includes('Перший дріб'));let button={dataset:{nm:'compare'},closest:()=>node};fields[0].value='abc';ctx.NumberModels.click(button);assert(status.textContent.includes('цифрами'));fields[0].value='9';ctx.NumberModels.click(button);assert(status.textContent.includes('першого'));fields[0].value='7';ctx.NumberModels.click(button);assert(node.innerHTML.includes('21/24')||node.innerHTML.includes('21</span>'));
console.log('019:',cases,'generated cases;',independent,'independent arithmetic checks; grouped markup, references, model validation, owl integration');
