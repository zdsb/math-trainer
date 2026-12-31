'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,lessons}=require('./runtime.cjs')(),L=ctx.Learning,M=ctx.ModelLibrary;
const reviewed=ctx.LEARNING_DATA.models.filter(m=>m.kind==='reviewed');
assert.equal(reviewed.length,4);
for(const l of lessons){
 const h=L.theory(l);
 for(const m of reviewed){
  const uses=m.uses.filter(u=>u.lesson===l.theory.id);
  assert.equal(h.split('data-reviewed-model="'+m.id+'"').length-1,uses.length?1:0);
  for(const u of uses)assert(h.includes('id="'+u.anchor+'"'));
 }
}
for(const m of reviewed)for(const a of m.aliases||[]){assert.equal(M.lookup(a.id).id,m.id);assert(M.page(a.id).includes('data-reviewed-model="'+m.id+'"'))}
const contextExamples=lessons.flatMap(l=>l.theory.sections.flatMap(s=>s.blocks).flatMap(b=>b.modelLinks||[]));
assert(contextExamples.some(x=>x.params.mode==='product'));
assert(contextExamples.some(x=>x.params.view==='part'));
function pilot(file,search=''){
 const nodes=new Map(),events={};
 const el=()=>({innerHTML:'',textContent:'',value:'',hidden:false,clientWidth:800,dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},setAttribute(){},removeAttribute(){},getAttribute(){return ''},querySelector(){return el()},querySelectorAll(){return []},addEventListener(k,f){(events[k]??=[]).push(f)}});
 const box=id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)};
 const c=vm.createContext({console,URLSearchParams,ResizeObserver:class{observe(){}},document:{getElementById:box,querySelector:()=>el(),body:el()},location:{search},addEventListener(){},setTimeout(){},clearTimeout(){},performance:{now:()=>0}});
 c.window=c;
 for(const p of ['assets/js/engine/number-theory.js','assets/js/engine/rational-model.js','assets/js/reviewed-runtime.js'])vm.runInContext(fs.readFileSync(p,'utf8'),c,{filename:p});
 const src=fs.readFileSync('interactive/models/'+file+'.html','utf8').match(/<script>\s*([\s\S]*?)<\/script>/)[1];
 vm.runInContext(src,c,{filename:file});
 const run=s=>vm.runInContext(s,c);
 return {run,nodes,events};
}
const parity=pilot('arithmetic-parity','?mode=sum&a=3&b=5&count=2');
assert.equal(parity.run('analyse(mode,state[mode]).result'),8);
let cases=0;
for(let a=0;a<=72;a++)for(let b=1;b<=12;b++){
 const r=parity.run('analyse("quotient",{a:'+a+',b:'+b+'})');assert.equal(r.result*b+r.remainder,a);assert(r.remainder<b);cases++;
}
for(const m of ['number','sum','difference','product','quotient'])parity.run('selectMode("'+m+'")');
const multiples=pilot('arithmetic-multiples','?mode=interval&a=3&lo=100&hi=900');
for(const w of [200,320,600,1200]){
 const state='{a:3,lo:100,hi:900,leftClosed:true,rightClosed:true,page:';
 const first=multiples.run('intervalPlan('+state+'0},'+w+')'),last=multiples.run('intervalPlan('+state+first.lastPage+'},'+w+')');
 assert(first.L<=94+2&&last.H>=906);assert.equal(first.all[0],102);assert.equal(first.all.at(-1),900);
 for(let p=1;p<=first.lastPage;p++){let u=multiples.run('intervalPlan('+state+(p-1)+'},'+w+')'),v=multiples.run('intervalPlan('+state+p+'},'+w+')');assert(v.L<=u.H);}
}
const props=pilot('fraction-properties','?mode=equal&a=60&b=90&op=divide&k=30');
for(const m of ['single','equal','compare'])props.run('mode="'+m+'";render()');
const ops=pilot('fraction-operations','?mode=multiply&view=product&x=1&y=12');
for(const v of ['product','power','part','whole','share','quotient','inverse']){
 ops.run('view="'+v+'";group=Object.keys(groups).find(k=>Object.hasOwn(groups[k].views,view));render()');
 const old=ops.run('JSON.stringify(state[view])');
 ops.events.click[0]({target:{closest:()=>({dataset:{action:'example'}})}});
 assert.notEqual(ops.run('JSON.stringify(state[view])'),old);
}
ops.run('view="inverse";state.inverse.geometry=true;show()');
ops.events.click[0]({target:{closest:()=>({dataset:{action:'example'}})}});
 assert(ops.run('state.inverse.geometry'));
const R=ops.run('R');
for(let a=0;a<30;a++)for(let b=1;b<=20;b++)for(let c=1;c<=10;c++){
 const x=R.rat(a,b),y=R.rat(c,7),p=R.mul(x,y);assert.equal(p.n*BigInt(b*7),BigInt(a*c)*p.d);assert.equal(R.cmp(R.div(p,y),x),0);cases++;
}
console.log('026:',reviewed.length,'reviewed models;',contextExamples.length,'contextual links;',cases,'exact arithmetic checks; interval navigation, all modes, example changes and persistent geometry.');
