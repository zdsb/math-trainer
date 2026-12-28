'use strict';
// Requires Chromium + Playwright. Real geometric checks, independent of the generator.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright'),{ctx}=require('./runtime.cjs')();
(async()=>{let browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage();const examples=['2/5 + 2/5 + 2/5 = 6/5','2/5 · 3 = 6/5 = 1 1/5','(5 · 8)/(12 · 15) = (5 · 4 · 2)/(4 · 3 · 5 · 3) = 2/9','(2/3 + 1/6) · [c1]3/5[/c] = 2/3 · [c1]3/5[/c] + 1/6 · [c1]3/5[/c] = 1/2'];
 const css=fs.readFileSync('assets/css/lesson.css','utf8');for(let width of [320,390,768,1366]){await page.setViewportSize({width,height:900});await page.setContent('<html><head><style>'+css+'\nbody{font:24px Arial;margin:8px}</style></head><body><div class="math-chain">'+examples.map(s=>'<span>'+ctx.Learning.mathChain(s)+'</span>').join('')+'</div></body></html>');
 const rows=await page.locator('.math-equation').evaluateAll(es=>es.map(e=>({terms:[...e.children].map(t=>({top:t.getBoundingClientRect().top,bottom:t.getBoundingClientRect().bottom,bars:[...t.querySelectorAll('.math-frac>span:first-child')].map(x=>x.getBoundingClientRect().bottom)})),width:e.getBoundingClientRect().width,scroll:e.scrollWidth})));
 for(let [i,r] of rows.entries()){assert(r.scroll<=r.width+2,`${width}: expression ${i} overflow`);for(let a of r.terms)for(let b of r.terms){if(Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2)<3&&a.bars.length&&b.bars.length&&Math.max(...a.bars)-Math.min(...a.bars)<3&&Math.max(...b.bars)-Math.min(...b.bars)<3){assert(Math.abs(a.bars[0]-b.bars[0])<=3,`${width}: fraction bars misaligned in expression ${i}`)}}}
 }console.log('Fraction bars aligned and no horizontal overflow at 320, 390, 768, 1366 px.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
