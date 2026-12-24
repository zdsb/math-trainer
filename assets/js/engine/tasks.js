'use strict';
window.TaskEngine=(()=>{
 const N=window.NumberEngine;
 const int=s=>/^\d+$/.test(String(s).trim())?Number(String(s).trim()):NaN;
 const decimal=s=>/^-?\d+(?:[.,]\d+)?$/.test(String(s).trim())?Number(String(s).trim().replace(',','.')):NaN;
 const sorted=a=>[...new Set(a)].sort((a,b)=>a-b);
 const equalSet=(a,b)=>a.length===new Set(a).size&&a.length===b.length&&sorted(a).every((v,i)=>v===sorted(b)[i]);
 const list=s=>{let raw=String(s).trim();if(!raw)return [];let t=raw.split(/[\s,;]+/).map(int);return t.every(Number.isSafeInteger)?t:null};
 const base=(prompt,type,answer,hint,solution,extra={})=>({prompt,type,answer,hint,solution,...extra});
 const yn=(q,truth,solution,hint='Перевір подільність за допомогою ділення.')=>base(q,'choice',truth?'Так':'Ні',hint,solution,{options:['Так','Ні']});
 const numeric=(q,a,h,s,extra={})=>base(q,'number',a,h,s,extra);
 const set=(q,a,h,s,extra={})=>base(q,'set',sorted(a),h,s,extra);
 const multi=(q,a,h,s,extra={})=>base(q,'fields',a,h,s,extra);
 const taskGenerators={
  direct(r,p){let b=r(2,12),k=r(3,12),a=b*k;let mode=p.mode;
   if(mode==='divide')return numeric(`Обчисли ${a} : ${b}.`,k,'Знайди множник добутку.',`${a} = ${b} · ${k}, тому частка дорівнює ${k}.`);
   if(mode==='divisor')return numeric(`Ділене ${a}, частка ${k}. Знайди дільник.`,b,'Ділене поділи на частку.',`${a} : ${k} = ${b}.`);
   if(mode==='dividend')return numeric(`Дільник ${b}, частка ${k}. Знайди ділене.`,a,'Перемнож дільник і частку.',`${b} · ${k} = ${a}.`);
   if(mode==='extreme')return numeric(`Назви ${p.which==='min'?'найменший':'найбільший'} натуральний дільник числа ${a}.`,p.which==='min'?1:a,'1 ділить кожне натуральне число; число ділить саме себе.',p.which==='min'?'Найменший дільник — 1.':`Найбільший дільник — ${a}.`);
   let yes=r(0,1)===1;let x=yes?a:a+r(1,b-1);
   return yn(p.mode==='multiple'?`Чи кратне число ${x} числу ${b}?`:`Чи є число ${b} дільником числа ${x}?`,yes,`${x} = ${b} · ${Math.floor(x/b)} + ${x%b}. Остача ${x%b}.`);
  },
  divisors(r,p){let a=r(p.min||12,p.max||90),d=N.divisors(a);return set(`Запиши всі натуральні дільники числа ${a}.`,d,'Перебирай пари множників, починаючи з 1.',`Дільники: ${d.join(', ')}. Пари множників: ${d.filter(x=>x<=a/x).map(x=>x+' · '+a/x).join('; ')}.`)},
  multiples(r,p){let k=r(2,15),count=p.count||r(3,6),s=N.multiples(k,count);return set(`Запиши перші ${count} натуральних кратних числа ${k}.`,s,`Послідовно множ ${k} на 1, 2, 3 …`,s.join(', ')+'.')},
  filter(r,p){let k=r(2,9),b=r(3,8),a=k*r(3,9),values=sorted([...Array.from({length:4},()=>k*r(1,15)),...Array.from({length:7},()=>r(2,100)),...N.divisors(a)]).slice(0,14);let ok=n=>p.mode==='divisor'?a%n===0:p.mode==='both'?a%n===0&&n%b===0:p.mode==='not'?n%k!==0:p.mode==='common'?a%n===0&&(k*b)%n===0:n%k===0;let desc=p.mode==='divisor'?`є дільниками ${a}`:p.mode==='both'?`є дільниками ${a} та кратними ${b}`:p.mode==='not'?`не кратні ${k}`:p.mode==='common'?`є дільниками ${a} та ${k*b}`:`кратні ${k}`;let ans=values.filter(ok);return base(`Вибери числа, які ${desc}.`,'select',ans,'Перевір кожне число відповідною умовою подільності.',ans.length?`Підходять: ${ans.join(', ')}.`:'Жодне число не задовольняє всі умови.',{options:values})},
  sharing(r,p){let k=r(3,12),n=k*r(3,9)+r(0,1),a=N.division(n,k);return yn(`Є ${n} фішок. Чи можна розподілити їх між ${k} дітьми порівну, не залишивши жодної?`,a.r===0,`${n} = ${k} · ${a.q} + ${a.r}. ${a.r?'Залишається '+a.r+' фішок.':'Усі фішки розподілено.'}`,'Знайди остачу від ділення кількості фішок на кількість дітей.')},
  common(r,p){let g=r(2,8),a=g*r(2,9),b=g*r(2,9);if(a===b)b+=g;let ans=N.commonDivisors(a,b);return set(`Знайди всі спільні натуральні дільники чисел ${a} і ${b}.`,ans,'Випиши дільники обох чисел та знайди спільні.',`Дільники ${a}: ${N.divisors(a).join(', ')}. Дільники ${b}: ${N.divisors(b).join(', ')}. Спільні: ${ans.join(', ')}.`)},
  anyMultiple(r,p){let a=r(2,12),b=r(2,12),m=N.lcm(a,b),bound=p.bound?r(30,90):0;return base(`Запиши будь-яке натуральне число, кратне ${a} і ${b}${bound?' та більше за '+bound:''}.`,'predicate',{kind:'commonMultiple',a,b,bound},'Добуток обох чисел є їхнім спільним кратним; його можна помножити на натуральне число.',`Наприклад: ${m*(Math.floor(bound/m)+1)}. Інші числа, які задовольняють умову, також правильні.`)},
  interval(r,p){let k=r(3,12),lo=r(10,35),hi=lo+r(12,38),mode=p.mode;let a=k*r(8,15);if(mode==='digits'){lo=10;hi=99;k=r(11,29)}let ans=mode==='divisor'?N.divisors(a).filter(d=>d>lo&&d<hi):N.within(k,mode==='digits'?lo:lo+1,mode==='digits'?hi:hi-1);return set(mode==='digits'?`Запиши всі двоцифрові числа, кратні ${k}.`:mode==='divisor'?`Запиши всі дільники ${a}, для яких ${lo} < x < ${hi}.`:`Запиши всі кратні числа ${k}, для яких ${lo} < x < ${hi}.`,ans,'Перевір межі проміжку. Якщо підхожих чисел немає, познач порожню множину.',ans.length?ans.join(', ')+'.':'Таких натуральних чисел немає.')},
  count(r,p){let k=r(2,10),b=r(2,12),m=N.lcm(k,b),lo=r(1,30),hi=lo+r(50,100);let infinite=!!p.infinite;let count=N.within(m,lo+1,hi-1).length;return infinite?base(`Скільки натуральних чисел, кратних ${k} і ${b}, більші за ${lo}?`,'choice','Нескінченно багато','Після кожного спільного кратного існує більше.',`Додаючи ${m}, отримуємо нескінченну послідовність.`,{options:['Жодного','Одне','Скінченна кількість','Нескінченно багато']}):numeric(`Скільки спільних кратних чисел ${k} і ${b} лежить строго між ${lo} та ${hi}?`,count,'Знайди спільні кратні в заданих межах.',`Підходять: ${N.within(m,lo+1,hi-1).join(', ')||'жодне'}. Кількість: ${count}.`)},
  statement(r,p){let k=r(3,9),t=r(2,6),mode=p.mode;
   if(mode==='sumBoth')return yn(`Обидва доданки кратні ${k}. Чи обов’язково їхня сума кратна ${k}?`,true,`Якщо a = ${k}m і b = ${k}n, то a + b = ${k}(m+n).`,'Запиши доданки у вигляді добутків.');
   if(mode==='sumNeither')return yn(`Обидва числа не кратні ${k}. Чи обов’язково їхня сума не кратна ${k}?`,false,`Контрприклад: 1 + ${k-1} = ${k}. Обидва доданки не кратні ${k}.`,'Спробуй підібрати остачі, сума яких дорівнює дільнику.');
   if(mode==='sumOnly')return yn(`Один доданок кратний ${k}, інший — ні. Чи може їхня сума ділитися на ${k} націло?`,false,'Якби сума ділилася націло, то й різниця між сумою та кратним доданком ділилася б націло. Це суперечить умові.','Розглянь остачу другого доданка.');
   return yn(`Кожне число, кратне ${k*t}, є кратним ${k}. Чи правильне твердження?`,true,`Число ${k*t} · n = ${k} · (${t} · n), отже, кратне ${k}.`,'Розклади більше число на множники.');
  },
  residue(r,p){let k=r(3,11),x=r(1,k-1),ans=p.mode==='difference'?x:k-x;return numeric(`Число a при діленні на ${k} дає остачу ${x}. Яку найменшу невід’ємну остачу має давати число b, щоб a ${p.mode==='difference'?'−':'+'} b ділилося на ${k} націло?`,ans,'Знайди, яка остача доповнює або компенсує відому.',`Потрібна остача ${ans}: ${x} ${p.mode==='difference'?'−':'+'} ${ans} = ${p.mode==='difference'?0:k}.`)},
  expressionDiv(r,p){let k=r(3,9),a=r(2,9),b=r(1,9),lo=1,hi=20,answers=N.range(lo,hi).filter(n=>(a*n+b)%k===0);return set(`Знайди всі натуральні n від ${lo} до ${hi}, для яких ${a}n + ${b} кратне ${k}.`,answers,'Перевір остачі або підстав числа по черзі.',answers.length?`Підходять ${answers.join(', ')}.`:'У цьому проміжку таких значень немає.')},
  counterexample(r,p){let k=r(2,9),b=k*r(2,4);return base(`Наведи натуральне число, яке спростовує твердження «кожне число, кратне ${k}, є кратним ${b}».`,'predicate',{kind:'counterexample',a:k,b},`Знайди кратне ${k}, яке не ділиться на ${b}.`,`Наприклад, ${k}: воно кратне ${k}, але не кратне ${b}.`)},
  proof(r,p){let d=r(1,9),three=p.mode==='three',n=three?111:11;let options=[`${n} · d`,`${three?100:10} + d`,`d + ${three?3:2}`];return base(`Число записано ${three?'трьома':'двома'} однаковими цифрами d. Вибери рівність, що доводить його кратність ${three?37:11}. (Наприклад, d = ${d}.)`,'choice',options[0],'Розклади число за розрядами.',`Число дорівнює ${n}d${three?' = 37 · 3d':''}. Отже, воно кратне ${three?37:11} для будь-якої ненульової цифри d.`,{options})},
  digit(r,p){let a=r(1,9),b=r(0,9),k=r(2,9),digits=N.range(0,9).filter(d=>(100*a+10*b+d)%k===0);return set(`Які цифри можна поставити замість зірочки у числі ${a}${b}*, щоб число ділилося на ${k}?`,digits,'Перебери цифри від 0 до 9 та перевір ділення.',digits.length?`Підходять цифри ${digits.join(', ')}.`:'Жодна цифра не підходить.')},
  append(r,p){let a=r(2,9),b=r(1,9),n=10*a+b,old=p.mode==='remove'?n:a;return numeric(p.mode==='remove'?`У числі ${n} закреслили останню цифру. На скільки зменшилося число?`:`До числа ${a} праворуч дописали цифру ${b}. На скільки збільшилося число?`,n-a,'Запиши нове число та порівняй його зі старим.',`${n} − ${a} = ${n-a}.`)},
  repeated(r,p){let a=r(2,12),b=r(2,9),c=r(1,4);if(p.mode==='equation')return numeric(`Розв’яжи рівняння: ${a}x + ${b}x = ${(a+b)*c}.`,c,'Зведи подібні доданки.',`(${a}+${b})x = ${(a+b)*c}; x = ${c}.`);return numeric(`Обчисли: ${a} · ${b} + ${a} · ${c}.`,a*(b+c),'Винеси спільний множник.',`${a} · (${b} + ${c}) = ${a*(b+c)}.`)},
  decimal(r,p){let a=r(2,30),b=r(1,a),op=p.mode||'subtract';let ans=op==='multiply'?a*b/100:(a-b)/10;return numeric(`Обчисли: ${(a/10).toString().replace('.',',')} ${op==='multiply'?'·':'−'} ${(b/10).toString().replace('.',',')}.`,ans,'Працюй із десятковими дробами.',`Відповідь: ${String(ans).replace('.',',')}.`)},
  remainder(r,p){let b=r(3,12),q=r(3,15),rem=r(1,b-1),a=b*q+rem;if(p.mode==='inverse')return numeric(`Знайди ділене, якщо дільник ${b}, неповна частка ${q}, остача ${rem}.`,a,'Скористайся рівністю a = b · q + r.',`${b} · ${q} + ${rem} = ${a}.`);return multi(`Поділи ${a} на ${b} з остачею.`,[q,rem],'Знайди найбільше кратне дільника, яке не перевищує ділене.',`${a} = ${b} · ${q} + ${rem}.`,{labels:['Неповна частка','Остача']})},
  cost(r,p){let c=r(3,15),n=r(2,8),b=r(2,8),price=r(2,10);return numeric(`Придбали ${n} зошитів по ${c} грн та ${b} олівців по ${price} грн. Скільки гривень заплатили всього?`,n*c+b*price,'Обчисли вартість кожного виду товару, а потім додай.',`${n} · ${c} + ${b} · ${price} = ${n*c+b*price} грн.`)},
  puzzle(r,p){let q=r(2,9),k=r(2,9),x=k*q;return numeric(`Задумали натуральне число. Помножили його на ${k}, а потім додали ${k}. Отримали ${x+k}. Яке число задумали?`,q,'Виконай дії у зворотному порядку.',`(${x+k} − ${k}) : ${k} = ${q}.`)}
 };
 function generate(config,seed){let f=taskGenerators[config.generator];if(!f)throw Error('Невідомий генератор '+config.generator);return f(N.rng(seed),config.parameters||{})}
 function check(t,raw){
  if(t.type==='choice')return String(raw)===String(t.answer);
  if(t.type==='number'){let v=decimal(raw);return Number.isFinite(v)&&Math.abs(v-t.answer)<1e-9}
  if(t.type==='fields')return Array.isArray(raw)&&raw.length===t.answer.length&&raw.every((s,i)=>Number.isFinite(decimal(s))&&Math.abs(decimal(s)-t.answer[i])<1e-9);
  if(t.type==='set'){let v=raw==='∅'?[]:list(raw);return v!==null&&String(raw).trim()!==''&&equalSet(v,t.answer)}
  if(t.type==='select')return Array.isArray(raw)&&equalSet(raw.map(Number),t.answer);
  if(t.type==='predicate'){let n=int(raw),p=t.answer;if(!Number.isSafeInteger(n)||n<1)return false;return p.kind==='commonMultiple'?n>p.bound&&N.isDivisible(n,p.a)&&N.isDivisible(n,p.b):p.kind==='counterexample'?N.isDivisible(n,p.a)&&!N.isDivisible(n,p.b):false}
  return false;
 }
 function correctSample(t){switch(t.type){case 'choice':return t.answer;case 'number':return String(t.answer);case 'fields':return t.answer.map(String);case 'select':return t.answer.map(String);case 'set':return t.answer.length?t.answer.join(', '):'∅';case 'predicate':return String(t.answer.kind==='counterexample'?t.answer.a:N.lcm(t.answer.a,t.answer.b)*(Math.floor(t.answer.bound/N.lcm(t.answer.a,t.answer.b))+1));default:throw Error('Unknown')}}
 return {generate,check,correctSample,generators:Object.keys(taskGenerators)};
})();
