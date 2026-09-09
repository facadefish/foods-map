// Format/size export only; no compositing, painting or background removal.
// SHARP_PATH points at the existing bundled runtime, no global installation.
const fs=require('node:fs'),path=require('node:path');
const sharp=require(process.env.SHARP_PATH||'sharp');
async function main(){
 const inputs=JSON.parse(fs.readFileSync('output/shiwei-shanhe-play-2026-09-08/asset-inputs.json','utf8'));
 fs.mkdirSync('output/shiwei-shanhe-play-2026-09-08/masters',{recursive:true});
 const report=[];
 for(const {id,path:input} of inputs){
  const master=path.join('output/shiwei-shanhe-play-2026-09-08/masters',`${id}.png`);
  if(path.resolve(input)!==path.resolve(master))fs.copyFileSync(input,master);
  const metadata=await sharp(master).metadata();
  if(!metadata.hasAlpha)throw new Error(`${id} missing transparency`);
  const stats=await sharp(master).stats();
  if(stats.channels.at(-1).min!==0)throw new Error(`${id} has opaque background`);
  const out=`public/images/atlas/${id}.webp`;
  await sharp(master).resize(640,640,{fit:'inside'}).webp({quality:86,alphaQuality:100}).toFile(out);
  report.push({id,src:`images/atlas/${id}.webp`,bytes:fs.statSync(out).size,width:metadata.width,height:metadata.height,alpha:true,master});
 }
 fs.writeFileSync('output/shiwei-shanhe-play-2026-09-08/asset-export.json',JSON.stringify(report,null,2)+'\n');
 console.log('ATLAS_ASSETS_OK',report.length,report.reduce((sum,r)=>sum+r.bytes,0));
}
main().catch(e=>{console.error(e);process.exitCode=1});
