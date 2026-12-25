'use strict';
window.ProgressEngine=(()=>{
 const settings=window.MathTrainerSettings.scoring;
 const key=l=>'math-trainer.practice.'+l.theory.id;
 const read=l=>{let d=readLocal(key(l),{});return d&&typeof d==='object'?d:{}};
 function summarize(l,items=read(l).items||{}){
  const levels=Object.entries(settings).map(([id,conf])=>({id,...conf,total:0,done:0,points:0,max:0}));
  let s={levels,done:0,total:l.tasks.length,points:0,max:0,bonus:0,bonusMax:0,attempts:0,correct:0,trackedAttempts:0,firstTry:0,hints:0,reveals:0,remaining:[],bonusRemaining:[]};
  for(let task of l.tasks){let level=levels.find(x=>x.id===task.level)||levels[1],r=items[task.id]||{},done=Number(r.solved)>0;
   level.total++;level.max+=level.weight; if(done){s.done++;level.done++;level.points+=level.weight}else (level.required?s.remaining:s.bonusRemaining).push(task);
   s.attempts+=Number(r.attempts)||0;s.correct+=Number(r.correctChecks)||0;s.trackedAttempts+=Number(r.trackedAttempts)||0;s.firstTry+=Number(r.firstTry)||0;s.hints+=Number(r.hintCount)||0;s.reveals+=Number(r.revealCount)||0;
   if(level.required){s.max+=level.weight;if(done)s.points+=level.weight;}else{s.bonusMax+=level.weight;if(done)s.bonus+=level.weight;}
  }
  s.percent=s.max?100*s.points/s.max:0;return s;
 }
 return {key,read,summarize};
})();
