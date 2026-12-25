'use strict';
// Shared window controls. The body scrolls independently of the title bar.
window.DialogUI=(()=>{
 function open(d,title,html,actions='',onClose){
  const already=d.open, scroll=d.querySelector('.dialog-body')?.scrollTop||0;
  d.classList.add('managed-dialog');
  d.innerHTML='<header class="window-bar"><strong>'+escapeHtml(title)+'</strong><div class="window-actions">'+actions+'<button type="button" data-window-max aria-label="Розгорнути вікно" title="Розгорнути вікно">□</button><button type="button" data-window-close aria-label="Закрити" title="Закрити">✕</button></div></header><div class="dialog-body">'+html+'</div>';
  const max=d.querySelector('[data-window-max]');const update=()=>{let x=d.classList.contains('window-max');max.textContent=x?'❐':'□';max.title=max.ariaLabel=x?'Відновити розмір':'Розгорнути вікно'};
  max.onclick=()=>{d.classList.toggle('window-max');update()};update();
  d.querySelector('[data-window-close]').onclick=()=>d.close();
  d.onpointerdown=e=>{if(d.classList.contains('window-max')||e.pointerType==='touch'||e.target!==d)return;let r=d.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top,edgeX=dx<8?-1:r.width-dx<8?1:0,edgeY=dy<8?-1:r.height-dy<8?1:0;if(!edgeX&&!edgeY)return;if(edgeX===1&&edgeY===1)return;e.preventDefault();d.setPointerCapture(e.pointerId);let x=e.clientX,y=e.clientY;d.onpointermove=ev=>{if(edgeX)d.style.width=Math.max(320,Math.min(innerWidth-20,r.width+edgeX*(ev.clientX-x)))+'px';if(edgeY)d.style.height=Math.max(180,Math.min(innerHeight-20,r.height+edgeY*(ev.clientY-y)))+'px'};let end=()=>{d.onpointermove=null;d.onpointerup=null;d.onpointercancel=null};d.onpointerup=end;d.onpointercancel=end};

  if(!already){
   let saved=readLocal('math-trainer.dialog-size.'+d.id,null);if(saved){d.style.width=saved.w+'px';d.style.height=saved.h+'px'}
   d.onclose=()=>{d.classList.remove('window-max');onClose?.()};
   d.showModal();
   if(typeof ResizeObserver!=='undefined'){let ro=new ResizeObserver(()=>{if(d.open&&!d.classList.contains('window-max'))writeLocal('math-trainer.dialog-size.'+d.id,{w:d.offsetWidth,h:d.offsetHeight})});ro.observe(d);d.addEventListener('close',()=>ro.disconnect(),{once:true})}
  }else d.querySelector('.dialog-body').scrollTop=scroll;
 }
 return {open}
})();
