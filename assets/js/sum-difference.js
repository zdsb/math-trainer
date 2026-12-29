'use strict';
(()=>{
const template="<style>\n*{box-sizing:border-box}\n:host{color-scheme:dark;--bg:#101923;--panel:#172633;--edge:#354e61;--text:#e5eef5;--muted:#b5c8d7;--a:#47b69b;--b:#80adf2}\n:host{display:block;min-width:0;container-type:inline-size;margin:0;background:var(--bg);color:var(--text);font:16px/1.5 system-ui,sans-serif}\nmain{max-width:920px;margin:auto;padding:28px 20px 40px}h1{font-size:clamp(24px,4vw,32px);line-height:1.2;margin:0 0 16px}h2{font-size:20px;margin:0 0 8px}\n.toolbar{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}\nbutton{font:inherit;color:var(--text);background:#213747;border:1px solid var(--edge);border-radius:7px;padding:9px 13px;cursor:pointer;min-height:44px}\nbutton[aria-pressed=true]{background:#294b68;border-color:#80adf2;color:#fff}\nbutton:focus-visible{outline:2px solid var(--a);outline-offset:3px}\n.task{background:var(--panel);border:1px solid var(--edge);border-radius:12px;padding:20px;max-width:100%;margin:auto}\n.task.narrow{max-width:360px}\n.meta{font-size:13px;color:var(--muted);margin:0 0 10px}\n.condition{font-size:18px;margin:0 0 18px}\n.switches{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:14px}\n.switches button{flex:1}\n.diagram{background:#131f2b;border:1px solid var(--edge);border-radius:8px;padding:20px 16px}\n.math{display:inline-flex;align-items:center;vertical-align:middle;gap:.18em;white-space:nowrap}\n.frac{display:inline-flex;flex-direction:column;align-items:stretch;text-align:center;font-variant-numeric:tabular-nums;line-height:1.05;font-weight:650;vertical-align:middle}\n.frac>span{padding:0 .16em}\n.frac>span:first-child{border-bottom:1.5px solid currentColor;padding-bottom:.08em}\n.frac>span:last-child{padding-top:.08em}\n.top{display:grid;margin-bottom:6px;align-items:end;text-align:center}\n.bracket{display:flex;flex-direction:column;gap:4px;min-width:0;font-weight:650;align-items:stretch}\n.bracket i{height:10px;border:solid #b3c9d9;border-width:0 2px 2px}\n.bracket:first-child i{margin-right:2px}.bracket:last-child i{margin-left:2px}\n.bracket:only-child i{margin:0}\n.rail{height:60px;display:flex;width:100%;border-radius:6px;overflow:hidden;outline:1px solid #91a9bb}\n.seg{display:flex;align-items:center;justify-content:center;color:#10212b;font-size:21px;font-weight:700;min-width:0;flex-shrink:0;border-right:2px solid #142735}\n.seg:last-child{border-right:0}.a{background:var(--a)}.b{background:var(--b)}\n.a.hatched{background:repeating-linear-gradient(135deg,transparent 0 6px,var(--b) 6px 9px,transparent 9px 15px),var(--a)}\n.bottom{border:solid #b3c9d9;border-width:2px 0 0;position:relative;margin-top:12px;height:10px;transform:translateY(6px)}\n.bottom:before,.bottom:after{content:\"\";position:absolute;height:10px;width:2px;background:#b3c9d9;top:-10px}\n.bottom:before{left:0}.bottom:after{right:0}\n.total{text-align:center;font-weight:650;margin-top:3px}\n.legend{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:20px;color:var(--muted);font-size:15px}\n.legend span{display:inline-flex;align-items:center;gap:6px}\n.legend i{width:14px;height:14px;border-radius:3px;flex:none}\n.summary{display:grid;gap:7px;margin-top:15px}\n.answer{border-top:1px solid var(--edge);padding-top:12px;margin-top:16px;color:#c3efdd;font-weight:650}\n.small{font-size:14px;color:var(--muted);margin:8px 0 0}\n@container(max-width:480px){main{padding:14px 9px 30px}.task{padding:12px}.diagram{padding:14px 10px}.condition{font-size:16px}.seg{font-size:18px;height:56px}.rail{height:56px}.legend{gap:7px 12px;font-size:14px}.switches button{padding:8px 6px;font-size:14px}}\n.task.narrow{padding:12px}.task.narrow .diagram{padding:14px 10px}.task.narrow .seg{font-size:18px}.task.narrow .switches button{padding:8px 6px;font-size:14px}\n\nselect{font:inherit;color:var(--text);background:#213747;border:1px solid var(--edge);border-radius:7px;padding:8px;min-height:44px;max-width:100%}\n.variant-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.variant-tools[hidden],.editor[hidden],.method-panel[hidden]{display:none}\n.editor{border:1px solid var(--edge);border-radius:8px;padding:12px;margin-bottom:14px}\n.config{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:10px;margin-bottom:12px}.config label{display:grid;gap:4px;font-size:14px;min-width:0}\n.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}.field{display:grid;justify-items:center;gap:6px;min-width:0}.field label{text-align:center;font-size:14px}\n.mixed-input{display:flex;align-items:center;justify-content:center;gap:5px;max-width:100%}.mixed-input .frac{width:64px;gap:3px}.mixed-input input{width:64px;max-width:100%;min-width:0;font:inherit;min-height:44px;text-align:center;background:#213747;color:var(--text);border:1px solid var(--edge);border-radius:5px;padding:2px}.mixed-input .frac input:first-child{border-bottom:2px solid var(--text)}\n.error{color:#ffb9ad;font-size:14px;margin:8px 0}input[aria-invalid=true]{border-color:#ff9999}\n.legend{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;color:var(--text);font-size:16px;margin-top:14px}.legend>span{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}.legend .dot{flex:none}\n.seg{font-size:18px;min-width:0;white-space:nowrap;height:auto;padding:5px 3px}.rail{height:auto;min-height:64px;overflow:visible;align-items:stretch}\n.seg.a.hatched{background:repeating-linear-gradient(135deg,var(--a) 0 6px,var(--b) 6px 12px)}\n.seg.b.hatched{background:repeating-linear-gradient(135deg,var(--b) 0 6px,var(--a) 6px 12px)}\n.seg.hatched .seg-label{background:var(--panel);border:1px solid var(--edge);color:var(--text);border-radius:4px;padding:3px 5px}\n.seg:first-child{border-radius:6px 0 0 6px}.seg:last-child{border-radius:0 6px 6px 0}.seg:only-child{border-radius:6px}\n.seg-label{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}\n.bracket>span{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;min-height:25px;gap:4px}\n.scale-status{color:var(--muted);font-size:13px;margin:8px 0 0;text-align:center}.callouts{display:grid;gap:5px;font-size:14px;margin-top:8px}.callouts div{display:flex;align-items:center;gap:6px;flex-wrap:wrap}\n.measure-probe{position:absolute;visibility:hidden;pointer-events:none;white-space:nowrap;display:inline-flex;width:max-content;font-weight:650}\n.method-panel{border:1px solid var(--edge);background:#131f2b;border-radius:8px;margin-top:14px;padding:12px}.steps{display:grid;gap:8px}.step{padding:10px 12px;border-radius:7px;background:var(--panel);border:1px solid var(--edge);min-width:0}\n.step h2{font-size:16px;display:flex;align-items:center;gap:7px;margin:0 0 5px}.step h2 i,.dot{width:14px;height:14px;border-radius:3px;display:inline-block;flex:none;vertical-align:middle}\n.step p{font-size:15px;color:var(--muted);margin:0 0 6px}.calc{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:20px;padding:5px 0;line-height:1.4;min-width:0}.calc-part{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0;max-width:100%}.calc .unit{font-size:14px;color:var(--muted)}\n@container(max-width:480px){.fields{grid-template-columns:1fr}.field{grid-template-columns:1fr 1fr;align-items:center}.calc{font-size:17px}}\n.task.narrow .fields{grid-template-columns:1fr}.task.narrow .field{grid-template-columns:1fr 1fr;align-items:center}.task.narrow .calc{font-size:17px}\n.config label{min-width:0}.method-panel .switches{margin-bottom:12px}.seg.ghost{background:transparent;color:var(--text);border:1px dashed #91a9bb}.seg.hatch{background:repeating-linear-gradient(135deg,var(--a) 0 6px,var(--b) 6px 12px)}.dot.hatch{background:repeating-linear-gradient(135deg,var(--a) 0 6px,var(--b) 6px 12px)}.seg.hatch .seg-label{background:var(--panel);color:var(--text);padding:3px 5px;border-radius:4px;border:1px solid var(--edge)}.legend strong{font-weight:650}.legend .relation-detail{display:inline-flex;gap:5px;align-items:center;flex-wrap:wrap}.variant-tools label{display:grid;gap:4px;flex:1;font-size:14px;min-width:min(180px,100%)}.calc-part .math{flex:none}\n.config label[hidden],.switches[hidden],.method-panel .switches[hidden]{display:none}\n#notice:empty,#error:empty,#source:empty{display:none}.variant-tools .all-types{display:flex;align-items:center;flex:0 1 auto;min-width:0;color:var(--muted)}.all-types input{accent-color:var(--a);vertical-align:middle}\n.decimal-input{width:min(160px,100%);min-width:0;font:inherit;min-height:44px;text-align:center;background:#213747;color:var(--text);border:1px solid var(--edge);border-radius:5px;padding:4px}\n.math{vertical-align:middle;align-items:center}.frac{line-height:1.05;vertical-align:middle}.frac>span:first-child{border-bottom:1px solid currentColor}\n.mixed-input .frac input:first-child{border-bottom:1px solid var(--edge)}\n.mixed-input .frac{position:relative;gap:7px}.mixed-input .frac:after{content:\"\";position:absolute;left:0;right:0;top:50%;border-top:1px solid currentColor;pointer-events:none}\n.calc-part,.bracket>span,.seg-label{align-items:center;line-height:1.35}.calc-part .math,.bracket .math,.seg-label .math{align-self:center;flex:none}\n.math-op{display:inline-flex;align-items:center;justify-content:center;line-height:1;vertical-align:middle;flex:none}\n.calc-part,.bracket>span,.callouts div{overflow-wrap:anywhere}.calc-part,.bracket>span{column-gap:.22em;row-gap:.18em}\n/* A single geometry and consistent dimension marks for all three states. */\n.bracket i{border-width:2px 2px 0;height:10px}\n.bracket:first-child i,.bracket:last-child i{margin:0}\n.bracket>span{min-height:42px}\n.rail{outline:none;overflow:visible}\n.seg,.seg:last-child{border:2px solid #0c1721;padding:5px 5px}\n.seg+.seg{border-left:0}\n.seg-label{font-weight:700}\n.bottom{transform:none;margin-top:15px;height:0;border-top:2px solid #b3c9d9}\n.bottom:before,.bottom:after{top:-10px;height:10px}\n.total{margin-top:7px;overflow-wrap:anywhere}\n.rail.wrap-labels{min-height:104px}\n.wrap-labels .seg-label,.top.wrap-labels .bracket>span{display:block;white-space:normal;text-align:center;line-height:1.35}\n.top.wrap-labels .bracket>span{min-height:94px}\n.wrap-labels .math{white-space:nowrap;display:inline-flex}\n.measure-probe{font-weight:700}\n.measure-probe.top-probe{font-weight:650}\n\n.task{padding:clamp(6px,2cqi,16px)}.diagram{padding-inline:clamp(6px,2cqi,16px)}\n[hidden]{display:none!important}.field,.method-panel,.diagram,.step,.steps,.calc,.summary,.task{min-width:0;max-width:100%}\nselect{width:100%;min-width:0}.step,.summary,.legend,.answer,.condition{overflow-wrap:anywhere}\n.math{flex-shrink:0}.seg-label{max-width:100%}.measure-probe{position:fixed;left:0;top:0}\n@container(max-width:330px){.field{grid-template-columns:1fr}.method-panel,.step{padding:6px}.switches button{font-size:14px;padding:6px 4px}}\n</style><article class=\"task\" id=\"task\">\n<div class=\"switches\" aria-label=\"Режим використання\"><button id=\"preset\" aria-pressed=\"true\">Приклад задачі</button><button id=\"experiment\" aria-pressed=\"false\">Дослідження</button></div>\n<div class=\"config\">\n<label>Відомі дані<select id=\"mode\"></select></label>\n<label>Контекст<select id=\"context\"><option value=\"books\">Підручники</option><option value=\"time\">Час виконання справ</option><option value=\"ribbons\">Довжини стрічок</option><option value=\"mass\">Маса</option><option value=\"abstract\">Абстрактні величини</option></select></label>\n<label>Формат чисел<select id=\"format\"></select></label>\n</div>\n<div class=\"variant-tools\" id=\"variantTools\"><button id=\"next\">↻ Нова умова</button><button id=\"typical\">Типовий приклад</button><label class=\"all-types\"><span><input type=\"checkbox\" id=\"allTypes\"> Нова умова з усіх видів</span></label></div>\n<p class=\"small\" id=\"notice\" role=\"status\"></p>\n<div class=\"meta\" id=\"source\"></div><p class=\"condition\" id=\"condition\"></p>\n<div class=\"editor\" id=\"editor\" hidden><div class=\"config\">\n<label id=\"knownControl\">Відома величина<select id=\"known\"></select></label>\n<label id=\"relationControl\">Відношення<select id=\"relation\"></select></label>\n<label>Що знайти<select id=\"target\"></select></label>\n</div><div class=\"fields\" id=\"fields\"></div><p class=\"error\" id=\"error\" role=\"alert\"></p><button id=\"reset\">Початкові значення</button><button id=\"researchTypical\">Типовий приклад</button></div>\n<div class=\"switches\" aria-label=\"Стан моделі\"><button data-stage=\"0\" aria-pressed=\"true\">Умова</button><button data-stage=\"1\" aria-pressed=\"false\">Зв’язки</button><button data-stage=\"2\" aria-pressed=\"false\">Розв’язання</button></div>\n<section class=\"diagram\" id=\"diagram\" aria-live=\"polite\"></section>\n<section class=\"method-panel\" id=\"methodPanel\" hidden><div class=\"switches\" id=\"methodSwitch\" aria-label=\"Спосіб розв’язання\"><button data-method=\"arith\" aria-pressed=\"true\">Арифметичний спосіб</button><button data-method=\"equation\" aria-pressed=\"false\">За допомогою рівняння</button></div><div id=\"methodContent\"></div></section>\n</article>";

const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const profiles={
 books:{unit:'шт.',discrete:true,totalLabel:'Усі підручники',entities:[{id:'history',label:'Історія',phrase:'Кількість підручників з історії',color:'a'},{id:'math',label:'Математика',phrase:'Кількість підручників з математики',color:'b'}],moreWord:'більша',lessWord:'менша',totalPhrase:'У бібліотеці разом',totalTail:'підручників з двох предметів'},
 time:{unit:'год',discrete:false,totalLabel:'Обидві справи',entities:[{id:'clean',label:'Прибирання',phrase:'Час прибирання',color:'a'},{id:'wash',label:'Миття посуду',phrase:'Час миття посуду',color:'b'}],moreWord:'більший',lessWord:'менший',totalPhrase:'Загальний час виконання двох справ —'},
 ribbons:{unit:'м',discrete:false,totalLabel:'Обидві стрічки',entities:[{id:'green',label:'Зелена стрічка',phrase:'Довжина зеленої стрічки',color:'a'},{id:'blue',label:'Синя стрічка',phrase:'Довжина синьої стрічки',color:'b'}],moreWord:'більша',lessWord:'менша',totalPhrase:'Загальна довжина двох стрічок —'},
 mass:{unit:'кг',discrete:false,totalLabel:'Обидва вантажі',entities:[{id:'first',label:'Перший вантаж',phrase:'Маса першого вантажу',color:'a'},{id:'second',label:'Другий вантаж',phrase:'Маса другого вантажу',color:'b'}],moreWord:'більша',lessWord:'менша',totalPhrase:'Загальна маса двох вантажів —'},
 abstract:{unit:'',discrete:false,totalLabel:'Обидві величини',entities:[{id:'first',label:'Перша величина',color:'a'},{id:'second',label:'Друга величина',color:'b'}],moreWord:'більша',lessWord:'менша',totalPhrase:'Сума двох величин —'}
};
const modes={sd:'Сума й різниця',kd:'Одна величина й різниця',sk:'Сума й одна величина',vv:'Обидві величини'};
function gcd(a,b){a=a<0n?-a:a;while(b)[a,b]=[b,a%b];return a}
function rat(n,d=1n){n=BigInt(n);d=BigInt(d);if(d<=0n)throw Error('Знаменник має бути більшим за нуль.');const g=gcd(n,d);return[n/g,d/g]}
function add(a,b){return rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1])}
function sub(a,b){return rat(a[0]*b[1]-b[0]*a[1],a[1]*b[1])}
function equal(a,b){return a[0]*b[1]===b[0]*a[1]}
function cmp(a,b){const n=a[0]*b[1]-b[0]*a[1];return n<0n?-1:n>0n?1:0}
function num(a){return Number(a[0])/Number(a[1])}
const formats={int:'Натуральні числа',fraction:'Звичайні дроби',mixed:'Мішані числа',decimal:'Десяткові дроби'};
const formatOf=p=>p.format||(p.discrete?'int':'mixed');
function decimal(v){const [n,d]=rat(...v);let t=d;while(t%2n===0n)t/=2n;while(t%5n===0n)t/=5n;if(t!==1n)return null;let r=n%d,out=String(n/d),digits='';while(r){r*=10n;digits+=String(r/d);r%=d}return out+(digits?','+digits:'')}
function fmt(v,format='mixed'){const [n,d]=rat(...v),w=n/d,r=n%d;if(!r)return String(w);if(format==='decimal'){const v=decimal([n,d]);if(v!==null)return v}if(format==='fraction')return raw(n,d);return '<span class="math">'+(w?'<span>'+w+'</span>':'')+'<span class="frac"><span>'+r+'</span><span>'+d+'</span></span></span>'}
const formatter=p=>v=>fmt(v,formatOf(p));
const windowlessFmt=fmt;
// Only mathematical labels pass here: wrap operators separately without touching tags.
function mathMarkup(s){return String(s).split(/(<[^>]+>)/).map((x,i)=>i%2?x:x.replace(/([=+−·:])/g,'<span class="math-op">$1</span>')).join('')}
const unit=p=>esc(p.unit||''),val=(p,v)=>formatter(p)(v)+(p.unit?' '+unit(p):'');
const valueKey=(p,i)=>'v:'+p.entities[i].id;
const directions=['more','less'];
const subjectFor=(mode,known)=>mode==='kd'?1-known:0;
const relativeDirection=(mode,known,big)=>subjectFor(mode,known)===big?'more':'less';
function comparisonFrom(mode,known,relation){
 // Legacy wording remains accepted: index:more/less. New controls use only
 // the direction relative to the known quantity (KD) or the first (SD).
 const parts=String(relation).split(':'),subject=parts.length===1?subjectFor(mode,known):Number(parts[0]),direction=parts.length===1?parts[0]:parts[1];
 if(parts.length>2||![0,1].includes(subject)||!directions.includes(direction))throw Error('Укажи напрям порівняння.');
 return {subject,direction,big:direction==='more'?subject:1-subject};
}
const configKey=(mode,known,big)=>[mode,known??0,['sd','kd'].includes(mode)?relativeDirection(mode,known,big):'-'].join('|');
function normalizeConfig(key){
 const [mode,index,relation]=String(key).split('|'),known=Number(index);
 if(!Object.hasOwn(modes,mode)||!Number.isInteger(known)||known<0||known>1||(['sd','vv'].includes(mode)&&known!==0))throw Error('Некоректна конфігурація.');
 if(['sd','kd'].includes(mode))return configKey(mode,known,comparisonFrom(mode,known,relation).big);
 if(relation!=='-')throw Error('Некоректна конфігурація.');
 return configKey(mode,known,0);
}
const ownedSnapshots=new WeakSet(),stateCache=new WeakMap(),baseCache=new WeakMap();
function freezeSnapshot(data){
 // Clone only the domain inputs. Public callers may still supply plain mutable
 // objects to derive(), which are always revalidated and never cached.
 const copy=Object.freeze({...data,entities:Object.freeze(data.entities.map(e=>Object.freeze({...e}))),given:Object.freeze({...data.given,values:Object.freeze(Object.fromEntries(Object.entries(data.given.values).map(([id,v])=>[id,Object.freeze([...v])]))),...(data.given.sum!=null?{sum:Object.freeze([...data.given.sum])}:{}),...(data.given.difference!=null?{difference:Object.freeze([...data.given.difference])}:{})}),comparison:data.comparison?Object.freeze({...data.comparison}):null});
 ownedSnapshots.add(copy);return copy;
}
function withTarget(data,target){
 if(data.target===target)return data;
 if(!ownedSnapshots.has(data))return {...data,target};
 const next=Object.freeze({...data,target});ownedSnapshots.add(next);return next;
}
function makeData(profile,mode,known,relation,first,second,target='all',format=formatOf(profile)){
 const e=profile.entities,given={values:{}};
 if(mode==='sd'){given.sum=first;given.difference=second}
 else if(mode==='kd'){given.values[e[known].id]=first;given.difference=second}
 else if(mode==='sk'){given.sum=first;given.values[e[known].id]=second}
 else if(mode==='vv'){given.values[e[0].id]=first;given.values[e[1].id]=second}
 else throw Error('Невідомий набір даних.');
 const r=given.difference?comparisonFrom(mode,known,relation):null;
 return freezeSnapshot({...profile,format,given,comparison:r?{subjectId:e[r.subject].id,referenceId:e[1-r.subject].id,direction:r.direction}:null,target});
}
const initial=makeData(profiles.books,'sd',0,'1:more',[38n,1n],[2n,1n]);
const timeExample=makeData(profiles.time,'kd',0,'0:more',[7n,12n],[5n,12n],'sum','fraction');
function deriveCore(p){
 const e=p.entities,g=p.given;if(!Array.isArray(e)||e.length!==2||new Set(e.map(x=>x.id)).size!==2||new Set(e.map(x=>x.color)).size!==2||e.some(x=>!x.id||!x.label||!['a','b'].includes(x.color))||!g||!g.values)throw Error('Некоректна конфігурація.');
 if(Object.keys(g.values).some(id=>!e.some(x=>x.id===id)))throw Error('Невідома сутність.');
 const givenValues=e.map(x=>Object.hasOwn(g.values,x.id)?rat(...g.values[x.id]):null),ids=givenValues.map((v,i)=>v!==null?i:-1).filter(i=>i>=0),hasS=g.sum!=null,hasD=g.difference!=null;
 if(ids.length+Number(hasS)+Number(hasD)!==2)throw Error('Потрібні рівно дві відомі величини.');
 let S=hasS?rat(...g.sum):null,D=hasD?rat(...g.difference):null,values=givenValues.slice(),mode,subject=null,ref=null,big,known=ids.length===1?ids[0]:null;
 if(hasD){const r=p.comparison;if(!r||!['more','less'].includes(r.direction))throw Error('Укажи напрям порівняння.');subject=e.findIndex(v=>v.id===r.subjectId);ref=e.findIndex(v=>v.id===r.referenceId);if(subject<0||ref<0||subject===ref)throw Error('Потрібні дві різні сутності.');big=r.direction==='more'?subject:ref;if(D[0]<=0n)throw Error('Відома різниця має бути додатною.')}
 if(hasS&&hasD){mode='sd';const R=sub(S,D);if(R[0]<=0n)throw Error('Різниця має бути меншою за суму.');values[1-big]=rat(R[0],2n*R[1]);values[big]=add(values[1-big],D)}
 else if(hasD&&known!==null){mode='kd';values[1-known]=known===big?sub(values[known],D):add(values[known],D);S=add(...values)}
 else if(hasS&&known!==null){mode='sk';values[1-known]=sub(S,values[known])}
 else if(ids.length===2){mode='vv';S=add(...values)}
 else throw Error('Непідтримуваний набір даних.');
 if(values.some(v=>v[0]<=0n))throw Error('Обидві величини мають бути додатними. Перевір відомі дані.');
 if(!hasD){const c=cmp(...values);big=c>=0?0:1;D=sub(values[big],values[1-big])}
 const format=formatOf(p);if(!Object.hasOwn(formats,format)||p.discrete&&format!=='int')throw Error('Формат чисел не відповідає контексту.');
 if((p.discrete||format==='int')&&[...values,S,D].some(v=>v[1]!==1n))throw Error(p.discrete?'Кількість предметів має бути цілою. Перевір суму, різницю та їхню парність.':'Для натуральних чисел обидві величини мають бути цілими. Перевір суму, різницю та їхню парність.');
 if(format==='decimal'&&[...values,S,D].some(v=>decimal(v)===null))throw Error('Вибери дані, що мають скінченний десятковий запис, або звичайні дроби.');
 const knownKeys=[...(hasS?['sum']:[]),...(hasD?['difference']:[]),...ids.map(i=>valueKey(p,i))],missing=['sum','difference',...e.map((_,i)=>valueKey(p,i))].filter(k=>!knownKeys.includes(k));
 const q={mode,format,S,D,values,big,smallIndex:1-big,small:values[1-big],known,unknown:known===null?null:1-known,subject,ref,hasS,hasD,knownKeys,missing,config:configKey(mode,known,big)};
 // The expression object is the same source of mathematical labels for the
 // condition, relationships and solution. It is created once per core.
 q.expressions=buildExpressions(p,q);
 return q;
}
function freezeCore(q){
 for(const v of q.values)Object.freeze(v);
 for(const v of [q.S,q.D,q.values,q.knownKeys,q.missing,q.expressions.variables,q.expressions])Object.freeze(v);
 return Object.freeze(q);
}
function derive(p){
 const owned=ownedSnapshots.has(p);
 if(owned&&stateCache.has(p))return stateCache.get(p);
 let core=owned?baseCache.get(p.given):null;
 if(!core){core=freezeCore(deriveCore(p));if(owned)baseCache.set(p.given,core)}
 const targets=p.target&&p.target!=='all'?[p.target]:[...core.missing];
 if(targets.some(k=>!core.missing.includes(k)))throw Error('Шукана величина вже відома або не належить до моделі.');
 const q=Object.freeze({...core,targets:Object.freeze(targets)});
 if(owned)stateCache.set(p,q);return q;
}
const title=(p,k)=>k==='sum'?'Сума':k==='difference'?'Різниця':p.entities.find(v=>'v:'+v.id===k)?.label||'Величина';
const metric=(p,q,k)=>k==='sum'?q.S:k==='difference'?q.D:q.values[p.entities.findIndex(v=>'v:'+v.id===k)];
function condition(p,q=derive(p)){const fmt=formatter(p);const e=p.entities,phrase=i=>esc(e[i].phrase||e[i].label),dword=p.comparison?.direction==='more'?(p.moreWord||'більша'):(p.lessWord||'менша');
 if(p===initial)return 'У бібліотеці 38 підручників з двох предметів. Підручників з математики на 2 більше, ніж з історії. Скільки підручників з кожного предмета?';
 if(p===timeExample)return 'На прибирання витратили '+val(p,q.values[0])+', що на '+val(p,q.D)+' більше, ніж на миття посуду. Скільки часу витратили на обидві справи?';
 const books=p.discrete,unit=esc(p.unit||''),amount=v=>fmt(v)+(books?' '+bookWord(v):unit?' '+unit:'');
 function bookWord(v){const n=Number(v[0]%100n);return n>=11&&n<=14?'підручників':n%10===1?'підручник':[2,3,4].includes(n%10)?'підручники':'підручників'}
 const names=books?['з історії','з математики']:e.map(x=>esc(x.label.toLowerCase()));
 const text=[];
 if(q.hasS)text.push(books?'У бібліотеці є '+amount(q.S)+' з історії та математики.':esc(p.totalPhrase)+' '+amount(q.S)+'.');
 for(let i=0;i<2;i++)if(q.knownKeys.includes(valueKey(p,i)))text.push(books?'У бібліотеці є '+amount(q.values[i])+' '+names[i]+'.':phrase(i)+' — '+amount(q.values[i])+'.');
 if(q.hasD){
  const dir=p.comparison.direction==='more'?'більше':'менше';
  if(books)text.push('Підручників '+names[q.subject]+' на '+fmt(q.D)+' '+dir+', ніж '+names[q.ref]+'.');
  else if(e[0].id==='clean')text.push('На '+names[q.subject]+' витратили на '+amount(q.D)+' '+dir+', ніж на '+names[q.ref]+'.');
  else if(e[0].id==='green')text.push(esc(e[q.subject].label)+' на '+amount(q.D)+' '+(dir==='більше'?'довша':'коротша')+', ніж '+(q.ref?'синя':'зелена')+'.');
  else if(e[0].id==='first'&&unit==='кг')text.push(esc(e[q.subject].label)+' на '+amount(q.D)+' '+(dir==='більше'?'важчий':'легший')+' за '+(q.ref?'другий':'перший')+'.');
  else text.push(phrase(q.subject)+' на '+amount(q.D)+' '+dword+', ніж '+names[q.ref]+'.');
 }
 const goals=q.targets.map(k=>k==='sum'?'суму обох величин':k==='difference'?'різницю між величинами':books?'кількість підручників '+names[e.findIndex(x=>'v:'+x.id===k)]:esc(e.find(x=>'v:'+x.id===k).phrase||title(p,k)).toLowerCase());
 if(books&&q.mode==='sd'&&q.targets.length===2)text.push('Скільки підручників з кожного предмета є в бібліотеці?');
 else text.push('Знайди '+goals.join(' та ')+'.');
 return text.join(' ');
}
function dot(p,i){return '<i class="dot '+p.entities[i].color+'" aria-hidden="true"></i>'}
function buildExpressions(p,q){
 const fmt=formatter(p),a=q.values.map(fmt),S=fmt(q.S),D=fmt(q.D),K=q.known===null?null:a[q.known];
 const variables=q.hasD?q.values.map((_,i)=>i===q.ref?'x':'x '+(p.comparison.direction==='more'?'+':'−')+' '+D):[];
 const expr={variables,sum:a[0]+' + '+a[1],difference:a[q.big]+' − '+a[q.smallIndex]};
 if(q.mode==='kd'){expr.kd=K+(q.known===q.big?' − ':' + ')+D;expr.kdEquation='x '+(q.known===q.big?'+':'−')+' '+D+' = '+K}
 if(q.mode==='sk'){expr.sk=S+' − '+K;expr.skDifference=q.known===q.big?K+' − ('+expr.sk+')':'('+expr.sk+') − '+K}
 if(q.mode==='sd')expr.half='('+S+' − '+D+') : 2';
 return expr;
}
function varExpr(p,q,i){return q.expressions.variables[i]}
function relationDetail(p,q){const fmt=formatter(p);return '<span class="relation-detail">на '+fmt(q.D)+' '+(p.comparison.direction==='more'?'більша':'менша')+', ніж '+dot(p,q.ref)+esc(p.entities[q.ref].label)+'</span>'}
function kdExpr(q){return q.expressions.kd}
function kdEquation(q){return q.expressions.kdEquation}
function skExpr(q){return q.expressions.sk}
function skDifference(q){return q.expressions.skDifference}
function sumExpr(q){return q.expressions.sum}
function diffExpr(q){return q.expressions.difference}
function halfExpr(q){return q.expressions.half}
function upperLabel(p,q,i,stage,split=false){const fmt=formatter(p);
 if(stage===2)return fmt(q.values[i]);
 if(q.knownKeys.includes(valueKey(p,i)))return fmt(q.values[i]);
 if(stage===0)return '?';
 if(q.mode==='kd')return q.known===q.big?kdExpr(q):'x';
 if(q.mode==='sd')return varExpr(p,q,i);
 if(q.mode==='sk')return split&&i===q.big?'x або ('+skExpr(q)+')':'x';
 return fmt(q.values[i]);
}
function legend(p,q,stage){const fmt=formatter(p);const items=p.entities.map((e,i)=>{
 const known=q.knownKeys.includes(valueKey(p,i));
 let label=stage===2?fmt(q.values[i]):known?fmt(q.values[i]):stage===0?'?':q.mode==='sd'?varExpr(p,q,i):'x';
 const goal=stage===0&&!known&&q.targets.includes(valueKey(p,i));
 return '<span>'+dot(p,i)+esc(e.label)+' — '+(goal?'<strong>'+label+'</strong>':label)+(stage<2&&q.hasD&&i===q.subject?'; '+relationDetail(p,q):'')+'</span>';
 });
 if(q.hasD&&(q.mode==='sd'?p.comparison.direction==='less':q.known===q.big))items.push('<span><i class="dot hatch"></i>Різниця — '+fmt(q.D)+'</span>');
 if((q.mode==='sk'||q.mode==='vv')&&q.targets.includes('difference')){
  const marker=q.D[0]>0n?'<i class="dot hatch" aria-hidden="true"></i>':'';
  const difference=stage===0?'Різниця — ?':stage===2?'Різниця — '+fmt(q.D):q.mode==='vv'?'Різниця — x = '+diffExpr(q):'Різниця — ('+(q.known===q.big?fmt(q.values[q.known])+' − x':'x − '+fmt(q.values[q.known]))+') або '+skDifference(q);
  items.push('<span>'+marker+difference+'</span>');
 }
 if(q.targets.includes('sum')&&(stage===0||stage===2))items.push('<span>Разом — '+(stage===0?'?':fmt(q.S))+'</span>');
 if(stage===1&&q.mode==='vv'&&q.targets.includes('sum'))items.push('<span>Сума — '+sumExpr(q)+'</span>');
 return '<div class="legend">'+items.join('')+'</div>';
}
function estimate(s){return Math.max(19,s.replace(/<[^>]*>/g,'').length*9+6)}
// The shared width allocator handles one, two or three segments; the equal portions stay equal.
function layout(weights,min,width,groups,equalParts=false,preferredDifference=null){
 if(Array.isArray(equalParts)){
  const [a,b]=equalParts,c=[0,1,2].find(i=>i!==a&&i!==b),order=[a,c,b];
  const l=layout(order.map(i=>weights[i]),order.map(i=>min[i]),width,groups.map(g=>({...g,ids:g.ids.map(i=>order.indexOf(i))})),true,preferredDifference);
  const widths=[];order.forEach((i,j)=>widths[i]=l.widths[j]);return {...l,widths};
 }
 const total=weights.reduce((a,b)=>a+b,0);const ideal=weights.map(w=>w*width/total);
 const fits=x=>x.every((v,i)=>v+0.05>=min[i])&&groups.every(g=>g.ids.reduce((sum,i)=>sum+x[i],0)+0.05>=g.min);
 const preferred=preferredDifference!==null&&equalParts&&weights.length===3;
 if(fits(ideal)&&(!preferred||ideal[1]>=preferredDifference&&ideal[1]<=preferredDifference*1.45))return {widths:ideal,scaled:true,fallback:false};
 let result;
 if(equalParts&&weights.length===3){
  const lo=Math.max(min[1],...groups.filter(g=>g.ids.length===2).map(g=>2*g.min-width)),hi=width-2*Math.max(min[0],min[2],...groups.filter(g=>g.ids.length===1).map(g=>g.min));
  if(hi>=lo){const wanted=preferred?Math.max(preferredDifference,Math.min(preferredDifference*1.45,ideal[1])):ideal[1];const d=Math.max(lo,Math.min(hi,wanted));result=[(width-d)/2,d,(width-d)/2]}
 }else if(weights.length===2){
  const lo=Math.max(min[0],...groups.filter(g=>g.ids.length===1&&g.ids[0]===0).map(g=>g.min)),hi=width-Math.max(min[1],...groups.filter(g=>g.ids.length===1&&g.ids[0]===1).map(g=>g.min));
  if(hi>=lo){const a=Math.max(lo,Math.min(hi,ideal[0]));result=[a,width-a]}
 }else if(weights.length===1)result=[width];
 if(result&&fits(result))return {widths:result,scaled:result.every((v,i)=>Math.abs(v-ideal[i])<0.05),fallback:false};
 // Numbered labels with full callouts if the width cannot fit all the unbroken text.
 if(equalParts&&weights.length===3){const d=Math.max(26,Math.min(width-52,preferred?preferredDifference:ideal[1]));result=[(width-d)/2,d,(width-d)/2]}
 else if(weights.length===2){const a=Math.max(26,Math.min(width-26,ideal[0]));result=[a,width-a]}
 else result=[width];
 return {widths:result,scaled:false,fallback:true};
}
// One stable order per structural relationship. The difference is always
// part of the larger whole; the two equal portions retain equal widths.
function splitPlan(p,q,labels,inner,extra,hatch,position='center'){
 const colors=p.entities.map(e=>e.color),differenceColor=hatch?'hatch':colors[q.big];
 const cells=[{color:colors[0],value:inner[0],owner:0,weight:num(q.small)},
              {color:colors[1],value:inner[1],owner:1,weight:num(q.small)}];
 const d=position==='outer'?(q.big===0?0:2):1;
 cells.splice(d,0,{color:differenceColor,value:extra,owner:q.big,weight:num(q.D)});
 return {weights:cells.map(c=>c.weight),colors:cells.map(c=>c.color),text:cells.map(c=>c.value),
  groups:[0,1].map(i=>({ids:cells.map((c,j)=>c.owner===i?j:-1).filter(j=>j>=0),text:labels[i]})),
  equalParts:[0,1,2].filter(i=>i!==d),differenceIndex:d,schematic:false,heading:''};
}
function diagramPlan(p,q,stage){const fmt=formatter(p),e=p.entities,D=fmt(q.D);
 const hasTotal=q.hasS||q.targets.includes('sum'),showDiff=q.hasD||q.targets.includes('difference');
 const split=showDiff&&q.D[0]>0n,labels=e.map((_,i)=>upperLabel(p,q,i,stage,split));
 let plan;
 if(q.mode==='sd'){
  const el=stage===0?'?':stage===1?halfExpr(q):fmt(q.small);
  plan=splitPlan(p,q,labels,[el,el],D,p.comparison.direction==='less');
 }else if(q.mode==='kd'){
  const knownLarger=q.known===q.big;
  const el=stage===2?fmt(q.small):knownLarger?(stage===0?'?':'x'):fmt(q.values[q.known]);
  plan=splitPlan(p,q,labels,[el,el],D,knownLarger,knownLarger?'center':'outer');
 }else if(split){
  let inner,extra;
  if(stage===2){inner=[fmt(q.small),fmt(q.small)];extra=D}
  else if(q.mode==='vv'){inner=[fmt(q.small),fmt(q.small)];extra=stage===0?'?':'x'}
  else{
   const knownSmall=q.known!==q.big,K=fmt(q.values[q.known]);
   if(stage===0)inner=knownSmall?e.map((_,i)=>i===q.known?K:'?'):['?','?'];
   else inner=knownSmall?[K,K]:[skExpr(q),skExpr(q)];
   extra=stage===0?'?':knownSmall?'x − '+K:K+' − x';
  }
  plan=splitPlan(p,q,labels,inner,extra,true);
 }else{
  plan={weights:q.values.map(num),colors:e.map(v=>v.color),text:e.map((_,i)=>stage===2||q.knownKeys.includes(valueKey(p,i))?fmt(q.values[i]):stage===1?skExpr(q):'?'),groups:e.map((_,i)=>({ids:[i],text:labels[i]})),schematic:false,equalParts:false,heading:''};
 }
 const bottom=hasTotal?'Разом — '+(stage===2||q.hasS?fmt(q.S):stage===0?'?':q.mode==='kd'?fmt(q.values[q.known])+' + ('+kdExpr(q)+')':q.mode==='vv'?sumExpr(q):'?'):null;
 return {...plan,bottom};
}
function describe(p,q){const fmt=formatter(p);
 const e=p.entities,n=i=>esc(e[i].label),desc=[];
 if(q.mode==='sd'){
  desc.push('Від суми віднімаємо різницю й ділимо результат на 2 — це менша величина. Додаємо різницю — отримуємо більшу.');
  desc.push('Для рівняння додаємо вирази для обох величин: '+e.map((_,i)=>i===q.ref?'x':'('+varExpr(p,q,i)+')').join(' + ')+' = '+fmt(q.S)+'.'+(p.comparison.direction==='less'?' Штрихована ділянка є різницею й належить до більшої величини.':''));
 }else if(q.mode==='kd'){
  const bigKnown=q.known===q.big;
  if(bigKnown){
   desc.push(dot(p,q.unknown)+' Позначимо невідому величину для «'+n(q.unknown)+'» через x. '+dot(p,q.known)+' Відома величина для «'+n(q.known)+'» дорівнює '+val(p,q.values[q.known])+'.');
   desc.push('Більша величина складається з меншої x та різниці '+val(p,q.D)+'. Тому '+kdEquation(q)+'. Віднімаємо різницю від відомої більшої величини: x = '+kdExpr(q)+'.');
  }else{
   desc.push('Арифметичний зв’язок: x = '+kdExpr(q)+'.');
   desc.push('Алгебраїчний зв’язок: '+kdEquation(q)+'.');
  }
  if(q.targets.includes('sum'))desc.push('Для знаходження загальної величини додаємо відому величину та x: '+fmt(q.values[q.known])+' + x.');
 }else if(q.mode==='sk'){
  desc.push(dot(p,q.known)+' Величина для «'+n(q.known)+'» дорівнює '+val(p,q.values[q.known])+'. '+dot(p,q.unknown)+' Другу величину позначимо через x.');
  desc.push('Сума обох величин — '+val(p,q.S)+'. На схемі x — частина, що залишиться, якщо від суми відняти відому величину: x = '+skExpr(q)+'. Для рівняння записуємо '+fmt(q.values[q.known])+' + x = '+fmt(q.S)+'.');
  if(q.targets.includes('difference'))desc.push('Після знаходження x від більшої величини віднімаємо меншу.');
 }else return '';
 return '<div class="summary">'+desc.map(v=>'<div>'+v+'</div>').join('')+'</div>';
}
// Split only at spaces outside mathematical markup. A fraction or a mixed
// number is indivisible; a longer expression can wrap between its operands.
function labelTokens(s){
 const tokens=[];let depth=0,part='';
 for(const t of String(s).split(/(<[^>]+>| +)/).filter(Boolean)){
  if(t.startsWith('<')){part+=t;if(t.startsWith('</'))depth--;else if(!t.endsWith('/>'))depth++}
  else if(/^ +$/.test(t)&&depth===0){if(part)tokens.push(part);part=''}
  else part+=t;
 }
 if(part)tokens.push(part);return tokens;
}
function diagramGeometry(plans,W,measure=estimate){
 const a=plans[0],preferred=a.differenceIndex===undefined?null:Math.min(110,Math.max(52,W*.18));
 // Measure all three stages at once, including label backing on hatching.
 const sizes=(wrap)=>{const m=(v,top)=>wrap?Math.max(...labelTokens(v).map(t=>measure(t,top))):measure(v,top);
  const min=a.text.map((_,i)=>Math.max(...plans.map(p=>m(p.text[i],false)))+(a.colors[i]==='hatch'?30:20));
  const groups=a.groups.map((g,i)=>({...g,min:Math.max(...plans.map(p=>m(p.groups[i].text,true)))+12}));
  return layout(a.weights,min,W,groups,a.equalParts,preferred);
 };
 let l=sizes(false),wrap=false;
 if(l.fallback){const compact=sizes(true);if(!compact.fallback){l=compact;wrap=true}}
 return {...l,wrap};
}
function draw(p,stage,W=720,measure=estimate,q=derive(p),a=diagramPlan(p,q,stage),geometry=null){
 const l=geometry||diagramGeometry([0,1,2].map(i=>diagramPlan(p,q,i)),W,measure);
 const scaled=l.scaled&&!a.schematic,fall=l.fallback,pct=v=>100*v/W+'%',wrap=l.wrap?' wrap-labels':'';
 const top=a.groups.length?'<div class="top'+wrap+'" style="grid-template-columns:'+a.groups.map(g=>'minmax(0,'+g.ids.reduce((t,i)=>t+l.widths[i],0)+'fr)').join(' ')+'">'+a.groups.map((g,i)=>'<div class="bracket"><span>'+(fall?'['+(i+1)+']':mathMarkup(g.text))+'</span><i></i></div>').join('')+'</div>':'';
 const strip='<div class="rail'+wrap+'" role="group" aria-label="Величини та різниця">'+a.text.map((v,i)=>'<div class="seg '+a.colors[i]+'" style="width:'+pct(l.widths[i])+'"><span class="seg-label">'+(fall?i+1:mathMarkup(v))+'</span></div>').join('')+'</div>';
 const callouts=fall?'<div class="callouts">'+a.groups.map((g,i)=>'<div>Дужка ['+(i+1)+'] — '+mathMarkup(g.text)+'</div>').join('')+a.text.map((v,i)=>'<div>Ділянка '+(i+1)+' — '+mathMarkup(v)+'</div>').join('')+'</div>':'';
 const bottom=a.bottom?'<div class="bottom"></div><div class="total">'+mathMarkup(a.bottom)+'</div>':'';
 const desc=stage===1?describe(p,q):'';
 return (a.heading?'<div class="small">'+a.heading+'</div>':'')+top+strip+bottom+callouts+'<div class="scale-status">'+(scaled?'Масштаб збережено':'Масштаб не збережено')+'</div>'+legend(p,q,stage)+desc;
}
function raw(n,d){return d===1n?String(n):'<span class="math"><span class="frac"><span>'+n+'</span><span>'+d+'</span></span></span>'}
function chain(a,b,sign,format="mixed"){const fmt=v=>windowlessFmt(v,format);const op=sign===1?" + ":" − ";if(format==="decimal")return [fmt(a)+op+fmt(b),fmt(sign===1?add(a,b):sub(a,b))];const d=a[1]/gcd(a[1],b[1])*b[1],an=a[0]*(d/a[1]),bn=b[0]*(d/b[1]),n=an+BigInt(sign)*bn;return [fmt(a)+op+fmt(b),raw(an,d)+op+raw(bn,d),raw(n,d),fmt(rat(n,d))].filter((v,i,a)=>i===0||v!==a[i-1])}
function half(a,format='mixed'){const fmt=v=>windowlessFmt(v,format);if(format==='decimal')return [fmt(a)+' : 2',fmt(rat(a[0],2n*a[1]))];return [fmt(a)+' : 2',...(a[1]!==1n?[raw(a[0],a[1])+' · '+raw(1n,2n),raw(a[0],2n*a[1])]:[]),fmt(rat(a[0],2n*a[1]))].filter((v,i,a)=>i===0||v!==a[i-1])}
function calc(parts,p,units=true){return '<div class="calc">'+parts.map((v,i)=>(i?'<span>=</span>':'')+'<span class="calc-part">'+mathMarkup(v)+'</span>').join('')+(units&&p.unit?'<span class="unit">('+unit(p)+')</span>':'')+'</div>'}
const calcChain=chain,calcHalf=half;
function solve(p,method='arith',q=derive(p)){const fmt=formatter(p),chain=(a,b,sign)=>calcChain(a,b,sign,formatOf(p)),half=a=>calcHalf(a,formatOf(p));
 const e=p.entities,name=i=>esc(e[i].label),want=k=>q.targets.includes(k),out=[];function step(title,desc,math,i){out.push('<div class="step"><h2>'+(out.length+1)+'. '+(i===undefined?'':dot(p,i))+title+'</h2><p>'+desc+'</p>'+math+'</div>')}
 if(q.mode==='sd'){
  if(method==='equation'){
   const less=p.comparison.direction==='less',R=less?add(q.S,q.D):sub(q.S,q.D);
   step('Складаємо рівняння','Позначимо величину для «'+name(q.ref)+'» через x. Тоді «'+name(q.subject)+'» — '+varExpr(p,q,q.subject)+'. Сума дорівнює '+val(p,q.S)+'.',calc([e.map((_,i)=>i===q.ref?'x':'('+varExpr(p,q,i)+')').join(' + ')+' = '+fmt(q.S)],p,false));
   step('Розв’язуємо рівняння','Розкриваємо дужки, зводимо подібні доданки. '+(less?'Додаємо різницю до обох частин.':'Віднімаємо різницю від обох частин.')+' Ділимо обидві частини на 2.',calc(['2x '+(less?'−':'+')+' '+fmt(q.D)+' = '+fmt(q.S)],p,false)+calc(['2x',...chain(q.S,q.D,less?1:-1)],p,false)+calc(['x',...half(R)],p),q.ref);
   if(want(valueKey(p,q.subject)))step(name(q.subject),(less?'Від знайденої величини віднімаємо різницю.':'До знайденої величини додаємо різницю.'),calc(chain(q.values[q.ref],q.D,less?-1:1),p),q.subject);
  }else{
   const R=sub(q.S,q.D);step('Сума двох однакових частин','Від загальної величини віднімаємо різницю. Отримуємо суму двох рівних частин.',calc(chain(q.S,q.D,-1),p));
   step(name(q.smallIndex),'Ділимо отриману суму на 2. Знаходимо меншу величину.',calc(half(R),p),q.smallIndex);
   if(want(valueKey(p,q.big)))step(name(q.big),'До меншої величини додаємо різницю. Знаходимо більшу величину.',calc(chain(q.small,q.D,1),p),q.big);
  }
 }else if(q.mode==='kd'||q.mode==='sk'){
  const k=q.known,u=q.unknown,fromSum=q.mode==='sk',K=q.values[k],subtraction=fromSum||k===q.big;
  if(method==='equation'&&!fromSum&&k!==q.big){
   step(name(u),'За схемою x дорівнює відомій меншій величині, збільшеній на задану різницю.',calc(['x',...chain(K,q.D,1)],p),u);
  }else if(method==='equation'){
   const equation=fromSum?fmt(K)+' + x = '+fmt(q.S):kdEquation(q);
   const explan=fromSum?'Сума відомої величини та x дорівнює загальній сумі.':subtraction?'Невідома менша величина разом із різницею дорівнює відомій більшій.':'Якщо від невідомої більшої величини відняти різницю, залишиться відома менша.';
   step('Складаємо рівняння','Позначимо величину для «'+name(u)+'» через x. '+explan,calc([equation],p,false));
   const action=fromSum?'Від обох частин рівняння віднімаємо відому величину.':subtraction?'Від обох частин рівняння віднімаємо різницю.':'До обох частин рівняння додаємо різницю.';
   step(name(u),action+' Знаходимо величину для «'+name(u)+'».',calc(['x',...(fromSum?chain(q.S,K,-1):chain(K,q.D,subtraction?-1:1))],p),u);
  }else{
   step(name(u),(fromSum?'Від суми віднімаємо відому величину.':subtraction?'Від відомої більшої величини віднімаємо різницю.':'До відомої меншої величини додаємо різницю.')+' Знаходимо величину для «'+name(u)+'».',calc(fromSum?chain(q.S,K,-1):chain(K,q.D,subtraction?-1:1),p),u);
  }
  if(want('sum'))step('Сума','Додаємо відому та знайдену величини.',calc(chain(...q.values,1),p));
  if(want('difference')){
   step('Різниця',q.D[0]===0n?'Величини однакові, тому їх різниця дорівнює нулю.':'Від більшої величини віднімаємо меншу.',calc(chain(q.values[q.big],q.small,-1),p));
  }
 }else{
  if(want('difference')){
   if(method==='equation')step('Різниця','Позначимо різницю через x. Менша величина разом із x дорівнює більшій. Віднімаємо меншу величину від обох частин рівняння.',calc([fmt(q.small)+' + x = '+fmt(q.values[q.big])],p,false)+calc(['x',...chain(q.values[q.big],q.small,-1)],p));
   else step('Різниця',q.D[0]===0n?'Величини однакові, тому їх різниця дорівнює нулю.':'Від більшої величини віднімаємо меншу.',calc(chain(q.values[q.big],q.small,-1),p));
  }
  if(want('sum')){
   step('Сума','Додаємо дві відомі величини.',calc(chain(...q.values,1),p));
  }
 }
 return '<div class="steps">'+out.join('')+'</div><div class="answer">Відповідь: '+q.targets.map(k=>esc(title(p,k))+' — '+val(p,metric(p,q,k))).join('; ')+'.</div>';
}
function configurations(mode){
 return Object.keys(modes).filter(m=>!mode||m===mode).flatMap(m=>m==='sd'?directions.map(v=>m+'|0|'+v):m==='kd'?[0,1].flatMap(i=>directions.map(v=>m+'|'+i+'|'+v)):m==='sk'?[0,1].map(i=>m+'|'+i+'|-'):[m+'|0|-']);
}
function dataFromPair(profile,mode,known,relation,v,target,format){
 const S=add(...v),D=cmp(...v)>=0?sub(v[0],v[1]):sub(v[1],v[0]);
 const pair=mode==='sd'?[S,D]:mode==='kd'?[v[known],D]:mode==='sk'?[S,v[known]]:v;
 const data=makeData(profile,mode,known,relation,...pair,'all',format),q=derive(data);
 return q.missing.includes(target)?withTarget(data,target):data;
}
function createGenerator(profile,allowed=configurations(),start=null,target='all',format=formatOf(profile)){
 const keys=[...new Set(allowed.map(normalizeConfig))];if(!keys.length||keys.some(k=>!configurations().includes(k)))throw Error('Некоректні конфігурації.');
 const startKey=start?normalizeConfig(start):null;
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 let bag=shuffle(keys.filter(k=>k!==startKey)),last=startKey,previous=new Map();
 const wording=new Map(),ordering=new Map();
 return ()=>{if(!bag.length){bag=shuffle(keys);if(bag.length>1&&bag[0]===last)[bag[0],bag[1]]=[bag[1],bag[0]]}const k=bag.shift(),[mode,index,r]=k.split('|'),known=Number(index);let p,sig;
 // Alternate equivalent formulations separately from the canonical cycle.
 // SK/VV likewise alternate which entity is bigger without duplicating keys.
 const hasRelation=r!=='-',subject=subjectFor(mode,known);
 const big=hasRelation?comparisonFrom(mode,known,r).big:(ordering.has(k)?1-ordering.get(k):Math.floor(Math.random()*2));
 ordering.set(k,big);
 const flipped=wording.has(k)?!wording.get(k):Math.random()<.5;wording.set(k,flipped);
 const phraseSubject=flipped?1-subject:subject,relation=hasRelation?phraseSubject+':'+(phraseSubject===big?'more':'less'):'0:more';
 let v,attempt=0;
 do{
  const d=format==='int'?1n:format==='decimal'?BigInt([10,100][Math.floor(Math.random()*2)]):BigInt([3,4,5,6,8,10,12][Math.floor(Math.random()*7)]),min=(format==='mixed'?Number(d):0)+2,range=format==='decimal'?80:12,n=min+Math.floor(Math.random()*range),D=rat(BigInt(1+Math.floor(Math.random()*(format==='decimal'?40:8))),d);
  const makePair=n=>{const sm=rat(BigInt(n),d),pair=[];pair[big]=add(sm,D);pair[1-big]=sm;return pair};
  v=makePair(n);sig=v.map(x=>x.join('/')).join(';');
  // Even a repeated random source cannot lock the task. Move to another
  // admissible numerator without changing the configured number range.
  if(previous.get(k)===sig&&++attempt>=16){v=makePair(min+(n-min+1)%range);sig=v.map(x=>x.join('/')).join(';')}
 }while(previous.get(k)===sig);
 p=dataFromPair(profile,mode,known,relation,v,target,format);
 previous.set(k,sig);last=k;return p};
}
function parseDecimal(s){const m=String(s).match(/^(\d{1,6})(?:[,.](\d{1,6}))?$/);if(!m)throw Error('Введи десяткове число (до 6 цифр у кожній частині).');const digits=m[2]||'',d=10n**BigInt(digits.length);return rat(BigInt(m[1])*d+BigInt(digits||'0'),d)}
function mount(root,role,spec){
let p=initial,stage=0,method='arith',experiment=false,profileKey='books',generator=null,lastWidth=0,baseline=initial,baselineKey='books';
const $=id=>root.getElementById(id);
function widthPx(){const el=$('diagram'),cs=getComputedStyle(el);return Math.max(100,el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))}
function measure(s,top=false){const el=document.createElement('span');el.className='measure-probe'+(top?' top-probe':'');el.style.fontSize=top?'16px':'18px';el.innerHTML=mathMarkup(s);$('diagram').appendChild(el);const w=el.getBoundingClientRect().width;el.remove();return w||estimate(s)}
let currentView=null,displayedCondition=null,displayedSolution=null;
function view(){if(!currentView||currentView.data!==p){const q=derive(p);currentView={data:p,q,condition:condition(p,q),plans:new Map(),solutions:new Map(),geometry:null,geometryWidth:0}}return currentView}
function renderMethod(){const v=view(),q=v.q,canEquation=!(q.mode==='vv'&&!q.targets.includes('difference'));if(!canEquation)method='arith';$('methodPanel').hidden=stage!==2;$('methodSwitch').hidden=!canEquation;
 let html='';if(stage===2){if(!v.solutions.has(method))v.solutions.set(method,solve(p,method,q));html=v.solutions.get(method)}
 if(html!==displayedSolution){$('methodContent').innerHTML=html;displayedSolution=html}root.querySelectorAll('[data-method]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.method===method))}
function renderDiagram(force=false){const v=view();if(!v.plans.size)for(const i of [0,1,2])v.plans.set(i,diagramPlan(p,v.q,i));lastWidth=widthPx();if(force||!v.geometry||Math.abs(v.geometryWidth-lastWidth)>.1){v.geometry=diagramGeometry([...v.plans.values()],lastWidth,measure);v.geometryWidth=lastWidth}$('diagram').innerHTML=draw(p,stage,lastWidth,measure,v.q,v.plans.get(stage),v.geometry)}
function render(){const v=view();if(displayedCondition!==p){$('source').textContent='';$('condition').innerHTML=v.condition;displayedCondition=p}renderDiagram();root.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.stage===stage));renderMethod()}
function input(id,v,label,dec=false){return '<input id="'+id+'" '+(dec?'class="decimal-input" ':'')+'type="text" inputmode="'+(dec?'decimal':'numeric')+'" value="'+esc(v)+'" aria-label="'+esc(label)+'">'}
function fieldData(p,q){return q.mode==='sd'?[['Сума',q.S],['Різниця',q.D]]:q.mode==='kd'?[[p.entities[q.known].label,q.values[q.known]],['Різниця',q.D]]:q.mode==='sk'?[['Сума',q.S],[p.entities[q.known].label,q.values[q.known]]]:p.entities.map((e,i)=>[e.label,q.values[i]])}
function fieldInputs(i,v,label,format){const [n,d]=v;if(format==='decimal')return input('w'+i,decimal(v),label,true);if(format==='int')return '<div class="mixed-input">'+input('w'+i,n,label)+'</div>';const fraction='<span class="frac">'+input('n'+i,format==='fraction'?n:n%d,label+': чисельник')+input('d'+i,d,label+': знаменник')+'</span>';return '<div class="mixed-input">'+(format==='mixed'?input('w'+i,n/d,label+': ціла частина'):'')+fraction+'</div>'}
function setFields(){const q=derive(p),f=formatOf(p);$('context').value=profileKey;$('mode').value=q.mode;$('format').innerHTML=Object.entries(formats).map(([k,v])=>'<option value="'+k+'"'+(p.discrete&&k!=='int'?' disabled':'')+'>'+v+'</option>').join('');$('format').value=f;$('knownControl').hidden=!['kd','sk'].includes(q.mode);$('relationControl').hidden=!q.hasD;
 $('known').innerHTML=p.entities.map((e,i)=>'<option value="'+i+'">'+esc(e.label)+'</option>').join('');$('known').value=String(q.known??0);
 const label=$('relationControl');if(label.firstChild)label.firstChild.textContent=q.mode==='kd'?'Невідома величина відносно відомої':'Перша величина відносно другої';
 $('relation').innerHTML='<option value="more">Більша на …</option><option value="less">Менша на …</option>';
 $('relation').value=relativeDirection(q.mode,q.known,q.big);
 $('target').innerHTML='<option value="all">Усі невідомі величини</option>'+q.missing.map(k=>'<option value="'+esc(k)+'">'+esc(title(p,k))+'</option>').join('');$('target').value=p.target||'all';
 $('fields').innerHTML=fieldData(p,q).map(([lab,v],i)=>{const label=lab+(p.unit?' ('+p.unit+')':'');return '<div class="field"><label>'+esc(label)+'</label>'+fieldInputs(i,v,label,f)+'</div>'}).join('');$('fields').querySelectorAll('input').forEach(e=>e.addEventListener('input',update))}
