'use strict';
(()=>{
 const cfg=document.currentScript.dataset,id=cfg.task,key='math-trainer.practice.grade-06.mathematics.'+cfg.topic,$=id=>document.getElementById(id);
 const tasks={
 '39':[
 ['Скільки сторін у чотирьох трикутників разом, якщо рахувати кожну окремо?',['6','12','24'],1,'4 · 3 = 12.'],
 ['Скільки сірників маємо?',['4','6','12'],1,'Шість сірників.'],
 ['Скільком трикутникам має належати кожен сірник, щоб отримати 12 сторін?',['Одному','Двом','Трьом'],1,'12 : 6 = 2.'],
 ['Чи може на площині скінченна фігура з трикутників не мати зовнішньої межі?',['Так','Ні'],1,'Зовнішні сторони належать лише одному трикутнику.'],
 ['Чи варто спробувати використати простір над столом?',['Так','Ні'],0,'Чотири грані можуть утворити замкнену просторову фігуру.']],
 '205':[
 ['Скільки клітинок займає корабель?',['2','3','4'],1,'Три сусідні клітинки в одному рядку або стовпці.'],
 ['Що буде, якщо в рядках і стовпцях повторювати три різні кольори?',['Корабель накриє всі три кольори','Корабель накриє лише один колір'],0,'Три сусідні клітинки мають різні кольори.'],
 ['Скільки всього клітинок?',['30','100','103'],1,'10 · 10 = 100.'],
 ['Скільки клітинок у найменшому кольоровому класі?',['32','33','34'],1,'Кількості дорівнюють 33, 33 і 34.'],
 ['Чи залишиться місце для корабля, якщо обстріляти весь один клас із 33 клітинок?',['Так','Ні'],1,'Кожен корабель має одну клітинку цього кольору. Отже, влучання гарантовано.']],

 '187':[
 ['На скільки зменшується кількість плодів за день?',['1','2','3'],0,'Два плоди зірвано, один виріс: 2 − 1 = 1.'],
 ['На скільки зміниться кількість бананів, якщо зірвати два банани?',['Зменшиться на 1','Зменшиться на 2','Не зміниться'],1,'Новий плід — апельсин, тому бананів стає на два менше.'],
 ['Що станеться з кількістю бананів, якщо зірвати два різні плоди?',['Зменшиться на 1','Не зміниться','Збільшиться на 1'],1,'Один банан зірвано й один виріс.'],
 ['Чи може парність кількості бананів змінитися за будь-якого ходу?',['Так','Ні'],1,'Кількість бананів змінюється на 0 або −2, тому парність зберігається.'],
 ['Яка кількість бананів була на початку?',['Парна','Непарна'],1,'85 — непарне число.'],
 ['Який плід може залишитися, якщо кількість бананів має бути непарною?',['Банан','Апельсин'],0,'З одним бананом кількість непарна, а з одним апельсином бананів нуль.']],
 '71':[
 ['Скільки квадратів 2×2 можна вибрати в таблиці 3×3?',['2','4','9'],1,'Є чотири положення: верхнє ліве, верхнє праве, нижнє ліве та нижнє праве.'],
 ['Скільки кутових клітинок змінює кожен хід?',['1','2','4'],0,'Кожен квадрат містить лише один кут усієї таблиці.'],
 ['На скільки зростає число в центрі за один хід?',['0','1','4'],1,'Центральна клітинка належить усім чотирьом квадратам.'],
 ['Які значення суми кутів і центра на початку?',['0 і 0','4 і 1','0 і 1'],0,'Спочатку всі клітинки містять нулі.'],
 ['Як змінюються ці два значення після кожного ходу?',['Зростають однаково','Зростає лише центр','Зростають по-різному'],0,'Обидва значення зростають на одиницю. Тому їхня рівність зберігається.'],
 ['Чому дорівнює сума кутів цільової таблиці?',['18','20','22'],2,'4 + 5 + 6 + 7 = 22.'],
 ['Чи можна отримати задану таблицю?',['Так','Ні'],1,'У центрі має бути 22, але на рисунку стоїть 18.']],
 '139':[
 ['Скільки клітинок має шахівниця?',['32','63','64'],2,'Вісім рядків по вісім клітинок: 8 · 8 = 64.'],
 ['Скільки ходів потрібно, якщо стартову клітинку вже відвідано?',['62','63','64'],1,'Першу клітинку вже відвідано, тому залишається 63 клітинки.'],
 ['Що відбувається з кольором клітинки після одного ходу коня?',['Змінюється','Не змінюється','Залежить від напрямку'],0,'Кінь зміщується на дві клітинки в одному напрямку та на одну в іншому: колір змінюється.'],
 ['Якого кольору буде клітинка після двох ходів?',['Такого самого, як на старті','Протилежного','Будь-якого'],0,'Після двох змін повертаємося до початкового кольору.'],
 ['Чи однакового кольору протилежні кути дошки?',['Так','Ні'],0,'Порівняй кути на дошці: обидва мають однаковий колір.'],
 ['Чи можливий маршрут за 63 ходи між цими кутами?',['Так','Ні'],1,'63 — непарне число, тому кінцева клітинка має бути іншого кольору.']],
 '165':[
 ['Скільки кінців має одна мотузка між двома вузлами?',['1','2','3'],1,'Кожна мотузка сполучає два кінці.'],
 ['Якщо вузлів 4, а з кожного виходять 3 мотузки, скільки кінців пораховано?',['7','12','16'],1,'4 · 3 = 12. Кожен вузол додає три кінці.'],
 ['Чи можна розподілити 12 кінців на пари без залишку?',['Так','Ні'],0,'12 : 2 = 6. Кожна пара відповідає одній мотузці.'],
 ['Чи буде парним добуток двох непарних чисел?',['Так','Ні'],1,'Непарне число непарних доданків дає непарну суму.'],
 ['Скільки кінців мають 999 вузлів?',['1998','2997','3000'],1,'999 · 3 = 2997.'],
 ['Чи можна всі ці кінці поділити на пари без залишку?',['Так','Ні'],1,'2997 = 2 · 1498 + 1. Один кінець залишиться без пари.']],
 '105':[
 ['Скільки суперників має кожна команда?',['8','15','16'],1,'Команда не грає сама із собою, тому 16 − 1 = 15.'],
 ['Скільки команд грають удома в кожному турі?',['4','8','16'],1,'У кожному з 8 матчів одна команда господарює, а друга грає в гостях.'],
 ['Скільки можливих послідовностей строгого чергування існує?',['2','8','15'],0,'Після першого туру наступні місця гри визначаються автоматично.'],
 ['Якщо дві команди починають удома, де вони грають у другому турі?',['Обидві вдома','Обидві в гостях','Одна вдома'],1,'Обидві змінюють місце гри одночасно.'],
 ['Чи можуть команди з однаковим початком зустрітися?',['Так','Ні'],1,'У кожному турі обидві грають удома або обидві в гостях.'],
 ['Чи можна скласти розклад для всіх 16 команд?',['Так','Ні'],1,'У кожній групі 8 команд. Команди однієї групи не зустрінуться.']]
 };
 let qs=tasks[cfg.number],i=0,used=false,answered=false,completed=false,replay=false,attemptStart=Date.now();
 function record(fn){try{let d=JSON.parse(localStorage.getItem(key)||'{}');d.items=d.items||{};let r=d.items[id]||(d.items[id]={version:5,seed:0,solved:0});fn(r);localStorage.setItem(key,JSON.stringify(d))}catch{}}
 function done(independent){if(completed)return;completed=true;record(r=>{if(!r.guidedDone&&!r.solved){r.activeMs=(r.activeMs||0)+Date.now()-attemptStart;r.elapsedMs=(r.elapsedMs||0)+Date.now()-attemptStart}if(independent){if(!r.solved)r.solved=1;r.correctChecks=(r.correctChecks||0)+1}else r.guidedDone=true;if(replay)r.guideRepeats=(r.guideRepeats||0)+1})}
 function revealResearch(){used=true;document.querySelectorAll('.owl-research').forEach(x=>x.hidden=false);if(document.querySelector('.owl-invariant')&&!document.getElementById('owl-next-research')){let next=document.createElement('button');next.id='owl-next-research';next.className='primary';next.textContent='Дослідити закономірність →';next.onclick=()=>{document.querySelectorAll('.owl-invariant').forEach(x=>x.hidden=false);if(cfg.number==='71')$('btnMatchCorners').hidden=false;document.querySelector('.owl-invariant')?.scrollIntoView({block:'start',behavior:'smooth'})};let research=document.querySelectorAll('.owl-research');research[research.length-1]?.append(next)}}
 function render(){let el=$('owl-question');el.replaceChildren();if(i>=qs.length){let p=document.createElement('p');p.textContent='✓ Гіпотезу опрацьовано. Тепер переглянь доведення.';el.append(p);done(false);return}let [q,opts,ans,exp]=qs[i];let h=document.createElement('h3');h.textContent=(i+1)+' / '+qs.length+'. '+q;el.append(h);let row=document.createElement('div');row.className='owl-controls';let msg=document.createElement('p');msg.setAttribute('role','status');opts.forEach((v,j)=>{let b=document.createElement('button');b.textContent=v;b.onclick=()=>{record(r=>r.attempts=(r.attempts||0)+1);if(j!==ans){msg.textContent=cfg.number==='39'?'Спробуй ще раз. Перечитай запитання й уяви, як сірники можуть бути спільними сторонами.':'Спробуй ще раз. Перечитай запитання та перевір відповідну властивість на моделі.';return}row.querySelectorAll('button').forEach(x=>x.disabled=true);msg.textContent=exp;let next=document.createElement('button');next.className='primary';next.textContent=i===qs.length-1?'Завершити':'Наступне запитання';next.onclick=()=>{i++;render()};el.append(next)};row.append(b)});el.append(row,msg)}
 $('owl-check').onclick=()=>{let val=document.querySelector('input[name="owl-result"]:checked');if(!val){$('owl-feedback').textContent='Обери відповідь.';return}record(r=>{r.attempts=(r.attempts||0)+1;r.trackedAttempts=(r.trackedAttempts||0)+1});answered=true;if(val.value===(cfg.number==='187'?'Банан':cfg.number==='205'?'Так':'Ні')){$('owl-feedback').textContent='Правильно! '+(used?'Перевір логічне обґрунтування.':'Можеш дослідити, чому це так.');if(!used)done(true);else $('owl-feedback').textContent+=' Заверши перевірку гіпотези, щоб зарахувати опрацювання.'}else $('owl-feedback').textContent='Спробуй ще раз або досліди закономірність.'};
 $('owl-research').onclick=()=>{revealResearch();document.querySelector('.owl-research')?.scrollIntoView({block:'start',behavior:'smooth'})};
 $('owl-guide').onclick=()=>{used=true;record(r=>r.hintCount=(r.hintCount||0)+1);$('owl-hypothesis').hidden=false;render();$('owl-hypothesis').scrollIntoView({block:'start',behavior:'smooth'})};
 $('owl-proof').onclick=()=>{used=true;record(r=>r.revealCount=(r.revealCount||0)+1);let s=$('owl-proof-section');s.hidden=false;s.querySelector('details').open=true;s.scrollIntoView({block:'start',behavior:'smooth'})};
 $('owl-repeat').onclick=()=>{replay=true;i=0;used=false;completed=false;answered=false;attemptStart=Date.now();document.querySelectorAll('input[name="owl-result"]').forEach(x=>x.checked=false);$('owl-feedback').textContent='Спробуй розв’язати задачу ще раз.';document.querySelectorAll('.owl-research,.owl-invariant,#owl-hypothesis,#owl-proof-section').forEach(x=>x.hidden=true);if($('btnMatchCorners'))$('btnMatchCorners').hidden=true;$('btnReset')?.click();$('btnSplit88')?.click();$('resetBtn')?.click();$('btnClearRopes')?.click();};
})();
