module.exports=Array.from(require('node:fs').readFileSync('index.html','utf8').matchAll(/src="(assets\/js\/engine\/\w*book\.js)\?/g),m=>m[1]);
