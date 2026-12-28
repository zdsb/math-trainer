'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{ctx,lessons}=require('./runtime.cjs')(),L=ctx.Learning;
const examples=['2/5 + 2/5 + 2/5 = 6/5','2/5 · 3 = 6/5 = 1 1/5','(5 · 8)/(12 · 15) = (5 · 4 · 2)/(4 · 3 · 5 · 3) = 2/9','(2/3 + 1/6) · [c1]3/5[/c] = 2/3 · [c1]3/5[/c] + 1/6 · [c1]3/5[/c] = 1/2','3/4 = 9/12 = 0,75'];
const count=(x,re)=>(x.match(re)||[]).length;
function check(s){let h=L.mathChain(s);assert(h.startsWith('<span class="math-equation">'));assert.equal(count(h,/class="chain-term"/g),s.split(/\s+=\s+/).length);assert.equal(count(h,/class="chain-equals"/g),s.split(/\s+=\s+/).length-1);assert.equal(count(h,/class="chain-value"/g),s.split(/\s+=\s+/).length);assert(!/\[c[12]\]|\[\/c\]/.test(h));return h}
for(let s of examples)check(s);
assert.equal(count(check(examples[0]),/class="math-frac"/g),4);
assert.equal(count(check(examples[1]),/class="math-frac"/g),3);
assert.equal(count(check(examples[3]),/class="math-accent-1"/g),3);
let total=0;for(let l of lessons){for(let b of l.theory.sections.flatMap(s=>s.blocks))for(let x of b.calculations||[]){check(x);total++}let html=L.theory(l);assert.equal(count(html,/class="math-equation"/g),count(html,/class="chain-term"/g)-count(html,/class="chain-equals"/g));}
for(let f of ctx.LEARNING_DATA.formulas){check(f.example);assert(L.formula(f).includes('math-equation'));total++}
let css=fs.readFileSync('assets/css/lesson.css','utf8');assert(/\.math-equation\{[^}]*display:inline-flex;[^}]*align-items:center;[^}]*vertical-align:middle/.test(css));assert(/\.chain-term\{[^}]*align-items:center/.test(css));
console.log('Fraction layout:',total,'theory and formula expressions, 5 regression examples; common equation markup and CSS alignment verified.');
