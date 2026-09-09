import { content, h, appUrl, getFood, evidenceFor, summaryFor, foodHref, DYNASTIES, PROVINCE_SLUGS } from './content.js';
import { JOURNEYS, getJourney } from './journey-data.js';
import { favorites } from './saved.js';
import { pageShell, foodCard, foodArt, arrow } from './ui.js';
import './editorial.css';
import { corpusArticle } from './culture-corpus.js';

export function renderChapters() {
  return pageShell(`<section class="page-intro chapter-intro"><p class="eyebrow">循味成章 · 十二段相逢</p><h1>从一味，<br><em>读懂一段人间。</em></h1><p>人物的日常，岁时的惦念，一座城的烟火。<br>循着熟悉的滋味，让故事慢慢展开。</p><span class="intro-marginal" aria-hidden="true">一箸入口 · 千年山河</span></section><section class="chapter-gallery" aria-label="精选文化长卷">${JOURNEYS.map((journey, i) => `<article class="chapter-cover" style="--chapter-accent:${journey.accent}"><a class="chapter-cover-art" data-route href="${appUrl(`/story/${journey.id}`)}" aria-label="走进${journey.name}的文化长卷">${foodArt(getFood(journey.id), i < 2)}<span class="cover-number">${String(i + 1).padStart(2, '0')}</span><span class="cover-theme">${journey.theme}</span></a><div class="chapter-cover-copy"><p class="eyebrow">${journey.region} · ${journey.theme}</p><h2><a data-route href="${appUrl(`/story/${journey.id}`)}">${journey.heading[0]}<br>${journey.heading[1]}</a></h2><p>${journey.intro}</p><a class="text-link" data-route href="${appUrl(`/story/${journey.id}`)}">循味入${journey.region === '江南' ? '江南' : '山河'} ${arrow}</a></div></article>`).join('')}</section><section class="closing-note"><span>未完，待续。</span><p>还有许多地方风味，正等着与你相逢。</p><a data-route href="${appUrl('/explore')}" class="text-link">翻开寻味集 ${arrow}</a></section>`, 'chapters');
}

function collectionIntro() {
  return `<section class="page-intro"><p class="eyebrow">我的珍藏 · 烟火可留</p><h1>收在心里的，<br><em>人间烟火。</em></h1><p>有些滋味，让人想起一座城。<br>有些故事，值得留待下一次重逢。</p><span class="intro-marginal" aria-hidden="true">一味一相逢</span></section>`;
}

export function renderCollections() {
  const foods = content.foods.filter(food => favorites.has(food.id));
  return pageShell(`${collectionIntro()}<section class="collection-content" aria-label="收藏的美食">${foods.length ? `<div class="collection-toolbar"><p>你珍藏了 <strong>${foods.length}</strong> 味烟火</p><button class="quiet-button" data-action="clear-favorites" type="button">整理珍藏</button></div><div class="taste-grid">${foods.map(foodCard).join('')}</div>` : `<div class="empty-collection"><span class="empty-stamp" aria-hidden="true">待<br>相<br>逢</span><h2>这一页，等你写下第一味。</h2><p>在故事或寻味集中，点一下心形，就能把喜欢的滋味留在这里。</p><a class="primary-button" data-route href="${appUrl('/chapters')}">去遇见一味 ${arrow}</a></div>`}</section><p class="local-note">珍藏保存在当前浏览器中。</p>`, 'collections');
}

function currentFilters(route) {
  const params = new URLSearchParams(location.search);
  const requestedRegion = route.region || params.get('region') || '';
  const requestedEra = route.era || params.get('era') || '';
  return { query: params.get('q') || '', region: Object.hasOwn(PROVINCE_SLUGS, requestedRegion) ? requestedRegion : '', era: DYNASTIES.some(item => item.name === requestedEra) ? requestedEra : '', view: params.get('view') === 'map' ? 'map' : 'list' };
}

