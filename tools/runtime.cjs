const fs=require('node:fs'),vm=require('node:vm');
module.exports=function runtime(){
 const storage=new Map(),events={},ctx=vm.createContext({console,clearTimeout,setTimeout,URLSearchParams,location:{hash:'#home',pathname:'/index.html'},document:{addEventListener(k,f){(events[k]??=[]).push(f)},getElementById(){return null}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
 ctx.window=ctx;
 for(const f of ['assets/js/settings.js','assets/js/core.js','assets/data/curriculum.js','assets/data/lesson-data.js',...require('./chapter-files.cjs'),'assets/js/fraction-graphics.js','assets/js/engine/number-theory.js',...require('./modules.cjs'),'assets/js/engine/tasks.js','assets/js/results.js','assets/js/progress.js','assets/js/reference.js','assets/js/model-ui.js','assets/js/number-models.js','assets/js/story-models.js','assets/js/model-library.js','assets/js/task-profiles.js','assets/js/sum-difference.js','assets/js/lesson.js','assets/js/control-test.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
 return {ctx,storage,events,lessons:Object.values(ctx.LEARNING_DATA.lessons),T:ctx.TaskEngine}
}
