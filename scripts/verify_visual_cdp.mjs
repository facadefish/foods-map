// 视觉验收：用本机 Chrome headless + CDP（Node 内置 WebSocket，无新依赖）。
// 场景：A 移动端 390×844 首页（sheet 收起态）；B 桌面 1440×900 首页（中文标签/纸色/墨色 marker）；
//       B2 平板 834×900 首页；D 六朝代 terrain paint / 地图区截图；C 详情页 food-020（含新插画）+分享卡真实生成（字体+二维码）。
// 运行：node scripts/verify_visual_cdp.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.FOODS_BASE || 'http://127.0.0.1:5173/foods-map';
const OUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.tmp', 'visual-acceptance');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_TERRAIN_PAINT = {
  'raster-opacity': 1.0,
  'raster-saturation': 0,
  'raster-contrast': 0,
  'raster-brightness-min': 0,
  'raster-brightness-max': 1,
  'raster-hue-rotate': 0,
};
const DYNASTY_TERRAIN_PAINT = {
  先秦: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.36, 'raster-contrast': -0.04, 'raster-brightness-min': 0.02, 'raster-brightness-max': 0.95, 'raster-hue-rotate': -14 },
  秦汉: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.22, 'raster-contrast': 0.04, 'raster-brightness-min': 0, 'raster-brightness-max': 0.98, 'raster-hue-rotate': 8 },
  魏晋南北朝: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.48, 'raster-contrast': -0.02, 'raster-brightness-min': 0.03, 'raster-brightness-max': 0.94, 'raster-hue-rotate': -7 },
  隋唐: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.16, 'raster-contrast': 0.06, 'raster-brightness-min': 0, 'raster-brightness-max': 0.99, 'raster-hue-rotate': 12 },
  宋元: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.28, 'raster-contrast': 0.02, 'raster-brightness-min': 0.01, 'raster-brightness-max': 0.97, 'raster-hue-rotate': 3 },
  明清: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.40, 'raster-contrast': 0.03, 'raster-brightness-min': 0.025, 'raster-brightness-max': 0.95, 'raster-hue-rotate': 16 },
};
const TERRAIN_PROPERTIES = Object.keys(DEFAULT_TERRAIN_PAINT);

fs.mkdirSync(OUT_DIR, { recursive: true });

const PROFILE_DIR = path.join(OUT_DIR, `chrome-profile-${process.pid}`);
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--disable-gpu-sandbox', `--user-data-dir=${PROFILE_DIR}`, 'about:blank']);
const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  chrome.stderr.on('data', chunk => {
    buf += chunk;
    const match = buf.match(/DevTools listening on (ws:\/\/\S+)/);
    if (match) resolve(match[1]);
  });
  chrome.on('exit', () => reject(new Error('chrome exited early')));
  setTimeout(() => reject(new Error('timeout waiting for DevTools ws')), 15000);
});

const ws = new WebSocket(wsUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let msgId = 0;
const pending = new Map();
const consoleLogs = [];
ws.onmessage = event => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
    consoleLogs.push(`console.${msg.params.type}: ${msg.params.args.map(arg => arg.value ?? arg.description ?? '').join(' ')}`);
  } else if (msg.method === 'Log.entryAdded' && ['error', 'warning'].includes(msg.params.entry.level)) {
    consoleLogs.push(`log.${msg.params.entry.level}: ${msg.params.entry.text}`);
  }
};
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
  });
}

