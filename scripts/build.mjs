import fs from 'node:fs';import path from 'node:path';
const files=['index.html','style.css','src/game.js','src/core.js','sw.js','manifest.webmanifest','data/chemistry.json','icons/icon-192.png','icons/icon-512.png'];
for(const file of files){fs.mkdirSync(path.dirname('dist/'+file),{recursive:true});fs.copyFileSync(file,'dist/'+file);}fs.writeFileSync('dist/.nojekyll','');console.log(`Build OK: ${files.length} archivos, sin dependencias externas.`);
