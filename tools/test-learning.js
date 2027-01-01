'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const ctx=vm.createContext({URLSearchParams,clearTimeout,setTimeout,window:{},document:{addEventListener(){},getElementById(){return null}},localStorage:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}});
ctx.window=ctx;
for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/fraction-graphics.js','assets/js/engine/number-theory.js',...require('./modules.cjs'),'assets/js/engine/tasks.js','assets/js/progress.js','assets/js/reference.js','assets/js/number-models.js','assets/js/story-models.js','assets/js/model-library.js','assets/js/lesson.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const {NumberEngine:N,TaskEngine:T,LEARNING_DATA:D,CURRICULUM:C,ProgressEngine:P,Learning:UI,ReferenceUI:R}=ctx.window;
let total=0,types=new Set;
assert.deepEqual([...N.divisors(24)],[1,2,3,4,6,8,12,24]);
for(const l of Object.values(D.lessons)){
 const [g,s,t]=l.theory.id.split('.');
 assert(C.find(c=>c.grade===Number(g.slice(6))&&c.subject===s).sections.some(sec=>sec.topics.some(topic=>topic.id===t)));
 const blocks=l.theory.sections.flatMap(s=>s.blocks),ids=new Set();
 for(const [,kind,id] of JSON.stringify(l.theory).matchAll(/\[(obj|ref|formula):([^|\]]+)(?:\|[^\]]+)?\]/g))assert((kind==='obj'?blocks:kind==='ref'?D.references:D.formulas).some(o=>o.id===id),id);
 for(const c of l.tasks){assert(!ids.has(c.id));ids.add(c.id);for(let i=0;i<200;i++){
  const seed=(Math.imul(2654435761,i)+12345)>>>0,q=T.generate(c,seed),raw=T.correctSample(q);
  assert(T.check(q,raw),c.id+' '+JSON.stringify(q));assert.deepEqual(q,T.generate(c,seed));assert(q.prompt&&q.solution);if(q.type!=='guided')assert((q.hints.length||c.parameters.mode==='identify')&&q.hints.every(h=>typeof h==='string'&&h.length));if(['filter','filter10'].includes(c.parameters?.mode))assert.equal(q.type,'select');assert(!T.check(q,'INVALID'),c.id);types.add(q.type);total++;
 }}
 const first=t==='t001',third=t==='t003',fourth=t==='t004',fifth=t==='t005',sixth=t==='t006',seventh=t==='t007',eighth=t==='t008',ninth=t==='t009',book=require('./inventory.json').books[l.theory.id],expected=[...Array.from({length:book.last-book.first+1},(_,i)=>i+book.first),...book.extra];
 assert.deepEqual([...new Set(l.tasks.filter(x=>x.rubric!=='oral').map(x=>x.sourceNumber))],expected);
 assert.deepEqual([...new Set(l.tasks.filter(x=>x.rubric==='oral').map(x=>x.sourceNumber))],Array.from({length:book.oral},(_,i)=>i+1));
 let items={};let s0=P.summarize(l,items);assert.equal(s0.percent,0);
 for(let t of l.tasks)items[t.id]={solved:7,guidedDone:true,generated:8,activeMs:2000,elapsedMs:3000};let st=P.summarize(l,items);assert.equal(st.percent,100);assert.equal(st.points,st.max);assert.equal(st.bonus,st.bonusMax);assert.equal(st.activeMs,2000*l.tasks.length);assert.equal(st.extra,6*T.units(l).length);assert.equal(st.total,T.units(l).filter(t=>P.category(t)==='score').length);
 assert(UI.theory(l).includes(t==='t012'?'data-reviewed-model="fractions.operations"':t==='t011'?'data-reviewed-model="fractions.operations"':t==='t010'?'data-reviewed-model="fractions.add"':ninth?'data-reviewed-model="fractions.properties"':eighth?'data-reviewed-model="fractions.properties"':seventh?'data-reviewed-model="fractions.properties"':sixth?'data-reviewed-model="arithmetic.primes"':fifth?'data-reviewed-model="arithmetic.primes"':first||fourth?'object-divisor-model':third?'object-digit-sum-model':'object-last-digit-model'));assert(!UI.theory(l).includes('[ref:'));assert(UI.theory(l,true).includes('summary-mode'));assert(UI.practiceView(l).includes('stats-dialog'));assert(UI.account(C).includes('/v5-oral-01-01'));
}
for(let r of D.references)assert(UI.reference(r.id).includes(r.title),r.id);
assert(UI.reference('formulas').includes('data-ref-example')&&!UI.reference('formulas').includes('Як застосовувати формули'));assert(UI.reference('symbols').includes('data-key="⋮"'));
assert(Math.abs(R.unitsOf('volume').find(x=>x[1]==='л')[2]/R.unitsOf('volume').find(x=>x[1]==='см³')[2]-1000)<1e-8);
assert(UI.reference('primes').includes('<option>1000</option>'));
assert(R.relation(R.unitsOf('speed').find(u=>u[1]==='км/год'),'speed').includes('0,278'));
assert(R.relation(R.unitsOf('speed').find(u=>u[1]==='км/год'),'speed').includes('math-frac'));
assert.equal(R.unitsOf('length').find(u=>u[1]==='Å')[2],1e-10);
assert(R.unitsOf('dataRate').length>=5);
for(let l of Object.values(D.lessons)){assert(UI.theory(l,true).includes('data-summary-save'));assert(!UI.theory(l).includes('data-summary-save'));assert(UI.practiceView(l).includes('data-filter="status"'))}
console.log(total+' generated cases passed, '+types.size+' answer modes; inventory, references, links and scoring OK.');

