// Build script: inlines SheetJS into index.src.html and writes ../index.html
// Usage (from this folder):  node build.js
// Only needed if you edit index.src.html. Deploying does NOT require running it.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'index.src.html'), 'utf8');
let lib = fs.readFileSync(path.join(__dirname, 'xlsx.mini.min.js'), 'utf8');
lib = lib.replace(/<\/script/gi, '<\\/script').replace(/\/\/# sourceMappingURL=.*$/m, '');
if (!src.includes('/*__SHEETJS__*/')) throw new Error('placeholder missing');
// use a function replacer so "$&" sequences inside the library are not interpreted
const out = src.replace('/*__SHEETJS__*/', () => lib);
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), out);
console.log('Built index.html (' + Math.round(out.length / 1024) + ' KB)');
