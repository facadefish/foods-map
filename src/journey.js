import { JOURNEYS, getJourney } from './journey-data.js';
import { CULTURES } from './culture-data.js';
import { header, footer, openDialog } from './ui.js';
import { content, h, appUrl, assetUrl, foodHref } from './content.js';
import './journey.css';

const sceneImage = id => assetUrl(`images/culture/${id}-scene.webp`);
const illustratedCards = () => JOURNEYS.map((j, i) => `<a class="scroll-card" data-route href="${appUrl(`/story/${j.id}`)}"><img src="${sceneImage(j.id)}" alt="${j.name}与地方生活的青绿山水想象" loading="lazy"><span class="scroll-card-copy"><small>0${i + 1} / ${j.theme}</small><strong>${j.name}</strong><span>${CULTURES[j.id].title.join('，')} ↗</span></span></a>`).join('');
const controls = () => `<div class="shanhe-scene-tools" aria-label="三维场景控制"><button type="button" data-scene-action="left" aria-label="向左旋转">↶</button><button type="button" data-scene-action="zoom-in" aria-label="放大山河">＋</button><button type="button" data-scene-action="reset">归位</button><button type="button" data-scene-action="zoom-out" aria-label="缩小山河">−</button><button type="button" data-scene-action="right" aria-label="向右旋转">↷</button><button type="button" data-scene-action="motion" aria-pressed="false">静观</button></div>`;
const canvasStage = () => `<div class="shanhe-scene" id="shanhe-scene" role="group" aria-label="可以旋转与缩放的三维山河"><div class="shanhe-place-labels"></div></div>`;

export function renderJourney({ route }) {
  if (route.type === 'story') return renderStory(getJourney(route.id));
  return `<div class="shanhe-page atlas-page">${header('home')}<main>
    <section class="mountain-atlas" aria-label="山河食图">
      ${canvasStage()}
      <div class="atlas-opening"><p class="atlas-eyebrow">山河为卷 · 烟火作序</p><h1>循味<br><span>入山河</span></h1><p>一箸入口，千年人间。<br>点一味烟火，读一方风土。</p><a class="atlas-enter" data-route href="${appUrl('/story/food-022')}">从东坡的一锅慢火读起 <span>↗</span></a></div>
      <div class="atlas-poem" aria-hidden="true"><span>四方食事</span><span>不过一碗人间烟火</span><small>食味山河 · 开卷语</small></div>
      <a class="atlas-feature" data-route href="${appUrl('/story/food-022')}"><img src="${sceneImage('food-022')}" alt="东坡肉与江南山水的艺术想象"><span><small>今日开卷 · 东坡肉</small><strong>慢着火，少着水。</strong><em>一锅慢火，读半生旷达 ↗</em></span></a>
      <div class="atlas-navigator"><label for="atlas-region">循地寻味</label><select id="atlas-region"><option value="">漫游全国</option>${[...new Set(content.foods.map(f => f.origin.province))].map(p => `<option>${h(p)}</option>`).join('')}</select><a data-route href="${appUrl('/explore')}">150 味 · 展开名录 ↗</a></div>
      ${controls()}
      <div class="atlas-map-note"><span class="shanhe-scene-status" role="status">正在展开立体山河</span><span>拖动旋转 · 滚轮推近 · 点击美食展开</span></div>
      <div class="atlas-bottom-line"><span>山川有形，滋味无尽。</span><span>地形为艺术化高程表达 · 坐标指代表地域</span><a href="#culture-scrolls">向下，读人间 ↓</a></div>
    </section>
    <section class="culture-scrolls" id="culture-scrolls"><div class="scrolls-heading"><div><p class="eyebrow">循味成章 / THE STORIES WITHIN</p><h2>每一味，<em>都有来处。</em></h2></div><p>在山水之间读人物，在灶火之间读时光。<br>四卷图文故事，从史料、传说与手艺慢慢展开。</p><a data-route href="${appUrl('/chapters')}">展开全部故事 ↗</a></div><div class="scroll-card-grid">${illustratedCards()}</div><p class="illustration-credit">场景插画为 AI 艺术想象，非历史现场复原；文中史料与传说分别标注。</p></section>
    <section class="culture-invitation"><span aria-hidden="true">食<br>以<br>载<br>道</span><div><p class="eyebrow">从一餐，走向更远的地方</p><h2>读懂一味，<br>也就多认识一点中国。</h2><p>一片叶、一张面皮、一锅慢火。<br>藏着人的迁徙、地方的风土，和代代相传的心意。</p><a class="primary-button" data-route href="${appUrl('/explore')}">翻开一百五十味人间 ↗</a></div></section>
    </main>${footer()}</div>`;
}