export function renderLibrary(route) {
  const filter = currentFilters(route);
  return pageShell(`<section class="page-intro library-intro"><p class="eyebrow">寻味集 · 风土有滋味</p><h1>${filter.region ? `${h(filter.region)}风物，` : '千里风物，'}<br><em>一味相逢。</em></h1><p>循着一座城、一段时光，找到心里惦念的滋味。<br>也可以什么都不找，随手翻开一页人间。</p><div class="library-count" aria-label="150 道美食，34 个地域"><strong>${content.foods.length}</strong><span>味人间<br>三十四处风土</span></div></section><section class="library-body" aria-label="美食浏览"><form class="library-filters" role="search"><label class="search-field"><span>寻找一味</span><input type="search" name="q" value="${h(filter.query)}" placeholder="美食、地域，或一段想起的故事" autocomplete="off"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6" stroke="currentColor"/><path d="m15 15 5 5" stroke="currentColor"/></svg></label><label class="select-field"><span>循地域</span><select name="region"><option value="">全部地域</option>${Object.keys(PROVINCE_SLUGS).map(region => `<option ${filter.region === region ? 'selected' : ''}>${h(region)}</option>`).join('')}</select></label><label class="select-field"><span>沿时光</span><select name="era"><option value="">全部时期</option>${DYNASTIES.map(era => `<option ${filter.era === era.name ? 'selected' : ''}>${h(era.name)}</option>`).join('')}</select></label></form><div class="library-toolbar"><p data-result-count role="status"></p><div class="view-switch" aria-label="浏览方式"><button type="button" data-library-view="list" aria-pressed="${filter.view === 'list'}">翻阅风味</button><button type="button" data-library-view="map" aria-pressed="${filter.view === 'map'}">在地图上看</button></div></div><div class="atlas-shell" ${filter.view !== 'map' ? 'hidden' : ''}><div class="atlas-caption"><span>以山河为坐标，寻人间烟火。</span><small>数字为附近美食数量，点选可展开。</small></div><div class="atlas-stage"><div id="library-map" aria-label="美食地域地图"></div><section class="atlas-selection" aria-label="所选地点的美食" hidden></section><p class="atlas-status" role="status">正在展开地图</p></div><div class="atlas-footnote"><span>坐标表示代表地域，不是门店导航。</span><details class="historical-note"><summary>叠看历史参考图</summary><div class="historical-options">${content.historical.slices.map(slice => `<button type="button" data-slice="${h(slice.id)}" aria-pressed="false">${h(slice.period)}</button>`).join('')}<p data-historical-note>历史图为近似配准，反映相应资料的约略范围。</p></div></details></div></div><div class="taste-grid library-results"></div><div class="library-more"></div></section>`, 'explore');
}

