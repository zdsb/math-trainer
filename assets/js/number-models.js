'use strict';
// Спільні моделі для уроків та довідника. Стан належить конкретній моделі.
window.NumberModels=(()=>{
 const N=NumberEngine,E=escapeHtml,states=new WeakMap();
 const markup=(kind,n=2940)=>'<div class="number-model lesson-block" data-number-model="'+kind+'" data-start="'+n+'"></div>';
 const factor=n=>{let out=[],a=n;for(let d=2;d*d<=a;d++)while(a%d===0){out.push(d);a/=d}if(a>1)out.push(a);return out};
 const powers=n=>Object.entries(factor(n).reduce((o,p)=>(o[p]=(o[p]||0)+1,o),{})).map(([p,e])=>[+p,e]);
 const groups=n=>{let old=[1];return powers(n).map(([p,e])=>{let prev=old.slice(),add=[];for(let j=1;j<=e;j++)for(let v of prev)add.push({v:v*p**j,expression:v+' · '+p+'^'+j});old=prev.concat(add.map(x=>x.v));return {p,e,prev,add,all:old.slice()}})};
 const expr=f=>f.length?f.join(' · '):'1';
 const powerExpr=n=>powers(n).map(([p,e])=>p+(e>1?'<sup>'+e+'</sup>':'')).join(' · ')||'1';
 function reset(s,n){s.n=n;s.f=factor(n);s.g=groups(n);s.step=0;s.q=n;s.used=[];s.msg=''}
 function render(el){let s=states.get(el),d=el.dataset.numberModel;
  if(d==='gcd'){let a=s.n,b=s.b||42,g=N.gcd(a,b),fa=powers(a),fb=powers(b);el.innerHTML='<div class="model-control"><label>Перше число <input type="number" min="1" max="1000000" data-nm-input value="'+a+'"></label><label>Друге число <input type="number" min="1" max="1000000" data-nm-second value="'+b+'"></label><button data-nm="start">Знайти НСД</button></div><p>'+a+' = '+powerExpr(a)+'</p><p>'+b+' = '+powerExpr(b)+'</p><p>Спільні прості множники з найменшими показниками: <b>'+powerExpr(g)+'</b></p><p>НСД ('+a+'; '+b+') = <strong>'+g+'</strong>.</p><p class="nm-feedback" role="status"></p>';return}
  let ind=s.mode==='self',end=d==='factor'?s.q===1:s.step>=s.g.length;
  let html='<div class="model-control"><label>Натуральне число <input type="number" min="1" max="1000000" data-nm-input value="'+s.n+'"></label><button data-nm="start">Почати</button><button data-nm="random">Нове число</button></div><div class="model-control"><button data-nm="demo" aria-pressed="'+!ind+'">Демонстрація</button><button data-nm="self" aria-pressed="'+ind+'">Самостійно</button></div>';
  if(d==='factor'){let a=s.n;html+='<div class="nm-layout"><div class="factor-ladder">'+s.used.map(p=>{let old=a;a/=p;return '<div><b>'+old+'</b><strong>'+p+'</strong></div>'}).join('')+'<div><b>'+s.q+'</b><strong></strong></div></div><div>';
   if(end)html+='<p>'+(s.n===1?'Число 1 не має простих множників.':'Отримали 1: розкладання завершено.')+'</p><div class="math-note">'+s.n+' = '+expr(s.used)+' = '+powerExpr(s.n)+'</div>';
   else if(ind)html+='<p>Знайди найменший простий дільник числа '+s.q+'.</p><label>Дільник <input type="number" min="2" data-nm-answer></label><button data-nm="check">Перевірити</button>';
   else html+='<p>'+(s.used.length?'Продовжуємо з часткою '+s.q+'.':'Починаємо з числа '+s.n+'.')+' Перевіряємо прості числа від найменшого, доки не знайдемо дільник.</p>';
   html+='</div></div>';
  }else{html+='<p>Розклад: <b>'+s.n+' = '+powerExpr(s.n)+'</b></p><p>Починаємо зі списку, який містить лише 1.</p>';
   for(let i=0;i<s.step;i++){let g=s.g[i];html+='<div class="nm-stage"><b>Крок '+(i+1)+'. Множник '+g.p+'</b><p>Множимо кожне число попереднього списку на '+Array.from({length:g.e},(_,j)=>g.p+'<sup>'+(j+1)+'</sup>').join(', ')+'. Попередні числа залишаються у списку.</p><div class="number-chips">'+g.prev.map(v=>'<span>'+v+'</span>').join('')+g.add.map(x=>'<span class="common-number" title="'+E(x.expression)+'">'+x.v+'</span>').join('')+'</div></div>'}
   if(end){let ds=N.divisors(s.n);html+='<p>Усі дільники в порядку зростання:</p><div class="number-chips">'+ds.map(v=>'<span>'+v+'</span>').join('')+'</div><p>Кількість дільників: '+(s.g.map(g=>'('+(g.e)+' + 1)').join(' · ')||'1')+' = '+ds.length+'.</p>'}
   else if(ind){let g=s.g[s.step];html+='<p>Запиши лише нові дільники після додавання множника '+g.p+' (через пробіл або кому).</p><input data-nm-answer aria-label="Нові дільники"><button data-nm="check">Перевірити</button>'}
   else html+='<p>Наступний простий множник: '+s.g[s.step].p+'.</p>';
  }
  html+='<p role="status" class="nm-feedback">'+E(s.msg)+'</p><div class="model-control"><button data-nm="back" '+(!s.step?'disabled':'')+'>← Назад</button>'+(!ind?'<button data-nm="next" '+(end?'disabled':'')+'>Наступний крок →</button><button data-nm="all" '+(end?'disabled':'')+'>Показати все</button>':'')+'<button data-nm="reset">Спочатку</button></div>';el.innerHTML=html;
 }
 function mount(root){root?.querySelectorAll?.('[data-number-model]').forEach(el=>{if(states.has(el))return;let s={mode:'demo'};reset(s,+el.dataset.start);states.set(el,s);render(el)})}
 function advance(el,s){if(el.dataset.numberModel==='factor'){if(s.q===1)return;let p=factor(s.q)[0],old=s.q;s.used.push(p);s.q/=p;s.step++;s.msg=old+' : '+p+' = '+s.q+'. Дільник '+p+' — просте число.'}else if(s.step<s.g.length){s.step++;s.msg='Нові дільники додано.'}}
 function click(b){let action=b.dataset.nm,el=b.closest?.('[data-number-model]');if(!action||!el)return false;let s=states.get(el);if(!s)return false;
  if(action==='start'&&el.dataset.numberModel==='gcd'){let a=Number(el.querySelector('[data-nm-input]').value),b=Number(el.querySelector('[data-nm-second]').value);if(![a,b].every(x=>Number.isSafeInteger(x)&&x>=1&&x<=1000000)){el.querySelector('.nm-feedback').textContent='Введи два натуральні числа від 1 до 1 000 000.';return true}s.n=a;s.b=b;render(el);return true}
  if(action==='start'){let n=Number(el.querySelector('[data-nm-input]').value);if(!Number.isSafeInteger(n)||n<1||n>1000000){el.querySelector('.nm-feedback').textContent='Введи натуральне число від 1 до 1 000 000.';return true}reset(s,n)}
  else if(action==='random')reset(s,12+Math.floor(Math.random()*9988));else if(action==='reset')reset(s,s.n);else if(action==='demo'||action==='self'){s.mode=action;reset(s,s.n)}
  else if(action==='back'){let k=s.step-1;reset(s,s.n);for(let i=0;i<k;i++)advance(el,s);s.msg=''}
  else if(action==='next')advance(el,s);else if(action==='all'){while(el.dataset.numberModel==='factor'?s.q>1:s.step<s.g.length)advance(el,s)}
  else if(action==='check'){let raw=el.querySelector('[data-nm-answer]').value.trim(),ok;if(el.dataset.numberModel==='factor')ok=Number(raw)===factor(s.q)[0];else{let a=raw.split(/[ ,;]+/).filter(Boolean).map(Number).sort((a,b)=>a-b),expected=s.g[s.step].add.map(x=>x.v).sort((a,b)=>a-b);ok=JSON.stringify(a)===JSON.stringify(expected)}if(!ok){el.querySelector('.nm-feedback').textContent=el.dataset.numberModel==='factor'?'Перевір, чи число просте, чи ділить поточну частку без остачі та чи немає меншого простого дільника.':'Перемнож числа попереднього списку на кожний додатний степінь цього простого множника. Перевір, чи не пропустив якесь число.';return true}advance(el,s)}
  render(el);return true
 }
 return {markup,mount,click,factor,powers,groups};
})();
