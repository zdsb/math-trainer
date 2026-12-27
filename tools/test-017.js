'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {ctx,storage,events,lessons,T}=require('./runtime.cjs')();
const {ResultsStore:R,Learning:L,ProgressEngine:P,ControlTest:C}=ctx;
const task=(i,n)=>lessons[i-1].tasks.find(c=>String(c.number)===String(n));
const q=task(9,260),hist={},solved=[],seen=[];
let old=null,total=0;
for(let i=0;i<5;i++){
 const v=T.chooseVariant(q,hist,seen,old,()=>0,solved);
 assert(!seen.includes(v.key));seen.push(v.key);hist[v.key]=i+1;old=v.t;
 if(i!==2)solved.push(v.key);
}
assert.equal(T.chooseVariant(q,hist,seen,old,()=>0,solved).key,seen[2]);
assert.equal(T.chooseVariant(q,hist,seen,old,()=>0,seen).key,seen[0]);
for(let l of lessons){
 const h={};
 for(let c of l.tasks){
  const v=T.chooseVariant(c,h);assert(v);h[v.key]=1;
  if(P.required(c))total++;
  assert.equal(v.t.type==='guided',ctx.LEARNING_DATA.policy.guided.includes(c.id),c.id);
  if(c.rubric==='owl'){
   assert(!C.pool(l).includes(c));assert.equal(P.summarize(l,{[c.id]:{guidedDone:true}}).other.owl.done,1);
   let file=ctx.LEARNING_DATA.owls.find(x=>x.id===c.id);assert(fs.existsSync(file.url));
   assert(fs.readFileSync(file.url,'utf8').includes('data-task="'+c.id+'"'))
  }
  if(v.t.type==='number'&&Number.isInteger(v.t.answer))assert(!T.check(v.t,v.t.answer+'.0000000001'));
  if(v.t.type==='predicate'&&v.t.answer.count){let sample=T.correctSample(v.t);assert(!T.check(v.t,sample+' '+sample.split(' ')[0]))}
 }
}
for(let cfg of [task(3,72.1),task(3,79.1),task(8,208),task(8,209),task(9,248.1)]){
 let h={},x=T.chooseVariant(cfg,h);h[x.key]=1;let y=T.chooseVariant(cfg,h,[],x.t);assert.notEqual(x.key,y.key);
 if(x.t.options)assert.equal(x.key,T.conditionKey(cfg,{...x.t,options:[...x.t.options].reverse()}))
}
for(let i=0;i<200;i++){
 const x=T.generate(task(9,248.1),i*45675533>>>0),[lo,d]=x.prompt.match(/\d+/g).map(Number);
 assert.deepEqual([...x.answer],Array.from({length:d-lo-1},(_,j)=>lo+j+1));assert(x.answer.length<=10&&x.answer.length>=2)
}
const pairs=T.generate(task(5,156),1);
for(let n of [2,3,4])assert.equal(T.check(pairs,pairs.answer.slice(0,n)),n===3);
assert(!T.check(pairs,[...pairs.answer.slice(0,2),'4 і 8']));
for(let n of [85,89,90])for(const c of lessons[2].tasks.filter(x=>x.sourceNumber===n))assert(T.generate(c,8).hints.length>=2);
assert(L.math('3/17?').endsWith('17</span></span>?'));assert(L.math('3/?').includes('<span>?</span>'));
for(const c of lessons.flatMap(l=>l.tasks).filter(x=>[229,242,243].includes(x.sourceNumber))){
 const t=T.generate(c,12);assert(t.ordering);assert(L.answerControls(t,{draft:[]}).includes('data-ranking'));
 const fields=t.answer.map(value=>({value:String(value)}));
 const form={querySelector(selector){assert(!selector.endsWith(':checked'));return fields[Number(selector.match(/"(\d+)"/)[1])]}};
 assert(T.check(t,L.readAnswer(t,{},form)));assert(T.check(t,t.answer.map(String)));assert(!T.check(t,t.answer.map(String).reverse()))
}
const [a,b]=[lessons[0],lessons[8]].map(l=>l.theory.id);
for(const id of [a,b]){
 storage.set('math-trainer.practice.'+id,JSON.stringify({filters:{level:'all'},items:{one:{solved:1}}}));
 storage.set('math-trainer.control-test.'+id,'{"active":null}');
 storage.set('math-trainer.test-archive.'+id,'[{"created":55}]')
}
storage.set('math-trainer.condition-history',JSON.stringify({[a+'|q']:1,[b+'|q']:2}));
const backup=R.snapshot();R.replace([a]);const reset=R.snapshot();
assert.equal(reset.data['math-trainer.practice.'+b].items.one.solved,1);
assert(!reset.data['math-trainer.practice.'+a].items.one);assert(!reset.data['math-trainer.test-archive.'+a]);
assert(!reset.data['math-trainer.condition-history'][a+'|q']);
R.replace(backup.topics,backup.data);assert.deepEqual(R.snapshot(),backup);
R.replace(backup.topics);assert(!R.snapshot().data['math-trainer.test-archive.'+b]);
const node=()=>({innerHTML:'',scrollTop:0,querySelector(){return null},querySelectorAll(){return []}});
const nodes=Object.fromEntries(['content','task-list','active-task','task-feedback','practice-progress'].map(k=>[k,node()]));
ctx.document.getElementById=id=>nodes[id]||null;ctx.document.querySelector=()=>null;
let draft=[];ctx.document.querySelectorAll=s=>s.includes('name=answer')?draft.map(value=>({value})):[];
L.practiceView(lessons[8],q.id);L.mount();
const get=()=>JSON.parse(storage.get('math-trainer.practice.'+b)).items[q.id];
const submit=values=>{draft=values;nodes.content.onsubmit({target:{id:'answer-form'},preventDefault(){}})};
submit(['Січень']);assert(get().blind);assert(!nodes['task-feedback'].innerHTML.includes('answer-review'));
submit(['Січень']);assert.equal(get().attempts,1);
submit(['Лютий']);assert(get().training);submit(T.generate(q,get().seed).answer);assert(!get().solved);
nodes.content.onclick({target:{closest:()=>({dataset:{action:'new'},hasAttribute:()=>false})},preventDefault(){}});
assert(!get().training);submit(T.generate(q,get().seed).answer);assert.equal(get().solved,1);
L.stopClock();
assert(Number.isFinite(C.score(lessons[8],{items:[{id:q.id,task:T.generate(q,21),draft:[]}]}).correct));
console.log('017:',total,'required tasks, variant recycling, scoring, backup and practice events passed');
// Exercise the actual loader without preloading any chapter or topic generator.
const boot=fs.readFileSync('tools/test-010-routes.js','utf8').split('for(const f of')[0].split('\n').slice(3).join('\n');
const html=fs.readFileSync('index.html','utf8');
async function cold(){
 const {ctx:c,ids,listeners,url}=Function('vm',boot+';return {ctx,ids,listeners,url}')(vm);
 c.TextEncoder=TextEncoder;
 const run=path=>vm.runInContext(fs.readFileSync(path.split('?')[0],'utf8'),c,{filename:path});
 c.document.createElement=()=>({});
 c.document.querySelector=s=>{const path=s.match(/data-src\^="([^"]+)/)?.[1];return path?{dataset:{src:path}}:null};
 c.document.head={append(tag){run(tag.src);tag.onload()}};
 for(let [,src] of html.matchAll(/<script src="([^"]+)"/g))run(src);
 assert(!Object.values(c.LEARNING_DATA.lessons).some(l=>l.tasks));
 for(const [gen,params] of [['fractionBook',{mode:'multiply'}],['reduceBook',{mode:'reduce'}],['compareBook',{number:234,part:0}],['addBook',{number:264,mode:'same-add'}]]){await c.ensureTaskGenerator(gen);assert(c.TaskEngine.generate({generator:gen,parameters:params},1).steps.length)}
 for(const [index,l] of [...lessons.entries()].reverse()){
  url.hash='#practice/6/mathematics/'+l.theory.id.split('.').at(-1);listeners.hashchange();
  await new Promise(setImmediate);
  assert(ids.content.innerHTML.includes('task-list'));
  const actual=c.LEARNING_DATA.lessons[l.theory.id];
  for(let t of actual.tasks)c.TaskEngine.generate(t,1);
  if(index===lessons.length-1)assert(c.LEARNING_DATA.lessons[a].tasks) // multi-topic practice loads the current course only
 }
 console.log('Cold start + all direct routes passed')
}
cold().catch(err=>{console.error(err);process.exitCode=1});
// Exercise the supplied simulator, including intermediate mixing and undo.
{
 const source=fs.readFileSync('interactive/wise-owl/grade-06/task-263.html','utf8');
 const el=()=>({classList:{toggle(){}},style:{},appendChild(){},addEventListener(k,f){this[k]=f}});
 const buttons=[10,20,25,50].map(n=>({...el(),dataset:{spoon:String(n)}}));
 const elements=Object.fromEntries(Array.from(source.matchAll(/ id="([^"]+)"/g),m=>[m[1],el()]));
 const document={getElementById:k=>elements[k],querySelectorAll:s=>s.includes('preset')?buttons:[],createElement:el};
 vm.runInNewContext(source.match(/<script>([\s\S]*?)<\/script>/)[1],{document});
 for(let b of buttons){
  elements.btnReset.click();b.click();elements.btnBtoA.click();assert(elements.btnAtoB.disabled);
  elements.btnMixBoth.click();assert(!elements.btnAtoB.disabled);elements.btnAtoB.click();
  assert.equal(elements.cmpMilkInA.textContent,elements.cmpCoffeeInB.textContent);
  assert.equal(elements.aTotalVal.textContent,'100 мл');
  assert.equal(elements.bTotalVal.textContent,'100 мл');
  elements.btnUndo.click();assert.notEqual(elements.aTotalVal.textContent,'100 мл')
 }
 console.log('263: all four spoon sizes, mixing, volume and undo passed')
}
