'use strict';
const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rad=x=>x*Math.PI/180;
const fmt=n=>Number(n.toFixed(2)).toLocaleString('uk-UA',{maximumFractionDigits:2,useGrouping:false});
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[R(0,a.length-1)];
const num=s=>{let t=String(s).trim().replace(',','.');return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)?Number(t):NaN};
const field=(label,value,unit)=>({label,value,unit});
const task=(text,fields,hints,steps,draw)=>({text,fields,hints,steps,draw});
const readLocal=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const writeLocal=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function toggleFullscreen(){if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error('Недоступно')}