export function mountLibrary(route) {
  const filters = currentFilters(route);
  const form = document.querySelector('.library-filters');
  const abort = new AbortController();
  const root = document.querySelector('.library-body');
  let limit = 24;
  let foods = [];
  let atlas;
  let mapLoading = false;
  let selected = [];

  function remember() {
    const url = new URL(appUrl('/explore'), location.origin);
    for (const [key, value] of [['q', filters.query], ['region', filters.region], ['era', filters.era], ['view', filters.view === 'map' ? 'map' : '']]) if (value) url.searchParams.set(key, value);
    history.replaceState({ ...history.state, libraryLimit: limit }, '', url);
  }

  function select(ids) {
    selected = ids;
    const panel = root.querySelector('.atlas-selection');
    if (!ids.length) { panel.hidden = true; return; }
    panel.innerHTML = `<button class="selection-close" type="button" data-close-selection aria-label="关闭地点列表">×</button><p class="eyebrow">此地烟火</p><h2>${ids.length === 1 ? '一味相逢' : `这一处，有 ${ids.length} 味`}</h2><div class="selected-foods">${ids.map(getFood).filter(Boolean).map(food => `<a class="selected-food" data-route href="${foodHref(food)}"><span><strong>${h(food.name)}</strong><small>${h(food.origin.province)} · ${getJourney(food.id) ? '立体故事' : '地方风味'}</small></span>${arrow}</a>`).join('')}</div>`;
    panel.hidden = false;
    panel.querySelector('a')?.focus({ preventScroll: true });
  }

  async function showMap() {
    if (atlas || mapLoading || filters.view !== 'map') return;
    mapLoading = true;
    root.querySelector('.atlas-status').textContent = '正在展开地图';
    try {
      const { createAtlas } = await import('./map.js');
      if (abort.signal.aborted || filters.view !== 'map') return;
      atlas = await createAtlas(document.getElementById('library-map'), { foods, favorites, onSelect: select, signal: abort.signal, camera: history.state?.atlas, onMove: camera => history.replaceState({ ...history.state, atlas: camera }, '', location.href), onStatus: text => { if (!abort.signal.aborted) root.querySelector('.atlas-status').textContent = text; } });
      if (abort.signal.aborted || filters.view !== 'map') { atlas.dispose(); atlas = null; return; }
      atlas.update(foods, favorites, filters.era);
    } catch (error) {
      if (!abort.signal.aborted) root.querySelector('.atlas-status').textContent = '地图暂不可用，下面的美食仍可完整浏览。';
    } finally { mapLoading = false; }
  }

  function update() {
    const query = filters.query.trim().toLowerCase();
    foods = content.foods.filter(food => (!filters.region || food.origin.province === filters.region) && (!filters.era || food.dynasty === filters.era) && (!query || [food.name, summaryFor(food), food.origin.province, ...food.spread].join(' ').toLowerCase().includes(query)));
    root.querySelector('[data-result-count]').textContent = `${foods.length} 味相逢${filters.region ? ` · ${filters.region}` : ''}${filters.era ? ` · ${filters.era}` : ''}`;
    root.querySelector('.library-results').innerHTML = foods.length ? foods.slice(0, limit).map(foodCard).join('') : `<div class="empty-search"><h2>这一页，还没有找到。</h2><p>换一个地域，或试试更短的关键词。</p><button type="button" class="text-link" data-clear-filters>重新翻阅 ${arrow}</button></div>`;
    root.querySelector('.library-more').innerHTML = foods.length > limit ? `<p>已展开 ${limit} / ${foods.length} 味</p><button class="outline-button" type="button" data-more>再翻一页 ${arrow}</button>` : foods.length ? '<p>这一页的滋味，已全部展开。</p>' : '';
    root.querySelector('.atlas-selection').hidden = true;
    selected = [];
    atlas?.update(foods, favorites, filters.era);
    remember();
    showMap();
  }

  form.addEventListener('submit', event => event.preventDefault(), { signal: abort.signal });
  form.addEventListener('input', () => {
    const data = new FormData(form);
    Object.assign(filters, { query: String(data.get('q')), region: String(data.get('region')), era: String(data.get('era')) });
    limit = 24;
    update();
  }, { signal: abort.signal });
  root.addEventListener('click', event => {
    if (event.target.closest('[data-more]')) { limit += 24; update(); return; }
    if (event.target.closest('[data-clear-filters]')) {
      form.querySelectorAll('input,select').forEach(input => { input.value = ''; });
      Object.assign(filters, { query: '', region: '', era: '' }); limit = 24; update(); return;
    }
    const button = event.target.closest('[data-library-view]');
    if (button) {
      filters.view = button.dataset.libraryView;
      root.querySelectorAll('[data-library-view]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      root.querySelector('.atlas-shell').hidden = filters.view !== 'map';
      remember();
      if (filters.view === 'map') { showMap(); requestAnimationFrame(() => atlas?.resize()); }
      else { atlas?.dispose(); atlas = null; }
    }
    if (event.target.closest('[data-close-selection]')) { root.querySelector('.atlas-selection').hidden = true; root.querySelector('.maplibregl-canvas')?.focus(); }
    const sliceButton = event.target.closest('[data-slice]');
    if (sliceButton && atlas) {
      const next = sliceButton.getAttribute('aria-pressed') !== 'true' ? sliceButton.dataset.slice : null;
      root.querySelectorAll('[data-slice]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.slice === next)));
      const slice = content.historical.slices.find(item => item.id === next);
      atlas.historical(slice);
      root.querySelector('[data-historical-note]').innerHTML = slice ? `${h(slice.boundaryStatus)} <a href="${h(slice.sourceUrl)}" target="_blank" rel="noopener">${h(slice.sourceTitle)} ↗</a>` : '历史图为近似配准，反映相应资料的约略范围。';
    }
  }, { signal: abort.signal });
  document.addEventListener('savedchange', () => atlas?.update(foods, favorites, filters.era), { signal: abort.signal });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && selected.length) { root.querySelector('.atlas-selection').hidden = true; selected = []; } }, { signal: abort.signal });
  limit = Math.max(24, Number(history.state?.libraryLimit) || 24);
  update();
  return () => { abort.abort(); atlas?.dispose(); };
}

