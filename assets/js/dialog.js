'use strict';
window.DialogUI=(()=>{
 const fit=(x,lo,hi)=>Math.max(Math.min(lo,hi),Math.min(Math.max(lo,hi),x));
 function open(d,title,html,actions='',onClose){
  const full=document.fullscreenElement;if(full&&full!==document.documentElement&&!full.contains(d))full.append(d);
  const already=d.open,scroll=d.querySelector('.dialog-body')?.scrollTop||0,key='math-trainer.dialog-position.011.'+d.id;
  d.classList.add('managed-dialog');d.innerHTML='<header class="window-bar"><strong>'+escapeHtml(title)+'</strong><div class="window-actions">'+actions+'<button type="button" data-window-max aria-label="Розгорнути вікно">□</button><button type="button" data-window-close aria-label="Закрити">✕</button></div></header><div class="dialog-body">'+html+'</div>';
  let max=d.querySelector('[data-window-max]'),bar=d.querySelector('.window-bar'),normal;
  const rect=()=>{let r=d.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}};
  const place=o=>{let w=fit(o.w,Math.min(480,innerWidth-16),innerWidth-16),h=fit(o.h,Math.min(300,innerHeight-16),innerHeight-16),x=fit(o.x,8,innerWidth-w-8),y=fit(o.y,8,innerHeight-h-8);Object.assign(d.style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px'});return {x,y,w,h}};
  const save=()=>{if(d.open&&!d.classList.contains('window-max'))writeLocal(key,rect())};
  const update=()=>{let x=d.classList.contains('window-max');max.textContent=x?'❐':'□';max.title=max.ariaLabel=x?'Відновити розмір':'Розгорнути вікно'};
  max.onclick=()=>{if(d.classList.contains('window-max')){d.classList.remove('window-max');place(d._normal||{w:760,h:540,x:20,y:20});save()}else{d._normal=rect();d.classList.add('window-max')}update()};update();
  d.querySelector('[data-window-close]').onclick=()=>d.close();
  function drag(e,ex,ey,move){if(d.classList.contains('window-max')||e.button!==0)return;e.preventDefault();let r=rect(),x=e.clientX,y=e.clientY;d.setPointerCapture(e.pointerId);d.onpointermove=ev=>{let dx=ev.clientX-x,dy=ev.clientY-y;if(move)place({...r,x:r.x+dx,y:r.y+dy});else{let w=fit(r.w+dx*ex,Math.min(480,innerWidth-16),ex<0?r.x+r.w-8:innerWidth-r.x-8),h=fit(r.h+dy*ey,Math.min(300,innerHeight-16),ey<0?r.y+r.h-8:innerHeight-r.y-8);place({w,h,x:ex<0?r.x+r.w-w:r.x,y:ey<0?r.y+r.h-h:r.y})}};let end=()=>{d.onpointermove=null;d.onpointerup=null;d.onpointercancel=null;save()};d.onpointerup=end;d.onpointercancel=end}
  bar.onpointerdown=e=>{if(!e.target.closest('button,a,input'))drag(e,0,0,true)};
  d.onpointerdown=e=>{if(e.target!==d)return;let r=rect(),dx=e.clientX-r.x,dy=e.clientY-r.y,ex=dx<9?-1:r.w-dx<9?1:0,ey=dy<9?-1:r.h-dy<9?1:0;if(ex||ey)drag(e,ex,ey,false)};
  if(!already){d.classList.remove('window-max');d.showModal();let w=Math.min(820,innerWidth-16),h=Math.min(620,innerHeight-16),old=readLocal(key,null);place(old&&old.w>=480&&old.h>=300?old:{w,h,x:(innerWidth-w)/2,y:(innerHeight-h)/2});const resize=()=>{if(!d.classList.contains('window-max'))place(rect())};window.addEventListener('resize',resize);d.onclose=()=>{window.removeEventListener('resize',resize);d.classList.remove('window-max');onClose?.()}}
  else d.querySelector('.dialog-body').scrollTop=scroll;
 }
 return {open}
})();
