'use strict';
window.ReportUI=(()=>{
const E=escapeHtml,enc=new TextEncoder(),duration=ms=>Math.floor(ms/3600000)+' год '+Math.floor(ms/60000)%60+' хв '+Math.floor(ms/1000)%60+' с';
const names={proof:'Доведення й логіка',review:'Повторення',preparation:'Підготовка',owl:'Мудра Сова',oral:'Усні',exercises:'Вправи'};
function open(l,s){
 let old=document.getElementById('report-dialog');if(old)old.remove();
 let d=document.createElement('dialog');d.id='report-dialog';d.className='ref-dialog';let profile=readLocal('math-trainer.profile',{});
 d.innerHTML='<form><h2>Зберегти звіт (PDF)</h2><p>Дані зберігаються лише в цьому браузері.</p><label>Ім’я <input name="first" required maxlength="60" value="'+E(profile.first||'')+'"></label><label>Прізвище <input name="last" required maxlength="60" value="'+E(profile.last||'')+'"></label><label>Заклад освіти (необов’язково) <input name="school" maxlength="100" value="'+E(profile.school||'')+'"></label><label>Формат <select name="format"><option value="detail">Детальний звіт</option><option value="short">Стислий звіт</option></select></label><div class="task-buttons"><button type="submit" class="primary">Завантажити PDF</button><button type="button" data-close>Скасувати</button></div><p role="status"></p></form>';
 document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close();d.onclose=()=>d.remove();
 d.querySelector('form').onsubmit=e=>{e.preventDefault();let o=Object.fromEntries(new FormData(e.target));if(!o.first.trim()||!o.last.trim())return;writeLocal('math-trainer.profile',{first:o.first,last:o.last,school:o.school});try{let data=create(l,s,o),url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download='math-trainer-'+l.theory.id.replaceAll('.','-')+'-'+new Date().toISOString().slice(0,10)+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);d.close()}catch(err){d.querySelector('[role=status]').textContent='Не вдалося сформувати звіт. '+err.message}};d.showModal()
}
function create(l,s,o){
 const W=1240,H=1754,M=82,pages=[];let cv,c,y;
 function font(size=30,bold=false){c.font=(bold?'700 ':'')+size+'px Arial, sans-serif';c.fillStyle='#192b3c'}
 function text(t,size=30,bold=false,color='#192b3c'){font(size,bold);c.fillStyle=color;let words=String(t).split(/\s+/),line='';for(let word of words){let next=line?line+' '+word:word;if(c.measureText(next).width>W-2*M&&line){ensure(size+12);font(size,bold);c.fillStyle=color;c.fillText(line,M,y);y+=size+12;line=word}else line=next}ensure(size+12);font(size,bold);c.fillStyle=color;c.fillText(line,M,y);y+=size+12}
 function finish(){font(22);c.fillStyle='#556575';c.fillText('Math Trainer · Локальні дані браузера, не засвідчені сервером',M,H-70);c.fillText('Сторінка '+(pages.length+1),W-235,H-35);pages.push(cv.toDataURL('image/jpeg',.92).split(',')[1])}
 function page(){cv=document.createElement('canvas');cv.width=W;cv.height=H;c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,W,H);y=M}
 function ensure(h){if(y+h>H-120){finish();page();font(24,true);c.fillText('Math Trainer · '+l.theory.title,M,y);y+=46}}
 function gap(n=16){y+=n}
 function bar(level){ensure(86);font(27,true);c.fillText(level.name+'  '+level.done+' / '+level.total+' · '+level.points+' б.',M,y);y+=16;c.fillStyle='#e4e8ee';c.fillRect(M,y,W-2*M,13);c.fillStyle=level.color;c.fillRect(M,y,(W-2*M)*(level.total?level.done/level.total:0),13);y+=44}
 page();text('Math Trainer',48,true,'#243b5c');text('Звіт про результати навчання',40,true);gap();text('Учень: '+o.first+' '+o.last,30,true);if(o.school)text('Заклад: '+o.school);text('Клас: '+Number(l.theory.id.split('.')[0].slice(6))+' · '+l.theory.title);text('Дата: '+new Date().toLocaleString('uk-UA'));gap(22);
 text('Засвоєння теми: '+Math.round(s.percent*10)/10+'%',42,true,'#25704b');text('Обов’язкові бали: '+s.points+' / '+s.max+' · Бонус: +'+s.bonus,31,true);text('Самостійно виконано: '+s.done+' / '+s.total);
 for(let level of s.levels.filter(x=>x.total))bar(level);
 gap();text('Окрема статистика',34,true);for(let [k,v] of Object.entries(s.other))text(names[k]+': '+v.done+' / '+v.total);
 text('Додаткових самостійних варіантів: '+s.extra,30,true);text('Активний час (оцінка): '+duration(s.activeMs));text('Час у відкритому практикумі: '+duration(s.elapsedMs));text('Перевірок: '+s.attempts+' · Підказок: '+s.hints+' · Переглядів розв’язань: '+s.reveals);
 if(o.format==='detail'){gap();text('Результати за завданнями',34,true);for(let x of s.details){ensure(140);text('№ '+x.task.number+' · '+(names[x.task.rubric]||'Вправи')+' · '+x.task.title,27,true);text((x.done?'Виконано':'Не виконано')+' · Нових умов: '+x.generated+' · Додатково: '+x.extra+' · Перевірок: '+x.attempts,24);text('Активно: '+duration(x.activeMs)+' · Загалом: '+duration(x.elapsedMs)+' · Підказок: '+x.hints+' · Розв’язань: '+x.reveals,23);gap(8)}}
 gap();text('Час активної роботи приблизний: читання або обчислення в зошиті можуть не реєструватися. Повторні варіанти не впливають на заліковий бал.',24,false,'#556575');finish();
 // PDF 1.4, self-contained JPEG page images (Unicode rendered by browser fonts).
 let chunks=[],offsets=[0],size=0;const add=v=>{let b=typeof v==='string'?enc.encode(v):v;chunks.push(b);size+=b.length};const obj=(n,start,bytes,end='')=>{offsets[n]=size;add(n+' 0 obj\n'+start);if(bytes)add(bytes);add(end+'\nendobj\n')};
 add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 pages.forEach((p,i)=>{let n=3+i*3,raw=Uint8Array.from(atob(p),v=>v.charCodeAt(0)),stream='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q\n';obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');obj(n+1,'<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+raw.length+' >>\nstream\n',raw,'\nendstream');obj(n+2,'<< /Length '+enc.encode(stream).length+' >>\nstream\n'+stream+'endstream')});
 let xref=size;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');return new Blob(chunks,{type:'application/pdf'})
}
return {open,create};
})();
