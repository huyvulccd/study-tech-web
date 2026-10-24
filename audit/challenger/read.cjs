const fs = require('node:fs');
const p = process.argv[2];
const s = fs.readFileSync(p, 'utf8');
console.log(s.slice(Number(process.argv[3] || 0), Number(process.argv[4] || s.length)));
