'use strict';
window.NumberEngine=(()=>{
 const isDivisible=(a,b)=>Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&b!==0&&a%b===0;
 function divisors(n){if(!Number.isSafeInteger(n)||n<1)return [];let left=[],right=[];for(let d=1;d*d<=n;d++)if(n%d===0){left.push(d);if(d*d!==n)right.unshift(n/d)}return left.concat(right)}
 const multiples=(n,count,start=1)=>Array.from({length:count},(_,i)=>(start+i)*n);
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
 const lcm=(a,b)=>a&&b?Math.abs(a/gcd(a,b)*b):0;
 const commonDivisors=(a,b)=>divisors(gcd(a,b));
 const isPrime=n=>n>1&&divisors(n).length===2;
 const division=(a,b)=>{if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||b<1)throw Error('Некоректні дані');return {q:Math.floor(a/b),r:a%b}};
 const range=(lo,hi)=>Array.from({length:Math.max(0,hi-lo+1)},(_,i)=>lo+i);
 const within=(k,lo,hi)=>range(lo,hi).filter(n=>isDivisible(n,k));
 const mod=(a,b)=>((a%b)+b)%b;
 function rng(seed){let n=seed>>>0;return (a,b)=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return a+Math.floor(n/4294967296*(b-a+1))}}
 const factor=n=>{let out=[],a=n;for(let d=2;d*d<=a;d++)while(a%d===0){out.push(d);a/=d}if(a>1)out.push(a);return out};
 const powers=n=>Object.entries(factor(n).reduce((o,p)=>(o[p]=(o[p]||0)+1,o),{})).map(([p,e])=>[+p,e]);
 const groups=n=>{let old=[1];return powers(n).map(([p,e])=>{let prev=old.slice(),add=[];for(let j=1;j<=e;j++)for(let v of prev)add.push({v:v*p**j,expression:v+' · '+p+'^'+j});old=prev.concat(add.map(x=>x.v));return {p,e,prev,add,all:old.slice()}})};
 function analyse(n){
  if(!Number.isSafeInteger(n)||n<1)throw RangeError('Очікується натуральне число');
  const ds=divisors(n),pairs=ds.slice(0,Math.ceil(ds.length/2)).map(d=>[d,n/d]);
  return {n,ds,pairs,factors:powers(n),square:ds.length%2===1,prime:ds.length===2};
 }
 function powerSelection(nums,d){
  const facts=nums.map(powers),keys=[...new Set(facts.flat().map(x=>x[0]))].sort((a,b)=>a-b),selected=keys.map(p=>[p,Math[d==='gcd'?'min':'max'](...facts.map(f=>f.find(z=>z[0]===p)?.[1]||0))]),g=selected.reduce((v,[p,e])=>v*BigInt(p)**BigInt(e),1n);
  return {facts,selected,g};
 }
 function commonParts(a,b,c,e){const D=lcm(b,e);return {D,x:a*D/b,y:c*D/e}}
 function digitProfile(n){const digits=String(n).split('').map(Number);return {digits,last:n%10,sum:digits.reduce((a,b)=>a+b,0)}}
 return {commonParts,powerSelection,digitProfile,factor,powers,groups,analyse,isDivisible,divisors,multiples,gcd,lcm,commonDivisors,isPrime,division,range,within,mod,rng};
})();
