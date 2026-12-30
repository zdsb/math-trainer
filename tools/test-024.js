'use strict';
const assert=require('node:assert/strict');
const {ctx}=require('./runtime.cjs')(),M=ctx.MathTrainerModel01,A=ctx.TaskProfiles;
let count=0;
for(const profile of Object.values(A.profiles)){
 for(const f of A.allowed(profile)){
  const next=M.createGenerator(profile,M.configurations(),null,'all',f);
  for(let cycle=0;cycle<10;cycle++){
   const ids=new Set();
   for(let i=0;i<9;i++){
    const p=next(),q=M.derive(p);ids.add(q.config);
    q.values.forEach(([n,d],j)=>{
     const [min,max]=A.numeric[p.domain].limits[j],v=Number(n)*(p.unit==='год'?60:1)/Number(d);
     assert(v>=min&&v<=max);
     if(f==='int')assert.equal(d,1n);
     if(f==='mixed')assert(n>d&&d>1n);
    });
    for(const t of ['all',...q.missing]){
     const text=M.condition(M.withTarget(p,t));assert(!/undefined|NaN|null|Infinity/.test(text),text);
     assert(text.length>20);count++;
    }
   }
   assert.equal(ids.size,9);
  }
 }
}
const ribbon=(m,k,x,y)=>M.condition(M.makeData(A.profiles.ribbons,m,k,'0:more',x,y,'all','decimal')).replaceAll('\u00a0',' ');
assert(ribbon('kd',1,[28n,10n],[7n,10n]).endsWith('Яка загальна довжина обох стрічок?'));
assert(ribbon('sk',0,[6n,1n],[5n,2n]).startsWith('На виготовлення прикрас придбали зелену та синю стрічки загальною довжиною 6 м.'));
assert.equal(ribbon('sk',1,[48n,10n],[18n,10n]),'Для оформлення подарунків використали 4,8 м стрічок двох кольорів, причому довжина синьої стрічки становить 1,8 м. Скільки метрів зеленої стрічки використали? На скільки довжина зеленої стрічки більша, ніж довжина синьої?');
assert.throws(()=>M.createGenerator(A.profiles.books,M.configurations(),null,'all','mixed')());
console.log(count,'profile, range and target checks passed');
