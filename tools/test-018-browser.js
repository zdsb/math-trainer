'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const host=process.env.TEST_URL||'http://127.0.0.1:8765/';
 await page.goto(host+'#course/6/mathematics/t009');await page.locator('.pizza-compare').waitFor();
 assert.equal(await page.locator('.pizza-compare path').count(),10);await page.locator('[data-nm=pizza-toggle]').click();assert.equal(await page.locator('.pizza-compare path').count(),24);
 await page.goto(host+'#practice/6/mathematics/t009/t009-oral-001-01');await page.locator('.batch-grid').waitFor();assert.equal(await page.locator('.batch-row').count(),4);
 assert.equal(await page.locator('.batch-row input').count(),8);
 const task=()=>page.evaluate(()=>{let l=LEARNING_DATA.lessons['grade-06.mathematics.t009'],state=JSON.parse(localStorage.getItem('math-trainer.practice.'+l.theory.id)),c=TaskEngine.units(l).find(c=>c.id===state.selected);return TaskEngine.generate(c,state.items[c.id].seed)});
 let t=await task();await page.locator('.batch-row input').first().fill('abc');await page.locator('#answer-form button[type=submit]').click();assert((await page.locator('#task-feedback').textContent()).includes('формат'));
 for(let i=0;i<t.answer.length;i++)await page.locator('.batch-row input').nth(i).fill(String(t.answer[i]));
 await page.locator('#answer-form button[type=submit]').click();assert((await page.locator('#task-feedback').textContent()).includes('Правильно'));
 await page.locator('[data-action=hint]').click();await page.locator('[data-action=new]').click();let next=await task();assert.notDeepEqual(t.batchRows.map(r=>r.display),next.batchRows.map(r=>r.display));assert.deepEqual(await page.locator('.batch-row input').evaluateAll(es=>es.map(e=>e.value)),Array(8).fill(''));
 await page.goto(host+'#practice/6/mathematics/t009/t009-preparation-261-05');await page.locator('.batch-grid').waitFor();assert.equal(await page.locator('.batch-row').count(),8);
 await page.screenshot({path:'/tmp/batch018-desktop.png'});
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(150);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile overflow');
 await page.goto(host+'#practice/6/mathematics/t009/t009-exercises-242-01');await page.locator('[data-ranking]').waitFor();let old=await task();await page.locator('[data-action=new]').click();assert.notEqual((await task()).prompt,old.prompt);
 assert.deepEqual(errors,[]);console.log('018 browser: pizza, old links, grouped answers, validation, hints/reset, 261 mobile, 242 alternatives');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
