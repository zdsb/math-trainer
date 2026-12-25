'use strict';
(()=>{
const taskId=document.body.dataset.owlTask||'v5-owl-39-01';
const lesson=Object.values(window.LEARNING_DATA.lessons).find(l=>l.tasks.some(t=>t.id===taskId));
if(window.top!==window)document.querySelectorAll('header a').forEach(a=>a.target='_top');
const content=$('content');content.innerHTML=Learning.practiceView(lesson,taskId);Learning.mount();
content.querySelectorAll('.lesson-tabs,.practice-filters,.practice-head,#task-list').forEach(n=>n.hidden=true);
content.querySelector('.practice-grid').style.display='block';
content.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();(window.top===window?window:window.top).location.href=new URL('../../../index.html'+a.getAttribute('href'),location.href).href}});
})();