function processDrawing(index, id) {
  const glyphs = {
    'food-022': ['<path d="m43 28 35-13 39 14-36 14zM43 28v42l38 15 36-17V29M81 43v42M44 48l37 15 35-16"/>', '<path d="M32 44h96l-10 40H43zM22 47h12m94 0h12M51 30q-10-10 0-19m28 19q-10-10 0-19m28 19q-10-10 0-19M43 93h76"/>', '<path d="M42 42h76l-7 42H49zM37 42q43-40 86 0M76 17h8M45 57h70M27 92h106"/>'],
    'food-067': ['<path d="M32 90Q23 20 106 9Q98 77 32 90ZM33 88l64-66M48 71l-2-27m16 12 22-2M113 48q32 30 6 48q-30-13-6-48Z"/>', '<path d="m35 72 41-57 49 65-50 18ZM76 15l-1 83M35 72l90 8M52 49l58 34M63 33l46 27"/>', '<path d="M28 44h104l-15 46H43ZM23 43q56-17 114 0M51 29q-9-9 0-19m28 19q-9-9 0-19m28 19q-9-9 0-19M50 61l23-8 27 16-26 11z"/>'],
    'food-068': ['<ellipse cx="54" cy="57" rx="32" ry="20"/><path d="M90 32h46l-7 38H98ZM37 55q15-15 32 0M105 28l20-18M99 83l34 9"/>', '<path d="M25 69Q79-10 136 69Q81 100 25 69ZM31 63l12 7 0-22 16 8 2-23 16 15 9-19 11 22 14-11 1 25 17-2"/>', '<path d="M25 46h110l-15 44H40ZM20 45q60-16 120 0M47 29q-9-9 0-19m30 19q-9-9 0-19m30 19q-9-9 0-19M53 61q24-24 48 0q-24 20-48 0Z"/>'],
    'food-070': ['<path d="M30 51h99l-14 36H46ZM24 51h110M89 45l27-31M54 45q-8-11 0-20M72 42q-8-11 0-20M39 94h83"/>', '<circle cx="80" cy="52" r="35"/><circle cx="80" cy="52" r="26"/><path d="M80 28q26 24 0 48q-26-24 0-48ZM56 52q24-26 48 0q-24 26-48 0"/>', '<ellipse cx="80" cy="77" rx="59" ry="14"/><path d="M43 65V38q36-24 73 0v27q-36 25-73 0ZM43 38q36 25 73 0M80 28v29l33 13M94 80l23 9"/>'],
  };
  return `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[id][index]}</svg>`;
}
function renderStory(j) {
  const c = CULTURES[j.id];
  const refs = text => h(text).replace(/\[(\d+)\]/g, (_, n) => `<sup><a href="#source-${n}" aria-label="查看来源 ${n}">[${n}]</a></sup>`);
  const prose = paragraphs => paragraphs.map(p => `<p>${refs(p)}</p>`).join('');
  return `<div class="shanhe-page culture-page">${header('chapters')}<main>
    <section class="culture-hero"><img src="${sceneImage(j.id)}" alt="${j.name}、地方生活与青绿山水的艺术想象" fetchpriority="high"><div class="culture-hero-copy"><a data-route href="${appUrl('/')}">← 回望山河</a><p>${j.number} / ${h(j.theme)} · ${h(c.place)}</p><h1>${c.title[0]}<br><span>${c.title[1]}</span></h1><div class="culture-title-rule"></div><p class="culture-deck">${c.deck}</p><a href="#story-intro">循文入味 ↓</a></div><div class="culture-hero-caption"><span>${j.name} · 图文长卷</span><span>AI 场景想象 · 非史料复原</span></div></section>
    <nav class="culture-nav" aria-label="长卷章节"><a href="#story-intro">01 一味初见</a><a href="#story-history">02 循味溯源</a><a href="#story-people">03 人与故事</a><a href="#story-craft">04 做法流变</a><a href="#story-sources">05 循文有据</a></nav>
    <section class="culture-intro culture-section" id="story-intro"><div><p class="eyebrow">一味初见 / ${j.name}</p><h2>${j.name}<small>一箸入口，先与滋味相逢。</small></h2><p>${c.introduction}</p><div class="culture-actions"><button class="outline-button" data-action="toggle-favorite" data-food-id="${j.id}" type="button">收藏这一味</button><button class="text-link" data-action="share-food" data-food-id="${j.id}" type="button">留一张分享笺 ↗</button></div></div><div class="culture-object"><img class="dish-still" src="${assetUrl(`models/shiwei/${j.model}.png`)}" alt="${j.name}的三维模型静态预览">${canvasStage()}${controls()}<p><span class="shanhe-scene-status" role="status">正在端上这一味</span> · 模型为现代做法的艺术表达</p></div></section>
    <section class="culture-quote"><span aria-hidden="true">“</span><blockquote>${c.quote}</blockquote><p>${c.quoteSource}</p></section>
    <section class="culture-section culture-history" id="story-history"><div class="section-side"><p class="eyebrow">02 / 循味溯源</p><h2>一味的来处，<br>藏在文字里。</h2><span class="vertical-type" aria-hidden="true">从纸上 · 到舌尖</span></div><div class="culture-prose">${prose(c.history)}<ol class="culture-timeline">${c.timeline.map(([date, title, text]) => `<li><time>${date}</time><div><h3>${title}</h3><p>${refs(text)}</p></div></li>`).join('')}</ol></div></section>
    <section class="culture-people" id="story-people"><div class="people-illustration"><img src="${sceneImage(j.id)}" alt="${j.name}相关生活场景的艺术想象" loading="lazy"><span>画意中的人间 · 非历史图像</span></div><div class="people-copy"><p class="eyebrow">03 / ${c.personTag}</p><h2>${c.personTitle}</h2><div class="culture-prose">${prose(c.person)}</div></div></section>
    <section class="culture-section culture-craft" id="story-craft"><div class="craft-heading"><p class="eyebrow">04 / 做法流变</p><h2>手上有功夫，<br><em>味里有时光。</em></h2></div><div class="culture-prose">${prose(c.evolution)}</div><div class="craft-steps">${c.steps.map(([name, text], i) => `<article>${processDrawing(i, j.id)}<span>0${i + 1}</span><h3>${name}</h3><p>${text}</p></article>`).join('')}</div><p class="craft-caption">工艺示意 · 依据本文所引地方实践概括，不作古法复原或完整食谱。</p></section>
    <section class="culture-ending"><span class="brand-stamp" aria-hidden="true">人间<br>至味</span><p>${c.ending}</p><div class="culture-actions"><button class="outline-button" type="button" data-action="toggle-favorite" data-food-id="${j.id}">收藏这一味</button><button class="text-link" type="button" data-action="share-food" data-food-id="${j.id}">分享这一卷 ↗</button></div></section>
    <section class="culture-section culture-sources" id="story-sources"><div><p class="eyebrow">05 / 循文有据</p><h2>故事有温度，<br>来处可追寻。</h2><p>文中数字可跳至对应资料。古籍、当代技艺与民间传说分别阅读。</p></div><ol>${c.sources.map(([title, type, url], i) => `<li id="source-${i + 1}"><a href="${h(url)}" target="_blank" rel="noopener"><span>0${i + 1}</span><div><strong>${title} ↗</strong><small>${type}</small></div></a></li>`).join('')}</ol></section>
    <section class="culture-scrolls"><div class="scrolls-heading"><div><p class="eyebrow">长卷未尽</p><h2>再遇一味<em>人间。</em></h2></div><a data-route href="${appUrl('/explore')}">自在寻味 ↗</a></div><div class="scroll-card-grid">${illustratedCards()}</div></section>
    </main>${footer()}</div>`;
}

