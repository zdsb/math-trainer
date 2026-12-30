'use strict';
// node tools/quality-gate.cjs --audit /tmp/quality-audit.json
// node tools/quality-gate.cjs --task TASK_ID --audit /tmp/task-review.json
// node tools/quality-gate.cjs --release --previous PATH (run after build-data.py)
// Full audit is opt-in. Normal release checks changed, new and explicitly affected tasks.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const {ctx,lessons,T}=require('./runtime.cjs')();
const policy=require('./quality-policy.json'),ledger=require('./quality-reviews.json'),targets=require('./quality-targets.json').tasks;
const args=process.argv.slice(2),release=args.includes('--release'),audit=args.indexOf('--audit');
const ids=Object.keys(policy.checks),files=['assets/js/model-ui.js','assets/js/divisors.js','assets/js/model-library.js','assets/js/task-profiles.js','assets/js/sum-difference.js','reference/models.json','assets/js/engine/number-theory.js','assets/js/engine/tasks.js','assets/js/lesson.js','assets/js/story-models.js','assets/js/results.js','assets/js/number-models.js','assets/js/control-test.js','assets/js/progress.js','assets/js/report.js','assets/css/lesson.css','assets/css/site.css'];
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const digestFile=f=>hash(fs.readFileSync(f));
const shared=files.map(f=>[f,digestFile(f)]);
const seeds=[0,1,2,0x7fffffff,0x80000000,0xfffffffe,0xffffffff,...Array.from({length:48},(_,i)=>Math.imul(i+1,2654435761)>>>0)];
const fail=(errors,rule,detail,seed)=>errors.push({rule,detail,...(seed===undefined?{}:{seed})});
const numberCompare=(a,b)=>{let [x,y]=a.split('/').map(BigInt),[u,v]=b.split('/').map(BigInt);return x*v<y*u?-1:x*v>y*u?1:0};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const rules=[
 {id:'REG-MONEY-CENTS',applies:(l,c)=>!c.members&&c.generator==='multiplyBook'&&[330,331,352].includes(c.sourceNumber),check(t){
  for(const m of t.prompt.matchAll(/(\d+(?: \d+\/\d+|\/\d+)?) грн/gu)){const den=Number(m[1].split('/')[1]||1);if(100%den)throw Error('Грошова величина не виражається точно в копійках')}
  if(100%Number(t.answer.at(-1)))throw Error('Результат грошової задачі не виражається точно в копійках')
 }},
 {id:'REG-FRACTION-POWER',applies:(l,c)=>!c.members&&c.generator==='multiplyBook'&&[334,335].includes(c.sourceNumber),check(t){
  const m=t.prompt.match(/\(([^)]+)\)\^(\d+)/u);if(!m)throw Error('Основа і показник не розпізнані');const words=m[1].split(' '),f=words.at(-1).split('/').map(Number),a=(words.length===2?Number(words[0])*f[1]:0)+f[0],b=f[1],k=+m[2];if(t.answer[0]*b**k!==t.answer[1]*a**k)throw Error('Помилка степеня');if(!t.steps.some(s=>s.math.includes(Array(k).fill(a).join(' · '))&&s.math.includes(Array(k).fill(b).join(' · '))))throw Error('Пропущено добутки чисельників і знаменників')
 }},
 {id:'REG-COEFFICIENT-LAYOUT',applies:(l,c)=>!c.members&&c.generator==='multiplyBook'&&[347,348].includes(c.sourceNumber),check(t){
  if(/\d+\/\d+[a-z]/u.test(t.prompt))throw Error('Буква має бути записана окремо від числового знаменника')
 }},

 {id:'REG-BATCH',applies:(l,c)=>!!c.members,check(t,c){
   if(t.batchRows.length!==c.members.length||c.members.some(m=>m.rubric!==c.rubric||m.level!==c.level||m.work!==c.work||m.sourceNumber!==c.sourceNumber))throw Error('Невідповідність складу групи');
   const keys=t.batchRows.map((r,i)=>T.conditionKey(c.members[i],r.task));
   if(new Set(keys).size!==keys.length)throw Error('Повтор умов усередині групи');
   const raw=T.correctSample(t),partial=raw.map((v,i)=>i<t.batchRows[0].length?v:'');
   if(T.analyze(t,partial).credit!==1/t.batchRows.length||T.check(t,partial))throw Error('Некоректне часткове оцінювання');
   if(T.validate(t,partial,true))throw Error('Неповна відповідь не допускається в тесті');
   if(c.batchPlan.pattern&&t.batchRows.some(r=>r.display===r.task.prompt))throw Error('Не вдалось виділити дані рядка');
   if(t.steps.at(-1).label!=='Інші пункти')throw Error('Немає вказівки для решти пунктів');
   if(!ctx.Learning.answerControls(t,{draft:raw}).includes('batch-grid'))throw Error('Немає компактного блоку відповідей');
 }},

 {id:'REG-DISTINCT-GCD-LCM',applies:(l,c)=>!c.members&&['gcdBook','lcmBook'].includes(c.generator),check(t){
   const m=t.prompt.match(/^Знайди (НСД|НСК) чисел ([0-9, ]+)\./u);
   if(m&&t.type==='number'){
    const nums=m[2].split(/,\s*/).map(Number);
    if(nums.length>1){
     if(nums.some(n=>!Number.isSafeInteger(n)||n<=0)||new Set(nums).size!==nums.length)throw Error('Однакові або недопустимі числа для НСД/НСК');
     const expected=nums.reduce((a,b)=>m[1]==='НСД'?gcd(a,b):a/gcd(a,b)*b);
     if(Number(t.answer)!==expected)throw Error('НСД/НСК не збігається з незалежним обчисленням')
    }
   }
   const candy=t.prompt.match(/розкласти порівну по (\d+) або по (\d+) штук/u);
   if(candy&&Number(candy[1])===Number(candy[2]))throw Error('Однакова кількість цукерок в обох способах розкладання');
   if(t.steps.some(s=>/^\s*(\d+)\s*=\s*\1\s*$/u.test(s.math||'')))throw Error('Тавтологічна числова рівність у розв’язанні');
 }},
 {id:'REG-018-242',applies:(l,c)=>!c.members&&l.theory.id.endsWith('.t009')&&Number(c.sourceNumber)===242, check(t,c,state){
   if(t.fixed)throw Error('Фіксована умова замість генератора');
   const fs=t.ordering?.map(x=>x.label);
   if(!fs||fs.length!==4)throw Error('Потрібні чотири дроби для упорядкування');
   if(fs.some((f,i)=>!/^\d+\/\d+$/.test(f)||BigInt(f.split('/')[1])<=0n||fs.slice(0,i).some(g=>numberCompare(f,g)===0)))throw Error('Некоректні або рівні дроби');
   if(fs.every((f,i)=>!i||numberCompare(fs[i-1],f)<0))throw Error('Дроби вже упорядковані');
   const expected=[...fs].sort(numberCompare);
   if(JSON.stringify(expected)!==JSON.stringify(Array.from(t.answer,String)))throw Error('Неправильний порядок дробів');
 }, finish(s){if(s.keys.size<3)throw Error('Менше трьох різних умов у вибірці')}},
 {id:'REG-018-ORAL-1',applies:(l,c)=>!c.members&&l.theory.id.endsWith('.t009')&&c.rubric==='oral'&&Number(c.sourceNumber)===1,check(t){
   const m=t.prompt.match(/Увесь шлях займає (\d+) хв.*?за (\d+) хв/u);
   if(!m)throw Error('Не вдалося визначити загальний час і час руху');
   const total=Number(m[1]),part=Number(m[2]);
   if(total<=0||part<=0||part>total)throw Error('Некоректні тривалості');
   const k=gcd(total,part);
   if(JSON.stringify(Array.from(t.answer,Number))!==JSON.stringify([part/k,total/k]))throw Error('Незалежний розрахунок частини шляху не збігається');
   const hints=t.hints||[];
   if(hints.length<3||!/(хвилину|одну хв)/iu.test(hints[0])||!/(шлях|частин)/iu.test(hints[1])||!/(час|хвилин)/iu.test(hints[1])||!/скороч|скорот/iu.test(hints.at(-1)))throw Error('Пропущений перехід від шляху за хвилину до частини шляху за заданий час')
 }}
];
const selected=args.filter((v,i)=>i>0&&args[i-1]==='--task'),previous=args.indexOf('--previous'),init=args.includes('--init-017-baseline');
const configs=l=>[...l.tasks,...T.units(l).filter(c=>c.members)];
if(selected.some(id=>!lessons.some(l=>configs(l).some(c=>c.id===id))))throw Error('Unknown task ID');
if(init&&fs.existsSync('tools/quality-017-baseline.json'))throw Error('017 baseline already exists');
if(init&&ctx.MathTrainerSettings.buildVersion!=='017')throw Error('Initial baseline is for published 017 only');
if(release&&!selected.length&&previous<0)throw Error('Specify the previous unpacked release');
const baselineFile=previous>=0&&fs.existsSync(path.join(args[previous+1],'tools/quality-state.json'))?path.join(args[previous+1],'tools/quality-state.json'):'tools/quality-017-baseline.json';
const baseline=init?{tasks:{}}:JSON.parse(fs.readFileSync(baselineFile,'utf8'));
const tasks=[],next={schema:2,tasks:{}};
let variants=0,skipped=0;
for(const l of lessons)for(const c of configs(l)){
 if(selected.length&&!selected.includes(c.id))continue;
 const prior=baseline.tasks[c.id];
 const module='assets/js/engine/'+c.generator.toLowerCase()+'.js';
 const deps=[...shared,...(fs.existsSync(module)?[[module,digestFile(module)]]:[])];
 const owl=ctx.LEARNING_DATA.owls.find(x=>x.id===c.id);
 const owlContent=owl?[owl.url,digestFile(owl.url)]:null;
 if(owl)for(const f of [owl.url,'assets/js/wise-owl.js','assets/css/wise-owl.css'])deps.push([f,digestFile(f)]);
 if(c.generator==='compareBook')deps.push(['assets/js/engine/reducebook.js',digestFile('assets/js/engine/reducebook.js')]);
 const ruleSet=rules.filter(r=>r.applies(l,c));
 const activeRuleIds=ruleSet.map(r=>r.id);
 const policyFlags=Object.fromEntries(Object.entries(ctx.LEARNING_DATA.policy).filter(([,a])=>Array.isArray(a)).map(([k,a])=>[k,a.includes(c.id)]));
 const source=hash(JSON.stringify({c,deps,policyFlags,activeRuleIds,policy,checks:ruleSet.map(r=>[r.id,String(r.check),String(r.finish)])}));
 const explicitlyAffected=!!targets[c.id]&&prior?.target!==targets[c.id];
 if(release&&!selected.length&&prior?.source===source&&!explicitlyAffected){
  next.tasks[c.id]=prior;skipped++;continue
 }
 const failures=[],keys=new Set(),samples=[];
 if(!c.categories?.length||!['class','home','oral'].includes(c.work)||!['oral','exercises','review','preparation','owl','application'].includes(c.rubric))fail(failures,'REG-METADATA','Неповні метадані завдання');
 if(c.rubric==='oral'&&c.work!=='oral')fail(failures,'REG-WORK','Усне завдання має неправильний вид роботи');
 const state={keys};
 for(const seed of seeds){
  try{
   const t=T.generate(c,seed),sample=T.correctSample(t);
   variants++;
   if(typeof t.prompt!=='string'||!t.prompt.trim()||!Array.isArray(t.steps)||!t.steps.length)fail(failures,'structure','Порожня умова або розв’язання',seed);
   if(JSON.stringify(t)!==JSON.stringify(T.generate(c,seed)))fail(failures,'determinism','Невідтворювана генерація',seed);
   if(!T.check(t,sample))fail(failures,'answer','Контрольна відповідь відхилена',seed);
   if(/undefined|NaN|Infinity/.test(t.prompt+JSON.stringify(t.steps)))fail(failures,'structure','Некоректне значення',seed);
   if((t.hints||[]).some(x=>typeof x!=='string'||!x.trim()))fail(failures,'hints','Порожня підказка',seed);
   if(t.type==='set'&&Array.isArray(t.answer)&&t.answer.length>6)fail(failures,'answer','Більше 6 чисел для ручного введення',seed);
   if(/<span>[^<]+\?<\/span>/.test(ctx.Learning.math(t.prompt)))fail(failures,'presentation','Знак питання всередині дробу',seed);
   for(const v of t.batchRows?t.batchRows.map(r=>r.task):[t]){if(v.autoSet){let correct=v.answer.length,wrong=v.options.length-correct;if(wrong<correct||new Set(v.options).size!==v.options.length||v.answer.some(a=>!v.options.includes(a)))fail(failures,'REG-SET-BALANCE','Некоректний баланс або склад варіантів',seed)}if(v.type==='set'&&v.answer.length>6)fail(failures,'REG-SET-LIMIT','Забагато елементів для ручного введення',seed);if(!c.members&&['filter10','classifySet','reviewMultiple'].includes(c.parameters.mode)&&v.type==='select'&&v.options.length<2*v.answer.length)fail(failures,'REG-SET-BALANCE','Недостатньо хибних варіантів у згенерованому списку',seed)}
   if(t.batchRows?.some(r=>r.task.autoSet)&&t.batchRows.every(r=>r.task.autoSet||r.task.type==='set')&&!t.batchRows.every(r=>r.task.autoSet))fail(failures,'REG-BATCH-SET','Неоднорідний спосіб відповіді',seed);
   keys.add(T.conditionKey(c,t));samples.push(hash(JSON.stringify(t)));
   for(const r of ruleSet)try{r.check(t,c,state)}catch(e){fail(failures,r.id,e.message,seed)}
  }catch(e){fail(failures,'generation',e.message,seed)}
 }
 for(const r of ruleSet)if(r.finish)try{r.finish(state)}catch(e){fail(failures,r.id,e.message)}
 // A source change triggers automatic checks. Content-identical outputs retain
 // the existing editorial review; known affected cases are explicitly targeted.
 const fingerprint=hash(JSON.stringify({c,policyVersion:policy.version,owlContent,policyFlags,seeds,samples}));
 const record=ledger.tasks[c.id];
 const reviewed=ledger.policyVersion===policy.version&&record?.fingerprint===fingerprint&&ids.every(k=>record.checks?.[k]===true&&typeof record.evidence?.[k]==='string'&&record.evidence[k].trim())&&(!explicitlyAffected||record.target===targets[c.id]);
 const carry=!selected.length&&prior?.fingerprint===fingerprint&&!explicitlyAffected&&(prior.status==='approved'||prior.status==='legacy');
 const compact=[...new Map(failures.map(f=>[f.rule+'|'+f.detail,f])).values()];
 const status=compact.length?'failed':reviewed?'approved':carry?prior.status:'needs-review';
 tasks.push({id:c.id,topic:l.theory.id,number:c.number,fingerprint,variants:seeds.length,distinctConditions:keys.size,automaticFailures:compact,reviewed:!!reviewed,status});
 next.tasks[c.id]={source,fingerprint,status:init?'legacy':status,...(!init&&targets[c.id]?{target:targets[c.id]}:{})};

}
const report={policyVersion:policy.version,counts:{tasks:tasks.length,unchangedSkipped:skipped,variants,failed:tasks.filter(t=>t.status==='failed').length,needsReview:tasks.filter(t=>t.status==='needs-review').length,approved:tasks.filter(t=>t.status==='approved').length,legacy:tasks.filter(t=>t.status==='legacy').length},tasks};
if(audit>=0){if(!args[audit+1])throw Error('Specify report path');fs.writeFileSync(args[audit+1],JSON.stringify(report,null,2)+'\n')}
console.log(JSON.stringify(report.counts));
for(const t of tasks.filter(t=>t.automaticFailures.length))console.log(t.topic,t.number,JSON.stringify(t.automaticFailures));
if(init)fs.writeFileSync('tools/quality-017-baseline.json',JSON.stringify(next,null,2)+'\n',{flag:'wx'});
if(release){
 if(tasks.some(t=>!['approved','legacy'].includes(t.status))){console.error('Release blocked: changed or targeted tasks failed or need review. See --audit report.');process.exitCode=1}
 else if(!selected.length)fs.writeFileSync('tools/quality-state.json',JSON.stringify(next,null,2)+'\n');
}

