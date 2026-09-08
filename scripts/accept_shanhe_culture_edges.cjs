const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const base = process.env.FOODS_BASE || 'http://127.0.0.1:4189/foods-map';
const out = 'output/shiwei-shanhe-culture-2026-09-08';
const report = {base,at:new Date().toISOString(),cases:[],errors:[]};
let browser;
async function main() {
  browser = await chromium.launch({channel:'chrome',headless:true});
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(['error','warning'].includes(e.type()))errors.push(e.text());});
  await page.addInitScript(()=>history.replaceState({atlas:{center:[116.4074,39.9042],zoom:7,pitch:0,bearing:0}},'',location.href));
  await page.goto(`${base}/explore?view=map`);
  await page.locator('#library-map[data-ready=true]').waitFor();
  await page.locator('.maplibregl-canvas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const box=await page.locator('.maplibregl-canvas').boundingBox();
  await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
  await page.locator('.atlas-selection:not([hidden])').waitFor();
  const foods=JSON.parse(fs.readFileSync('data/foods.json','utf8'));
  const duck=foods.find(food=>food.id==='food-001');
  const expected=foods.filter(food=>food.origin.lng===duck.origin.lng&&food.origin.lat===duck.origin.lat).map(food=>food.id).sort();
  const actual=await page.locator('.selected-food').evaluateAll(links=>links.map(link=>link.pathname.split('/').pop()).sort());
  assert.deepEqual(actual,expected);
  assert.equal(expected.length,8);
  await page.screenshot({path:`${out}/coincident-eight.png`});
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('.atlas-selection').isHidden());
  await page.locator('[name=region]').selectOption('浙江');
  await page.locator('[name=region]').selectOption('广东');
  await page.waitForTimeout(500);
  await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
  assert.ok(await page.locator('.atlas-selection').isHidden(),'stale Beijing points survived filtering');
  await page.locator('[data-library-view=list]').click();
  assert.equal(await page.locator('.maplibregl-canvas').count(),0);
  await page.locator('[data-library-view=map]').click();
  await page.locator('#library-map[data-ready=true]').waitFor();
  assert.equal(await page.locator('.maplibregl-canvas').count(),1);
  await page.locator('.site-header a[href$="/chapters"]').click();
  assert.equal(await page.locator('canvas').count(),0);
  await page.goto(`${base}/story/food-070`);
  await page.locator('#shanhe-scene[data-ready=true]').waitFor();
  await page.locator('.culture-nav a[href="#story-craft"]').click();
  await page.locator('main .culture-scrolls .scrolls-heading>a').click();
  await page.locator('.library-results').waitFor();
  await page.goBack();
  await page.locator('#story-craft').waitFor();
  await page.waitForFunction(()=>scrollY>1000);
  await page.locator('#shanhe-scene[data-ready=true]').waitFor();
  await page.locator('.culture-intro [data-action=share-food]').click();
  await page.locator('[data-share-image]').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.querySelector('.culture-intro [data-action=share-food]')===document.activeElement);
  await page.locator('#shanhe-scene canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.locator('.shanhe-page[data-scene=fallback]').waitFor();
  await page.locator('.culture-nav a[href="#story-history"]').click();
  assert.match(await page.locator('#story-history').innerText(),/燕京岁时记/);
  assert.deepEqual(errors.filter(message=>!message.includes('Context Lost')),[]);
  report.cases.push({name:'coincident-eight/filter/map-disposal/history/dialog-focus/context-loss',status:'pass',expectedIds:expected});
  await context.close();
  for(const fault of ['storage','model','webgl','reduced-motion','data-retry','late-share','illustration','offscreen']) {
    const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:fault==='reduced-motion'?'reduce':'no-preference'});
    if(fault==='storage') await ctx.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Test storage denial','QuotaExceededError');};});
    if(fault==='webgl') await ctx.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:original.call(this,type,...args);};});
    if(fault==='offscreen') await ctx.addInitScript(()=>{
      const draw=WebGL2RenderingContext.prototype.drawElements;
      WebGL2RenderingContext.prototype.drawElements=function(...args){this.canvas.dataset.observedDraws=String(Number(this.canvas.dataset.observedDraws||0)+1);return draw.apply(this,args);};
    });
    const p=await ctx.newPage();
    if(fault==='model') await p.route('**/models/shiwei/mooncake.glb',route=>route.fulfill({status:503,body:'Test model failure'}));
    if(fault==='data-retry') await p.route('**/data/foods.json',route=>route.fulfill({status:503,body:'Test data failure'}));
    if(fault==='illustration') await p.route('**/images/culture/food-070-scene.webp',route=>route.fulfill({status:503,body:'Test illustration failure'}));
    await p.goto(`${base}/story/food-070`);
    if(fault==='data-retry') {
      await p.locator('[data-action=retry-load]').waitFor();
      await p.unroute('**/data/foods.json');
      await p.locator('[data-action=retry-load]').click();
      await p.locator('#shanhe-scene[data-ready=true]').waitFor();
    } else if(['model','webgl'].includes(fault)) {
      await p.locator('.shanhe-page[data-scene=fallback]').waitFor();
      await p.locator('.culture-nav a[href="#story-history"]').click();
      assert.match(await p.locator('#story-history').innerText(),/燕京岁时记/);
      assert.equal(await p.locator('.shanhe-scene-tools button:disabled').count(),6);
    } else {
      await p.locator('#shanhe-scene[data-ready=true]').waitFor();
      if(fault==='storage') {
        await p.locator('.culture-intro [data-action=toggle-favorite]').click();
        assert.equal(await p.locator('.culture-intro [data-action=toggle-favorite]').getAttribute('aria-pressed'),'false');
        assert.match(await p.locator('#toast-root').innerText(),/无法保存/);
      } else if(fault==='reduced-motion') {
        assert.equal(await p.locator('[data-scene-action=motion]').getAttribute('aria-pressed'),'true');
        const before=await p.locator('#shanhe-scene').screenshot();
        await p.locator('[data-scene-action=left]').click();
        await p.waitForTimeout(300);
        assert.ok(!before.equals(await p.locator('#shanhe-scene').screenshot()));
      } else if(fault==='illustration') {
        assert.ok(await p.locator('.culture-hero>img').isHidden());
        assert.ok((await p.locator('#story-history').innerText()).includes('燕京岁时记'));
        assert.ok(await p.locator('.culture-hero h1').isVisible());
      } else if(fault==='offscreen') {
        await p.locator('.culture-nav a[href="#story-intro"]').click();
        await p.waitForFunction(()=>Number(document.querySelector('#shanhe-scene canvas').dataset.observedDraws)>0);
        await p.locator('.culture-nav a[href="#story-sources"]').click();
        await p.waitForTimeout(300);
        const draws=await p.locator('#shanhe-scene canvas').getAttribute('data-observed-draws');
        await p.waitForTimeout(350);
        assert.equal(await p.locator('#shanhe-scene canvas').getAttribute('data-observed-draws'),draws,'offscreen scene kept drawing');
        await p.locator('.culture-nav a[href="#story-intro"]').click();
        await p.waitForFunction(previous=>Number(document.querySelector('#shanhe-scene canvas').dataset.observedDraws)>Number(previous),draws);
      } else {
        let release;
        const pending=new Promise(resolve=>{release=resolve;});
        await p.route(/\/share(?:-|\.js)/,async route=>{await pending;await route.continue();});
        await p.locator('.culture-intro [data-action=share-food]').click();
        await p.locator('.site-header a[href$="/explore"]').click();
        await p.locator('.library-results').waitFor();release();
        await p.waitForTimeout(400);
        assert.equal(await p.locator('#app-dialog').evaluate(d=>d.open),false);
      }
    }
    report.cases.push({name:fault,status:'pass'});
    await ctx.close();
  }
}
main().catch(e=>{report.errors.push(e.stack);process.exitCode=1;console.error(e);}).finally(async()=>{fs.writeFileSync(`${out}/edges.json`,JSON.stringify(report,null,2));await browser?.close();console.log(JSON.stringify(report));});
