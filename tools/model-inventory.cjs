'use strict';
// Rebuild usage counts without overwriting editorial decisions.
const fs=require('fs'),{ctx,lessons,T}=require('./runtime.cjs')(),path='tools/model-registry.json';
const prior=fs.existsSync(path)?JSON.parse(fs.readFileSync(path,'utf8')):{};
const dependencies=require('./model-dependencies.json');
const models=ctx.LEARNING_DATA.models.map(m=>{
 const old=prior.models?.find(x=>x.id===m.id);
 if(!dependencies[m.id])throw Error(m.id);
 const contextual=lessons.flatMap(l=>l.theory.sections.flatMap(s=>s.blocks.flatMap(b=>{
  const anchors=l.theory.sections.flatMap(section=>section.blocks);
  return [...(b.explore||[]).filter(x=>x.id===m.id).map(x=>({type:'library',context:x.context})),...(b.modelLinks||[]).filter(x=>anchors.find(a=>a.id===x.target)?.modelId===m.id).map(x=>({type:'lesson',context:x.params}))].map(x=>({lesson:l.theory.id,anchor:b.anchor,...x}));
 })));
 return {dependencies:dependencies[m.id],id:m.id,aliases:m.aliases||[],contextual,title:m.title,group:m.group,capability:m.functionality,uses:m.uses,examples:m.examples||[],tasks:m.tasks||[],
 status:(m.key==="divisor-model"||m.kind==="reviewed")?"integrated-awaiting-browser-review":old?.status||(m.kind==='relations'?'integrated-awaiting-browser-review':'registered-awaiting-modernization'),
 checks:old?.checks||[],notes:old?.notes||[]}
});
const kinds={},missing=[],lessonsWithSchemes=[],tasks={};
for(const l of lessons){
 for(const b of l.theory.sections.flatMap(s=>s.blocks)){
  if(b.kind==='table'||b.type==='storyExample'||b.type==='applicationExample'||b.kind==='figure')lessonsWithSchemes.push({lesson:l.theory.id,anchor:b.anchor,kind:b.diagram?.kind||b.diagram||b.kind||b.id||b.type,source:b.figureSource||undefined})
 }
 for(const c of l.tasks){
  const types=new Set();
  for(const seed of [0,1,1234,2147483647]){
   const t=T.generate(c,seed);
   const key=t.quantitySpec?'relations.sum-difference':t.storyModel?.kind||t.storyRelation?.kind||(t.motion?'motion.'+t.motion.kind:t.storyBars?'storyBars':t.storyGroups?'storyGroups':t.workDiagram?'workDiagram':t.diagram?'angles':t.areaGrid?'areaGrid':t.triangleGrid?'triangleGrid':t.ray?'ray':t.owlGrid?'owlGrid':null);
   if(key)types.add(key)
  }
  if(!types.size&&c.categories?.includes('story'))missing.push(c.id);
  for(const type of types)(kinds[type]??=[]).push(c.id);
  if(types.size)tasks[c.id]=[...types]
 }
}
const specials={reference:['squares','cubes','primes','division','units','coprime-method','story-models'],interactive:['interactive/geometry/rhombus.html','interactive/numbers/digit-trick.html',...ctx.LEARNING_DATA.owls.map(o=>o.url)]};
const output={version:ctx.MathTrainerSettings.buildVersion,models,schemesByKind:kinds,theorySchemes:lessonsWithSchemes,otherInteractivePages:specials,storiesWithoutDetectedScheme:missing,
 reviewOrder:models.filter(m=>m.dependencies.order).sort((a,b)=>a.dependencies.order-b.dependencies.order).map(m=>m.id),
 next:['Review registered course models one at a time','Unify the remaining approved prototypes','Match both Grade 6 volumes to the registry','Develop missing models']};
fs.writeFileSync(path,JSON.stringify(output,null,2)+'\n');
console.log(models.length,'registered models,',Object.keys(tasks).length,'task entries with detected graphics,',missing.length,'stories for manual inspection');
