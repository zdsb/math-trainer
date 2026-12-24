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
 return {isDivisible,divisors,multiples,gcd,lcm,commonDivisors,isPrime,division,range,within,mod,rng};
})();
