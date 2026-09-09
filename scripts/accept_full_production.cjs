const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'C:/Users/xushe/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base = process.env.FOODS_BASE || 'http://127.0.0.1:4189/foods-map';
const out = 'output/full-production-2026-09-09';
const foods = JSON.parse(fs.readFileSync('data/foods.json'));
const report = { base, errors: [], viewports: [], provinces: [], stories: [] };
async function ready(p) {
  await p.locator('#shanhe-scene[data-ready=true]').waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.querySelectorAll('.atlas-dish img')].every(i => i.complete && i.naturalWidth));
}
async function projection(p) {
  const results = await p.locator('.atlas-place').evaluateAll(es => {
    const scene = document.querySelector('#shanhe-scene'), r = scene.getBoundingClientRect();
    const m = scene.querySelector('canvas').dataset.viewProjection.split(',').map(Number);
    return es.filter(e => getComputedStyle(e).visibility === 'visible').map(e => {
      const v = e.dataset.mapPosition.split(',').map(Number), [lng,lat] = e.dataset.coordinates.split(',').map(Number);
      const [x,y,z] = v, w = m[3]*x+m[7]*y+m[11]*z+m[15];
      const sx = ((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*r.width;
      const sy = (-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5+.5)*r.height;
      const box = e.getBoundingClientRect();
      const id = e.dataset.foodIds.split(',').find(id => scene.querySelector(`line[data-food-id="${id}"]`));
      const line = scene.querySelector(`line[data-food-id="${id}"]`);
      return { ids: e.dataset.foodIds, same: e.dataset.mapPosition === e.dataset.anchorPosition,
        worldError: Math.hypot(x-(lng-104)*.145,z-(36-lat)*.18),
        pixelError: Math.hypot(box.x+box.width/2-r.x-sx,box.bottom-r.y-sy),
        lineError: Math.hypot(Number(line.getAttribute('x1'))-sx,Number(line.getAttribute('y1'))-sy) };
    });
  });
  assert.ok(results.length);
  results.forEach(v => assert.ok(v.same && v.worldError < 1e-8 && v.pixelError < 1 && v.lineError < 1, JSON.stringify(v)));
  return results.length;
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const width of [1440,834,390]) {
      const p = await browser.newPage({ viewport: { width, height: width===390 ? 844 : 900 } });
      p.on('pageerror', e => report.errors.push(e.message));
      p.on('console', m => { if (m.type()==='error') report.errors.push(m.text()); });
      await p.goto(base+'/'); await ready(p); await p.waitForTimeout(1500);
      assert.equal(await p.locator('.atlas-dish').count(),12);
      for(const action of ['left','zoom-in','right','zoom-out']) {
        await p.locator(`[data-scene-action="${action}"]`).click(); await p.waitForTimeout(250); await projection(p);
      }
      const box=await p.locator('#shanhe-scene canvas').boundingBox();
      await p.mouse.move(box.x+box.width*.6,box.y+box.height*.25); await p.mouse.down();
      await p.mouse.move(box.x+box.width*.6+45,box.y+box.height*.25+20,{steps:8}); await p.mouse.up();
      await p.waitForTimeout(300); await projection(p);
      await p.screenshot({path:`${out}/production-national-${width}.png`});
      for (const region of ['新疆','浙江','北京']) {
        await p.selectOption('#atlas-region',region); await p.waitForTimeout(1500); await ready(p); await projection(p);
        const expected=foods.filter(f=>f.origin.province===region).map(f=>f.id).sort();
        assert.deepEqual(await p.locator('.atlas-dish').evaluateAll(es=>es.map(e=>e.dataset.featuredId).sort()),expected);
        assert.equal(await p.locator('.atlas-dish img').count(),expected.length);
        await p.screenshot({path:`${out}/production-${region}-${width}.png`});
      }
      await p.goto(base+'/chapters'); await p.locator('.chapter-cover').first().waitFor();
      assert.equal(await p.locator('.chapter-cover').count(),12);
      const links=await p.locator('.chapter-cover-art').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
      for(const href of links) {
        await p.goto(new URL(href,base).href); await p.locator('#story-sources').waitFor();
        for(const selector of ['#story-history','#story-people','#story-craft']) assert.ok((await p.locator(selector).innerText()).length>140,href+selector);
        assert.ok(await p.locator('#story-sources a').count()>=2);
        await p.waitForFunction(()=>[...document.querySelectorAll('.culture-hero img,.culture-food-cutout')].every(i=>i.complete&&i.naturalWidth));
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),href+' horizontal overflow');
        if(href.endsWith('food-026')) await p.screenshot({path:`${out}/production-longform-${width}.png`,fullPage:true});
        report.stories.push({width,href});
      }
      report.viewports.push({width,projection:true,drag:true,fullStories:12}); await p.close();
    }
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    p.on('pageerror',e=>report.errors.push(e.message));
    await p.goto(base+'/');await ready(p);await p.locator('[data-scene-action=motion]').click();
    for(const region of [...new Set(foods.map(f=>f.origin.province))]) {
      await p.selectOption('#atlas-region',region); await ready(p);
      const expected=foods.filter(f=>f.origin.province===region).map(f=>f.id).sort();
      assert.deepEqual(await p.locator('[data-region-food-id]').evaluateAll(es=>es.map(e=>e.dataset.regionFoodId).sort()),expected);
      assert.deepEqual(await p.locator('.atlas-dish').evaluateAll(es=>es.map(e=>e.dataset.featuredId).sort()),expected);
      for(const id of expected) {
        // Keyboard activation also exercises cards whose projected location is behind an open panel.
        const card=p.locator(`.atlas-dish[data-featured-id="${id}"]`); await card.focus();await card.press('Enter');
        assert.equal(await p.locator('#tasting-panel').getAttribute('data-food-id'),id);
        const img=p.locator('.tasting-art img');await img.waitFor();
        assert.ok((await img.getAttribute('src')).includes(`/atlas/${id}.webp`));
        assert.ok((await p.locator('.tasting-copy').innerText()).length>20);
      }
      report.provinces.push({region,foods:expected.length,independentSelection:true});
    }
    assert.equal(report.provinces.reduce((n,p)=>n+p.foods,0),150);assert.deepEqual(report.errors,[]);
    report.passed=true;console.log('FULL_PRODUCTION_BROWSER_OK',JSON.stringify({viewports:3,stories:36,provinces:34,foods:150}));
  } finally { fs.writeFileSync(`${out}/production-browser.json`,JSON.stringify(report,null,2));await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
