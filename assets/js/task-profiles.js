'use strict';
window.TaskProfiles=(()=>{
 const formats=['int','fraction','decimal','mixed'];
 // [lower, upper] per entity, in base units (minutes for chores).
 const numeric={
  count:{formats:['int'],limits:[[5,40],[5,40]],unit:'шт.'},
  chores:{formats,limits:[[10,60],[5,30]],unit:'хв',hourFractions:true},
  length:{formats,limits:[[.5,10],[.5,10]],unit:'м'},
  basket:{formats,limits:[[.5,10],[.5,10]],unit:'кг'},
  numbers:{formats,limits:[[1,80],[1,80]],unit:''}
 };
 function profile(key,domain,totalLabel,labels,ids,phrases=labels){
  const n=numeric[domain];
  return {key,domain,totalLabel,unit:n.unit,discrete:n.formats.length===1,
   entities:labels.map((label,i)=>({id:ids[i],color:i?'b':'a',label,phrase:phrases[i]}))};
 }
 const profiles={
  books:profile('books','count','Усі підручники',['Історія','Математика'],['history','math'],['Кількість підручників з історії','Кількість підручників з математики']),
  time:profile('time','chores','Обидві справи',['Прибирання','Миття посуду'],['clean','wash'],['Час прибирання','Час миття посуду']),
  ribbons:profile('ribbons','length','Обидві стрічки',['Зелена стрічка','Синя стрічка'],['green','blue'],['Довжина зеленої стрічки','Довжина синьої стрічки']),
  mass:profile('mass','basket','Обидва кошики',['Перший кошик','Другий кошик'],['first','second'],['Маса фруктів у першому кошику','Маса фруктів у другому кошику']),
  abstract:profile('abstract','numbers','Сума чисел',['Перше число','Друге число'],['first','second'])
 };
 const names={books:'Підручники',time:'Домашні справи',ribbons:'Довжини стрічок',mass:'Маса фруктів',abstract:'Числа'};
 const allowed=p=>numeric[p.domain].formats;
 const unit=(p,f)=>numeric[p.domain].hourFractions&&f==='fraction'?'год':numeric[p.domain].unit;
 function candidates(p,f,big){
  if(!allowed(p).includes(f))throw Error('Вибери сумісний формат чисел.');
  const ranges=numeric[p.domain].limits,hours=unit(p,f)==='год';
  const d=hours?60:f==='int'?1:f==='decimal'?10:[4,5,8,12][Math.floor(Math.random()*4)];
  const bounds=ranges.map(([a,b])=>[Math.max(f==='mixed'?d+1:1,Math.ceil(a*(hours?1:d))),Math.floor(b*(hours?1:d))]);
  const pick=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const [lo,hi]=bounds[1-big],[l,h]=bounds[big];
  for(let i=0;i<100;i++){
   const a=pick(lo,Math.min(hi,h-1)),b=pick(Math.max(a+1,l),h);
   if(d>1&&(!(a%d)||!(b%d)||!((b-a)%d)||!((b+a)%d)))continue;
   return (big?[a,b]:[b,a]).map(x=>[BigInt(x),BigInt(d)]);
  }
  // Valid non-integral samples even for a constant random source.
  return (big?[1,2]:[2,1]).map(x=>[BigInt(hours?x*11:x*d+x),BigInt(d)]);
 }
 function condition(p,q,fmt){
  const u=p.unit?' '+p.unit:'',amount=v=>fmt(v)+u;
  const [a,b]=q.values.map(amount),s=amount(q.S),d=amount(q.D),k=q.known,j=1-k,t=q.subject,r=1-t,
   v=[a,b],more=p.comparison?.direction==='more',dir=more?'більше':'менше',big=q.big,small=1-big,
   both=q.targets.length===2,goal=q.targets[0],unknown=q.mode==='sd'?p.entities.findIndex(e=>'v:'+e.id===goal):j;
  function write(body,one,sum,diff,pair){
   const targets=q.mode==='sd'?[both?pair:one[unknown]]:q.targets.map(g=>g==='sum'?sum:g==='difference'?diff:one[unknown]);
   if(both&&q.mode!=='sd'&&q.mode!=='vv')targets.reverse();
   return body+' '+targets.join(' ');
  }
  const cap=x=>x[0].toUpperCase()+x.slice(1),larger=big?'другому':'першому',equal=!q.D[0];
  if(p.key==='books'){
   const n=['з історії','з математики'],word=x=>{const z=Number(x[0]%100n);return z>=11&&z<=14?'підручників':z%10===1?'підручник':[2,3,4].includes(z%10)?'підручники':'підручників'};
   const count=x=>fmt(x)+' '+word(x),all=count(q.S)+' з історії та математики';
   const comparison='Підручників '+n[t]+' на '+fmt(q.D)+' '+dir+', ніж '+n[r]+'.';
   const place=q.mode==='kd'?(k?(big?'до школи':'до бібліотеки'):(big?'у класі':'для навчального кабінету')):'у бібліотеці';
   const action=q.mode==='kd'?(k?(big?'привезли':'надійшло'):(big?'є':'придбали')):q.mode==='sk'&&k===0?'придбали':'є';
   const given=k==null?'':count(q.values[k])+' '+n[k];
   const body={
    sd:'У шкільній бібліотеці є '+all+'. '+comparison,
    kd:cap(place)+' '+action+' '+given+(t===k?', що на '+fmt(q.D)+' '+dir+', ніж підручників '+n[j]+'.':', а '+n[j]+' — на '+fmt(q.D)+' '+dir+'.'),
    sk:(k?'У бібліотеці є ':'Для двох навчальних кабінетів придбали ')+all+', з них '+(k==null?'':fmt(q.values[k]))+' — '+n[k]+'.',
    vv:'У бібліотеці є '+count(q.values[0])+' з історії та '+count(q.values[1])+' з математики.'
   };
   return write(body[q.mode],n.map(x=>'Скільки підручників '+x+' '+action+(action==='є'||action==='надійшло'?' '+place:'')+'?'),
    action==='є'?'Скільки всього підручників з обох предметів '+action+' '+place+'?':'Скільки всього підручників '+action+'?',
    equal?'Яка різниця між кількостями підручників з обох предметів?':'На скільки підручників '+n[big]+' більше, ніж '+n[small]+'?',
    'Скільки підручників з кожного предмета є в бібліотеці?');
  }
  if(p.key==='time'){
   const n=['прибирання кімнати','миття посуду'];
   const name=({sd:big?'Оленка':'Марійка',kd:k?(big?'Максим':'Даринка'):(big?'Софійка':'Андрій'),sk:k?'Назар':'Іринка',vv:'Катруся'})[q.mode];
   const male=['Максим','Назар','Андрій'].includes(name),spent=male?'витратив':'витратила',pronoun=male?'він':'вона';
   const total=name+' '+spent+' на прибирання кімнати та миття посуду '+s;
   const body={sd:total+'. На '+n[t]+' '+pronoun+' '+spent+' на '+d+' '+dir+', ніж на '+n[r]+'.',
    kd:'На '+n[k]+' '+name+' '+spent+' '+v[k]+(t===k?', що на '+d+' '+dir+', ніж на '+n[j]+'.':', а на '+n[j]+' — на '+d+' '+dir+'.'),
    sk:total+', з них '+v[k]+' — на '+n[k]+'.',vv:name+' прибирала кімнату '+a+', а посуд мила '+b+'.'};
   return write(body[q.mode],['Скільки часу '+pronoun+' '+(male?'прибирав':'прибирала')+' кімнату?','Скільки часу '+pronoun+' '+(male?'мив':'мила')+' посуд?'],
    'Скільки часу '+pronoun+' '+spent+' на обидві справи?',equal?'Яка різниця в тривалості цих справ?':'На скільки довше тривало '+n[big]+', ніж '+n[small]+'?',
    'Скільки часу '+name+' '+spent+' на кожну справу?');
  }
  if(p.key==='ribbons'){
   if(q.mode==='kd'&&k===1&&big===1&&both)return 'Синя стрічка завдовжки '+b+' на '+d+' довша за зелену. Знайди довжину зеленої стрічки та загальну довжину обох стрічок.';
   if(q.mode==='kd'&&k===0&&big===0&&both)return 'Зелена стрічка має довжину '+a+', а синя — на '+d+' коротша. Знайди довжину синьої стрічки та загальну довжину обох стрічок.';
   const n=['зелена','синя'],g=['зеленої','синьої'],acc=['зелену','синю'],cmp=more?'довша':'коротша',
    compare=cap(n[t]||'–')+' стрічка на '+d+' '+cmp+' за '+acc[r]+'.';
   return write(({sd:'Загальна довжина зеленої та синьої стрічок становить '+s+'. '+compare,
    kd:k&&big?'Синя стрічка завдовжки '+b+' на '+d+' довша за зелену.':
       'Довжина '+g[k]+' стрічки становить '+v[k]+', а '+n[j]+' стрічка на '+d+' '+(big===j?'довша':'коротша')+'.',
    sk:k?'Для оформлення подарунків використали '+s+' стрічок двох кольорів, причому довжина синьої стрічки становить '+b+'.':'На виготовлення прикрас придбали зелену та синю стрічки загальною довжиною '+s+'. Довжина зеленої стрічки становить '+a+'.',
    vv:'Довжина зеленої стрічки становить '+a+', а синьої — '+b+'.'})[q.mode],
    [q.mode==='sk'&&k?'Скільки метрів зеленої стрічки використали?':'Яка довжина зеленої стрічки?','Яка довжина синьої стрічки?'],
    'Яка загальна довжина обох стрічок?',equal?'Яка різниця довжин стрічок?':q.mode==='sk'&&!k&&big&&both?'На скільки вона довша за зелену?':'На скільки довжина '+g[big]+' стрічки більша, ніж довжина '+g[small]+'?','Яка довжина кожної стрічки?');
  }
  if(p.key==='mass'){
   const n=['першому','другому'],fruit=({sd:big?'яблук':'полуниць',kd:k?(big?'винограду':'слив'):(big?'груш':'вишень'),sk:k?'черешень':'персиків',vv:'малини'})[q.mode];
   const total='У двох кошиках було '+s+' '+fruit,cmp='У '+n[t]+' кошику було на '+d+' '+dir+' '+fruit+', ніж у '+n[r]+'.';
   return write(({sd:total+'. '+cmp,kd:'У '+n[k]+' кошику було '+v[k]+' '+fruit+(t===k?', що на '+d+' '+dir+', ніж у '+n[j]+'.':', а в '+n[j]+' — на '+d+' '+dir+'.'),
    sk:total+', з них '+v[k]+' — у '+n[k]+'.',vv:'У першому кошику було '+a+' '+fruit+', а в другому — '+b+'.'})[q.mode],
    n.map(x=>'Скільки кілограмів '+fruit+' було в '+x+' кошику?'),'Яка загальна маса '+fruit+' в обох кошиках?',equal?'Яка різниця між масами '+fruit+' у кошиках?':'На скільки кілограмів більше '+fruit+' було в '+larger+' кошику, ніж у '+n[small]+'?','Скільки кілограмів '+fruit+' було в кожному кошику?');
  }
  if(both&&q.mode==='vv')return 'Дано два числа — '+a+' і '+b+'. Знайди їхню суму та різницю.';
  if(both&&q.mode==='kd'){
   const first=k?'Друге':'Перше',second=k?'перше':'друге';
   return first+' число дорівнює '+v[k]+', а '+second+' — на '+d+' '+(big===j?'більше':'менше')+'. Знайди '+second+' число та суму цих чисел.';
  }
  const n=['перше','друге'],total='Сума двох чисел дорівнює '+s,cmp=cap(n[t]||'–')+' число на '+d+' '+dir+' за '+n[r]+'.';
  return write(({sd:total+'. '+cmp,kd:cap(n[k]||'–')+' число дорівнює '+v[k]+', а '+n[j]+' — на '+d+' '+(big===j?'більше':'менше')+'.',
   sk:total+', а '+n[k]+' число дорівнює '+v[k]+'.',vv:'Дано два числа — '+a+' і '+b+'.'})[q.mode],
   n.map(x=>'Знайди '+x+' число.'),'Знайди суму цих чисел.',equal?'Чому дорівнює різниця цих чисел?':'На скільки '+n[big]+' число більше за '+n[small]+'?','Знайди ці числа.');
 }
 return {numeric,profiles,names,allowed,unit,candidates,condition};
})();
