'use strict';
window.ReviewedUI=(()=>{
 const params=new URLSearchParams(location.search),allowed=(params.get('allowed')||'').split(',').filter(Boolean);
 const permits=k=>!allowed.length||allowed.includes(k);
 const {palette,line}=FractionGraphics;
 const next=(list,cursor,current,signature=JSON.stringify)=>{for(let i=0;i<list.length;i++){const v=list[cursor.value++%list.length];if(signature(v)!==signature(current))return JSON.parse(JSON.stringify(v))}return JSON.parse(JSON.stringify(list[0]))};
 function hold(root){
  let timer,button,start,repeated=false,active=false;
  const stop=()=>{active=false;clearTimeout(timer)};
  root.addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-spin],button[data-step]');if(!b||b.disabled||e.button!==0)return;stop();button=b;start=performance.now();repeated=false;active=true;try{b.setPointerCapture(e.pointerId)}catch{};const tick=()=>{if(!active||!button.isConnected||button.disabled){stop();return}repeated=true;button.click();timer=setTimeout(tick,Math.max(40,145-Math.floor((performance.now()-start)/350)*18))};timer=setTimeout(tick,400)});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(ev,stop);
  window.addEventListener('blur',stop);
  root.addEventListener('click',e=>{if(repeated&&e.isTrusted&&e.target.closest('button')===button){e.preventDefault();e.stopImmediatePropagation();repeated=false}},true);
 }
 function attach(getContext){
  const root=document.getElementById('model');if(!root.hasAttribute?.('data-own-input'))hold(root);
  if(typeof document.createElement==='function'){
   const legend=root.querySelector('#legend.legend');
   if(legend){const box=document.createElement('label');box.className='mt-legend-choice';box.innerHTML='<input type="checkbox" checked> Легенда';legend.before(box);const toggle=()=>{box.hidden=!legend.textContent.trim();legend.style.display=box.firstChild.checked?'':'none'};box.firstChild.onchange=toggle;new MutationObserver(toggle).observe(legend,{childList:true,subtree:true});toggle()}
  }
  if(params.get('embed')){
   document.body.classList.add('reviewed-embed');
   if(params.get('embed')==='lesson')document.body.classList.add('reviewed-lesson');
   let last='';
   function report(){const h=Math.ceil(document.querySelector('main').getBoundingClientRect().height)+2,context=getContext(),key=JSON.stringify([h,context]);if(key!==last){last=key;parent.postMessage({type:'mt-reviewed',height:h,context},location.origin==='null'?'*':location.origin)}}
   const observer=new ResizeObserver(report);observer.observe(document.querySelector('main'));new MutationObserver(report).observe(root,{subtree:true,childList:true,attributes:true});
   root.addEventListener('input',report);root.addEventListener('change',report);root.addEventListener('click',()=>requestAnimationFrame(report));report();
  }
 }
 return {whole:FractionGraphics.whole,params,allowed,permits,palette,line,next,attach};
})();
