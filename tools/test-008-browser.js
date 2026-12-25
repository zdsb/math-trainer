'use strict';
// Run with a static server serving the repository root, e.g. python -m http.server 8765.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const host=process.env.TEST_URL||'http://127.0.0.1:8765/';
 await page.goto(host+'#reference/squares');await page.locator('#power-input').waitFor();
 assert.equal(await page.locator('[data-build-version]').textContent(),'Версія '+await page.evaluate(()=>MathTrainerSettings.buildVersion));
 for(const [id,p] of [['squares',2],['cubes',3]]){
  await page.goto(host+'#reference/'+id);await page.locator('#power-input').waitFor();
  assert.equal(await page.locator('#power-range').textContent(),'1 – 10');
  assert.equal(await page.locator('.power-table tr').count(),2);
  await page.locator('[data-power-nav=next]').click();assert.equal(await page.locator('#power-range').textContent(),'11 – 20');
  await page.locator('[data-power-number="12"]').first().click();assert.equal(await page.locator('#power-input').inputValue(),'12');
  assert((await page.locator('#power-result').textContent()).includes(String(12**p)));
  await page.locator('#power-input').fill('123');assert.equal(await page.locator('#power-range').textContent(),'121 – 130');
  await page.locator('#power-input').fill('-0,5');assert((await page.locator('#power-result').textContent()).includes(p===2?'0,25':'−0,125'));
  await page.locator('#power-input').fill('1/3');assert.equal(await page.locator('#power-result .math-frac').count(),p+2);
  await page.locator('[data-power-nav=home]').click();assert.equal(await page.locator('#power-range').textContent(),'1 – 10');
  assert(await page.locator('[data-power-nav=prev]').isDisabled());
 }
 await page.goto(host+'#reference/primes');await page.locator('#prime-output .twin-prime').first().waitFor();
 const twins=await page.locator('#prime-output .twin-prime').allTextContents();assert(twins.includes('3')&&twins.includes('5')&&twins.includes('7')&&!twins.includes('2'));
 await page.locator('[data-ref-control=primes]').selectOption('1000');assert.equal(await page.locator('#prime-output .number-chips span').count(),1000);
 await page.locator('[data-ref-control=prime-mode]').check();assert.equal(await page.locator('#prime-output .number-chips span').count(),168);
 await page.goto(host+'#reference');await page.locator('.ref-topics').waitFor();await page.locator('[data-ref-search]').fill('Математичні таблиці');assert.equal(await page.locator('.reference-card:visible').count(),3);
 await page.goto(host+'interactive/geometry/rhombus.html#formulas');await page.locator('.formula-card').first().waitFor();
 assert.equal(await page.locator('.formula-card').count(),6);
 let boxes=await page.locator('.formula-card').evaluateAll(els=>els.map(e=>({x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth})));assert(boxes.every(b=>b.x===boxes[0].x&&b.w===boxes[0].w));assert(boxes.every((b,i)=>i===0||b.y>boxes[i-1].y));
 for(let i=0;i<12;i++){
  await page.locator('#calc-mode').selectOption(String(i));
  const t=await page.evaluate(()=>formulaExercise);
  assert(t.answer>0&&Number.isInteger(t.answer));
  await page.locator('#calc-task-answer').fill(String(t.answer+1));await page.locator('#calc-task-form button[type=submit]').click();assert(await page.locator('#calc-task-feedback.bad').count());
  await page.locator('#calc-task-answer').fill(String(t.answer));await page.locator('#calc-task-form button[type=submit]').click();assert(await page.locator('#calc-task-feedback.good').count());
  await page.locator('#calc-task-hint').click();assert.equal(await page.locator('#calc-task-hint').textContent(),'Підказка 2');
  await page.locator('#calc-task-hint').click();assert(await page.locator('#calc-task-hint').isDisabled());
  await page.locator('#calc-task-solution').click();assert(await page.locator('.formula-solve-step').count()>=3);
  await page.locator('#calc-task-new').click();assert.equal(await page.locator('#calc-task-answer').inputValue(),'');
  const test=await page.evaluate(i=>{for(let j=0;j<300;j++){let t=formulaExerciseFor(i),m=modes[i],v=t.values;if(m.valid&&!m.valid(v))return false;let expected=[()=>4*v[0],()=>v[0]/4,()=>v[0]*v[1],()=>v[0]/v[1],()=>v[0]/v[1],()=>v[0]*v[1]/2,()=>2*v[0]/v[1],()=>180-v[0],()=>v[0]/2,()=>2*v[0],()=>v[0]/2,()=>2*v[0]][i]();if(t.answer!==expected)return false}return true},i);assert(test);
 }
 await page.screenshot({path:'/tmp/rhombus008.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.locator('#calc-task-new').click();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile overflow in rhombus');
 await page.goto(host+'#reference/cubes');await page.locator('#power-input').waitFor();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile overflow in cubes');
 assert.deepEqual(errors,[]);await browser.close();console.log('008 browser: version, catalog, squares/cubes, prime twins, all twelve rhombus modes, mobile widths; 3600 generated formula tasks passed.');
})().catch(e=>{console.error(e);process.exit(1)});
