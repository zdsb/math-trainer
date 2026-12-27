'use strict';
// node tools/review.cjs t009 > review.html
const {ctx,lessons,T}=require('./runtime.cjs')();
const filter=process.argv[2]||'';
const configs=l=>[...l.tasks,...T.units(l).filter(c=>c.members)];
const byTask=lessons.some(l=>configs(l).some(c=>c.id===filter));
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
console.log('<!doctype html><html lang="uk"><meta charset="utf-8"><title>Перевірка завдань</title><link rel="stylesheet" href="assets/css/site.css"><link rel="stylesheet" href="assets/css/lesson.css"><style>body{font:16px/1.35 system-ui;max-width:960px;margin:auto;background:#152333;color:#e0edf8}summary{color:#83ddce;cursor:pointer;padding:6px}article{border:1px solid #445970;padding:10px;margin:5px}h3{margin:0}td{padding:3px 10px;border:1px solid #607388}</style>');
for(const l of lessons){
 if(byTask?!configs(l).some(c=>c.id===filter):!l.theory.id.endsWith(filter))continue;
 console.log('<h2>'+esc(l.theory.title)+'</h2>');
 for(const c of configs(l)){
  if(byTask&&c.id!==filter)continue;
  console.log('<details><summary>'+esc(c.number)+' · '+esc(c.title)+' · '+esc(c.generator)+' / '+esc(c.parameters.mode)+'</summary>');
  const samples=new Map();
  for(let i=0;i<40;i++){
   const seed=Math.imul(i+1,2654435761)>>>0,t=T.generate(c,seed);
   const signature=[t.type,t.steps.length,t.answer?.length,Array.isArray(t.answer)?t.answer.length===0:t.type==='choice'?t.answer:Math.sign(+t.answer),t.steps.map(x=>x.label).join('|')].join('/');
   if(!samples.has(signature))samples.set(signature,{seed,t});
   if(samples.size===4||t.fixed)break
  }
  for(let {seed,t} of samples.values()){
   console.log('<article><h3>'+esc(c.title)+'</h3><p>Варіант '+seed+' · '+esc(t.type)+'</p>');
   console.log(ctx.Learning.promptMarkup(t,{}),esc(t.options?.join(' · ')));if(t.batchRows)console.log(ctx.Learning.answerControls(t,{draft:[]}));
   console.log('<ol>'+(t.hints||[]).map(h=>'<li>'+esc(h)+'</li>').join('')+'</ol>');
   console.log(ctx.Learning.solution(t));
   console.log('<p>Контрольна відповідь — '+esc(JSON.stringify(T.correctSample(t)))+'</p></article>')
  }
  console.log('</details>')
 }
}
console.log('</html>');
