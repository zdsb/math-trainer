'use strict';
window.ModelRational=Object.freeze({
 abs:n=>n<0n?-n:n,
 gcd(a,b){a=this.abs(a);b=this.abs(b);while(b)[a,b]=[b,a%b];return a},
 rat(n,d=1n){n=BigInt(n);d=BigInt(d);if(!d)throw Error('zero denominator');if(d<0n){n=-n;d=-d}const g=this.gcd(n,d);return {n:n/g,d:d/g}},
 add(a,b){return this.rat(a.n*b.d+b.n*a.d,a.d*b.d)},
 sub(a,b){return this.rat(a.n*b.d-b.n*a.d,a.d*b.d)},
 mul(a,b){return this.rat(a.n*b.n,a.d*b.d)},
 div(a,b){if(!b.n)throw Error('division by zero');return this.rat(a.n*b.d,a.d*b.n)},
 inv(a){if(!a.n)throw Error('division by zero');return this.rat(a.d,a.n)},
 pow(a,k){return this.rat(a.n**BigInt(k),a.d**BigInt(k))},
 cmp(a,b){const x=a.n*b.d-b.n*a.d;return x<0n?-1:x>0n?1:0},
 number(a){return Number(a.n)/Number(a.d)},
 decimal(a,digits=Infinity){let d=a.d,k=0;while(d!==1n&&k<digits){const g=this.gcd(d,10n);if(g===1n)return null;d=d/g;k++}if(d!==1n)return null;const scale=10n**BigInt(k),v=a.n*scale/a.d,negative=v<0n,raw=this.abs(v).toString().padStart(k+1,'0');return (negative?'−':'')+(k?raw.slice(0,-k)+','+raw.slice(-k):raw)},
 approx(a,digits=4){const scale=10n**BigInt(digits),n=this.abs(a.n),v=(n*scale+a.d/2n)/a.d,s=v.toString().padStart(digits+1,'0');return (a.n<0n?'−':'')+s.slice(0,-digits)+','+s.slice(-digits)}
});
