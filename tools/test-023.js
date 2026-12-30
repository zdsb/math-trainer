'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert').strict;
const {ctx,T,lessons}=require('./runtime.cjs')(),M=ctx.MathTrainerModel01,L=ctx.Learning,lib=ctx.ModelLibrary,catalog=ctx.LEARNING_DATA.models;
const norm=x=>JSON.stringify(x,(_,v)=>typeof v==='bigint'?String(v):v);
const same=(a,b)=>assert.equal(norm(a),norm(b));
const placements=catalog.flatMap(m=>m.uses);
same(placements.map(x=>x.index).sort((a,b)=>a-b),Array.from({length:18},(_,i)=>i+1));
assert.equal(catalog.filter(m=>m.uses.length).length,16);
assert.equal(catalog.length,new Set(catalog.map(m=>m.id)).size);
for(const m of catalog){
 const page=L.reference('models',m.id);
 assert(page.includes(m.title)&&!page.includes('undefined'));
 assert(L.reference('models').includes('#reference/models/'+m.id));
 for(const u of m.uses){const l=ctx.LEARNING_DATA.lessons[u.lesson],h=L.theory(l);assert(h.includes('id="'+u.anchor+'"'));assert(h.includes('#reference/models/'+m.id));assert(page.includes('/'+u.anchor))}
}
const main=catalog.find(m=>m.kind==='relations');
for(const x of main.examples)assert(L.theory(ctx.LEARNING_DATA.lessons['grade-06.mathematics.'+x.topic]).includes('data-role="lesson"'));
let generated=0,configs=0,layout=0;
function verify(data){
 const q=M.derive(data),plans=[0,1,2].map(i=>M.diagramPlan(data,q,i));
 for(const plan of plans){same(plan.colors,plans[0].colors);same(plan.weights,plans[0].weights);same(plan.groups.map(g=>g.ids),plans[0].groups.map(g=>g.ids))}
 for(const w of [180,280,320,560,860]){
  const g=M.diagramGeometry(plans,w);assert(g.widths.every(z=>z>0));assert(Math.abs(g.widths.reduce((a,b)=>a+b,0)-w)<.1);
  if(plans[0].equalParts){const [a,b]=plans[0].equalParts;assert.equal(g.widths[a],g.widths[b])}layout++;
 }
 for(const method of ['arith','equation'])assert(!/undefined|NaN|Infinity/.test(M.solve(data,method)));
 configs++;
}
for(const id of main.tasks){
 const c=lessons.flatMap(x=>x.tasks).find(c=>c.id===id);assert(c);
 for(let i=0;i<100;i++){
  const t=T.generate(c,i*918273),p=M.fromSpec(t.quantitySpec),q=M.derive(p);
  const h=L.solution(t);assert(h.includes('data-role="practice"'));assert(!L.promptMarkup(t).includes('mt-sum-difference'));
  if(q.mode==='sd')same(q.values.map(v=>Number(v[0])),t.answer);
  if(q.mode==='vv'){same(q.D,t.answer.slice(1).map(String));assert.equal(t.answer[0],t.quantitySpec.labels[q.big])}
  if(q.mode==='kd'){const a=t.answer,n=a.length===3?a[0]*a[2]+a[1]:a[0];assert.equal(q.S[0]*BigInt(a.at(-1)),BigInt(n)*q.S[1])}
  verify(p);generated++;
 }
}
for(const profile of Object.values(M.profiles))for(const format of Object.keys(M.formats)){
 if(profile.discrete&&format!=='int')continue;
 const gen=M.createGenerator(profile,M.configurations(),null,'all',format);
 for(let cycle=0;cycle<4;cycle++){const keys=new Set();
  for(let i=0;i<9;i++){const data=gen(),q=M.derive(data);keys.add(q.config);for(const target of ['all',...q.missing])verify(M.withTarget(data,target))}
  assert.equal(keys.size,9)
 }
}
for(const k of [0,1])for(const known of [20,22]){
 const data=M.makeData(M.profiles.books,'sk',k,'more',[42n,1n],[BigInt(known),1n]),h=M.draw(data,1);
 assert(h.includes(known===20?'Різниця — (x − 20) або (42 − 20) − 20':'Різниця — (22 − x) або 22 − (42 − 22)'));
}
let Model;
const dom={HTMLElement:class{},customElements:{get(){},define(tag,cls){Model=cls}},document:{createElement:()=>({style:{},remove(){},getBoundingClientRect(){return {width:44}}})},getComputedStyle(){return {paddingLeft:'10',paddingRight:'10'}}};
dom.window=dom;dom.TaskProfiles=ctx.TaskProfiles;vm.runInNewContext(fs.readFileSync('assets/js/sum-difference.js','utf8'),dom);
function mount(role,spec={}){
 const host=new Model(),nodes={},node=id=>nodes[id]??={id,style:{},firstChild:{},setAttribute(){},removeAttribute(){},querySelectorAll(){return []},appendChild(){},clientWidth:420};
 const buttons=(k,a)=>a.map(v=>({dataset:{[k]:v},setAttribute(){}})),stages=buttons('stage',[0,1,2]),methods=buttons('method',['arith','equation']);
 const root={getElementById:node,querySelectorAll:q=>q==='[data-stage]'?stages:q==='[data-method]'?methods:[]};
 host.dataset={role,spec:JSON.stringify(spec)};host.attachShadow=()=>root;host.connectedCallback();
 for(const id of Object.keys(nodes))assert(root.innerHTML.includes('id="'+id+'"'),id);
 for(const b of stages){b.onclick();assert(node('diagram').innerHTML.includes('class="rail'))}
 for(const b of methods){b.onclick();assert(node('methodContent').innerHTML.includes('Відповідь'))}
 if(role==='library'){node('next').onclick();node('experiment').onclick();node('reset').onclick();node('preset').onclick()}
 if(role==='lesson'){node('experiment').onclick();node('reset').onclick();node('preset').onclick()}
 host.disconnectedCallback();
}
mount('library');for(const x of main.examples)mount('lesson',x);
for(const id of main.tasks)mount('practice',T.generate(lessons.flatMap(l=>l.tasks).find(c=>c.id===id),1234).quantitySpec);
console.log({generated,configs,layout,placements:placements.length,models:catalog.length});
