const fs=require('node:fs'),path=require('node:path');
const sharp=require('C:/Users/xushe/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const [id,input]=process.argv.slice(2);
if(!/^food-\d{3}$/.test(id)||!input)throw new Error('Expected food ID and generated PNG');
(async()=>{const master=`output/full-production-2026-09-09/masters/${id}-scene.png`;fs.mkdirSync(path.dirname(master),{recursive:true});fs.copyFileSync(input,master);const dest=`public/images/culture/${id}-scene.webp`;await sharp(master).resize({width:1600,withoutEnlargement:true}).webp({quality:88}).toFile(dest);fs.writeFileSync(`output/full-production-2026-09-09/${id}-scene.json`,JSON.stringify({id,input,master,src:dest,bytes:fs.statSync(dest).size},null,2)+'\n');console.log(id+' scene exported')})().catch(e=>{console.error(e);process.exitCode=1});
