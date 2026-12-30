'use strict';
window.ModelUI=Object.freeze({
 palette:Object.freeze(['#4abb9e','#bb91e1','#e8bd68','#80aaf2','#ef8393','#a8cf65','#c7d0d9']),
 strip:(D,z)=>'<div class="fraction-strip" style="grid-template-columns:repeat('+D+',1fr)">'+Array.from({length:D},(_,j)=>'<i class="'+(j<z?'filled':'')+'"></i>').join('')+'</div>',
 natural(input,min=1,max){
  input.type='number'; input.step='1'; input.min=min;
  if(max!=null)input.max=max;
  input.inputMode='numeric';
 }
});

(function(){
 const selector='.number-model input[inputmode=numeric],input.answer-input[inputmode=numeric],input[data-natural]';
 function enhance(node){
  if(node.nodeType!==1)return;
  const inputs=node.matches(selector)?[node]:node.querySelectorAll(selector);
  for(const input of inputs)if(input.type==='text')ModelUI.natural(input,input.closest('.number-model')&&!input.closest('[data-number-model=fractionOf],[data-number-model=fractionMultiply]')||/знаменник/i.test(input.getAttribute('aria-label')||'')?1:0);
 }
 if(typeof MutationObserver!=="undefined")new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(enhance))).observe(document.getElementById('content'),{childList:true,subtree:true});
})();