export function mountJourney({ route }) {
  const root = document.querySelector('.shanhe-page');
  const abort = new AbortController();
  const active = getJourney(route.id) || JOURNEYS[0];
  const reading = route.type === 'story';
  let scene, disposed = false, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.title = reading ? `${active.name} · ${CULTURES[active.id].title.join('，')}｜食味山河` : '食味山河 · 循味入山河';
  const motionButton = root.querySelector('[data-scene-action="motion"]');
  const updateMotion = () => { motionButton.setAttribute('aria-pressed', String(still)); motionButton.textContent = still ? '启用微动' : '静观'; };
  updateMotion();
  root.addEventListener('click', event => {
    const action = event.target.closest('[data-scene-action]')?.dataset.sceneAction;
    if (action === 'left') scene?.rotate(-.3);
    if (action === 'right') scene?.rotate(.3);
    if (action === 'reset') scene?.select(active.id, reading ? 'dish' : 'overview');
    if (action === 'zoom-in') scene?.zoom(.8);
    if (action === 'zoom-out') scene?.zoom(1.25);
    if (action === 'motion') { still = !still; scene?.setStill(still); updateMotion(); }
  }, { signal: abort.signal });
  root.querySelector('#atlas-region')?.addEventListener('change', event => {
    const selected = content.foods.filter(f => f.origin.province === event.target.value);
    if (!selected.length) scene?.select(active.id, 'overview');
    else scene?.focusRegion(selected.reduce((s, f) => s + f.origin.lng, 0) / selected.length, selected.reduce((s, f) => s + f.origin.lat, 0) / selected.length);
  }, { signal: abort.signal });
  function showPlace(foods, opener) {
    openDialog(`<div class="place-dialog"><p class="eyebrow">${h(foods[0].origin.province)} · 此地 ${foods.length} 味</p><h2>一方风土，<br>几味人间。</h2><div>${foods.map(f => `<a data-route href="${foodHref(f)}"><span>${h(f.name)}</span><small>${getJourney(f.id) ? '图文长卷' : '风味资料'} ↗</small></a>`).join('')}</div></div>`, undefined, opener);
  }
  import('./shanhe-scene.js').then(async ({ createShanheScene }) => {
    if (disposed) return;
    const mounted = await createShanheScene(root.querySelector('#shanhe-scene'), { selectedId: active.id, onSelect: id => root.querySelector(`a[href="${appUrl(`/story/${id}`)}"]`)?.click(), still, signal: abort.signal, foods: reading ? [] : content.foods, onPlaceSelect: showPlace, dishOnly: reading });
    if (disposed) { mounted.dispose(); return; }
    scene = mounted; scene.select(active.id, reading ? 'dish' : 'overview', true);
    root.dataset.scene = 'ready'; root.querySelector('#shanhe-scene').dataset.ready = 'true';
    root.querySelector('.shanhe-scene-status').textContent = reading ? '拖动，细看这一味' : '山河已展开 · 150 味可寻';
  }).catch(error => {
    if (disposed || error.name === 'AbortError') return;
    root.dataset.scene = 'fallback';
    root.querySelector('.shanhe-scene-status').textContent = '立体场景暂不可用，图文与寻味名录仍可阅读';
    root.querySelectorAll('.shanhe-scene-tools button').forEach(b => { b.disabled = true; });
  });
  return () => { disposed = true; abort.abort(); scene?.dispose(); };
}
