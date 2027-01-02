'use strict';
window.ModelLibrary=(()=>{
 const models=LEARNING_DATA.models||[],E=escapeHtml;
 const groups=[...new Set(models.map(m=>m.group))],items=g=>models.filter(m=>m.group===g);
 const lookup=key=>models.find(m=>m.id===key||m.key===key||m.aliases?.some(a=>a.id===key||a.key===key));
 const paramsOf=(m,context={})=>{const p=new URLSearchParams();for(const [k,v] of Object.entries(context))if(v!=null&&['mode','view','x','y','n','a','b','c','d','count','kind','shape','k','op','common','lo','hi','leftClosed','rightClosed','power','format','geometry','start','positions','e','nums','operands','method','target','returnTo','cards','known','pairType','shared','anchor','profile','stage','preset','T','P','Q','U','K','S0','S1','S2','S3'].includes(k))p.set(k,String(v));return p};
 const href=(m,context={})=>'#reference/models/'+m.id+(Object.keys(context).length?'?'+paramsOf(m,context):''),main=models.find(m=>m.kind==='relations');
 const route=lid=>{const [grade,subject,id]=lid.split('.');return '#course/'+Number(grade.slice(6))+'/'+subject+'/'+id};
 const tree=()=>({name:'Математичні моделі',children:[{name:'Усі моделі',href:'#reference/models'},...groups.map(g=>({name:g,children:items(g).map(m=>({name:m.title,href:href(m),keywords:m.description+' '+m.uses.map(u=>'Модель '+u.index).join(' ')}))}))]});
 function link(key,context={}){const m=lookup(key);return m?' <a class="model-open" data-library-model="'+E(m.id)+'" href="'+E(href(m,context))+'">До бібліотеки ↗</a>':''}
 function frameSource(m,context={},allowed=[],role='lesson'){
  const p=paramsOf(m,context);p.set('embed',role);p.set('v',MathTrainerSettings.buildVersion);if(allowed.length)p.set('allowed',allowed.join(','));
  return 'interactive/models/'+m.file+'.html?'+p.toString();
 }
 function reviewed(key,context={},allowed=[],role='lesson'){
  const m=lookup(key);if(m?.kind!=='reviewed')return '';
  return '<iframe class="reviewed-model-frame" data-reviewed-model="'+E(m.id)+'" data-mode-list="'+E(allowed.join(','))+'" data-role="'+role+'" title="'+E(m.title)+'" src="'+E(frameSource(m,context,allowed,role))+'" style="height:560px;display:block;width:100%;border:0" scrolling="no"></iframe>';
 }
 function activate(id,context={}){
  const target=document.getElementById(id);if(!target)return false;
  const frame=target.querySelector('iframe[data-reviewed-model]');
  if(frame){const m=lookup(frame.dataset.reviewedModel),allowed=frame.dataset.modeList.split(',').filter(Boolean);frame.src=frameSource(m,context,allowed,frame.dataset.role);const a=target.querySelector('[data-library-model]');if(a)a.href=href(m,context)}
  else if(target.querySelector('mt-divisors')){const old=target.querySelector('mt-divisors'),copy=old.cloneNode(false);for(const k of ['n','d','cards','tab'])delete copy.dataset[k];for(const k of ['n','d','cards'])if(context[k]!=null)copy.dataset[k]=context[k];copy.dataset.tab=context.mode||'pairs';old.replaceWith(copy)}
  else if(context.start!=null){const model=target.querySelector('[data-number-model]');if(model){model.outerHTML=NumberModels.markup(model.dataset.numberModel,Number(context.start));NumberModels.mount(target);const a=target.querySelector('[data-library-model]'),m=a&&lookup(a.dataset.libraryModel);if(m)a.href=href(m,context)}}
  target.scrollIntoView({behavior:'smooth',block:'start'});target.classList.add('object-highlight');setTimeout(()=>target.classList.remove('object-highlight'),1200);return true;
 }
 if(typeof window.addEventListener==='function')window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.data?.type!=='mt-reviewed')return;
  const frame=Array.from(document.querySelectorAll('iframe[data-reviewed-model]')).find(f=>f.contentWindow===e.source);if(!frame)return;
  const h=Number(e.data.height);if(Number.isFinite(h)&&h>0)frame.style.height=Math.ceil(h)+'px';
  const m=lookup(frame.dataset.reviewedModel),a=frame.closest('figure')?.querySelector('[data-library-model]');if(a&&m)a.href=href(m,e.data.context||{});
 });
 function component(role,spec={}){
  return '<mt-sum-difference data-role="'+role+'" data-spec="'+E(JSON.stringify(spec))+'"><p role="status">Завантаження моделі…</p></mt-sum-difference>';
 }
 function lesson(lid,index){
  const spec=main.examples.find(x=>lid==='grade-06.mathematics.'+x.topic&&x.section===index);
  return spec?'<section class="lesson-model" id="quantity-example">'+component('lesson',spec)+'<h3>'+Learning.badge('model')+' '+E(main.title)+link(main.key)+'</h3></section>':'';
 }
 function practice(spec){return '<section class="model-solution relation-diagram-host"><h3>Схема задачі'+link(main.key)+'</h3>'+component('practice',spec)+'</section>'}
 function page(id){
  const [key,query='']=String(id||'').split('?'),m=lookup(key),head='<article class="lesson model-catalog">';
  if(!m)return head+'<h1>Бібліотека моделей</h1>'+groups.map(g=>'<section><h2>'+E(g)+'</h2><div class="reference-grid">'+items(g).map(x=>'<a class="reference-card" href="'+href(x)+'"><strong>'+E(x.title)+'</strong><span>'+E(x.description)+'</span></a>').join('')+'</div></section>').join('')+'<p><a href="#reference/story-models">Схеми текстових задач →</a></p></article>';
  const aliasDefaults={'arithmetic.units':{mode:'suffix'},'arithmetic.digits':{mode:'sum'},'arithmetic.factor':{mode:'factor'},'arithmetic.factor-divisors':{mode:'divisors'},'arithmetic.gcd':{mode:'gcd'},'arithmetic.lcm':{mode:'lcm'},'fractions.pie':{mode:'single'},'fractions.equal':{mode:'equal'},'fractions.reduce':{mode:'equal',op:'divide',a:60,b:90,k:30},'fractions.pizza':{mode:'compare',shape:'circle'},'fractions.compare':{mode:'compare',shape:'bar',common:1},'fractions.multiply':{mode:'multiply',view:'product'},'fractions.of':{mode:'relation',view:'part'}};
  const alias=m.aliases?.find(a=>a.key===key)?.id||key;
  const context={...(aliasDefaults[alias]||{}),...Object.fromEntries(new URLSearchParams(query))};
  if(m.id==='arithmetic.divisibility'&&context.start&&!context.n)context.n=context.start;
  const body=m.kind==='reviewed'?reviewed(m.id,context,[],'library'):m.kind==='relations'?component('library'):m.kind==='media'?Learning.legacyMedia({id:m.key,library:true,seed:context}):NumberModels.markup(m.key==='fraction-pie'?'pie':m.key,Number.isSafeInteger(Number(context.start))&&Number(context.start)>0?Number(context.start):m.uses[0]?.start||36,true);
  const links=m.uses.map(u=>'<a href="'+route(u.lesson)+'/'+u.anchor+'">§ '+Number(u.lesson.split('.t')[1])+' · Модель '+(u.displayIndex||u.index)+'</a>');
  for(const x of m.examples||[])links.push('<a href="#course/6/mathematics/'+x.topic+'/quantity-example">§ '+Number(x.topic.slice(1))+' · Приклад з уроку</a>');
  for(const t of m.tasks||[])links.push('<a href="#practice/6/mathematics/'+t.split('-')[0]+'/'+t+'">'+(t.includes('-oral-')?'Усно ':'№ ')+Number(t.split('-')[2])+'</a>');
  const back=/^t[0-9]{3}\/(?:block-\d+-\d+|reading-\d+)$/.test(context.returnTo)?'<a class="model-open" href="#course/6/mathematics/'+context.returnTo+'">До навчання ↩</a>':'';
  return head+back+'<a href="#reference/models">← Усі моделі</a><h1>'+E(m.title)+'</h1><p>'+E(m.description)+'</p>'+body+ (m.kind==='reviewed'?'':'<details><summary>Теоретичні відомості</summary><p>'+E(m.theory)+'</p></details><details><summary>Можливості моделі</summary><p>'+E(m.guide)+'</p></details>')+(links.length?'<nav class="lesson-tabs" aria-label="Застосування моделі">'+links.join('')+'</nav>':'')+'</article>';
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
 return {tree,page,lesson,practice,link,lookup,reviewed,activate};
})();