export function renderArticle(food) {
  const evidence = evidenceFor(food.id);
  const journey = getJourney(food.id);
  const related = content.foods.filter(item => item.id !== food.id && item.origin.province === food.origin.province).slice(0, 4);
  return pageShell(`<nav class="breadcrumb" aria-label="阅读位置"><a data-route href="${appUrl('/explore')}">寻味集</a><span>／</span><span>${h(food.name)}</span></nav><section class="article-hero"><div class="article-art">${foodArt(food, true)}<span>一味 · ${h(journey?.region || food.origin.province)}</span></div><div class="article-heading"><p class="eyebrow">${journey ? journey.theme : '风土与日常'}</p><h1>${h(food.name)}</h1><p class="article-summary">${h(summaryFor(food))}</p><dl><div><dt>代表地域</dt><dd>${h(food.origin.province)}</dd></div><div><dt>流传至今</dt><dd>${h(food.spread.join('、'))}</dd></div></dl><div class="article-actions">${journey ? `<a class="primary-button" data-route href="${appUrl(`/story/${food.id}`)}">走进立体故事 ${arrow}</a>` : ''}<button class="outline-button" type="button" data-action="toggle-favorite" data-food-id="${food.id}" aria-pressed="${favorites.has(food.id)}">${favorites.has(food.id) ? '已收藏' : '收藏这一味'}</button><button class="text-link" type="button" data-action="share-food" data-food-id="${food.id}">分享这一味 ${arrow}</button></div></div></section><section class="article-reading"><aside><p class="eyebrow">循文有据</p><h2>滋味有来处，<br>文字留回响。</h2><p>一段记载能说明什么，<br>也需要说清它不能说明什么。</p></aside><article>${content.culture.items[food.id] ? corpusArticle(food) : evidence ? `<p class="evidence-label">${h(evidence.period)}</p><h2>从一页旧书读起</h2><p>${h(evidence.statement)}</p><blockquote>${h(evidence.quote)}</blockquote><div class="reading-comparison"><section><h3>原典里的日常</h3><p>${h(evidence.ancientMethod)}</p></section><section><h3>今天的滋味</h3><p>${h(evidence.modernMethod)}</p></section></div><details class="source-details"><summary>版本、来源与记述范围</summary><p>${h(evidence.region)}</p><p>${h(evidence.edition)} · ${h(evidence.chapterOrPage)}</p><a class="text-link" href="${h(evidence.sourceUrl)}" target="_blank" rel="noopener">${h(evidence.sourceTitle)} ↗</a></details>` : `<h2>先认识这一味，再慢慢读懂它。</h2><p>这道地方风味已收进寻味集，具体来历仍在整理。当前资料里的时期和地域，用来帮助浏览，不作为唯一源头的证明。</p><p>你可以从原始记录继续查阅，也可以先去看看同一方水土里的其他滋味。</p><a class="text-link" href="${h(food.source)}" target="_blank" rel="noopener">查看已有记录 ↗</a>`}</article></section>${related.length ? `<section class="related-tastes"><div class="section-heading"><div><p class="eyebrow">同一方水土</p><h2>还有这些滋味。</h2></div><a class="text-link" data-route href="${appUrl(`/explore?region=${encodeURIComponent(food.origin.province)}`)}">继续寻味 ${arrow}</a></div><div class="taste-grid">${related.map(foodCard).join('')}</div></section>` : ''}`, 'explore');
}

export function renderAbout() {
  const corpusIndex = Object.entries(content.culture.items).map(([id, entry]) => `<a data-route href="${appUrl(`/food/${id}`)}"><strong>${h(getFood(id)?.name || id)}</strong><span>${h(entry.deck)}</span>${arrow}</a>`).join('');
  return pageShell(`<section class="page-intro about-intro"><p class="eyebrow">关于这部长卷</p><h1>以食为脉，<br><em>漫游山河。</em></h1><p>食味山河，希望让一次相逢从美食开始，<br>在人物、地方与岁时之间，读到中国人的日常。</p></section><section class="about-reading"><article><span>壹</span><h2>山河，是故事展开的地方。</h2><p>一块东坡肉，带我们走近苏轼笔下的黄州；一枚粽子，牵出裹叶与谷物的旧记载。地图上的位置可能是一处文本见证地，也可能是今天的代表地域。我们会把它们分开讲清。</p></article><article><span>贰</span><h2>美的表达，也需要诚实的边界。</h2><p>山河高程作了艺术夸张，菜品模型是现代形态的艺术呈现。古籍文字与其支持的结论一起保留；一段地方记载，不被写成全国唯一的起源。</p></article><article><span>叁</span><h2>喜欢的滋味，可以留住。</h2><p>珍藏保存在当前浏览器。分享图片带着故事链接，可以把一次文化相逢带给另一个人。无需注册，也没有账号与云端同步。</p></article></section><section class="source-index"><div class="section-heading"><div><p class="eyebrow">已整理的文本线索</p><h2>循文有据。</h2></div><span>${content.stories.length} 条记述</span></div>${content.stories.map(story => `<a data-route href="${appUrl(`/food/${story.foodId}`)}"><strong>${h(getFood(story.foodId)?.name || '')}</strong><span>${h(story.sourceTitle)}</span>${arrow}</a>`).join('')}<div class="section-heading"><div><p class="eyebrow">地方风味与传承技艺</p><h2>继续循味。</h2></div><span>${Object.keys(content.culture.items).length} 篇资料</span></div>${corpusIndex}<p class="local-note">根据公开机构资料整理，逐段保留来源。未整理的条目不作为已考证史实。</p><p class="local-note">地域底图、三维模型、字体和插画的来源见 <a href="${appUrl('/licenses/shiwei-assets.txt')}" target="_blank" rel="noopener">素材说明 ↗</a></p></section>`, 'about');
}

export const renderNotFound = () => pageShell(`<section class="empty-collection not-found"><span class="empty-stamp">寻<br>味</span><h1>这一页，尚未展开。</h1><p>回到山河，沿着另一味继续走。</p><a class="primary-button" data-route href="${appUrl('/')}">回望山河 ${arrow}</a></section>`);
