'use strict';
const assert=require('node:assert/strict'),{ctx,lessons,T,storage}=require('./runtime.cjs')(),L=ctx.Learning;
let count=0;
for(const l of lessons){
 const units=T.units(l).map(t=>({...t,topicId:l.theory.id}));
 for(let mask=0;mask<8;mask++){
  let work=['class','home','oral'].filter((_,i)=>mask&(1<<i)),f={topics:[l.theory.id],categories:'all',rubric:'all',level:'all',work:mask===7?'all':work,status:'all',credit:'all'};
  assert.deepEqual(units.filter(t=>L.matchesTask(t,f,l.theory.id)).map(t=>t.id),units.filter(t=>work.includes(t.rubric==='oral'?'oral':t.work)).map(t=>t.id));
  count+=units.length;
 }
}
// Real lesson controller and work-filter DOM event, including a stale sibling checkbox.
const l=lessons.find(x=>x.theory.id.endsWith('.t011')),key='math-trainer.practice.'+l.theory.id;
const node=()=>({innerHTML:'',scrollTop:0,querySelector(){return null},querySelectorAll(){return []}});
let nodes=Object.fromEntries(['content','task-list','active-task','practice-progress','task-feedback','filter-count'].map(k=>[k,node()]));
ctx.document.getElementById=id=>nodes[id]||null;ctx.document.querySelector=()=>null;ctx.document.querySelectorAll=()=>[];
let summary={textContent:'Вид · Усі'},master={dataset:{multiAll:'work'},checked:true,indeterminate:false,hasAttribute(){return false},closest(){return host}},
 checks=['class','home','oral'].map(value=>({value,dataset:{multi:'work'},checked:true,hasAttribute(){return false},closest(){return host}}));
let host={querySelector:s=>s==='summary'?summary:s==='[data-multi-all]'?master:null,querySelectorAll:s=>s==='[data-multi]'?checks:[]};
nodes.content.querySelectorAll=s=>s==='.multi-filter'?[host]:[];
L.practiceView(l);L.mount();
const read=()=>JSON.parse(storage.get(key)),ids=()=>[...nodes['task-list'].innerHTML.matchAll(/data-task="([^"]+)"/g)].map(x=>x[1]);
assert(ids().some(id=>id.includes('-oral-')));
checks[0].checked=false; // stale DOM sibling must not alter the canonical filter
checks[2].checked=false;nodes.content.onchange({target:checks[2]});
assert.deepEqual(read().filters.work,['class','home']);assert(ids().length>0&&!ids().some(id=>id.includes('-oral-')));assert(checks[0].checked&&master.indeterminate);assert(!read().selected.includes('-oral-'));
L.practiceView(l);L.mount();assert(!ids().some(id=>id.includes('-oral-')));assert(!checks[2].checked);
master.checked=false;nodes.content.onchange({target:master});assert.equal(ids().length,0);assert.equal(read().selected,null);
master.checked=true;nodes.content.onchange({target:master});assert(ids().some(id=>id.includes('-oral-')));
L.stopClock();
const fs=require('node:fs'),site=fs.readFileSync('assets/js/site.js','utf8');
assert.equal((site.match(/!el\.matches\('\[data-multi\],\[data-multi-all\],\[data-topic-set\],\[data-filter\]'\)/g)||[]).length,2);
console.log(count+' combinations of tasks and work filters; §11 filter event, stale sibling, persistence, deselection and select-all passed.');
