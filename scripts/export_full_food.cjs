// Preserve each generated master; encode its real alpha without background editing.
const fs=require('node:fs'),path=require('node:path');
const sharp=require(process.env.SHARP_PATH||'C:/Users/xushe/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const [id,input]=process.argv.slice(2);
if(!/^food-\d{3}$/.test(id)||!input)throw new Error('Expected food ID and generated PNG path');
(async()=>{
 const dir='output/full-production-2026-09-09/masters';fs.mkdirSync(dir,{recursive:true});
 const master=path.join(dir,id+'.png');fs.copyFileSync(input,master);
 const meta=await sharp(master).metadata(),stats=await sharp(master).stats();
 if(!meta.hasAlpha||stats.channels.at(-1).min!==0)throw new Error(id+': missing true alpha');
 const dest=`public/images/atlas/${id}.webp`;
 await sharp(master).resize(640,640,{fit:'inside'}).webp({quality:86,alphaQuality:100}).toFile(dest);
 fs.writeFileSync(`output/full-production-2026-09-09/${id}.json`,JSON.stringify({id,input,master,src:`images/atlas/${id}.webp`,bytes:fs.statSync(dest).size,alpha:true},null,2)+'\n');
 console.log(id+' exported');
})().catch(e=>{console.error(e);process.exitCode=1});
