'use strict';
const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rad=x=>x*Math.PI/180;
const ukCount=(n,one,few,many)=>{let a=Math.abs(n)%100,b=a%10;return a>=11&&a<=14?many:b===1?one:b>=2&&b<=4?few:many};
const fmt=n=>Number(n.toFixed(2)).toLocaleString('uk-UA',{maximumFractionDigits:2,useGrouping:false});
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[R(0,a.length-1)];
const num=s=>{let t=String(s).trim().replace(',','.');return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)?Number(t):NaN};
const field=(label,value,unit)=>({label,value,unit});
const task=(text,fields,hints,steps,draw)=>({text,fields,hints,steps,draw});
const readLocal=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const writeLocal=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{if(document.body&&!document.getElementById('storage-error')){let el=document.createElement('div');el.id='storage-error';el.setAttribute('role','alert');el.textContent='Не вдалося зберегти зміни в браузері. Зроби резервну копію результатів у кабінеті.';document.body.prepend(el)}return false}};
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function toggleFullscreen(){if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error('Недоступно')}
// Exact decimal strings: conventional grouping and equivalent normalized notation.
// Only formatting is changed; answer parsing and arithmetic remain independent.
window.MathDisplay=(()=>{
 function expand(raw){
  let m=String(raw).trim().replace(/[−–]/g,'-').replace(/[,]/g,'.').replace(/[\s\u00a0\u202f]/g,'').replace(/^([+-]?)\./,(_,sign)=>sign+'0.').match(/^([+-]?)(\d+)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
  if(!m)return null;let exp=Number(m[4]||0);if(!Number.isInteger(exp)||Math.abs(exp)>400)return null;
  let digits=m[2]+(m[3]||''),point=m[2].length+exp;
  if(point<=0)digits='0'.repeat(1-point)+digits,point=1;
  if(point>digits.length)digits+='0'.repeat(point-digits.length);
  let a=digits.slice(0,point).replace(/^0+(?=\d)/,''),b=digits.slice(point).replace(/0+$/,'');
  let nonzero=/[1-9]/.test(a+b),negative=m[1]==='-'&&nonzero;let exponent=a!=='0'?a.length-1:-(b.search(/[1-9]/)+1);
  let significant=(a+b).replace(/^0+/,'').replace(/0+$/,'');
  return {ordinary:(negative?'−':'')+a.replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+(b?','+b:''),exponent,significant,negative,large:nonzero&&(exponent< -3||exponent>=6)}
 }
 function scientific(f){if(!f?.significant)return '0';let d=f.significant,c=(f.negative?'−':'')+d[0]+(d.length>1?','+d.slice(1):'');return (c==='1'?'':c==='−1'?'−':c+' · ')+'10<sup>'+f.exponent+'</sup>'}
 function pair(raw){let f=expand(raw);return f?escapeHtml(f.ordinary)+(f.large?' = '+scientific(f):''):escapeHtml(raw)}
 // In a larger expression use parentheses so the equivalence is not confused with its operations.
 function inline(text){return String(text).replace(/(?<![\d.,\w])[-−]?(?:\d{7,}(?:[.,]\d+)?|0[,.]0{3,}\d+)(?![\d.\w])/g,m=>{let f=expand(m);return f?.large?escapeHtml(f.ordinary)+' <span class="scientific-form">(= '+scientific(f)+')</span>':m})}
 return {expand,scientific,pair,inline}
})();
