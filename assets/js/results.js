'use strict';
window.ResultsStore=(()=>{
 const E=escapeHtml,history='math-trainer.condition-history',schema=2,schemaKey='math-trainer.results-schema';
 const topics=()=>Object.keys(LEARNING_DATA.lessons);
 const keys=id=>['math-trainer.practice.'+id,'math-trainer.control-test.'+id,'math-trainer.test-archive.'+id];
 const hasStored=()=>topics().some(id=>keys(id).some(k=>localStorage.getItem(k)!==null))||localStorage.getItem(history)!==null;
 function needsMigration(){return hasStored()&&Number(localStorage.getItem(schemaKey)||1)!==schema}
 function snapshot(){
  const data={};
  for(const key of [history,...topics().flatMap(keys)]){
   const raw=localStorage.getItem(key);
   if(raw!==null)data[key]=JSON.parse(raw)
  }
  return {format:'math-trainer-1',schema:needsMigration()?1:schema,topics:topics(),data}
 }
 function apply(changes){
  const originals=Object.keys(changes).map(k=>[k,localStorage.getItem(k)]);
  try{
   for(const [k,v] of Object.entries(changes)){
    if(v===null)localStorage.removeItem(k);
    else localStorage.setItem(k,JSON.stringify(v))
   }
  }catch(e){
   for(const [k,v] of originals.reverse())if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
   throw e
  }
 }
 function replace(ids,backup){
  if(!ids.length||ids.some(id=>!topics().includes(id)))throw Error('Невідома тема');
  const changed={},h=JSON.parse(localStorage.getItem(history)||'{}');
  const belongs=k=>ids.some(id=>k.startsWith(id+'|'));
  for(const key of Object.keys(h))if(belongs(key))delete h[key];
  for(const [k,v] of Object.entries(backup?.[history]||{}))if(belongs(k)&&Number.isFinite(v))h[k]=v;
  for(const id of ids){
   const [practice,test,archive]=keys(id);changed[archive]=backup?.[archive]??null;
   if(backup){
    changed[practice]=backup[practice]??null;
    changed[test]=backup[test]??null
   }else{
    const old=JSON.parse(localStorage.getItem(practice)||'{}');
    changed[practice]={...old,items:{},selection:null};
    changed[test]=null
   }
  }
  changed[history]=h;apply(changed)
 }
 function reset(ids,label,stop=()=>{}){
  if(!confirm('Скинути результати, тести та історію умов?\n'+label+'\nКількість тем — '+ids.length+'. Резервну копію можна зберегти в кабінеті до скидання.'))return;
  try{stop();replace(ids);if(ids.length===topics().length)localStorage.setItem(schemaKey,String(schema));location.reload()}catch{alert('Не вдалося скинути результати. Перевір доступ до сховища браузера.')}
 }
 function panel(courses){
  const options=[];
  const add=(ids,name)=>{if(ids.length)options.push('<option value="'+ids.join(',')+'">'+E(name)+'</option>')};
  for(const c of courses){
   const course=[];
   c.sections.forEach((sec,i)=>{
    const ids=sec.topics.map(t=>Learning.get(c,t)?.theory.id).filter(Boolean);
    if(!ids.length)return;
    course.push(...ids);
    for(const id of ids)add([id],c.grade+' клас · § '+Number(id.split('.t').at(-1))+' · '+LEARNING_DATA.lessons[id].theory.title);
    add(ids,c.grade+' клас · '+c.name+' · Розділ '+(i+1))
   });
   add(course,c.grade+' клас · '+c.name+' · Увесь курс')
  }
  if(!options.length)return '';
  return (needsMigration()?'<div class="feedback"><strong>Структура завдань оновилася.</strong><p>Раніше збережені результати можуть не відповідати об’єднаним завданням. Збережи резервну копію за потреби, а потім обери скидання за весь курс.</p></div>':'')+'<details class="result-tools"><summary>Керування результатами</summary><label>Обсяг скидання <select id="reset-scope">'+options.join('')+'</select></label> <button id="reset-results">Скинути результати</button><p><button id="backup-results">Зберегти копію всіх результатів</button> <button id="restore-results">Відновити з копії</button><input id="backup-input" type="file" accept=".json" hidden></p></details>'
 }
 if(!hasStored())try{localStorage.setItem(schemaKey,String(schema))}catch{}
 document.addEventListener('click',e=>{
  if(e.target.id==='reset-results'){const el=$('reset-scope');reset(el.value.split(','),el.selectedOptions[0].textContent)}
  if(e.target.id==='backup-results'){
   try{
    const a=document.createElement('a');a.download='math-trainer-results.json';
    a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   }catch{alert('Не вдалося створити копію.')}
  }
  if(e.target.id==='restore-results')$('backup-input').click()
 });
 document.addEventListener('change',async e=>{
  if(e.target.id!=='backup-input'||!e.target.files[0])return;
  try{
   const b=JSON.parse(await e.target.files[0].text());
   if((b.schema??1)!==schema){alert('Копія має стару структуру завдань. Вона збережена як архів, але відновлювати її в нову структуру не можна.');return}if(b.format!=='math-trainer-1'||!Array.isArray(b.topics)||!b.data||typeof b.data!=='object'||Array.isArray(b.data))throw Error();
   for(const id of b.topics){
    const [p,t]=keys(id),practice=b.data[p],test=b.data[t];
    if(practice&&(!practice.items||typeof practice.items!=='object'||Array.isArray(practice.items)))throw Error();
    if(test?.active&&!Array.isArray(test.active.items))throw Error()
   }
   if(confirm('Замінити результати для '+b.topics.length+' тем даними зі своєї резервної копії?')){replace(b.topics,b.data);if(b.topics.length===topics().length)localStorage.setItem(schemaKey,String(schema));location.reload()}
  }catch{alert('Не вдалося відновити результати. Перевір файл копії.')}
  e.target.value=''
 });
 return {panel,reset,replace,snapshot,needsMigration,schema}
})();
