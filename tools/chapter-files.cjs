module.exports=Array.from(require('node:fs').readFileSync('index.html','utf8').matchAll(/src="(assets\/data\/grade-[^"?]+)\?/g),m=>m[1]);
