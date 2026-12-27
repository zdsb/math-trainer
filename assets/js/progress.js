'use strict';
window.ProgressEngine=(()=>{
 const settings=window.MathTrainerSettings.scoring;
 const key=l=>'math-trainer.practice.'+l.theory.id;
 const read=l=>{let d=readLocal(key(l),{});return d&&typeof d==='object'?d:{}};
 const category=t=>t.rubric==='owl'?'owl':t.parameters?.guided||['proof','sumGiven','sumNeither','digitPuzzle','owl'].includes(t.parameters?.mode)?(t.rubric==='owl'?'owl':'proof'):['review','preparation'].includes(t.rubric)?t.rubric:'score';
 const done=r=>!!(r?.solved||r?.guidedDone);
 const required=t=>category(t)==='score'&&!!settings[t.level]?.required;
 function groupRecord(c,items){
  if(items[c.id])return items[c.id];if(!c.members)return {};
  let rs=c.members.map(m=>items[m.id]||{});if(!rs.some(r=>Object.keys(r).length))return {};
  let all=rs.every(done),out={solved:all?1+Math.min(...rs.map(r=>Math.max(0,(r.solved||0)-1))):0,bestScore:rs.reduce((sum,r)=>sum+(done(r)?1:r.bestScore||0),0)/rs.length};
  for(let k of ['generated','guideRepeats','activeMs','elapsedMs','attempts','hintCount','revealCount','trackedAttempts','correctChecks','firstTry'])out[k]=rs.reduce((a,r)=>a+(Number(r[k])||0),0);return out;
 }
 function summarize(l,items=read(l).items||{}){
  const levels=Object.entries(settings).map(([id,conf])=>({id,...conf,total:0,done:0,points:0,max:0,extra:0}));
  let s={levels,done:0,total:0,points:0,max:0,bonus:0,bonusMax:0,attempts:0,correct:0,trackedAttempts:0,firstTry:0,hints:0,reveals:0,remaining:[],bonusRemaining:[],other:{proof:{total:0,done:0},review:{total:0,done:0},preparation:{total:0,done:0},owl:{total:0,done:0}},extra:0,guideRepeats:0,activeMs:0,elapsedMs:0,details:[]};
  for(let task of TaskEngine.units(l)){let level=levels.find(x=>x.id===task.level)||levels[1],r=groupRecord(task,items),cat=category(task),done=ProgressEngine.done(r),extra=Math.max(0,(r.solved||0)-1);
   s.details.push({task,done,category:cat,extra,generated:r.generated||0,guideRepeats:r.guideRepeats||0,activeMs:r.activeMs||0,elapsedMs:r.elapsedMs||0,attempts:r.attempts||0,hints:r.hintCount||0,reveals:r.revealCount||0});
   s.extra+=extra;s.guideRepeats+=r.guideRepeats||0;s.activeMs+=r.activeMs||0;s.elapsedMs+=r.elapsedMs||0;
   if(cat!=='score'){s.other[cat].total++;if(done)s.other[cat].done++}else{
   let credit=done?1:Math.max(0,Math.min(1,r.bestScore||0));s.total++;level.total++;level.max+=level.weight;level.extra+=extra;level.points+=level.weight*credit;if(done){s.done++;level.done++;}else (level.required?s.remaining:s.bonusRemaining).push(task);
   if(level.required){s.max+=level.weight;s.points+=level.weight*credit;}else{s.bonusMax+=level.weight;s.bonus+=level.weight*credit;}}
   s.attempts+=Number(r.attempts)||0;s.correct+=Number(r.correctChecks)||0;s.trackedAttempts+=Number(r.trackedAttempts)||0;s.firstTry+=Number(r.firstTry)||0;s.hints+=Number(r.hintCount)||0;s.reveals+=Number(r.revealCount)||0;
  }
  s.percent=s.max?100*s.points/s.max:0;for(let x of [...s.levels,s]){x.points=Math.round(x.points*100)/100;if(x.bonus!=null)x.bonus=Math.round(x.bonus*100)/100}return s;
 }
 return {key,done,read,groupRecord,summarize,category,required};
})();
