'use strict';
const assert=require('node:assert/strict');
const {ctx}=require('./runtime.cjs')(),N=ctx.NumberEngine;
const registry=require('./model-registry.json'),models=ctx.LEARNING_DATA.models;
assert.equal(registry.models.length,models.length);
assert.equal(new Set(registry.reviewOrder).size,models.filter(m=>registry.models.find(x=>x.id===m.id).dependencies.order).length);
assert.equal(registry.reviewOrder[0],'arithmetic.units');
for(const m of registry.models){
 const src=models.find(v=>v.id===m.id);
 assert(src.theory&&src.guide&&m.dependencies.visual);
 for(const id of m.dependencies.related)assert(models.some(v=>v.id===id));
}
const uses=models.flatMap(m=>m.uses).sort((a,b)=>a.index-b.index);
uses.forEach((u,i)=>assert.equal(u.index,i+1));
assert.deepEqual(Array.from(models.find(m=>m.id==='arithmetic.divisors').uses,u=>u.index),[1,6]);
for(let n=1;n<=10000;n++){
 const a=N.analyse(n);
 assert.equal(a.factors.reduce((x,[p,e])=>x*p**e,1),n);
 assert.equal(a.factors.reduce((x,[p,e])=>x*(e+1),1),a.ds.length);
 assert.equal(a.pairs.length,Math.ceil(a.ds.length/2));
 assert.deepEqual([...new Set(a.pairs.flat())].sort((x,y)=>x-y),Array.from(a.ds));
 for(const [x,y] of a.pairs)assert.equal(x*y,n);
 assert.equal(a.square,Number.isInteger(Math.sqrt(n)));
}
for(let a=1;a<=80;a++)for(let b=1;b<=80;b++){
 for(const op of ['gcd','lcm'])assert.equal(N.powerSelection([a,b],op).g,BigInt(N[op](a,b)));
 const {D,x,y}=N.commonParts(1,a,1,b);
 assert.equal(x*a,D);assert.equal(y*b,D);
}
console.log('025 OK',models.length,'models,',uses.length,'placements, 10000 number profiles, 6400 pairs');
