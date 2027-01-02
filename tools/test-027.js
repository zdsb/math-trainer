'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,lessons}=require('./runtime.cjs')(),L=ctx.Learning,M=ctx.ModelLibrary;
const reviewed=ctx.LEARNING_DATA.models.filter(m=>m.kind==='reviewed');
assert.equal(reviewed.length,9);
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
 for(const p of ['assets/js/fraction-graphics.js','assets/js/engine/number-theory.js','assets/js/engine/rational-model.js','assets/js/reviewed-runtime.js'])vm.runInContext(fs.readFileSync(p,'utf8'),c,{filename:p});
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
console.log('027:',reviewed.length,'reviewed models;',contextExamples.length,'contextual links;',cases,'exact arithmetic checks; interval navigation, all modes, example changes and persistent geometry.');
for(const m of reviewed){
 const src=fs.readFileSync('interactive/models/'+m.file+'.html','utf8');
 assert.equal(src.split('ReviewedUI.attach(').length,2);
 for(const u of m.uses)pilot(m.file,'?'+new URLSearchParams(u.context));
}
const primes=pilot('prime-factors-gcd-lcm','?mode=gcd&nums=28,42');
const table=primes.nodes.get('visual').innerHTML;
assert(table.includes('<sup>0</sup>')&&table.includes('<sup>1</sup>'));
for(const mode of ['factor','divisors','lcm','gcd'])primes.run('mode="'+mode+'";render()');
const digits=pilot('divisibility-rules','?n=24&positions=5');
assert.equal(digits.run('digitsText()'),'00024');
assert.equal(digits.run('compositeChoices.length'),63);
for(const mode of ['suffix','sum','special','composite'])digits.run('mode="'+mode+'";update(0);render()');
const between=pilot('fraction-properties','?mode=between&a=1&b=7&c=1&d=5&k=2&target=3');
const add=pilot('fraction-add');
for(const mode of ['add','sub'])for(const method of ['mixed','improper'])for(const width of [255,360,810,1100]){
 const svg=add.run(`mode='${mode}';method='${method}';states[mode]=[{f:'mixed',w:2,n:3,d:8},{f:'mixed',w:1,n:5,d:6}];render();(()=>{const [a,b]=ops(),z=compute(a,b,mode);return stripSvg(plan(z,a,b),z,${width}).html})()`);
 assert(!/NaN|undefined|Infinity/.test(svg));assert(svg.includes('#ff62b3')&&svg.includes('stroke-linecap="round"'));
}
const uses=ctx.LEARNING_DATA.models.flatMap(m=>m.uses).map(x=>x.index).sort((a,b)=>a-b);
assert.deepEqual(Array.from(uses),Array.from({length:18},(_,i)=>i+1));
let routes=0;
for(const l of lessons){
 const blocks=l.theory.sections.flatMap(s=>s.blocks),html=L.theory(l);
 for(const b of blocks){
  for(const x of b.modelLinks||[]){
   const target=blocks.find(a=>a.id===x.target);
   assert(target.modelModes.includes(x.params.view||x.params.mode));
   const mod=M.lookup(target.modelId);
   pilot(mod.file,'?'+new URLSearchParams({...x.params,allowed:target.modelModes.join(',')}));
   routes++;
  }
  for(const x of b.explore||[]){
   const path=l.theory.id.slice(-4)+'/'+b.anchor;
   const page=M.page(x.id+'?'+new URLSearchParams({...x.context,returnTo:path}));
   assert(page.includes('mathematics/'+path));assert(html.includes(encodeURIComponent(path)));
   routes++;
  }
 }
}
assert.equal(add.run(`(()=>{let checks=0;for(let i=0;i<30;i++)for(let j=1;j<=30;j++)for(let k=1;k<=30;k++)for(let m of ['add','sub']){
 const v=compute({f:'fraction',n:i,d:j},{f:'fraction',n:k-1,d:k},m).result;
 if(v.n*BigInt(j*k)!==BigInt(i*k+(m==='add'?1:-1)*(k-1)*j)*v.d)throw Error('fraction');checks++}return checks})()`),54000);
assert(digits.run('Object.values(choices).flat().every(d=>Array.from({length:1001},(_,i)=>i).every(n=>analyse(n,d).ok===(n%d===0)))'));
assert.equal(digits.run('width=4;update(127);changeDigit(1,0);digitsText()'),'0027');
assert.equal(primes.run("mode='gcd';state.common.nums=[28,42,60];render();state.common.nums.length"),3);
primes.events.click[0]({target:{closest:()=>({hasAttribute:k=>k==='data-drop',dataset:{drop:'0'}})}});
assert.equal(primes.run("state.common.nums.join(',')"),'42,60');
assert.equal(primes.run("mode='lcm';cursor.lcm=5;handleAction('example');state.common.nums.join(',')"),'971,977,983,991,997');
assert.equal(primes.run('N.powerSelection([999983,999979,999961,999959,999953],"lcm").g'),999983n*999979n*999961n*999959n*999953n);
assert(L.mathChain('3/8 + 1/6 = (9 + 4)/24 = 13/24').includes('shared-denominator'));
console.log('027 OK:',routes,'routes, 18 placements, 54000 sums/differences, divisibility, mixed methods and controls');
const topBrackets=add.run(`(()=>{
 mode='add';method='mixed';
 const a={f:'fraction',n:2,d:4},b={f:'fraction',n:1,d:4},z=compute(a,b,mode);
 return stripSvg(plan(z,a,b),z,1000).html;
})()`);
const levels=Array.from(topBrackets.matchAll(/<path d="M[0-9.]+ [0-9.]+ V([0-9.]+) H/g),x=>x[1]);
assert(levels.length>=4);assert.equal(levels[0],levels[1]);assert.equal(levels[1],levels[2]);
