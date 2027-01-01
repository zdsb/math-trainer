'use strict';
if(window.customElements)customElements.define('mt-divisors',class extends HTMLElement{
 disconnectedCallback(){this.cleanup?.()}
 connectedCallback(){
 const ctrl=new AbortController(),root=this.shadowRoot||this.attachShadow({mode:'open'});
 root.innerHTML=`<style>
*{box-sizing:border-box}
:host{display:block;min-width:0;color-scheme:dark}
:host{margin:0;background:#101923;color:#e5eef5;font:16px/1.25 system-ui,-apple-system,sans-serif}
button,input{font:inherit;color:inherit}
button{border:1px solid #3a5062;background:#213747;border-radius:7px;padding:8px 12px;min-height:40px;cursor:pointer;touch-action:manipulation}
button:hover:not(:disabled){background:#304b60}
button:disabled{opacity:.38;cursor:default}
button:focus-visible,input:focus-visible{outline:2px solid #80adf2;outline-offset:2px}
main{max-width:1120px;margin:auto;padding:24px clamp(10px,3vw,28px) 34px}
h1{font-size:clamp(23px,3.6vw,32px);line-height:1.2;margin:0 0 16px}
h2{font-size:19px;margin:0 0 8px}
p{margin:7px 0}
.muted{color:#b0c3d3}
.small{font-size:14px}
.model{background:#172633;border:1px solid #354e61;border-radius:12px;padding:clamp(10px,2vw,20px);container-type:inline-size;min-width:0}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.tabs button{flex:1 1 125px;padding:8px 6px}
.tabs button[aria-selected=true],.selected{border-color:#80adf2;background:#294b68}
.tools{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:14px}
.tools button:last-child{margin-left:auto}
.panel{background:#131f2b;border:1px solid #354e61;border-radius:8px;padding:12px;margin:10px 0;min-width:0;container-type:inline-size}
.number-card{container-type:inline-size;background:#131f2b;border:1px solid #354e61;border-radius:8px;padding:12px;min-width:0}
.card-head{display:grid;grid-template-columns:90px minmax(0,1fr) minmax(142px,auto);align-items:center;gap:12px}
.value-box{display:grid;gap:5px;justify-items:stretch;min-width:0}
.value-box .arrows{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.arrows button{padding:0;min-height:34px;font-size:20px;line-height:1}
.character{padding-inline:12px;border-inline:1px solid #354e61;min-width:0}
.character .tag{display:inline-block;margin:0 5px 5px 0;border:1px solid #456078;border-radius:5px;padding:2px 6px;font-size:13px;color:#d5e4ee}
.character .square{border-color:#e6bd68;color:#f0ce87}
.metrics{display:grid;gap:5px}
.metric{display:flex;align-items:center;justify-content:space-between;gap:12px;color:#b0c3d3;white-space:nowrap}
.metric strong{font-size:23px;color:#fff;line-height:1.1;font-variant-numeric:tabular-nums}
.factor{font-size:19px;line-height:1.5;overflow-wrap:anywhere}
.factor sup{font-size:.63em}
.divide{border-top:1px solid #354e61;margin:10px 0}
.number-list{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.chip{display:inline-flex;align-items:center;justify-content:center;min-width:31px;padding:5px 8px;font-size:16px;line-height:1.2;border:1px solid var(--pair);border-radius:5px;color:#f4f8fb;background:color-mix(in srgb,var(--pair) 16%,#101923);white-space:nowrap;font-variant-numeric:tabular-nums}
.chip.pair{font-weight:650}
.note{margin-top:10px;color:#b8ccdb}
.note strong{color:#e5eef5}
.num-field{display:flex;align-items:center;gap:8px;justify-content:space-between;min-width:0}
.num-field label{color:#c7d7e4}
.control-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.control-row .num-field{flex:1 1 275px;justify-content:flex-start;gap:10px}
.spin{display:grid;grid-template-columns:minmax(0,1fr) 27px;grid-template-rows:22px 22px;width:112px;max-width:100%;min-width:0}
.spin input{grid-row:1/3;width:100%;min-width:0;padding:3px;text-align:center;background:#213747;border:1px solid #3a5062;border-radius:6px 0 0 6px;font-size:20px;font-variant-numeric:tabular-nums}
.spin button{min-height:0;padding:0;line-height:1;font-size:11px;border-radius:0 4px 4px 0}
.value-box .spin{width:100%}
.spin input[aria-invalid=true]{border:2px solid #ee8b8b}
.error{color:#ffb4ac;font-size:14px;margin:5px 0}
.error:empty{display:none}
.nav-field{display:flex;align-items:center;gap:6px}
.nav-field>button{min-width:36px;padding:4px;font-size:23px}
.track-zone{margin:15px 0 2px}
.range-wrap{position:relative;height:36px;padding:0 10px}
.range-marks{position:absolute;top:17px;left:10px;right:10px;height:1px;pointer-events:none}
.tick{position:absolute;top:-9px;height:18px;width:3px;background:#48b69b;border-radius:2px;transform:translateX(-50%)}
input[type=range]{appearance:none;position:absolute;top:0;left:0;width:100%;height:36px;margin:0;background:transparent;cursor:pointer;touch-action:pan-y}
input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:#627d91aa}
input[type=range]::-moz-range-track{height:4px;border-radius:4px;background:#627d91aa}
input[type=range]::-webkit-slider-thumb{appearance:none;margin-top:-8px;width:20px;height:20px;border:2px solid #e5eef5;border-radius:50%;background:var(--thumb,#47b69b)}
input[type=range]::-moz-range-thumb{width:17px;height:17px;border:2px solid #e5eef5;border-radius:50%;background:var(--thumb,#47b69b)}
.range-labels{display:flex;justify-content:space-between;padding:0 5px;color:#b3c7d7;font-variant-numeric:tabular-nums}
.math-result{text-align:center;background:#101923;border:1px solid #354e61;border-radius:8px;padding:11px;margin-top:12px;font-size:clamp(19px,3vw,25px);font-variant-numeric:tabular-nums}
.good{color:#77d9b0}
.bad{color:#ffaaa9}
.answer{font-weight:650;font-size:16px;margin-top:5px}
.pair-diagram{margin:7px 0}
.pair-diagram svg{display:block;width:100%;height:auto;overflow:visible}
.pair-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:8px;margin:10px 0}
.pair-grid .pair-item{border:1px solid color-mix(in srgb,var(--pair) 60%,#354e61);border-radius:6px;background:#172633;padding:7px;text-align:center;color:var(--pair);font-variant-numeric:tabular-nums}
.pair-grid svg{width:100%;height:17px;display:block}
.pair-maths{display:flex;flex-wrap:wrap;gap:7px 14px;justify-content:center;font-size:17px}
.step-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
.step-history{display:grid;gap:5px;margin-top:10px}
.step-line{display:flex;gap:10px;justify-content:space-between;align-items:center;background:#172633;padding:6px 8px;border-radius:5px;flex-wrap:wrap}
.step-history details{color:#b0c3d3}
.step-history summary{cursor:pointer}
.compare-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:10px}
.compare-grid .number-card{position:relative}
.compare-actions{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-bottom:10px}
.compare-grid .remove{margin-top:8px;padding:4px 8px;font-size:14px;min-height:32px}
.compare-grid .card-head{grid-template-columns:75px minmax(0,1fr);gap:8px}
.compare-grid .metrics{grid-column:1/-1;grid-template-columns:1fr;border-top:1px solid #354e61;padding-top:7px}
.compare-grid .character{border-right:0}
.empty{color:#b0c3d3}
.visually-hidden{position:absolute;width:1px;height:1px;clip:rect(0,0,0,0);overflow:hidden}
[hidden]{display:none!important}

@container(max-width:500px){.card-head{grid-template-columns:84px minmax(0,1fr);gap:8px}
.character{border-right:0;padding-inline:9px}
.metrics{grid-column:1/-1;grid-template-columns:1fr;border-top:1px solid #354e61;padding-top:7px}
.metric{gap:5px;font-size:14px;white-space:normal}
.metric strong{font-size:21px}
.control-row{gap:9px}
.tools button:last-child{margin-left:0}
.tabs button{flex-basis:120px}
}

@container(max-width:290px){.metrics,.compare-grid .metrics{grid-template-columns:1fr}
.nav-field{gap:2px}
.nav-field>button{min-width:25px}
.nav-field .spin{width:88px}
.num-field label{font-size:14px}
.factor{font-size:17px}
}


[hidden]{display:none!important}

#check-result{display:flex;align-items:center;justify-content:space-evenly;flex-wrap:wrap;gap:5px 24px;line-height:1.25;padding:10px}

#check-result>*{margin:0;line-height:1.25}

:host([data-basic]) .card-head{grid-template-columns:auto 1fr}

:host([data-fixed]) .value-box{font-weight:bold;font-size:22px}

.pair-item{padding:7px}
.model{max-width:100%;text-align:left}

@container(max-width:340px){#check-result>*{flex-basis:100%}
}

</style><div class="model" id="model" aria-label="Модель дільників натурального числа">
<nav class="tabs" role="tablist" aria-label="Режим моделі">
<button role="tab" data-tab="pairs">Дільники</button><button role="tab" data-tab="check">Перевірка подільності</button><button role="tab" data-tab="steps">Покроковий пошук</button><button role="tab" data-tab="compare">Порівняння чисел</button>
</nav>
<div class="tools"><button data-action="typical">Типовий приклад</button><button data-action="reset">Початкові значення</button></div>
<section id="divisor-content" role="tabpanel"></section>
</div>`;

'use strict';
const palette=ModelUI.palette,MAX=10000,esc=escapeHtml;
function analyse(n){
 const a=NumberEngine.analyse(n);
 a.kind=n===1?'Особливий випадок':a.prime?'Просте число':'Складене число';
 return a;
}
const state={n:24,d:6,tab:'pairs',step:0,self:false,history:[],feedback:'',cards:[7,36],typical:0,compareTypical:0};
const initial={n:24,d:6,cards:[7,36]},examples=[1,7,16,12,36,97,120,360,840,2520,9973,10000];
const cfg=this.dataset, fixed=cfg.fixed!==undefined, basic=cfg.basic!==undefined;
const valid=x=>Number.isInteger(x)&&x>=1&&x<=MAX;
if(valid(+cfg.n))initial.n=state.n=+cfg.n;
initial.d=state.d=Math.min(state.n,valid(+cfg.d)?+cfg.d:6);
const cards=(cfg.cards||'').split(',').map(Number).filter(valid).slice(0,5);
if(cards.length>=2){initial.cards=cards;state.cards=cards.slice()}
const modes=(cfg.modes||'pairs check steps compare').split(' ').filter(t=>['pairs','check','steps','compare'].includes(t));
state.tab=modes.includes(cfg.tab)?cfg.tab:modes[0]||'pairs';
root.querySelectorAll('[data-tab]').forEach(b=>{if(!modes.includes(b.dataset.tab))b.remove()});
if(modes.length<2||fixed)root.querySelector('.tabs').remove();
if(fixed)root.querySelector('.tools').remove();
const content=root.querySelector('#divisor-content'),model=root.querySelector('#model');
const isInt=(s,min,max)=>/^\d+$/.test(s)&&Number(s)>=min&&Number(s)<=max;
const color=i=>palette[i%palette.length];
function chip(v,i,a){return '<span class="chip pair" style="--pair:'+color(Math.min(i,a.ds.length-1-i))+'">'+v+'</span>'}
function chips(a){return a.ds.map((v,i)=>chip(v,i,a)).join('')}
function spin(key,v,min,max,label){
 const b=(dir,glyph)=>'<button type="button" tabindex="-1" data-action="spin" data-field="'+key+'" data-dir="'+dir+'" aria-label="'+(dir>0?'Збільшити':'Зменшити')+' — '+esc(label)+'">'+glyph+'</button>';
 return '<span class="spin"><input type="text" inputmode="numeric" autocomplete="off" id="input-'+key+'" data-field="'+key+'" value="'+v+'" aria-label="'+esc(label)+'" data-min="'+min+'" data-max="'+max+'">'+b(1,'▲')+b(-1,'▼')+'</span>'
}
function field(key,v,min,max,label){return '<div><div class="num-field"><label for="input-'+key+'">'+label+'</label>'+spin(key,v,min,max,label)+'</div><p id="error-'+key+'" class="error" role="status"></p></div>'}
function arrows(key,v,min,max){
 return '<div class="arrows"><button data-action="nav" data-field="'+key+'" data-dir="-1" '+(v<=min?'disabled':'')+' aria-label="Зменшити на 10">‹</button><button data-action="nav" data-field="'+key+'" data-dir="1" '+(v>=max?'disabled':'')+' aria-label="Збільшити на 10">›</button></div>';
}
function factor(a){return a.n===1?'<span class="small muted">Не має простих множників</span>':a.n+' = '+a.factors.flatMap(([p,e])=>Array(e).fill(p)).join(' · ')+(a.factors.some(([,e])=>e>1)?' = '+a.factors.map(([p,e])=>p+(e>1?'<sup>'+e+'</sup>':'')).join(' · '):'')}
function special(a){
 if(a.n===1)return 'Число 1 має лише один дільник. Воно не є ні простим, ні складеним.';
 if(a.prime)return 'Число має рівно два натуральні дільники: 1 і '+a.n+'.';
 if(a.square)return 'Дільник '+Math.sqrt(a.n)+' утворює пару із самим собою, тому записуємо його лише один раз.';
 return '';
}
function card(a,key,diagram=false,removable=false){
 return '<article class="number-card"><div class="card-head"><div class="value-box">'+spin(key,a.n,1,MAX,'Натуральне число')+arrows(key,a.n,1,MAX)+'</div><div class="character"><span class="tag">'+a.kind+'</span>'+(a.square&&a.n!==1?'<span class="tag square">Повний квадрат</span>':'')+'<div class="factor" aria-label="Розкладання на прості множники">'+factor(a)+'</div></div><div class="metrics"><div class="metric"><span>Дільники</span><strong>'+a.ds.length+'</strong></div><div class="metric"><span>Пари дільників</span><strong>'+a.pairs.length+'</strong></div></div></div><p id="error-'+key+'" class="error" role="status"></p><div class="divide"></div>'+(diagram?'<div class="pair-diagram" data-diagram="'+a.n+'"></div>':'<div class="number-list"><span class="muted small">Дільники</span>'+chips(a)+'</div>')+(special(a)?'<p class="note small">'+special(a)+'</p>':'')+(removable?'<button class="remove" data-action="remove-card" data-field="'+key+'">Вилучити</button>':'')+'</article>'
}
function diagram(el,a){
 const width=Math.max(100,Math.floor(el.clientWidth)),gap=6,boxW=Math.max(35,String(a.n).length*10+14);
 if(a.ds.length*boxW+(a.ds.length-1)*gap>width||a.pairs.length>13){
  el.innerHTML='<div class="number-list">'+chips(a)+'</div><div class="pair-grid">'+a.pairs.map(([x,y],i)=>'<div class="pair-item" style="--pair:'+color(i)+'">'+x+' · '+y+' = '+a.n+'</div>').join('')+'</div>';return
 }
 const count=a.ds.length,off=Math.max(6,(width-(count*boxW+(count-1)*gap))/2),pos=i=>off+boxW/2+i*(boxW+gap),base=8+a.pairs.length*11+5,h=base+34;
 let lines=a.pairs.map(([x,y],i)=>{let l=pos(a.ds.indexOf(x)),r=pos(a.ds.indexOf(y)),z=7+i*11,c=color(i);return '<path d="M'+(l===r?l-9:l)+' '+base+' V'+z+' H'+(l===r?r+9:r)+' V'+base+'" fill="none" stroke="'+c+'" stroke-width="1.8" stroke-linejoin="round"/>'}).join('');
 let rects=a.ds.map((d,i)=>{let col=color(Math.min(i,count-1-i)),x=pos(i);return '<rect x="'+(x-boxW/2)+'" y="'+base+'" width="'+boxW+'" height="30" rx="5" fill="'+col+'" fill-opacity=".16" stroke="'+col+'"/><text x="'+x+'" y="'+(base+20)+'" fill="#e5eef5" text-anchor="middle" font-size="15" font-weight="600">'+d+'</text>'}).join('');
 el.innerHTML='<svg viewBox="0 0 '+width+' '+h+'" role="img" aria-label="Пари дільників числа '+a.n+'">'+lines+rects+'</svg><div class="pair-maths">'+a.pairs.map(([x,y],i)=>'<span style="color:'+color(i)+'">'+x+' · '+y+' = '+a.n+'</span>').join('')+'</div>'
}
function checkHTML(){
 let a=analyse(state.n);
 return '<div class="panel"><div class="control-row"><div class="num-field"><label for="input-n">Натуральне число</label>'+spin('n',state.n,1,MAX,'Натуральне число')+'</div><div class="num-field"><label for="input-d">Дільник</label><div class="nav-field"><button data-action="prev-div" aria-label="Попередній дільник" title="Попередній дільник">‹</button>'+spin('d',state.d,1,state.n,'Дільник')+'<button data-action="next-div" aria-label="Наступний дільник" title="Наступний дільник">›</button></div></div></div><p id="error-n" class="error" role="status"></p><p id="error-d" class="error" role="status"></p><div class="track-zone"><div class="range-wrap"><div class="range-marks" aria-hidden="true">'+a.ds.map(v=>'<i class="tick" style="left:'+(state.n===1?0:100*(v-1)/(state.n-1))+'%"></i>').join('')+'</div><input aria-label="Дільник — повзунок" type="range" id="range-d" min="1" max="'+Math.max(2,state.n)+'" value="'+state.d+'" '+(state.n===1?'disabled':'')+'></div><div class="range-labels"><span>1</span><span>'+state.n+'</span></div></div><p class="small muted"><span style="color:#47b69b">│</span> Позначки — дільники числа.</p><div class="math-result" id="check-result" aria-live="polite"></div></div>'
}
function refreshCheck(){
 const a=analyse(state.n),d=state.d,{r,q}=NumberEngine.division(state.n,d);
 const range=root.querySelector('#range-d'),input=root.querySelector('#input-d');
 if(!range)return;
 range.value=d;range.style.setProperty('--thumb',r===0?'#47b69b':'#ee8b8b');input.value=d;
 model.querySelector('[data-action=prev-div]').disabled=!a.ds.some(x=>x<d);
 model.querySelector('[data-action=next-div]').disabled=!a.ds.some(x=>x>d);
 root.querySelector('#check-result').innerHTML='<span>'+(r===0?state.n+' : '+d+' = '+q:state.n+' = '+d+' · '+q+' + '+r)+'</span><div class="'+(r===0?'good':'bad')+'">'+d+(r===0?' ∣ ':' ∤ ')+state.n+'</div><div class="answer '+(r===0?'good':'bad')+'">'+d+(r===0?' є ':' не є ')+'дільником числа '+state.n+'.'+(r?' Остача — '+r+'.':'')+'</div>';
}
function stepReset(){state.step=0;state.history=[];state.feedback='';}
function stepRun(answer){
 const d=state.step+1;if(d*d>state.n)return;
 const {r,q}=NumberEngine.division(state.n,d),ok=r===0;
 if(answer!==undefined&&answer!==ok){state.feedback='Спробуй ще раз. Перевір, чи дорівнює остача нулю.';render();return}
 state.history.push({d,q,r,ok});state.step++;state.feedback='';render()
}
function stepsHTML(){
 const n=state.n,d=state.step+1,done=d*d>n,found=[...new Set(state.history.filter(x=>x.ok).flatMap(x=>[x.d,x.q]))].sort((a,b)=>a-b),history=state.history;
 let last=history.at(-1),line=x=>'<div class="step-line"><span>'+n+' = '+x.d+' · '+x.q+(x.r?' + '+x.r:'')+'</span><span class="'+(x.ok?'good':'muted')+'">'+x.d+(x.ok?' ∣ ':' ∤ ')+n+(x.ok?' — пара '+x.d+' і '+x.q:'')+'</span></div>';
 return '<div class="panel"><div class="control-row"><div style="flex:1 1 220px">'+field('n',n,1,MAX,'Натуральне число')+'</div><div class="step-actions"><button data-action="step-demo" class="'+(!state.self?'selected':'')+'">Пояснення</button><button data-action="step-self" class="'+(state.self?'selected':'')+'">Самостійно</button></div></div><div class="divide"></div><p>Перевіряємо числа від 1 у порядку зростання. Якщо остача дорівнює нулю, записуємо обидва множники.</p><div class="number-list"><span class="muted small">Знайдені дільники</span>'+(found.length?found.map(v=>chip(v,analyse(n).ds.indexOf(v),analyse(n))).join(''):'<span class="empty">—</span>')+'</div><div class="math-result">'+(done?'<div class="good">Усі дільники знайдено</div><p class="small muted">Наступне число '+d+' більше за його частку '+Math.floor(n/d)+'. Усі наступні пари повторювали б уже перевірені.</p>':state.self?'<div>Чи є '+d+' дільником числа '+n+'?</div><p class="small muted">Перевір ділення '+n+' : '+d+'.</p>':'<div>Наступне число для перевірки — '+d+'</div>')+(last?'<div class="step-history">'+line(last)+'</div>':'')+'</div><p class="error" role="status">'+esc(state.feedback)+'</p><div class="step-actions"><button data-action="step-back" '+(!history.length?'disabled':'')+'>← Попередній крок</button>'+(state.self&&!done?'<button data-action="yes">Є дільником</button><button data-action="no">Не є дільником</button>':'<button data-action="step-next" '+(done?'disabled':'')+'>Наступний крок →</button>')+'<button data-action="step-restart">Почати спочатку</button>'+(!state.self&&!done?'<button data-action="step-all">Усі кроки</button>':'')+'</div>'+(history.length>1?'<div class="step-history"><details><summary>Усі перевірені числа ('+history.length+')</summary>'+history.map(line).join('')+'</details></div>':'')+'</div>';
}
let ro;
function render(focus){
 model.querySelectorAll('[data-tab]').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.tab===state.tab))});
 if(state.tab==='pairs')content.innerHTML=card(analyse(state.n),'n',true);
 if(state.tab==='check')content.innerHTML=checkHTML();
 if(state.tab==='steps')content.innerHTML=stepsHTML();
 if(state.tab==='compare')content.innerHTML='<div class="compare-actions"><button data-action="add-card" '+(state.cards.length>=5?'disabled':'')+'>+ Додати число</button></div><div class="compare-grid">'+state.cards.map((n,i)=>card(analyse(n),'c'+i,false,state.cards.length>2)).join('')+'</div>';
 if(basic)content.querySelectorAll('.character,.note').forEach(el=>el.remove());
 if(fixed){
  content.querySelectorAll('.spin').forEach(el=>el.replaceWith(el.querySelector('input').value));
  content.querySelectorAll('button,.arrows,.compare-actions').forEach(el=>el.remove());
  content.querySelectorAll('input').forEach(el=>el.disabled=true);
 }
 if(ro)ro.disconnect();
 const chart=content.querySelector('[data-diagram]');if(chart){const a=analyse(state.n);diagram(chart,a);if(window.ResizeObserver){let last=chart.clientWidth;ro=new ResizeObserver(()=>{if(chart.clientWidth!==last){last=chart.clientWidth;diagram(chart,a)}});ro.observe(chart)}}
 if(state.tab==='check')refreshCheck();
 if(focus){let el=root.getElementById(focus.id);if(el){el.focus({preventScroll:true});try{el.setSelectionRange(focus.a,focus.b)}catch{}}}
}
function readField(k){return k==='n'?state.n:k==='d'?state.d:state.cards[Number(k.slice(1))]}
function bounds(k){return [1,k==='d'?state.n:MAX]}
function setField(k,v,focus){
 if(k==='n'){if(state.n!==v){state.n=v;state.d=Math.min(state.d,v);stepReset()}}
 else if(k==='d'){state.d=v;refreshCheck();root.querySelector('#input-d')?.removeAttribute('aria-invalid');let msg=root.querySelector('#error-d');if(msg)msg.textContent='';return}
 else state.cards[Number(k.slice(1))]=v;
 render(focus);
}
function validateInput(el){
 const k=el.dataset.field,[lo,hi]=bounds(k),msg=root.getElementById('error-'+k);
 if(!isInt(el.value,lo,hi)){el.setAttribute('aria-invalid','true');if(msg)msg.textContent='Введи натуральне число від '+lo+' до '+hi+'. Схему збережено.';return false}
 el.removeAttribute('aria-invalid');if(msg)msg.textContent='';
 let v=Number(el.value),focus={id:el.id,a:el.selectionStart,b:el.selectionEnd};
 setField(k,v,focus);return true
}
function change(k,dir){let [lo,hi]=bounds(k);setField(k,Math.max(lo,Math.min(hi,readField(k)+dir)))}
model.addEventListener('input',e=>{
 if(e.target.id==='range-d'){state.d=Number(e.target.value);refreshCheck();let f=root.querySelector('#input-d');f.removeAttribute('aria-invalid');root.querySelector('#error-d').textContent='';return}
 if(e.target.matches('input[data-field]'))validateInput(e.target)
});
model.addEventListener('keydown',e=>{
 if(e.target.matches('input[data-field]')&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();let k=e.target.dataset.field;change(k,e.key==='ArrowUp'?1:-1);root.getElementById('input-'+k)?.focus({preventScroll:true})}
});
model.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.tab){state.tab=b.dataset.tab;render();return}
 const k=b.dataset.field,act=b.dataset.action;
 if(act==='spin'||act==='nav'){change(k,+b.dataset.dir*(act==='nav'?10:1));return}
 if(act==='prev-div'||act==='next-div'){let list=analyse(state.n).ds,v=act==='prev-div'?list.filter(x=>x<state.d).at(-1):list.find(x=>x>state.d);if(v!==undefined)setField('d',v);return}
 if(act==='typical'){if(state.tab==='compare'){const values=[[1,7],[12,16],[17,36],[120,97],[360,840]];state.cards=values[state.compareTypical++%values.length].slice();render()}else{let v=examples[state.typical++%examples.length];if(v===state.n)v=examples[state.typical++%examples.length];state.d=1;setField('n',v)}return}
 if(act==='reset'){if(state.tab==='compare')state.cards=initial.cards.slice();else{state.n=initial.n;state.d=initial.d;stepReset()}render();return}
 if(act==='add-card'){if(state.cards.length<5)state.cards.push([12,16,24,36].find(v=>!state.cards.includes(v))||120);render();return}
 if(act==='remove-card'){if(state.cards.length>2)state.cards.splice(+k.slice(1),1);render();return}
 if(act==='step-demo'||act==='step-self'){state.self=act==='step-self';state.feedback='';render();return}
 if(act==='step-next')return stepRun();if(act==='yes')return stepRun(true);if(act==='no')return stepRun(false);
 if(act==='step-back'){if(state.step){state.step--;state.history.pop();state.feedback='';render()}return}
 if(act==='step-restart'){stepReset();render();return}
 if(act==='step-all'){for(let d=state.step+1;d*d<=state.n;d++){const {q,r}=NumberEngine.division(state.n,d);state.history.push({d,q,r,ok:r===0});state.step++}state.feedback='';render()}
});
let holdTimer,repeatTimer,holding=false,suppressClickUntil=0;
function stopHold(){clearTimeout(holdTimer);clearInterval(repeatTimer);if(holding)suppressClickUntil=Date.now()+350;holding=false}
model.addEventListener('pointerdown',e=>{let b=e.target.closest('[data-action=spin]');if(!b||e.button!==0)return;stopHold();holdTimer=setTimeout(()=>{holding=true;let k=b.dataset.field,dir=+b.dataset.dir;change(k,dir);repeatTimer=setInterval(()=>change(k,dir),100)},420)});
['pointerup','pointercancel','blur'].forEach(x=>window.addEventListener(x,stopHold,{signal:ctrl.signal}));
model.addEventListener('click',e=>{if(Date.now()<suppressClickUntil&&e.target.closest('[data-action=spin]')){e.stopImmediatePropagation();e.preventDefault()}},true);
this.cleanup=()=>{stopHold();ro?.disconnect();ctrl.abort()};
render();

}});