let sessionId = null;
async function openPage(url, width, height, mobile) {
  if (sessionId) {
    const { targetId: oldTarget } = await send('Target.detachFromTarget', { sessionId }).catch(() => ({}));
    void oldTarget;
  }
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Page.enable', {}, sessionId);
  await send('Runtime.enable', {}, sessionId);
  await send('Log.enable', {}, sessionId);
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }, sessionId);
  await send('Page.navigate', { url }, sessionId);
  await new Promise(resolve => setTimeout(resolve, 4500));
}
async function shot(name) {
  const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
  const file = path.join(OUT_DIR, name);
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  console.log('screenshot:', file);
}
async function shotElement(name, selector) {
  const box = await evalJs(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
  })()`);
  if (!box || box.width <= 0 || box.height <= 0) throw new Error(`screenshot target unavailable: ${selector}`);
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } }, sessionId);
  const file = path.join(OUT_DIR, name);
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  console.log('screenshot:', file);
  return file;
}
async function evalJs(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails).slice(0, 500));
  return result.result.value;
}
async function readTerrainPaint() {
  return evalJs(`(() => {
    const map = window.__foodsMap;
    if (!map || !map.isStyleLoaded()) throw new Error('terrain map is not ready');
    return Object.fromEntries(${JSON.stringify(TERRAIN_PROPERTIES)}.map(property => [property, map.getPaintProperty('terrain-layer', property)]));
  })()`);
}
async function assertTerrainPaint(label, expected) {
  const actual = await readTerrainPaint();
  for (const property of TERRAIN_PROPERTIES) {
    if (actual[property] !== expected[property]) throw new Error(`${label} ${property}: expected ${expected[property]}, got ${actual[property]}`);
  }
  console.log(`${label} terrain paint:`, JSON.stringify(actual));
}

// A. 移动端首页：sheet 收起态
await openPage(`${BASE}/`, 390, 844, true);
console.log('A 404:', JSON.stringify(await evalJs(`JSON.parse(JSON.stringify(performance.getEntriesByType('resource').filter(e => e.responseStatus === 404).map(e => e.name)))`)));
console.log('A metrics:', JSON.stringify(await evalJs(`(() => {
  const sheet = document.querySelector('.mobile-bottom-sheet');
  const rect = sheet ? sheet.getBoundingClientRect() : null;
  const summary = document.querySelector('.sheet-summary');
  const legend = document.querySelector('.map-legend');
  const legendRect = legend ? legend.getBoundingClientRect() : null;
  return {
    sheetRect: rect && { top: Math.round(rect.top), height: Math.round(rect.height) },
    legendRect: legendRect && { top: Math.round(legendRect.top), bottom: Math.round(legendRect.bottom) },
    legendSheetOverlap: rect && legendRect ? rect.bottom > legendRect.top + 1 && rect.top < legendRect.bottom - 1 : null,
    summaryText: summary ? summary.textContent.trim() : null,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    inner: { w: innerWidth, h: innerHeight },
  };
})()`)));
await shot('A-mobile-390-home.png');

// A2. 滚动到 sheet：收起态摘要 + 展开态
await evalJs(`document.querySelector('.mobile-bottom-sheet').scrollIntoView({ block: 'center' })`);
await new Promise(resolve => setTimeout(resolve, 800));
await shot('A2-mobile-390-sheet-collapsed.png');
await evalJs(`document.querySelector('.sheet-handle').click()`);
await new Promise(resolve => setTimeout(resolve, 600));
console.log('A2 expanded:', JSON.stringify(await evalJs(`(() => {
  const sheet = document.querySelector('.mobile-bottom-sheet');
  return { isExpanded: sheet.classList.contains('is-expanded'), panelVisible: getComputedStyle(document.getElementById('mobile-sheet-panel')).maxHeight };
})()`)));
await shot('A2-mobile-390-sheet-expanded.png');

// B. 桌面首页：中文标签 / 纸色 / marker 颜色
await openPage(`${BASE}/`, 1440, 900, false);
console.log('B 404:', JSON.stringify(await evalJs(`JSON.parse(JSON.stringify(performance.getEntriesByType('resource').filter(e => e.responseStatus === 404).map(e => e.name)))`)));
console.log('B metrics:', JSON.stringify(await evalJs(`(() => {
  const marker = document.querySelector('.food-marker-button');
  return {
    markerColor: marker ? getComputedStyle(marker).getPropertyValue('--marker-color').trim() : null,
    markerCount: document.querySelectorAll('.food-marker-button').length,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
})()`)));
await shot('B-desktop-1440-home.png');

// B2. 平板首页：834×900
await openPage(`${BASE}/`, 834, 900, false);
console.log('B2 404:', JSON.stringify(await evalJs(`JSON.parse(JSON.stringify(performance.getEntriesByType('resource').filter(e => e.responseStatus === 404).map(e => e.name)))`)));
console.log('B2 metrics:', JSON.stringify(await evalJs(`(() => ({
  markerCount: document.querySelectorAll('.food-marker-button').length,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
}))()`)));
await shot('B2-tablet-834-home.png');

// D1. 首页朝代筛选：即时调色，选回“全部”恢复默认
await openPage(`${BASE}/`, 1440, 900, false);
for (const name of Object.keys(DYNASTY_TERRAIN_PAINT)) {
  await evalJs(`document.querySelector('[data-action="dynasty-filter"][data-dynasty=${JSON.stringify(name)}]').click()`);
  await new Promise(resolve => setTimeout(resolve, 300));
  await assertTerrainPaint(`home ${name} filter`, DYNASTY_TERRAIN_PAINT[name]);
}
await evalJs(`document.querySelector('[data-action="dynasty-filter"][data-dynasty="all"]').click()`);
await new Promise(resolve => setTimeout(resolve, 500));
await assertTerrainPaint('home all filter', DEFAULT_TERRAIN_PAINT);

// D2. 六个朝代路由：逐页断言实际 Map paint，并保存地图区截图
const dynastyRoutes = [
  ['xian-qin', '先秦'],
  ['qin-han', '秦汉'],
  ['wei-jin-nan-bei', '魏晋南北朝'],
  ['sui-tang', '隋唐'],
  ['song-yuan', '宋元'],
  ['ming-qing', '明清'],
];
const dynastyShots = {};
for (const [slug, name] of dynastyRoutes) {
  await openPage(`${BASE}/dynasty/${slug}`, 1440, 900, false);
  await assertTerrainPaint(`dynasty ${name}`, DYNASTY_TERRAIN_PAINT[name]);
  dynastyShots[name] = await shotElement(`D-dynasty-${slug}-map.png`, '.map-stage');
}
const xianQinMap = fs.readFileSync(dynastyShots.先秦);
const mingQingMap = fs.readFileSync(dynastyShots.明清);
let differentBytes = Math.abs(xianQinMap.length - mingQingMap.length);
for (let index = 0; index < Math.min(xianQinMap.length, mingQingMap.length); index += 1) {
  if (xianQinMap[index] !== mingQingMap[index]) differentBytes += 1;
}
if (differentBytes === 0) throw new Error('先秦与明清地图区截图字节完全相同');
console.log('dynasty map screenshot byte difference:', differentBytes);

// D3. 离开朝代页：新首页地图恢复默认 paint
await evalJs(`document.querySelector('.brand-lockup').click()`);
await new Promise(resolve => setTimeout(resolve, 4500));
await assertTerrainPaint('leave dynasty page', DEFAULT_TERRAIN_PAINT);

// C. 详情页 food-020（松鼠鳜鱼，含新插画）：页面截图 + 分享卡真实生成
await openPage(`${BASE}/food/food-020`, 1440, 900, false);
console.log('404 resources:', JSON.stringify(await evalJs(`JSON.parse(JSON.stringify(performance.getEntriesByType('resource').filter(e => e.responseStatus === 404).map(e => e.name)))`)));
console.log('C detail metrics:', JSON.stringify(await evalJs(`(() => {
  const img = document.querySelector('.detail-hero img, [class*="hero"] img, article img, main img');
  return {
    title: document.title,
    imgSrc: img ? img.getAttribute('src') : null,
    imgNatural: img ? { w: img.naturalWidth, h: img.naturalHeight } : null,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
})()`)));
await shot('C-detail-food-020.png');
const cardInfo = await evalJs(`(async () => {
  window.__shareBlob = null;
  const origCreate = URL.createObjectURL.bind(URL);
  URL.createObjectURL = blob => { window.__shareBlob = blob; return origCreate(blob); };
  document.querySelector('[data-action="share-food"]').click();
  for (let i = 0; i < 40 && !window.__shareBlob; i += 1) await new Promise(r => setTimeout(r, 250));
  if (!window.__shareBlob) return { error: 'share blob not captured' };
  const bmp = await createImageBitmap(window.__shareBlob);
  const cv = document.createElement('canvas');
  cv.width = bmp.width; cv.height = bmp.height;
  cv.getContext('2d').drawImage(bmp, 0, 0);
  document.body.innerHTML = '';
  cv.style.cssText = 'width:600px;display:block;margin:0 auto;';
  document.body.appendChild(cv);
  return { width: bmp.width, height: bmp.height, fonts: document.fonts.size };
})()`);
console.log('C share card:', JSON.stringify(cardInfo));
await new Promise(resolve => setTimeout(resolve, 500));
await shot('C-share-card-rendered.png');

console.log('console warn/error:', JSON.stringify(consoleLogs));
ws.close();
chrome.kill();
await new Promise(resolve => setTimeout(resolve, 1200));
fs.rmSync(PROFILE_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
console.log('DONE');
process.exit(0);
