const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.FOODS_BASE||'http://127.0.0.1:4189/foods-map';
const out=process.env.FOODS_OUTPUT||'output/shiwei-shanhe-play-2026-09-08';
let browser;const report={base,cases:[],errors:[]};
async function main(){
 browser=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 await context.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;window.actualGlContexts=[];
  HTMLCanvasElement.prototype.getContext=function(type,...args){const ctx=original.call(this,type,...args);if(ctx&&/^webgl/.test(type)&&!window.actualGlContexts.includes(ctx))window.actualGlContexts.push(ctx);return ctx;};
  window.actualAudioContexts=[];if(window.AudioContext){const Native=window.AudioContext;window.AudioContext=class extends Native{constructor(...args){super(...args);window.actualAudioContexts.push(this);}};}
 });
 const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 await page.goto(base+'/');await page.locator('#shanhe-scene[data-ready=true]').waitFor();
 await page.locator('[data-featured-id="food-046"] img').click();await page.waitForTimeout(1400);assert.equal(await page.locator('body>img').count(),0,'flying image leaked');
 await page.locator('#tasting-panel [data-taste-sound]').click();
 assert.ok(await page.evaluate(()=>actualAudioContexts.some(ctx=>ctx.state==='running')),'audio context did not start');
 await page.locator('header a[href$="/explore"]').click();await page.locator('.library-results').waitFor();
 assert.ok(await page.evaluate(()=>actualGlContexts.every(ctx=>ctx.isContextLost())),'Three context not disposed on SPA navigation');
 assert.ok(await page.evaluate(()=>actualAudioContexts.every(ctx=>ctx.state==='closed')),'audio context not disposed');
 await page.locator('[data-library-view=map]').click();await page.locator('.maplibregl-canvas').waitFor();
 await page.waitForFunction(()=>actualGlContexts.filter(ctx=>!ctx.isContextLost()).length===1);
 await page.locator('header a[aria-label="食味山河首页"]').click();await page.locator('#shanhe-scene[data-ready=true]').waitFor();
 assert.equal(await page.evaluate(()=>actualGlContexts.filter(ctx=>!ctx.isContextLost()).length),1,'multiple active WebGL contexts');
 const contexts=await page.evaluate(()=>actualGlContexts.length);report.cases.push({spa:true,createdGlContexts:contexts,active:1,audioClosed:true});
 // Involuntary context loss must preserve the non-WebGL content.
 await page.locator('#shanhe-scene canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
 await page.locator('.atlas-page[data-scene=fallback]').waitFor();await page.locator('.atlas-taste-rail [data-taste="food-001"]').click();assert.match(await page.locator('.tasting-copy').innerText(),/1864/);report.cases.push({contextLoss:true,readable:true});
 await context.close();
 const failures=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const p=await failures.newPage();p.on('pageerror',e=>report.errors.push(e.message));
 await p.route('**/images/atlas/food-001.webp',r=>r.fulfill({status:503,body:'deliberate asset failure'}));await p.goto(base+'/');await p.locator('#shanhe-scene[data-ready=true]').waitFor();
 await p.locator('[data-featured-id="food-001"].art-unavailable').waitFor();await p.locator('.atlas-taste-rail [data-taste="food-001"]').click();await p.locator('.tasting-art[data-no-image]').waitFor();assert.match(await p.locator('.tasting-copy').innerText(),/1864/);report.cases.push({image503:true,readable:true});await failures.close();
 const noCorpus=await browser.newContext({viewport:{width:390,height:844}});const q=await noCorpus.newPage();q.on('pageerror',e=>report.errors.push(e.message));
 await q.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});});
 await q.route('**/data/food-culture.json',r=>r.fulfill({status:503,body:'deliberate corpus failure'}));await q.goto(base+'/');await q.locator('#tasting-panel').waitFor();await q.locator('.atlas-first-note [data-taste-read]').click();assert.match(await q.locator('.atlas-first-note [data-taste-read]').innerText(),/暂无语音/);
 await q.locator('.atlas-taste-rail [data-taste="food-001"]').click();assert.ok((await q.locator('.tasting-copy').innerText()).length>100);assert.equal(await q.locator('[data-taste-tab=play]').count(),1);
 await q.locator('.atlas-taste-rail [data-taste="food-014"]').click();assert.match(await q.locator('.tasting-copy').innerText(),/资料待核/);assert.equal(await q.locator('[data-taste-tab=play]').count(),0);report.cases.push({corpus503:true,longformFallback:true,speechUnavailable:true});await noCorpus.close();
 assert.deepEqual(report.errors,[]);await browser.close();browser=null;fs.writeFileSync(`${out}/browser-edges.json`,JSON.stringify(report,null,2));console.log('SHANHE_PLAY_EDGES_OK',JSON.stringify(report.cases));
}
main().catch(async e=>{report.errors.push(e.stack);fs.writeFileSync(`${out}/browser-edges.json`,JSON.stringify(report,null,2));console.error(e);await browser?.close();process.exitCode=1;});
