const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.FOODS_BASE||'http://127.0.0.1:4189/foods-map';
const out=process.env.FOODS_OUTPUT||'output/shiwei-shanhe-play-2026-09-08';
const featured=['food-064','food-059','food-007','food-001','food-014','food-032','food-034','food-017','food-022','food-046','food-052','food-026'];
const correct={'food-064':2,'food-059':1,'food-007':1,'food-001':0,'food-014':0,'food-032':0,'food-034':1,'food-017':2,'food-022':1,'food-046':2,'food-052':0,'food-026':2};
const report={base,at:new Date().toISOString(),cases:[],errors:[]};
let browser;
const corpus=JSON.parse(fs.readFileSync('data/food-culture.json','utf8'));
async function ready(page){await page.locator('#shanhe-scene[data-ready=true]').waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>[...document.querySelectorAll('.atlas-dish img')].every(img=>img.complete&&img.naturalWidth>0));}
async function shot(page,name){await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' horizontal overflow');await page.screenshot({path:`${out}/${name}.png`,fullPage:!await page.locator('.atlas-page').count()});}
async function main(){
 fs.mkdirSync(out,{recursive:true});browser=await chromium.launch({channel:'chrome',headless:true});
 for(const [width,height] of [[1440,900],[834,900],[390,844]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width===390});const page=await context.newPage();const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});page.on('response',r=>{requests.push(r.url());if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto(base+'/');await ready(page);
  assert.equal(await page.locator('#shanhe-scene canvas').getAttribute('data-loaded-models'),'1');
  assert.equal(await page.locator('.atlas-dish').count(),12);
  assert.ok(!requests.some(url=>/maplibre.*\.(js|mjs|css)/.test(url)),'MapLibre loaded on homepage');
  assert.match(await page.locator('#tasting-panel').innerText(),/1080|黄州/);
  assert.equal(await page.locator('#tasting-panel [data-taste-sound]').getAttribute('aria-pressed'),'false');
  await page.locator('[data-scene-action=motion]').click(); // deterministic layout after the entrance
  await shot(page,`home-${width}`);
  for(const id of featured){
   await page.locator('[data-scene-action=reset]').click();await page.locator('.mountain-atlas').scrollIntoViewIfNeeded();
   // Shanghai and Hangzhou retain their true nearby coordinates. Use the visible
   // zoom control to separate their targets instead of moving either food.
   if(['food-017','food-022'].includes(id)) for(let i=0;i<2;i++) await page.locator('[data-scene-action=zoom-in]').click();
   const marker=page.locator(`[data-featured-id="${id}"]`);
   assert.equal(await marker.evaluate(e=>getComputedStyle(e).visibility),'visible',id+' missing from overview');
   const art=marker.locator('img');
   const hit=await art.evaluate(e=>{const r=e.getBoundingClientRect();for(const y of [.5,.25,.75])for(const x of [.5,.25,.75])if(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y)===e)return{x:r.width*x,y:r.height*y};return null;});
   assert.ok(hit,id+' has no exposed image target');
   await art.click({position:hit});assert.equal(await page.locator('#tasting-panel').getAttribute('data-food-id'),id);
   assert.ok((await page.locator('.tasting-copy').innerText()).includes(corpus.items[id]?.sections[0].text||'1080 年'),id+' missing culture');
   await page.locator('[data-taste-tab=craft]').click();assert.equal(await page.locator('[data-taste-step]').count(),3);
   await page.locator('[data-taste-step="2"]').click();assert.equal(await page.locator('#tasting-panel').getAttribute('data-phase'),'2');
   await page.locator('[data-taste-tab=play]').click();await page.locator(`[data-taste-answer="${(correct[id]+1)%3}"]`).click();
   assert.match(await page.locator('.taste-feedback').innerText(),/再看一眼/);
   await page.locator(`[data-taste-answer="${correct[id]}"]`).click();assert.match(await page.locator('.taste-feedback').innerText(),/识味印/);
   assert.equal(await page.locator('[data-taste-answer]:disabled').count(),3);
   if(id==='food-046')await shot(page,`taste-play-${width}`);
  }
  assert.match(await page.locator('[data-tasted]').innerText(),/12 \/ 12/);
  await page.locator('[data-taste-tab=region]').click();const regionCount=await page.locator('.tasting-regional button').count();assert.ok(regionCount>1);
  await page.locator('.tasting-regional button').last().click();assert.notEqual(await page.locator('#tasting-panel').getAttribute('data-food-id'),'food-026');
  await page.keyboard.press('Escape');assert.equal(await page.locator('.atlas-page.is-tasting').count(),0);
  await page.selectOption('#atlas-region','澳门');assert.match(await page.locator('#tasting-panel').innerText(),/澳门名厨|土生菜/);await page.locator('[data-taste-tab=history]').click();assert.ok((await page.locator('.tasting-copy').innerText()).includes(corpus.items['food-129'].sections[0].text));await page.locator('[data-taste-tab=region]').click();assert.ok(await page.locator('.tasting-regional button').count()>=2);
  // Read-only speech check respects the host's actual voice availability.
  await page.selectOption('#atlas-region','北京');await page.locator('#tasting-panel [data-taste-read]').click();
  const voiceState=await page.locator('#tasting-panel [data-taste-read]').innerText();assert.ok(['停止朗读','设备暂无中文语音','语音暂不可用','听这一段'].includes(voiceState));
  await page.locator('#tasting-panel [data-taste-sound]').click();assert.equal(await page.locator('#tasting-panel [data-taste-sound]').getAttribute('aria-pressed'),'true');
  await page.locator('#tasting-panel [data-taste-sound]').click();assert.equal(await page.locator('#tasting-panel [data-taste-sound]').getAttribute('aria-pressed'),'false');
  // Every new entry must be visible in its real route, not merely present in JSON.
  for(const [id,entry] of Object.entries(corpus.items)){
   await page.goto(`${base}/food/${id}`);await page.locator('.corpus-article').waitFor();
   for(const section of entry.sections)assert.ok((await page.locator('.corpus-article').innerText()).includes(section.text),id+' missing section');
   const source=corpus.sources[entry.sections[0].sourceIds[0]];assert.ok(await page.locator(`.corpus-article a[href="${source.url}"]`).count());
  }
  await shot(page,`article-${width}`);
  await page.goto(base+'/explore');await page.locator('.taste-card').first().waitFor();
  await page.locator('[data-library-view=map]').click();await page.locator('.maplibregl-canvas').waitFor();assert.equal(await page.locator('#shanhe-scene canvas').count(),0);
  await page.goto(base+'/story/food-022');await page.locator('#shanhe-scene[data-ready=true]').waitFor();assert.equal(await page.locator('#shanhe-scene canvas').getAttribute('data-loaded-models'),'1');assert.equal(await page.locator('.maplibregl-canvas').count(),0);
  await page.goto(base+'/');await ready(page);assert.equal(await page.locator('.maplibregl-canvas').count(),0);assert.ok(!await page.evaluate(()=>window.speechSynthesis?.speaking));
  assert.deepEqual(errors,[]);report.cases.push({width,height,featured:12,quizCompleted:12,corpusArticles:Object.keys(corpus.items).length,regionCount,voiceState,errors});await context.close();
 }
 // Model failure still leaves all curated buttons and textual culture usable.
 const fail=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});let page=await fail.newPage();
 await page.route('**/models/shiwei/*.glb',r=>r.fulfill({status:503,body:'deliberate model failure'}));await page.goto(base+'/');await page.locator('.atlas-page[data-scene=fallback]').waitFor();
 assert.equal(await page.locator('.atlas-taste-rail [data-taste]').count(),12);await page.locator('.atlas-taste-rail [data-taste="food-064"]').click();assert.match(await page.locator('.tasting-copy').innerText(),/新疆/);
 assert.ok(await page.locator('[data-scene-action]:disabled').count()>0);report.cases.push({fallback:'GLB 503',readable:true});await fail.close();
 const reduced=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});page=await reduced.newPage();await page.goto(base+'/');await ready(page);
 assert.equal(await page.locator('.atlas-page').getAttribute('data-still'),'true');assert.equal(await page.locator('.taste-steam').evaluate(e=>getComputedStyle(e).display),'none');
 await page.locator('[data-featured-id="food-001"] img').click();assert.equal(await page.locator('body>img').count(),0);await shot(page,'reduced-motion');report.cases.push({reducedMotion:true});await reduced.close();
 await browser.close();browser=null;fs.writeFileSync(`${out}/browser-report.json`,JSON.stringify(report,null,2));console.log('SHANHE_PLAY_BROWSER_OK',JSON.stringify(report.cases));
}
main().catch(async error=>{report.errors.push(error.stack);fs.writeFileSync(`${out}/browser-report.json`,JSON.stringify(report,null,2));console.error(error);await browser?.close();process.exitCode=1;});