// 007: exact display, compact shared markup, progressive hints and cross-task history.
const MD=ctx.MathDisplay;
assert.equal(MD.pair('0.000000000000001'),'0,000000000000001 = 10<sup>-15</sup>');
assert.equal(MD.pair('150000000'),'150\u202f000\u202f000 = 1,5 · 10<sup>8</sup>');
assert.equal(MD.pair('-0.000000025'),'−0,000000025 = −2,5 · 10<sup>-8</sup>');
assert.equal(MD.pair('0'),'0');
assert.equal(MD.pair('1e-15'),'0,000000000000001 = 10<sup>-15</sup>');
assert(MD.inline('−1000000').includes('−10<sup>6</sup>'));
assert(R.relation(R.unitsOf('length').find(u=>u[1]==='фм'),'length').includes('0,000000000000001 м = 10<sup>-15</sup> м'));
assert(R.representation(R.rat(5,18)).includes('≈ 0,278'));
assert(R.representation(R.decimal(1e9),true).startsWith('≈ 1\u202f000\u202f000\u202f000 = 10<sup>9</sup>'));
const lesson=Object.values(D.lessons)[0];
const any=lesson.tasks.filter(t=>t.parameters?.mode==='any');
assert(any.length>=8);
assert.equal(T.conditionKey(any[0],'Запиши 5 різних натуральних чисел, кратних 7.'),T.conditionKey(any[4],'Запиши 4 різних натуральних чисел, кратних 7.'));
let hist={},chosen=[],rng=()=>Math.floor(Math.random()*2**32);
for(let i=0;i<11;i++){let v=T.chooseVariant(any[i%any.length],hist,[],null,rng);assert(v&&!hist[v.key],'variant collision before exhaustion');hist[v.key]=i+1;chosen.push(v)}
let fallback=T.chooseVariant(any[0],hist,[chosen[0].t.prompt],chosen[0].t.prompt,rng);assert(fallback&&fallback.t.prompt!==chosen[0].t.prompt,'Recycle after exhaustion');
let htask={hints:['one','two','three']};for(let [n,label,disabled] of [[0,'Підказка',false],[1,'Підказка 2',false],[2,'Підказка 3',false],[3,'Підказка 3',true]]){let r=UI.hintState(htask,{hintIndex:n});assert.equal(r.label,label);assert.equal(r.disabled,disabled);assert.equal(r.n,n)}
assert.equal(UI.hintState({hints:['one']},{hintIndex:1}).label,'Підказка');
let practiceHtml=UI.practiceView(lesson);assert(practiceHtml.indexOf('data-filter="status"')<practiceHtml.indexOf('data-action="reset-filter"'));
let accountHtml=UI.account(C);assert(accountHtml.includes('account-kpis')&&accountHtml.includes('compact-stat-tables'));assert((accountHtml.match(/class="task-chip"/g)||[]).length>50);assert(accountHtml.includes('data-tip='));
assert(UI.reference('formulas').includes('formula-description')&&UI.reference('formulas').includes('formula-example-button'));assert(!UI.reference('formulas').includes('Похідні формули'));
assert(UI.solution(T.generate(any[0],1)).includes('solve-content has-math'));
assert(UI.math('1000000').includes('10<sup>6</sup>'));
// Exercise the actual event handlers with minimal DOM stubs, not just pure helpers.
const el=()=>({innerHTML:'',scrollTop:0,querySelector(){return null},querySelectorAll(){return []},insertAdjacentHTML(pos,html){this.innerHTML+=html}});
let nodes=Object.fromEntries(['content','task-list','active-task','practice-progress','task-feedback'].map(id=>[id,el()]));
ctx.document.getElementById=id=>nodes[id]||null;ctx.document.querySelector=()=>null;ctx.document.querySelectorAll=()=>[];
ctx.location={pathname:'/index.html'};ctx.document.hidden=false;
const key='math-trainer.practice.'+lesson.theory.id;delete ctx.localStorage.data[key];delete ctx.localStorage.data['math-trainer.condition-history'];
const first=any[0],second=any[1];UI.practiceView(lesson,first.id);UI.mount();
const read=()=>JSON.parse(ctx.localStorage.data[key]);
let initial=read().items[first.id],initialSeed=initial.seed,firstTask=T.generate(first,initialSeed);
assert.equal(initial.hintIndex,0);assert(nodes['active-task'].innerHTML.includes('>Підказка</button>'));assert(!nodes['active-task'].innerHTML.includes('Підказка 1:'));
function click(dataset){let button={dataset,hasAttribute(){return false},outerHTML:''};nodes.content.onclick({target:{closest(){return button}},preventDefault(){}});return button}
for(let i=0;i<firstTask.hints.length;i++){let b=click({action:'hint'}),r=read().items[first.id];assert.equal(r.hintIndex,i+1);assert.equal(r.hintCount,i+1);assert(nodes['task-feedback'].innerHTML.includes('Підказка '+(i+1)+':'));assert(b.outerHTML.includes(i+1===firstTask.hints.length?'disabled':'Підказка '+(i+2)))}
click({task:second.id});let secondRecord=read().items[second.id];assert.notEqual(T.conditionKey(first,firstTask),T.conditionKey(second,T.generate(second,secondRecord.seed)));assert.equal(secondRecord.hintIndex,0);
click({task:first.id});assert.equal(read().items[first.id].seed,initialSeed);assert.equal(read().items[first.id].hintIndex,firstTask.hints.length);
click({action:'new'});let newRecord=read().items[first.id];assert.notEqual(newRecord.seed,initialSeed);assert.equal(newRecord.hintIndex,0);assert.equal(newRecord.hintCount,firstTask.hints.length);assert(!nodes['active-task'].innerHTML.includes('Підказка 1:'));UI.stopClock();
console.log('007: exact numeric dual notation, compact markup, hint clicks, unique condition selection, exhausted-domain fallback and persisted task state passed.');
// Exercise converter event wiring with select stubs, including swapping and a tiny exact factor.
function mockSelect(value=''){let html='',v=String(value),options=[];return {get value(){return v},set value(x){v=String(x)},get innerHTML(){return html},set innerHTML(x){html=x;options=[...x.matchAll(/<option value="([^"]*)">/g)].map(m=>m[1]);v=options[0]||''},get selectedIndex(){return options.indexOf(v)},set selectedIndex(i){v=options[i]||''}}}
let searchField={value:''},unitNodes={'unit-group':mockSelect('metric'),'unit-category':mockSelect('0'),'unit-dim':mockSelect('length'),'unit-a':mockSelect(),'unit-b':mockSelect(),'unit-val':{value:'1'},'unit-result':el(),'unit-catalog':el()};
ctx.document.getElementById=id=>unitNodes[id]||null;ctx.document.querySelector=q=>q==='[data-ref-search]'?searchField:null;ctx.document.querySelectorAll=()=>[];
let refRoot={querySelector:q=>q==='[data-ref-search]'?searchField:null};R.mount(refRoot);
let lu=R.unitsOf('length');unitNodes['unit-a'].value=lu.findIndex(u=>u[1]==='фм');unitNodes['unit-b'].value=lu.findIndex(u=>u[1]==='м');
refRoot.onrefchange({target:{id:'unit-a'}});assert(unitNodes['unit-result'].innerHTML.includes('0,000000000000001 м = 10<sup>-15</sup> м'));
assert(R.click({dataset:{},hasAttribute:n=>n==='data-unit-swap'}));assert(unitNodes['unit-result'].innerHTML.includes('1\u202f000\u202f000\u202f000\u202f000\u202f000 фм = 10<sup>15</sup> фм'));
console.log('007: converter event wiring and inverse extreme values passed.');