function read(id){const e=$(id);if(!/^\d{1,6}$/.test(e.value)){e.setAttribute('aria-invalid','true');throw Error('Введи невід’ємне ціле число (до 6 цифр).')}return BigInt(e.value)}

function readValue(i,format){if(format==='decimal'){try{return parseDecimal($('w'+i).value)}catch(e){$('w'+i).setAttribute('aria-invalid','true');throw e}}if(format==='int')return rat(read('w'+i));const n=read('n'+i),d=read('d'+i);if(d===0n||format==='mixed'&&n>=d)throw Error(format==='mixed'?'Знаменник має бути додатним, а чисельник дробової частини — меншим за знаменник.':'Знаменник має бути додатним.');return rat((format==='mixed'?read('w'+i)*d:0n)+n,d)}
function resetGenerator(){const q=derive(p);const all=$('allTypes').checked;let allowed=configurations(all?null:q.mode);if(!all&&p.target?.startsWith('v:')&&q.known!==null)allowed=allowed.filter(c=>Number(c.split('|')[1])===q.known);generator=createGenerator(profiles[profileKey],allowed,q.config,all?'all':p.target,formatOf(p))}
function update(event){try{const f=formatOf(p),q=derive(p),dir=$('relation').value;
 const relation=q.hasD&&dir===relativeDirection(q.mode,q.known,q.big)?q.subject+':'+p.comparison.direction:dir;
 const target=$('target').value;
 // A goal-only change uses the same immutable mathematical inputs if the
 // fields are valid and exactly equal; invalid edited fields still get checked.
 const first=readValue(0,f),second=readValue(1,f),fields=fieldData(p,q);
 const same=equal(first,fields[0][1])&&equal(second,fields[1][1])&&(!q.hasD||dir===relativeDirection(q.mode,q.known,q.big));
 const next=same?withTarget(p,target):makeData(profiles[profileKey],$('mode').value,Number($('known').value),relation,first,second,target,f);
 derive(next);p=next;$('error').textContent='';$('notice').textContent='';$('fields').querySelectorAll('input').forEach(e=>e.removeAttribute('aria-invalid'));resetGenerator();render()}catch(e){$('error').textContent=e.message+' Попередню правильну схему збережено.'}}
