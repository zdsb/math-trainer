'use strict';
window.ModelLibrary=(()=>{
 const models=LEARNING_DATA.models||[],E=escapeHtml;
 const groups=[...new Set(models.map(m=>m.group))],items=g=>models.filter(m=>m.group===g);
 const href=m=>'#reference/models/'+m.id,main=models.find(m=>m.kind==='relations');
 const route=lid=>{const [grade,subject,id]=lid.split('.');return '#course/'+Number(grade.slice(6))+'/'+subject+'/'+id};
 const tree=()=>({name:'Математичні моделі',children:[{name:'Усі моделі',href:'#reference/models'},...groups.map(g=>({name:g,children:items(g).map(m=>({name:m.title,href:href(m),keywords:m.description+' '+m.uses.map(u=>'Модель '+u.index).join(' ')}))}))]});
 function link(key){const m=models.find(x=>x.key===key);return m?' <a class="model-open" href="'+href(m)+'">До бібліотеки ↗</a>':''}
 function component(role,spec={}){
  return '<mt-sum-difference data-role="'+role+'" data-spec="'+E(JSON.stringify(spec))+'"><p role="status">Завантаження моделі…</p></mt-sum-difference>';
 }
 function lesson(lid,index){
  const spec=main.examples.find(x=>lid==='grade-06.mathematics.'+x.topic&&x.section===index);
  return spec?'<section class="lesson-model" id="quantity-example"><h3>'+Learning.badge('model')+' '+E(main.title)+link(main.key)+'</h3>'+component('lesson',spec)+'</section>':'';
 }
 function practice(spec){return '<section class="model-solution relation-diagram-host"><h3>Схема задачі'+link(main.key)+'</h3>'+component('practice',spec)+'</section>'}
 function page(id){
  const m=models.find(m=>m.id===id),head='<article class="lesson model-catalog">';
  if(!m)return head+'<h1>Бібліотека моделей</h1>'+groups.map(g=>'<section><h2>'+E(g)+'</h2><div class="reference-grid">'+items(g).map(x=>'<a class="reference-card" href="'+href(x)+'"><strong>'+E(x.title)+'</strong><span>'+E(x.description)+'</span></a>').join('')+'</div></section>').join('')+'<p><a href="#reference/story-models">Схеми текстових задач →</a></p></article>';
  const body=m.kind==='relations'?component('library'):m.kind==='media'?Learning.legacyMedia({id:m.key,library:true}):NumberModels.markup(m.key==='fraction-pie'?'pie':m.key,m.uses[0]?.start||36,true);
  const links=m.uses.map(u=>'<a href="'+route(u.lesson)+'/'+u.anchor+'">§ '+Number(u.lesson.split('.t')[1])+' · Модель '+u.index+'</a>');
  for(const x of m.examples||[])links.push('<a href="#course/6/mathematics/'+x.topic+'/quantity-example">§ '+Number(x.topic.slice(1))+' · Приклад з уроку</a>');
  for(const t of m.tasks||[])links.push('<a href="#practice/6/mathematics/'+t.split('-')[0]+'/'+t+'">'+(t.includes('-oral-')?'Усно ':'№ ')+Number(t.split('-')[2])+'</a>');
  return head+'<a href="#reference/models">← Усі моделі</a><h1>'+E(m.title)+'</h1><p>'+E(m.description)+'</p>'+body+'<details><summary>Теоретичні відомості</summary><p>'+E(m.theory)+'</p></details><details><summary>Можливості моделі</summary><p>'+E(m.guide)+'</p></details>'+(links.length?'<nav class="lesson-tabs" aria-label="Застосування моделі">'+links.join('')+'</nav>':'')+'</article>';
 }
 // Load the component once, only on pages containing an instance.
 if(window.customElements&&typeof MutationObserver!=='undefined'){
  const watch=new MutationObserver(load);
  function load(){
   if(!document.querySelector('mt-sum-difference'))return;
   watch.disconnect();
   const script=document.createElement('script');
   script.src=document.querySelector('script[data-src^="assets/js/sum-difference.js?"]').dataset.src;
   script.onerror=()=>{for(const el of document.querySelectorAll('mt-sum-difference'))el.textContent='Не вдалося завантажити модель. Оновіть сторінку.';watch.observe(document.getElementById('content'),{childList:true,subtree:true})};
   document.head.append(script);
  }
  watch.observe(document.getElementById('content'),{childList:true,subtree:true});load();
 }
 return {tree,page,lesson,practice,link};
})();
