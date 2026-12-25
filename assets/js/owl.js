'use strict';
(()=>{
const lesson=Object.values(window.LEARNING_DATA.lessons).find(l=>l.tasks.some(t=>t.id==='v5-owl-39-01'));
const content=$('content');content.innerHTML=Learning.practiceView(lesson,'v5-owl-39-01');Learning.mount();
content.querySelectorAll('.lesson-tabs,.practice-filters,.practice-head,#task-list').forEach(n=>n.hidden=true);
content.querySelector('.practice-grid').style.display='block';
content.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();location.href='../../../index.html'+a.getAttribute('href')}});
})();