function defaultPair(format){return format==='int'?[[18n,1n],[20n,1n]]:format==='fraction'?[[1n,6n],[7n,12n]]:format==='mixed'?[[13n,4n],[23n,4n]]:[[13n,4n],[23n,4n]]}
function makeFromValues(profile,mode,k,r,values,target,format){
 let v=[...values],order=cmp(...v);
 if(['sd','kd'].includes(mode)){
  const big=comparisonFrom(mode,k,r).big;
  if(order===0){v[big]=add(v[1-big],rat(1n,format==='int'?1n:format==='decimal'?10n:4n))}
  else if((order>0?0:1)!==big)v.reverse();
 }
 return dataFromPair(profile,mode,k,r,v,target,format);
}
function reconfigure(event){
 if(event?.target?.id==='mode'){if(!experiment)return choosePreset($('mode').value);$('allTypes').checked=false;}
 const old=derive(p),newKey=$('context').value,profile=profiles[newKey],m=$('mode').value,k=Number($('known').value),requested=$('format').value,format=profile.discrete?'int':requested||formatOf(p);let values=old.values,notice='';
 // Changing the known side or number format does not reverse the actual roles.
 const r=old.hasD?old.subject+':'+p.comparison.direction:old.big+':more';
 if(profile.discrete&&requested!=='int')notice='Для кількості підручників використано натуральні числа.';
 if(values.some(v=>format==='int'&&v[1]!==1n||format==='decimal'&&decimal(v)===null)){values=defaultPair(format);notice='Попередні числа не сумісні з вибраним форматом. Підставлено точні прикладові значення.'}
 const target=newKey===profileKey?p.target:'all';
 p=makeFromValues(profile,m,k,r,values,target,format);profileKey=newKey;if(role!=='lesson'){baseline=p;baselineKey=profileKey;}resetGenerator();setFields();$('error').textContent='';$('notice').textContent=notice;render();
}
function typicalData(m){
 if(m==='sd')return ['books',initial];
 if(m==='kd')return ['time',timeExample];
 if(m==='sk')return ['ribbons',makeData(profiles.ribbons,'sk',0,'1:more',[9n,1n],[13n,4n],'all','mixed')];
 return ['mass',makeData(profiles.mass,'vv',0,'1:more',[13n,4n],[23n,4n],'all','decimal')];
}
function choosePreset(m){$('allTypes').checked=false;[profileKey,p]=typicalData(m);baseline=p;baselineKey=profileKey;stage=0;method='arith';$('error').textContent='';$('notice').textContent='';resetGenerator();setFields();render()}
function reset(){p=baseline;profileKey=baselineKey;stage=0;method='arith';$('error').textContent='';$('notice').textContent='';resetGenerator();setFields();render()}
function mode(b){experiment=b;$('editor').hidden=!b;$('variantTools').hidden=b;$('preset').setAttribute('aria-pressed',!b);$('experiment').setAttribute('aria-pressed',b);setFields();$('error').textContent='';render()}
const options=Object.entries(modes).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
$('mode').innerHTML=options;
for(const id of ['context','mode','known','format'])$(id).onchange=reconfigure;
$('relation').onchange=update;$('target').onchange=update;$('allTypes').onchange=resetGenerator;
$('next').onclick=()=>{p=generator();baseline=p;baselineKey=profileKey;stage=0;method='arith';$('error').textContent='';$('notice').textContent='';setFields();render()};
$('typical').onclick=$('researchTypical').onclick=()=>choosePreset($('mode').value);
$('preset').onclick=()=>mode(false);$('experiment').onclick=()=>mode(true);$('reset').onclick=reset;
root.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{stage=+b.dataset.stage;render()});root.querySelectorAll('[data-method]').forEach(b=>b.onclick=()=>{method=b.dataset.method;renderMethod()});

 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{if(Math.abs(widthPx()-lastWidth)>1)renderDiagram()});
 observer?.observe($('diagram'));
 if(role==='practice'){
  p=fromSpec(spec);stage=1;
  for(const node of root.querySelectorAll('.config,.variant-tools,.editor,.condition,.meta,.switches[aria-label="Режим використання"]'))node.hidden=true;
  render();
 }else if(role==='lesson'){
  profileKey=baselineKey=spec.profile;
  p=baseline=fromSpec(spec);
  for(const node of root.querySelectorAll('.task>.config,.variant-tools,#researchTypical,.editor>.config'))node.hidden=true;
  $('preset').textContent='Приклад з уроку';
  $('preset').onclick=()=>{reset();mode(false);$('variantTools').hidden=true};
  $('experiment').onclick=()=>{mode(true);$('variantTools').hidden=true};
  setFields();render();
 }else choosePreset('sd');
 document.fonts?.ready.then(()=>{if(root.host.isConnected)renderDiagram(true)});
 return ()=>observer?.disconnect();
}
function fromSpec(s){
 const profile=s.labels?{entities:s.labels.map((label,i)=>({label,id:'v'+i,color:i?'b':'a'})),unit:s.unit||'',totalPhrase:'Разом —'}:profiles[s.profile];
 return makeData(profile,s.mode,s.known||0,s.relation||'more',s.first.map(BigInt),s.second.map(BigInt),s.target||'all',s.format||'int');
}
window.MathTrainerModel01=Object.freeze({derive,condition,draw,solve,layout,diagramPlan,diagramGeometry,makeData,withTarget,configurations,normalizeConfig,createGenerator,profiles,formats,fmt,parseDecimal,initial,timeExample,fromSpec});
if(window.customElements&&!customElements.get('mt-sum-difference'))customElements.define('mt-sum-difference',class extends HTMLElement{
 connectedCallback(){
  const root=this.shadowRoot||this.attachShadow({mode:'open'});
  root.innerHTML=template;
  this.dispose=mount(root,this.dataset.role,JSON.parse(this.dataset.spec||'{}'));
 }
 disconnectedCallback(){this.dispose?.()}
});
})();
