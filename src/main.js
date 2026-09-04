import * as maplibregl from 'maplibre-gl';
import './fonts.css';
import './style.css';

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

// 构建后 maplibre 按 import.meta.url 推导的 worker 路径不存在（rolldown 不复制该文件），
// 统一指向 public/vendor 下的显式副本，dev 与产物同路径。升级 maplibre-gl 后需同步这两个文件。
maplibregl.setWorkerUrl(`${BASE_PATH}/vendor/maplibre-gl-worker.mjs`);
const FAVORITES_KEY = 'foods-map-favorites';
const TODAY_TASTE_IDS = ['food-001', 'food-004', 'food-018', 'food-021', 'food-026', 'food-038', 'food-052', 'food-079'];
const MOBILE_DIRECT_FOOD_IDS = new Set(['food-001', 'food-046', 'food-056', 'food-063', 'food-121']);

const DYNASTIES = [
  { name: '先秦', slug: 'xian-qin', color: '#88966f' },
  { name: '秦汉', slug: 'qin-han', color: '#d2a873' },
  { name: '魏晋南北朝', slug: 'wei-jin-nan-bei', color: '#a77e59' },
  { name: '隋唐', slug: 'sui-tang', color: '#b86f4f' },
  { name: '宋元', slug: 'song-yuan', color: '#c58b62' },
  { name: '明清', slug: 'ming-qing', color: '#a74b3a' },
];

const DYNASTY_YEARS = {
  先秦: '— 公元前221年',
  秦汉: '公元前221 — 220年',
  魏晋南北朝: '220 — 589年',
  隋唐: '581 — 907年',
  宋元: '960 — 1368年',
  明清: '1368 — 1912年',
};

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

const PROVINCE_SLUGS = {
  安徽: 'anhui', 澳门: 'aomen', 北京: 'beijing', 重庆: 'chongqing', 福建: 'fujian', 甘肃: 'gansu',
  广东: 'guangdong', 广西: 'guangxi', 贵州: 'guizhou', 海南: 'hainan', 河北: 'hebei', 河南: 'henan',
  黑龙江: 'heilongjiang', 湖北: 'hubei', 湖南: 'hunan', 吉林: 'jilin', 江苏: 'jiangsu', 江西: 'jiangxi',
  辽宁: 'liaoning', 内蒙古: 'neimenggu', 宁夏: 'ningxia', 青海: 'qinghai', 山东: 'shandong', 山西: 'shanxi',
  陕西: 'shaanxi', 上海: 'shanghai', 四川: 'sichuan', 台湾: 'taiwan', 天津: 'tianjin', 西藏: 'xizang',
  香港: 'xianggang', 新疆: 'xinjiang', 云南: 'yunnan', 浙江: 'zhejiang',
};

const mapState = {
  map: null,
  resizeObserver: null,
  markers: [],
  markerTargets: [],
  selectedFoodId: null,
  activeDynasty: 'all',
  activeHistoricalSlice: null,
  lastFocusedElement: null,
  modalReturnFocus: null,
  sheetExpanded: false,
};

const state = {
  foods: [],
  foodById: new Map(),
  stories: [],
  historicalManifest: { slices: [] },
  media: { fallback: './images/foods/fallback-map.svg', items: {} },
  favorites: new Set(),
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function appUrl(path = '/') {
  const cleanPath = path.replace(/^\/+/, '');
  return `${BASE_PATH}/${cleanPath}`.replace(/\/$/, '') || `${BASE_PATH}/`;
}

function assetUrl(path = '') {
  const cleanPath = String(path).replace(/^\.?\//, '');
  return `${BASE_PATH}/${cleanPath}`;
}

function routeSegments() {
  let pathname = window.location.pathname;
  const base = BASE_PATH || '';
  if (base && pathname.startsWith(base)) pathname = pathname.slice(base.length);
  return pathname.split('/').filter(Boolean).map(segment => decodeURIComponent(segment));
}

function getRoute() {
  const [section, value] = routeSegments();
  if (!section) return { type: 'home' };
  if (section === 'dynasty' && !value) return { type: 'dynasty-index' };
  if (section === 'dynasty') return { type: 'dynasty', slug: value };
  if (section === 'province' && !value) return { type: 'province-index' };
  if (section === 'province') return { type: 'province', slug: value };
  if (section === 'food') return { type: 'food', id: value };
  if (section === 'collections') return { type: 'collections' };
  if (section === 'about') return { type: 'about' };
  return { type: 'not-found' };
}

function navigate(path) {
  const nextUrl = path.startsWith(BASE_PATH) ? path : appUrl(path);
  if (`${window.location.pathname}${window.location.search}` === nextUrl) return;
  history.pushState({}, '', nextUrl);
  render();
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

function getDynasty(slug) {
  return DYNASTIES.find(dynasty => dynasty.slug === slug || dynasty.name === slug) || null;
}

function getProvince(slug) {
  return Object.entries(PROVINCE_SLUGS).find(([, provinceSlug]) => provinceSlug === slug || slug === 'all')?.[0] || null;
}

function getFood(id) {
  return state.foodById.get(id) || null;
}

function getHistoricalSlice(id) {
  return state.historicalManifest.slices.find(slice => slice.id === id) || null;
}

function getFoodStories(food) {
  return state.stories.filter(story => story.foodId === food.id && story.defaultDisplay !== false && story.evidenceGrade !== 'D');
}

function filteredFoods(dynasty = 'all', province = null) {
  return state.foods.filter(food => (dynasty === 'all' || food.dynasty === dynasty) && (!province || food.origin.province === province));
}

function foodImage(food) {
  return assetUrl(state.media.items?.[food.id]?.src || state.media.fallback);
}

function foodImageAlt(food) {
  return state.media.items?.[food.id]?.alt || `${food.name}，${food.origin.province}起源地插画`;
}

function handleImageError(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied === 'true') return;
  image.dataset.fallbackApplied = 'true';
  image.removeAttribute('srcset');
  image.src = assetUrl(state.media.fallback || 'images/foods/fallback-map.svg');
}

function loadFavorites() {
  try {
    const values = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    return new Set(Array.isArray(values) ? values : []);
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...state.favorites]));
}

function dynastyChip(dynasty, active = false) {
  return `<span class="chip ${active ? 'chip-active' : ''}" style="--chip-color:${dynasty.color}">${escapeHtml(dynasty.name)}</span>`;
}

function breadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="面包屑导航">${items.map((item, index) => {
    const divider = index ? '<span class="breadcrumb-divider">/</span>' : '';
    const content = item.href
      ? `<a data-route href="${appUrl(item.href)}">${escapeHtml(item.label)}</a>`
      : `<span aria-current="page">${escapeHtml(item.label)}</span>`;
    return `${divider}${content}`;
  }).join('')}</nav>`;
}

function renderHeader(active = 'map') {
  const links = [
    ['map', '地图', '/'],
    ['dynasty', '朝代', '/dynasty'],
    ['province', '省份', '/province'],
    ['collections', '收藏', '/collections'],
    ['about', '关于', '/about'],
  ];
  return `
    <header class="site-header">
      <div class="utility-bar">
        <span>新中式味觉漫游</span>
        <span class="utility-right">循味 · 观史 · 去发现</span>
      </div>
      <div class="brand-row">
        <a class="brand-lockup" data-route href="${appUrl('/')}" aria-label="返回地图首页">
          <img class="brand-seal" src="${assetUrl('images/brand/brand-seal.png')}" alt="" aria-hidden="true">
          <span><strong>中国历代美食地图</strong><small>TASTE ATLAS</small></span>
        </a>
        <div class="brand-motto">以食为脉，漫游山河<br><em>在历史的烟火里，收藏每一次心动。</em></div>
        <a class="header-favorite" data-route href="${appUrl('/collections')}">
          <span class="icon icon-bookmark" aria-hidden="true">♡</span>
          <span>收藏</span><b>${state.favorites.size}</b>
        </a>
      </div>
      <nav class="main-nav" aria-label="主导航">
        <div class="nav-inner">
          ${links.map(([key, label, href]) => `<a data-route class="nav-link ${active === key ? 'is-active' : ''}" href="${appUrl(href)}">${label}</a>`).join('')}
        </div>
      </nav>
    </header>
    <nav class="mobile-bottom-nav" aria-label="移动端主导航">
      ${links.map(([key, label, href]) => `<a data-route class="mobile-nav-link ${active === key ? 'is-active' : ''}" href="${appUrl(href)}"><span class="mobile-nav-icon mobile-nav-icon-${key}" aria-hidden="true"></span><span>${label}</span></a>`).join('')}
    </nav>`;
}

function renderPageIntro({ kicker, title, description, trail }) {
  return `<div class="page-intro">
    ${breadcrumb(trail)}
    <p class="eyebrow">${escapeHtml(kicker)}</p>
    <h1>${escapeHtml(title)}</h1>
    ${description ? `<p class="page-description">${escapeHtml(description)}</p>` : ''}
  </div>`;
}

function renderDynastyFilters(active = 'all', mode = 'filter') {
  const allActive = active === 'all' ? 'is-active' : '';
  const allButton = mode === 'link'
    ? `<a class="filter-item ${allActive}" data-route href="${appUrl('/')}"><span class="filter-dot filter-dot-all">全</span><span>全部</span></a>`
    : `<button class="filter-item ${allActive}" data-action="dynasty-filter" data-dynasty="all" type="button"><span class="filter-dot filter-dot-all">全</span><span>全部</span></button>`;
  const items = DYNASTIES.map(dynasty => {
    const activeClass = active === dynasty.name ? 'is-active' : '';
    const content = `<span class="filter-dot" style="--dot-color:${dynasty.color}">${dynasty.name.slice(0, 1)}</span><span>${escapeHtml(dynasty.name)}</span>`;
    return mode === 'link'
      ? `<a class="filter-item ${activeClass}" data-route href="${appUrl(`/dynasty/${dynasty.slug}`)}">${content}</a>`
      : `<button class="filter-item ${activeClass}" data-action="dynasty-filter" data-dynasty="${escapeHtml(dynasty.name)}" type="button">${content}</button>`;
  }).join('');
  return `<div class="filter-list">${allButton}${items}</div>`;
}

function renderFoodCard(food, variant = 'full') {
  const saved = state.favorites.has(food.id);
  const compact = variant === 'compact';
  return `<article class="food-card ${compact ? 'food-card-compact' : ''}" data-food-id="${escapeHtml(food.id)}">
    <div class="food-card-image-wrap">
      <img class="food-card-image" src="${escapeHtml(foodImage(food))}" alt="${escapeHtml(foodImageAlt(food))}" loading="lazy">
      <span class="food-card-seal" aria-hidden="true">味</span>
      <button class="bookmark-button ${saved ? 'is-saved' : ''}" data-action="toggle-favorite" data-food-id="${escapeHtml(food.id)}" type="button" aria-label="${saved ? '取消收藏' : '收藏'}${escapeHtml(food.name)}">${saved ? '♥' : '♡'}</button>
    </div>
    <div class="food-card-body">
      <h3>${escapeHtml(food.name)}</h3>
      <div class="food-card-kicker">${dynastyChip(DYNASTIES.find(d => d.name === food.dynasty) || DYNASTIES[5])}<span>${escapeHtml(food.dynasty)}</span></div>
      <p class="food-origin">起源地：${escapeHtml(food.origin.province)} · ${escapeHtml(food.origin.lng)}, ${escapeHtml(food.origin.lat)}</p>
      <div class="food-card-meta"><span>现今分布</span><strong>${escapeHtml(food.spread.slice(0, 3).join('、'))}</strong></div>
      ${compact ? '' : `<p class="food-card-desc">${escapeHtml(food.desc)}</p>`}
      ${compact ? '' : `<div class="food-card-actions">
        <button class="text-action" data-action="toggle-favorite" data-food-id="${escapeHtml(food.id)}" type="button">${saved ? '已收藏' : '收藏'}</button>
        <button class="text-action" data-action="share-food" data-food-id="${escapeHtml(food.id)}" type="button">分享</button>
        <button class="primary-button" data-action="show-origin" data-food-id="${escapeHtml(food.id)}" type="button">去这里 <span>→</span></button>
      </div>
      <div class="food-card-footer"><a data-route href="${appUrl(`/food/${food.id}`)}">历史一页 <span>↗</span></a><a href="${escapeHtml(food.source)}" target="_blank" rel="noopener">资料来源 <span>↗</span></a></div>`}
    </div>
  </article>`;
}

function mapLegend() {
  return `<div class="map-legend" aria-label="地图标记图例">
    <span class="legend-title">图例</span>
    <span><i class="legend-marker marker-default"></i>待发现</span>
    <span><i class="legend-marker marker-discovered"></i>已发现</span>
    <span><i class="legend-marker marker-exploring"></i>探索中</span>
    <span><i class="legend-marker marker-selected"></i>选中</span>
    <span><i class="legend-marker marker-unavailable"></i>不可用</span>
  </div>`;
}

function renderHistoricalPanel() {
  const slices = state.historicalManifest.slices;
  const active = getHistoricalSlice(mapState.activeHistoricalSlice);
  return `<div class="historical-layer-panel" data-historical-panel>
    <div class="historical-layer-copy"><p class="eyebrow">HISTORICAL LAYER / 历史底图试点</p><strong data-historical-label>${escapeHtml(active?.label || '历史底图已关闭')}</strong><small data-historical-status>${escapeHtml(active?.boundaryStatus || '选择 1820 或 1911 查看约略范围')}</small></div>
    <div class="historical-layer-actions" role="group" aria-label="切换历史时间切片">${slices.map(slice => `<button class="historical-slice-button ${slice.id === active?.id ? 'is-active' : ''}" data-action="historical-slice" data-slice-id="${escapeHtml(slice.id)}" type="button" aria-pressed="${slice.id === active?.id}">${escapeHtml(slice.period)}</button>`).join('')}</div>
    <a class="historical-source-link" data-historical-source${active ? ` href="${escapeHtml(active.sourceUrl)}"` : ''} target="_blank" rel="noopener"${active ? '' : ' hidden'}>${active ? `${escapeHtml(active.sourceTitle)} ↗` : ''}</a>
  </div>`;
}

function renderFoodStories(food) {
  const stories = getFoodStories(food);
  if (!stories.length) {
    return `<div class="story-pending"><span class="evidence-badge evidence-pending">待考</span><p>这味暂未进入证据试点；当前不把传说或后世推断写成史实。</p></div>`;
  }
  return stories.map(story => `<div class="food-story-entry">
    <div class="history-line">${story.timeline.map((event, index) => `<div class="history-node ${index === story.timeline.length - 1 ? 'is-current' : ''}"><span>${escapeHtml(event.label)}</span><strong>${escapeHtml(event.period || String(event.year))}</strong><p>${escapeHtml(event.detail)}</p></div>`).join('')}</div>
    <div class="story-methods"><div><span>古法 / 原典</span><p>${escapeHtml(story.ancientMethod)}</p></div><div><span>现代观察</span><p>${escapeHtml(story.modernMethod)}</p></div></div>
    <div class="story-evidence"><span class="evidence-badge evidence-${escapeHtml(story.evidenceGrade.toLowerCase())}">证据 ${escapeHtml(story.evidenceGrade)}</span><p>${escapeHtml(story.statement)}</p><a class="text-link" href="${escapeHtml(story.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(story.sourceTitle)} · ${escapeHtml(story.chapterOrPage)} ↗</a></div>
  </div>`).join('');
}

function renderMapStage({ id, foods, title = '中国味觉地图', note = '点击地图上的圆点，发现一段味觉故事。' }) {
  const today = getTodayFood();
  return `<section class="map-stage-panel">
    <div class="map-stage-head"><div><p class="eyebrow">MAP / 味觉坐标</p><h2>${escapeHtml(title)}</h2></div><span>${escapeHtml(note)}</span></div>
    ${renderHistoricalPanel()}
    <div class="map-stage" id="${escapeHtml(id)}">
      <div class="map-watermark" aria-hidden="true">TASTE<br>ATLAS</div>
      ${mapLegend()}
      <div class="map-scale" aria-hidden="true"><span>0</span><i></i><span>500km</span></div>
      <aside id="map-detail-card" class="map-detail-card" hidden></aside>
      <section class="mobile-bottom-sheet" aria-labelledby="mobile-sheet-title">
        <button class="sheet-handle" data-action="toggle-sheet" type="button" aria-expanded="false" aria-controls="mobile-sheet-panel" aria-label="展开地图信息面板"><span></span></button>
        ${today ? `<button class="sheet-summary" data-action="open-food" data-food-id="${today.id}" type="button"><span>今日一味 · ${escapeHtml(today.name)}</span><i>→</i></button>` : ''}
        <div id="mobile-sheet-panel" class="mobile-sheet-panel">
          <p class="eyebrow">MOBILE FIELD NOTE</p>
          <h3 id="mobile-sheet-title">把下一站留在地图上</h3>
          <p>轻触一颗坐标，打开一味美食的起源、流动与历史一页。</p>
          <div class="sheet-stats"><span><strong>${foods.length}</strong> 个坐标</span><span>可收藏 · 可分享</span></div>
        </div>
      </section>
    </div>
  </section>`;
}

function renderDiscoveryRail() {
  const today = getTodayFood();
  const now = new Date();
  const todayDate = `${now.getMonth() + 1}月${now.getDate()}日`;
  return `<aside class="discovery-rail">
    <section class="discovery-block today-block">
      <div class="section-heading"><div><p class="eyebrow">DAILY DISCOVERY</p><h2>今日一味 <span>✦</span></h2></div><img class="discovery-flatlay-mark" src="${assetUrl('images/brand/discovery-flatlay.webp')}" alt="" aria-hidden="true"><span class="date-mark">${todayDate}</span></div>
      ${today ? `<button class="today-card" data-action="open-food" data-food-id="${today.id}" type="button"><img src="${escapeHtml(foodImage(today))}" alt="${escapeHtml(foodImageAlt(today))}"><span><small>${todayDate} · ${escapeHtml(today.origin.province)} · ${escapeHtml(today.dynasty)}</small><strong>${escapeHtml(today.name)}</strong><i class="today-story">${escapeHtml(today.desc)}</i><i class="today-tags">${today.spread.slice(0, 3).map(place => `<b>${escapeHtml(place)}</b>`).join('')}</i><em>打开详情 →</em></span></button>` : '<p class="muted">暂时没有今日推荐。</p>'}
    </section>
    <section class="discovery-block quick-links"><p class="eyebrow">从一味开始</p><a data-route href="${appUrl('/province')}"><span>01</span>按省份漫游 <b>→</b></a><a data-route href="${appUrl('/dynasty')}"><span>02</span>沿朝代回看 <b>→</b></a><a data-route href="${appUrl('/collections')}"><span>03</span>回到我的收藏 <b>→</b></a></section>
    <section class="discovery-note"><span class="note-icon">⌁</span><p>每一处坐标，都是一段可以抵达的故事。</p></section>
  </aside>`;
}

function renderMapPage() {
  mapState.activeDynasty = 'all';
  return `<div class="app-shell">
    ${renderHeader('map')}
    <main class="page map-page">
      ${renderPageIntro({ kicker: 'TASTE ATLAS / MAP', title: '新中式味觉漫游', description: '在地图上，发现中国美食的起源、流动与今日回响。', trail: [{ label: '首页' }, { label: '地图' }] })}
      <div class="map-layout">
        <aside class="map-filter-rail">
          <div class="rail-title"><span class="rail-seal">朝</span><div><p class="eyebrow">FILTER BY TIME</p><h2>朝代</h2></div></div>
          ${renderDynastyFilters()}
          <div class="rail-divider"></div>
          <a class="rail-more" data-route href="${appUrl('/province')}">探索省份 <span>→</span></a>
        </aside>
        ${renderMapStage({ id: 'map', foods: state.foods })}
        ${renderDiscoveryRail()}
      </div>
      <section class="map-footnote"><span>循味 · 观史</span><p>用一张地图，把历史留下的味道重新连起来。</p><a data-route href="${appUrl('/about')}">了解项目与资料来源 →</a></section>
    </main>
    <div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderDynastyIndex() {
  return `<div class="app-shell">
    ${renderHeader('dynasty')}
    <main class="page directory-page">
      ${renderPageIntro({ kicker: 'TASTE ATLAS / TIME', title: '沿朝代回看一桌中国', description: '从时间出发，看看一味食物如何在山河之间流动。', trail: [{ label: '首页', href: '/' }, { label: '朝代' }] })}
      <div class="dynasty-grid">${DYNASTIES.map((dynasty, index) => {
        const foods = filteredFoods(dynasty.name);
        const sample = foods[0];
        return `<a class="dynasty-tile" data-route href="${appUrl(`/dynasty/${dynasty.slug}`)}" style="--tile-color:${dynasty.color}">
          <span class="tile-index">0${index + 1}</span><span class="tile-orbit"></span><p>${escapeHtml(DYNASTY_YEARS[dynasty.name])}</p><h2>${escapeHtml(dynasty.name)}</h2><strong>${foods.length} 道美食</strong>${sample ? `<img src="${escapeHtml(foodImage(sample))}" alt="" loading="lazy">` : ''}<span class="tile-arrow">→</span>
        </a>`;
      }).join('')}</div>
    </main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderDynastyPage(dynasty) {
  const foods = filteredFoods(dynasty.name);
  return `<div class="app-shell">
    ${renderHeader('dynasty')}
    <main class="page collection-page">
      ${renderPageIntro({ kicker: `TIME / ${dynasty.slug.toUpperCase()}`, title: dynasty.name, description: `从 ${DYNASTY_YEARS[dynasty.name]}，回看这一时代的味觉坐标。`, trail: [{ label: '首页', href: '/' }, { label: '朝代', href: '/dynasty' }, { label: dynasty.name }] })}
      <div class="stats-strip"><div><small>收录美食</small><strong>${foods.length}</strong></div><div><small>起源省份</small><strong>${new Set(foods.map(food => food.origin.province)).size}</strong></div><div><small>时间跨度</small><strong>${DYNASTY_YEARS[dynasty.name]}</strong></div><div class="stats-quote">“味道，是历史最日常的注脚。”</div></div>
      <div class="split-layout dynasty-detail-layout">${renderMapStage({ id: 'dynasty-map', foods, title: `${dynasty.name} · 味觉坐标`, note: '点击标记，打开这一味的历史一页。' })}<aside class="result-rail"><div class="section-heading"><div><p class="eyebrow">SELECTED ERA</p><h2>代表美食</h2></div><span>${foods.length} 道</span></div><div class="food-list">${foods.slice(0, 8).map(food => renderFoodRow(food)).join('')}</div><a class="outline-button" data-route href="${appUrl('/province')}">按省份继续探索 <span>→</span></a></aside></div>
    </main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderProvinceIndex() {
  const counts = new Map();
  state.foods.forEach(food => counts.set(food.origin.province, (counts.get(food.origin.province) || 0) + 1));
  const provinces = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-CN'));
  return `<div class="app-shell">
    ${renderHeader('province')}
    <main class="page directory-page">
      ${renderPageIntro({ kicker: 'TASTE ATLAS / REGION', title: '从一省开始，走进一方风味', description: '把旅行灵感落在地名上，再从地名走到一味具体的食物。', trail: [{ label: '首页', href: '/' }, { label: '省份' }] })}
      <div class="directory-toolbar"><label class="search-field"><span>⌕</span><input data-province-search type="search" placeholder="搜索省份…" aria-label="搜索省份" autocomplete="off"></label><span class="toolbar-count">${provinces.length} 个地区 · ${state.foods.length} 道美食</span></div>
      <div class="province-grid" id="province-directory">${provinces.map(([province, count], index) => renderProvinceTile(province, count, index)).join('')}</div>
    </main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderProvinceTile(province, count, index) {
  const sample = state.foods.find(food => food.origin.province === province);
  return `<a class="province-tile" data-route data-province-name="${escapeHtml(province)}" href="${appUrl(`/province/${PROVINCE_SLUGS[province] || province}`)}"><span class="province-index">${String(index + 1).padStart(2, '0')}</span><div><h2>${escapeHtml(province)}</h2><p>${count} 道味觉记录</p></div>${sample ? `<img src="${escapeHtml(foodImage(sample))}" alt="" loading="lazy">` : ''}<span class="tile-arrow">↗</span></a>`;
}

function renderProvincePage(province) {
  const foods = filteredFoods('all', province);
  const dynastyCount = new Set(foods.map(food => food.dynasty)).size;
  return `<div class="app-shell">
    ${renderHeader('province')}
    <main class="page collection-page">
      ${renderPageIntro({ kicker: `REGION / ${PROVINCE_SLUGS[province]?.toUpperCase() || 'LOCAL'}`, title: province, description: `从地方风物进入，找到 ${province} 的味道如何被记住、流传与重新抵达。`, trail: [{ label: '首页', href: '/' }, { label: '省份', href: '/province' }, { label: province }] })}
      <div class="stats-strip"><div><small>收录美食</small><strong>${foods.length}</strong></div><div><small>横跨朝代</small><strong>${dynastyCount}</strong></div><div><small>现今分布</small><strong>${new Set(foods.flatMap(food => food.spread)).size}</strong></div><div class="stats-quote">${province} · 一方水土，一方滋味。</div></div>
      <div class="split-layout province-detail-layout">${renderMapStage({ id: 'province-map', foods, title: `${province} · 起源与流动`, note: '地图上的每个圆点，都是一味可以被走近的食物。' })}<aside class="result-rail"><div class="section-heading"><div><p class="eyebrow">FOOD NOTES</p><h2>这里吃什么</h2></div><span>${foods.length} 道</span></div><div class="food-list">${foods.map(food => renderFoodRow(food)).join('')}</div></aside></div>
    </main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderFoodRow(food) {
  const saved = state.favorites.has(food.id);
  return `<button class="food-row" data-action="open-food" data-food-id="${escapeHtml(food.id)}" type="button"><img src="${escapeHtml(foodImage(food))}" alt="" loading="lazy"><span><strong>${escapeHtml(food.name)}</strong><small>${escapeHtml(food.dynasty)} · ${escapeHtml(food.origin.province)}</small></span><i class="row-save ${saved ? 'is-saved' : ''}">${saved ? '♥' : '♡'}</i><b>→</b></button>`;
}

function renderFoodPage(food) {
  const related = state.foods.filter(item => item.origin.province === food.origin.province && item.id !== food.id).slice(0, 4);
  const dynasty = DYNASTIES.find(item => item.name === food.dynasty) || DYNASTIES[5];
  const storySource = getFoodStories(food)[0];
  const sourceUrl = storySource?.sourceUrl || food.source;
  const sourceTitle = storySource?.sourceTitle || '记录来源';
  return `<div class="app-shell">
    ${renderHeader('map')}
    <main class="page food-detail-page">
      ${renderPageIntro({ kicker: `FOOD / ${food.id.toUpperCase()}`, title: food.name, description: '一味食物，沿着时间与地理留下自己的路径。', trail: [{ label: '首页', href: '/' }, { label: '地图', href: '/' }, { label: food.name }] })}
      <section class="food-hero">
        <div class="food-hero-image"><img src="${escapeHtml(foodImage(food))}" alt="${escapeHtml(foodImageAlt(food))}"><span class="image-caption">${escapeHtml(food.origin.province)} · TASTE ATLAS</span></div>
        <div class="food-hero-copy"><div class="food-card-kicker">${dynastyChip(dynasty, true)}<span>${escapeHtml(DYNASTY_YEARS[food.dynasty] || '')}</span></div><h2>${escapeHtml(food.name)}</h2><p class="lead-copy">${escapeHtml(food.desc)}</p><dl class="detail-meta"><div><dt>起源地</dt><dd>${escapeHtml(food.origin.province)}</dd></div><div><dt>现今分布</dt><dd>${escapeHtml(food.spread.join('、'))}</dd></div><div><dt>历史位置</dt><dd>${escapeHtml(food.dynasty)}</dd></div></dl><div class="hero-actions"><button class="primary-button" data-action="show-origin" data-food-id="${food.id}" type="button">去这里 <span>→</span></button><button class="outline-button" data-action="share-food" data-food-id="${food.id}" type="button">下载分享卡</button><button class="round-action ${state.favorites.has(food.id) ? 'is-saved' : ''}" data-action="toggle-favorite" data-food-id="${food.id}" type="button" aria-label="${state.favorites.has(food.id) ? '取消收藏' : '收藏'}${escapeHtml(food.name)}">${state.favorites.has(food.id) ? '♥' : '♡'}</button></div></div>
      </section>
      <section class="share-preview-panel" aria-labelledby="share-preview-title"><div><p class="eyebrow">SHARE CARD / 1200 × 1600</p><h2 id="share-preview-title">把这一味带走</h2><p>竖版旅行卡保留纸色底、美食大图、朝代与起源地、一句故事，右下角二维码扫码直达本页。</p></div><div class="share-card-preview"><img src="${escapeHtml(foodImage(food))}" alt="${escapeHtml(foodImageAlt(food))}"><span>${escapeHtml(food.name)}<small>${escapeHtml(food.dynasty)} · ${escapeHtml(food.origin.province)} · 含扫码二维码</small></span></div><button class="outline-button" data-action="share-food" data-food-id="${food.id}" type="button">下载分享卡 <span>↓</span></button></section>
      <section class="food-story-grid"><article class="story-panel history-panel"><div class="section-heading"><div><p class="eyebrow">A PAGE FROM HISTORY</p><h2>历史一页</h2></div><span>循味 · 观史</span></div>${renderFoodStories(food)}</article><article class="story-panel source-panel"><div class="section-heading"><div><p class="eyebrow">SOURCE NOTE</p><h2>资料与坐标</h2></div><span>可追溯</span></div><div class="mini-map" id="food-map" aria-label="美食起源地地图"></div><p>本条记录的起源坐标为 <strong>${food.origin.lng}, ${food.origin.lat}</strong>，资料来源可在新窗口查看。</p><a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener" class="text-link">${escapeHtml(sourceTitle)} ↗</a><button class="origin-inline" data-action="show-origin" data-food-id="${food.id}" type="button">打开起源地信息 <span>→</span></button></article></section>
      ${related.length ? `<section class="related-section"><div class="section-heading"><div><p class="eyebrow">FROM THE SAME REGION</p><h2>同地关联美食</h2></div><a data-route href="${appUrl(`/province/${PROVINCE_SLUGS[food.origin.province]}`)}">看更多 →</a></div><div class="related-grid">${related.map(item => renderFoodCard(item, 'compact')).join('')}</div></section>` : ''}
    </main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderCollectionsPage() {
  const savedFoods = state.foods.filter(food => state.favorites.has(food.id));
  return `<div class="app-shell">
    ${renderHeader('collections')}
    <main class="page collection-page">
      ${renderPageIntro({ kicker: 'TASTE ATLAS / SAVED', title: '我的味觉路线', description: '把想吃的、想去的和想起的，收进一条属于自己的味觉路径。', trail: [{ label: '首页', href: '/' }, { label: '收藏' }] })}
      ${savedFoods.length ? `<div class="collection-toolbar"><span>${savedFoods.length} 道已收藏</span><button class="text-link-button" data-action="clear-favorites" type="button">清空收藏</button></div><div class="saved-grid">${savedFoods.map(food => renderFoodCard(food, 'compact')).join('')}</div>` : `<section class="empty-state"><span class="empty-orbit">♡</span><p class="eyebrow">YOUR TASTE JOURNAL</p><h2>还没有收藏</h2><p>在地图上点亮一颗星，把下一站的味道留给自己。</p><a class="primary-button" data-route href="${appUrl('/')}">开始探索 <span>→</span></a></section>`}
    </main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderAboutPage() {
  return `<div class="app-shell">
    ${renderHeader('about')}
    <main class="page about-page">
      ${renderPageIntro({ kicker: 'TASTE ATLAS / NOTES', title: '关于这张地图', description: '这是一个用食物理解中国的轻量探索工具。', trail: [{ label: '首页', href: '/' }, { label: '关于与资料' }] })}
      <div class="about-grid"><article class="about-lead"><p class="eyebrow">WHY TASTE ATLAS</p><h2>以食为脉，漫游山河。</h2><p>我们把美食的起源、朝代和今日分布放回地图，让一次点击成为一次短暂的旅行，也让历史不只停留在书页上。</p><img class="about-seal" src="${assetUrl('images/brand/brand-seal.png')}" alt="味游"></article><section class="about-list"><div><span>01</span><h3>资料来源</h3><p>每一道美食记录都保留来源入口，便于继续查阅和核对。</p><a href="#sources">查看来源说明 →</a></div><div><span>02</span><h3>地图方法</h3><p>地图上的坐标代表起源地或代表性地域，不等同于商业门店导航。</p></div><div><span>03</span><h3>设计方向</h3><p>新中式味觉漫游：让文化信息拥有轻盈、可收藏、可分享的入口。</p></div></section></div>
      <section class="source-table" id="sources"><div class="section-heading"><div><p class="eyebrow">DATA & SOURCES</p><h2>资料说明</h2></div><span>${state.foods.length} 条记录</span></div><p>当前数据为静态内容，适合浏览和学习。来源链接以记录中的 source 字段为准；如果地图资源加载失败，仍可从省份与美食页面浏览内容。</p><a class="outline-button" href="https://github.com/" target="_blank" rel="noopener">项目资料入口 <span>↗</span></a></section>
    </main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderNotFound() {
  return `<div class="app-shell">${renderHeader()}<main class="page"><section class="empty-state"><span class="empty-orbit">?</span><p class="eyebrow">404 / NOT FOUND</p><h2>这段味道暂时没有找到</h2><p>可以回到地图，从一颗新的坐标开始探索。</p><a class="primary-button" data-route href="${appUrl('/')}">回到地图 <span>→</span></a></section></main></div>`;
}

function renderLoading() {
  document.getElementById('app').innerHTML = `<div class="loading-screen"><img class="brand-seal" src="${assetUrl('images/brand/brand-seal.png')}" alt="" aria-hidden="true"><p>正在铺开地图…</p></div>`;
}

function getTodayFood() {
  const candidates = TODAY_TASTE_IDS.map(id => getFood(id)).filter(Boolean);
  if (!candidates.length) return state.foods[0] || null;
  const day = Math.floor(Date.now() / 86400000);
  return candidates[day % candidates.length];
}

function applyDynastyTerrain(map, dynasty = 'all') {
  if (!map || !map.isStyleLoaded() || !map.getLayer('terrain-layer')) return;
  const paint = DYNASTY_TERRAIN_PAINT[dynasty] || DEFAULT_TERRAIN_PAINT;
  Object.entries(paint).forEach(([property, value]) => map.setPaintProperty('terrain-layer', property, value));
}

function mapStyle() {
  return {
    version: 8,
    sources: {
      terrain: { type: 'raster', tiles: [`${BASE_PATH}/tiles/relief/{z}/{x}/{y}.webp`], tileSize: 256, minzoom: 3, maxzoom: 7 },
      atlasLines: { type: 'geojson', data: `${BASE_PATH}/map/china-atlas-lines.geojson` },
    },
    layers: [
      { id: 'terrain-layer', type: 'raster', source: 'terrain', paint: { 'raster-opacity': 1.0 } },
      { id: 'atlas-boundary', type: 'line', source: 'atlasLines', filter: ['==', ['get', 'kind'], 'boundary'], paint: { 'line-color': '#786b5b', 'line-width': 1.5, 'line-opacity': 0.7, 'line-dasharray': [2, 1.5] } },
      { id: 'atlas-boundary-labels', type: 'symbol', source: 'atlasLines', minzoom: 3.8, filter: ['==', ['get', 'kind'], 'boundary'], layout: { 'text-field': ['get', 'shapeNameZh'], 'text-size': 11, 'text-font': ['Open Sans Regular'], 'text-allow-overlap': false }, paint: { 'text-color': '#524a41', 'text-halo-color': '#f4eee4', 'text-halo-width': 1.2, 'text-opacity': 0.85 } },
      { id: 'atlas-rivers', type: 'line', source: 'atlasLines', filter: ['==', ['get', 'kind'], 'river'], paint: { 'line-color': '#466b78', 'line-width': 2, 'line-opacity': 0.78 } },
      { id: 'atlas-river-secondary', type: 'line', source: 'atlasLines', filter: ['==', ['get', 'kind'], 'waterway'], paint: { 'line-color': '#466b78', 'line-width': 1.2, 'line-opacity': 0.55, 'line-dasharray': [1, 2] } },
    ],
  };
}

function updateHistoricalPanel(slice) {
  const panel = document.querySelector('[data-historical-panel]');
  if (!panel) return;
  const label = panel.querySelector('[data-historical-label]');
  const status = panel.querySelector('[data-historical-status]');
  const source = panel.querySelector('[data-historical-source]');
  panel.classList.toggle('is-pending', !slice);
  if (label) label.textContent = slice ? slice.label : '历史底图已关闭';
  if (status) status.textContent = slice ? slice.boundaryStatus : '选择 1820 或 1911 查看约略范围';
  if (source) {
    source.hidden = !slice;
    if (slice) {
      source.href = slice.sourceUrl;
      source.textContent = `${slice.sourceTitle} ↗`;
    }
  }
  document.querySelectorAll('[data-action="historical-slice"]').forEach(button => {
    const active = Boolean(slice && button.dataset.sliceId === slice.id);
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function removeHistoricalLayers(map) {
  ['historical-capitals-label', 'historical-capitals-dot', 'historical-boundary'].forEach(id => {
    if (map.getLayer(id)) map.removeLayer(id);
  });
  ['historical-capitals', 'historical-boundary'].forEach(id => {
    if (map.getSource(id)) map.removeSource(id);
  });
  if (map.getLayer('atlas-boundary')) map.setPaintProperty('atlas-boundary', 'line-opacity', 0.7);
  if (map.getLayer('atlas-boundary-labels')) map.setPaintProperty('atlas-boundary-labels', 'text-opacity', 0.62);
}

function setHistoricalLayer() {
  const map = mapState.map;
  const slice = getHistoricalSlice(mapState.activeHistoricalSlice);
  updateHistoricalPanel(slice);
  if (!map || !map.isStyleLoaded()) return;
  removeHistoricalLayers(map);
  if (!slice) return;
  map.addSource('historical-boundary', { type: 'image', url: assetUrl(slice.asset), coordinates: slice.coordinates });
  map.addLayer({ id: 'historical-boundary', type: 'raster', source: 'historical-boundary', paint: { 'raster-opacity': 0.22, 'raster-fade-duration': 0 } });
  map.addSource('historical-capitals', {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: slice.capitals.map(capital => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [capital.lng, capital.lat] }, properties: capital })),
    },
  });
  map.addLayer({ id: 'historical-capitals-dot', type: 'circle', source: 'historical-capitals', paint: { 'circle-radius': 5, 'circle-color': '#a74b3a', 'circle-stroke-color': '#fcfaf5', 'circle-stroke-width': 2, 'circle-opacity': 0.92 } });
  map.addLayer({ id: 'historical-capitals-label', type: 'symbol', source: 'historical-capitals', layout: { 'text-field': ['get', 'name'], 'text-size': 11, 'text-offset': [0, 1.25], 'text-anchor': 'top' }, paint: { 'text-color': '#6f3d32', 'text-halo-color': '#f4eee4', 'text-halo-width': 1.3 } });
  if (map.getLayer('atlas-boundary')) map.setPaintProperty('atlas-boundary', 'line-opacity', 0.14);
  if (map.getLayer('atlas-boundary-labels')) map.setPaintProperty('atlas-boundary-labels', 'text-opacity', 0.2);
}

function initMap(containerId, foods, focus = null, dynasty = 'all') {
  const container = document.getElementById(containerId);
  if (!container) return;
  const center = focus ? [focus.lng, focus.lat] : [104, 35];
  const compactMap = window.matchMedia('(max-width: 767px)').matches;
  mapState.map = new maplibregl.Map({ container, style: mapStyle(), center, zoom: focus ? 5.5 : compactMap ? 2.9 : 4.2, minZoom: 2.5, maxZoom: 7, localIdeographFontFamily: 'Noto Sans SC' });
  mapState.map.addControl(new maplibregl.NavigationControl(), 'top-right');
  const map = mapState.map;
  if (import.meta.env.DEV) window.__foodsMap = map;
  const resizeMap = () => {
    if (mapState.map !== map || !container.isConnected) return;
    map.resize();
    positionMapCard();
  };
  mapState.resizeObserver = new ResizeObserver(resizeMap);
  mapState.resizeObserver.observe(container);
  requestAnimationFrame(resizeMap);
  map.resize();
  addFoodMarkers(foods);
  map.on('moveend', layoutMobileMarkers);
  map.on('zoomend', layoutMobileMarkers);
  map.on('load', () => {
    applyDynastyTerrain(map, dynasty === 'all' ? mapState.activeDynasty : dynasty);
    setHistoricalLayer();
    addProvinceLabels(map, container);
    requestAnimationFrame(() => requestAnimationFrame(layoutMobileMarkers));
  });
  map.on('move', positionMapCard);
  // 点击地图空白处收起详情卡片。marker 点击也会冒泡触发本事件，但 document 委托的
  // showMapCard 在其后执行，所以"点另一个 marker 换卡片"不受影响；拖拽超过容差不触发 click。
  map.on('click', () => {
    const card = document.getElementById('map-detail-card');
    if (card && !card.hidden) closeMapCard({ restoreFocus: false });
  });
  map.on('resize', () => {
    positionMapCard();
    layoutMobileMarkers();
  });
  map.once('error', event => {
    const message = event?.error?.message || '';
    if (/aborted|cancelled|canceled|could not be decoded/i.test(message)) return;
    showToast('地图资源加载失败，仍可从页面列表浏览美食。', 'warning');
  });
}

// 省名标签：symbol 文本层在本项目无 glyphs URL 时不渲染，改用 DOM marker 呈现 shapeNameZh。
let atlasCache = null;
function loadAtlas() {
  atlasCache ??= fetch(assetUrl('map/china-atlas-lines.geojson')).then(response => response.json());
  return atlasCache;
}

function featureCenter(feature) {
  let minLng = Infinity; let minLat = Infinity; let maxLng = -Infinity; let maxLat = -Infinity;
  const walk = coords => {
    if (typeof coords[0] === 'number') {
      minLng = Math.min(minLng, coords[0]); maxLng = Math.max(maxLng, coords[0]);
      minLat = Math.min(minLat, coords[1]); maxLat = Math.max(maxLat, coords[1]);
    } else coords.forEach(walk);
  };
  walk(feature.geometry.coordinates);
  return [(minLng + maxLng) / 2, (minLat + maxLat) / 2];
}

async function addProvinceLabels(map, container) {
  const atlas = await loadAtlas().catch(() => null);
  if (!atlas || mapState.map !== map || !container.isConnected) return;
  atlas.features
    .filter(feature => feature.properties?.kind === 'boundary' && feature.properties.shapeNameZh)
    .forEach(feature => {
      const el = document.createElement('span');
      el.className = 'province-label';
      el.textContent = feature.properties.shapeNameZh;
      new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(featureCenter(feature)).addTo(map);
    });
  const syncLabelVisibility = () => container.classList.toggle('hide-province-labels', map.getZoom() < 3.8);
  syncLabelVisibility();
  map.on('zoom', syncLabelVisibility);
}

function addFoodMarkers(foods) {
  if (!mapState.map) return;
  mapState.markers.forEach(marker => marker.remove());
  mapState.markers = [];
  mapState.markerTargets = [];
  const sheetCount = document.querySelector('.sheet-stats strong');
  if (sheetCount) sheetCount.textContent = String(foods.length);
  const compactMap = window.matchMedia('(max-width: 767px)').matches;
  const targets = compactMap ? buildMobileMarkerTargets(foods) : foods.map(food => ({ type: 'food', foods: [food] }));
  const desktopCounts = new Map();
  const desktopIndexes = new Map();
  if (!compactMap) foods.forEach(food => {
    const key = `${food.origin.lng},${food.origin.lat}`;
    desktopCounts.set(key, (desktopCounts.get(key) || 0) + 1);
  });
  targets.forEach(target => {
    const food = target.foods[0];
    const button = document.createElement('button');
    button.type = 'button';
    const status = target.type === 'cluster'
      ? target.foods.some(item => state.favorites.has(item.id)) ? 'discovered' : 'default'
      : markerStatus(food, 0);
    button.className = `food-marker-button marker-${status}${target.type === 'cluster' ? ' marker-cluster' : ''}`;
    button.style.setProperty('--marker-color', '#2f2a28');
    if (target.type === 'cluster') {
      button.dataset.action = 'map-cluster';
      button.dataset.foodIds = target.foods.map(item => item.id).join(',');
      button.dataset.count = String(target.foods.length);
      button.setAttribute('aria-label', `${food.origin.province}，${target.foods.length} 道美食，点击展开列表`);
      if (status === 'discovered') button.classList.add('is-discovered');
    } else {
      button.dataset.action = 'map-food';
      button.dataset.foodId = food.id;
      button.setAttribute('aria-label', `${food.name}，${food.dynasty}，${food.origin.province}`);
      if (state.favorites.has(food.id)) button.classList.add('is-discovered');
    }
    const key = `${food.origin.lng},${food.origin.lat}`;
    const index = desktopIndexes.get(key) || 0;
    desktopIndexes.set(key, index + 1);
    const count = desktopCounts.get(key) || 1;
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    const radius = count > 1 ? Math.min(52, Math.max(20, count * 6)) : 0;
    const offset = compactMap ? [0, 0] : [Math.cos(angle) * radius, Math.sin(angle) * radius];
    const marker = new maplibregl.Marker({ element: button, offset }).setLngLat([food.origin.lng, food.origin.lat]).addTo(mapState.map);
    mapState.markers.push(marker);
    mapState.markerTargets.push({ marker, target });
  });
  if (compactMap) requestAnimationFrame(layoutMobileMarkers);
}

function buildMobileMarkerTargets(foods) {
  const groups = new Map();
  foods.forEach(food => {
    const key = `${food.origin.lng},${food.origin.lat}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(food);
  });
  const targets = [];
  groups.forEach(group => {
    const direct = group.filter(food => MOBILE_DIRECT_FOOD_IDS.has(food.id));
    const remainder = group.filter(food => !MOBILE_DIRECT_FOOD_IDS.has(food.id));
    direct.forEach(food => targets.push({ type: 'food', foods: [food], priority: true }));
    if (remainder.length === 1) targets.push({ type: 'food', foods: remainder });
    if (remainder.length > 1) targets.push({ type: 'cluster', foods: remainder });
  });
  return targets;
}

function layoutMobileMarkers() {
  if (!mapState.map || window.innerWidth >= 768 || !mapState.markerTargets.length) return;
  const stage = mapState.map.getContainer();
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const halfTouch = 23;
  const stageRect = stage.getBoundingClientRect();
  const visibleTop = Math.max(0, -stageRect.top);
  const visibleBottom = Math.min(height, window.innerHeight - stageRect.top);
  const blockedRects = [...document.querySelectorAll('.map-legend, .mobile-bottom-sheet, .mobile-bottom-nav, .maplibregl-ctrl')]
    .map(element => element.getBoundingClientRect())
    .filter(rect => rect.width && rect.height);
  const occupied = [];
  const clear = (point) => point.x >= halfTouch && point.x <= width - halfTouch
    && point.y >= visibleTop + halfTouch && point.y <= visibleBottom - halfTouch
    && !blockedRects.some(rect => {
      const x = stageRect.left + point.x;
      const y = stageRect.top + point.y;
      const guard = 2;
      return x >= rect.left - guard && x <= rect.right + guard && y >= rect.top - guard && y <= rect.bottom + guard;
    })
    && !occupied.some(other => Math.abs(point.x - other.x) < halfTouch && Math.abs(point.y - other.y) < halfTouch);
  const grid = [];
  for (let y = visibleTop + halfTouch; y <= visibleBottom - halfTouch; y += 24) {
    for (let x = halfTouch; x <= width - halfTouch; x += 24) grid.push({ x, y });
  }
  const targets = [...mapState.markerTargets].sort((a, b) => Number(b.target.priority) - Number(a.target.priority));
  targets.forEach(({ marker, target }) => {
    const food = target.foods[0];
    const projected = mapState.map.project([food.origin.lng, food.origin.lat]);
    const inView = projected.x >= -halfTouch && projected.x <= width + halfTouch
      && projected.y >= visibleTop - halfTouch && projected.y <= visibleBottom + halfTouch;
    if (!inView) {
      marker.setOffset([0, 0]);
      return;
    }
    const candidates = [{ x: Math.max(halfTouch, Math.min(width - halfTouch, projected.x)), y: Math.max(visibleTop + halfTouch, Math.min(visibleBottom - halfTouch, projected.y)) }, ...grid]
      .sort((a, b) => ((a.x - projected.x) ** 2 + (a.y - projected.y) ** 2) - ((b.x - projected.x) ** 2 + (b.y - projected.y) ** 2));
    const chosen = candidates.find(clear) || { x: halfTouch, y: halfTouch };
    marker.setOffset([chosen.x - projected.x, chosen.y - projected.y]);
    occupied.push(chosen);
  });
}

function markerStatus(food, index) {
  if (!food?.origin) return 'unavailable';
  if (mapState.selectedFoodId === food.id) return 'selected';
  if (state.favorites.has(food.id)) return 'discovered';
  if (index < Math.max(5, Math.ceil(state.foods.length * 0.08))) return 'exploring';
  return 'default';
}

function showMapCard(food, trigger = document.activeElement) {
  const card = document.getElementById('map-detail-card');
  if (!card) return;
  mapState.selectedFoodId = food.id;
  mapState.lastFocusedElement = trigger;
  card.innerHTML = `<button class="card-close" data-action="close-map-card" type="button" aria-label="关闭详情">×</button>${renderFoodCard(food)}`;
  card.hidden = false;
  document.querySelector('.mobile-bottom-sheet')?.classList.add('is-detail-open');
  mapState.markers.forEach(marker => {
    const element = marker.getElement();
    const foodIds = element?.dataset.foodIds?.split(',') || [];
    element?.classList.toggle('is-selected', element?.dataset.foodId === food.id || foodIds.includes(food.id));
  });
  if (window.innerWidth >= 768) requestAnimationFrame(positionMapCard);
}

function showMapCluster(foods, trigger = document.activeElement) {
  const card = document.getElementById('map-detail-card');
  if (!card || !foods.length) return;
  mapState.selectedFoodId = null;
  mapState.lastFocusedElement = trigger;
  card.innerHTML = `<button class="card-close" data-action="close-map-card" type="button" aria-label="关闭详情">×</button><div class="cluster-card-body"><p class="eyebrow">MAP / 附近坐标</p><h3>这一处有 ${foods.length} 味</h3><p>选择一条记录，打开它的历史卡片。</p><div class="cluster-food-list">${foods.map(food => `<button class="cluster-food-option" data-action="map-food" data-food-id="${escapeHtml(food.id)}" type="button"><span>${escapeHtml(food.name)}</span><small>${escapeHtml(food.dynasty)} · ${escapeHtml(food.origin.province)}</small></button>`).join('')}</div></div>`;
  card.hidden = false;
  document.querySelector('.mobile-bottom-sheet')?.classList.add('is-detail-open');
  mapState.markers.forEach(marker => marker.getElement()?.classList.remove('is-selected'));
  requestAnimationFrame(() => card.querySelector('.cluster-food-option')?.focus());
}

function focusMapFood() {
  if (!mapState.map) return;
  positionMapCard();
}

function positionMapCard() {
  const card = document.getElementById('map-detail-card');
  const food = getFood(mapState.selectedFoodId);
  if (!card || card.hidden || !food || !mapState.map || window.innerWidth < 768) return;
  const stage = mapState.map.getContainer();
  const point = mapState.map.project([food.origin.lng, food.origin.lat]);
  const gutter = 16;
  const cardWidth = card.offsetWidth;
  const cardHeight = card.offsetHeight;
  let left = point.x + 24;
  let top = point.y - cardHeight - 20;
  if (left + cardWidth > stage.clientWidth - gutter) left = point.x - cardWidth - 24;
  if (top < gutter) top = point.y + 24;
  card.style.left = `${Math.max(gutter, Math.min(left, stage.clientWidth - cardWidth - gutter))}px`;
  card.style.top = `${Math.max(gutter, Math.min(top, stage.clientHeight - cardHeight - gutter))}px`;
  card.style.right = 'auto';
  card.style.bottom = 'auto';
}

// restoreFocus 仅用于键盘/Escape 等需要归还焦点的场景；点击地图空白收起时不抢焦点。
function closeMapCard({ restoreFocus = true } = {}) {
  const card = document.getElementById('map-detail-card');
  if (card) card.hidden = true;
  document.querySelector('.mobile-bottom-sheet')?.classList.remove('is-detail-open');
  mapState.selectedFoodId = null;
  mapState.markers.forEach(marker => marker.getElement()?.classList.remove('is-selected'));
  if (restoreFocus && mapState.lastFocusedElement?.isConnected) mapState.lastFocusedElement.focus();
  mapState.lastFocusedElement = null;
}

function destroyMap() {
  mapState.resizeObserver?.disconnect();
  mapState.resizeObserver = null;
  mapState.markers.forEach(marker => marker.remove());
  mapState.markers = [];
  mapState.markerTargets = [];
  if (import.meta.env.DEV) window.__foodsMap = null;
  if (mapState.map) mapState.map.remove();
  mapState.map = null;
  mapState.selectedFoodId = null;
  mapState.lastFocusedElement = null;
}

function showOriginModal(food) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  mapState.modalReturnFocus = document.activeElement;
  root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="origin-modal" role="dialog" aria-modal="true" aria-labelledby="origin-title"><button class="card-close" data-action="close-modal" type="button" aria-label="关闭">×</button><p class="eyebrow">ORIGIN / P1</p><h2 id="origin-title">${escapeHtml(food.name)}的起源地</h2><p class="modal-lead">P1 阶段先为你标出这味美食从哪里来；后续版本将接入腾讯地图路线导航。</p><div class="origin-location"><span class="origin-pin">⌖</span><div><strong>${escapeHtml(food.origin.province)}</strong><small>${escapeHtml(food.origin.lng)}, ${escapeHtml(food.origin.lat)}</small></div></div><div class="origin-actions"><button class="outline-button" data-action="copy-origin" data-food-id="${food.id}" type="button">复制坐标</button><a class="primary-button" data-route href="${appUrl(`/province/${PROVINCE_SLUGS[food.origin.province] || food.origin.province}`)}">查看当地美食 <span>→</span></a></div><p class="modal-footnote">导航能力将在后续版本接入腾讯地图。</p></section></div>`;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => root.querySelector('.origin-modal .card-close')?.focus());
}

function closeOriginModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
  document.body.classList.remove('modal-open');
  if (mapState.modalReturnFocus?.isConnected) mapState.modalReturnFocus.focus();
  mapState.modalReturnFocus = null;
}

function clearRouteTransientUi() {
  closeOriginModal();
  if (document.getElementById('map-detail-card')) closeMapCard();
  mapState.sheetExpanded = false;
}

async function copyOrigin(food) {
  const text = `${food.name}｜${food.origin.province}｜${food.origin.lng}, ${food.origin.lat}`;
  try {
    await navigator.clipboard.writeText(text);
    showToast('起源地坐标已复制');
  } catch {
    const input = document.createElement('textarea');
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    input.remove();
    showToast('起源地坐标已复制');
  }
}

function toggleFavorite(food) {
  if (state.favorites.has(food.id)) {
    state.favorites.delete(food.id);
    showToast('已取消收藏');
  } else {
    state.favorites.add(food.id);
    showToast('已加入收藏');
  }
  saveFavorites();
  if (getRoute().type === 'collections') {
    render();
    return;
  }
  const saved = state.favorites.has(food.id);
  document.querySelectorAll(`[data-food-id="${food.id}"]`).forEach(element => {
    if (element.matches('.bookmark-button')) {
      element.classList.toggle('is-saved', saved);
      element.setAttribute('aria-label', `${saved ? '取消收藏' : '收藏'}${food.name}`);
      element.textContent = saved ? '♥' : '♡';
    }
    if (element.matches('.round-action')) {
      element.classList.toggle('is-saved', saved);
      element.setAttribute('aria-label', `${saved ? '取消收藏' : '收藏'}${food.name}`);
      element.textContent = saved ? '♥' : '♡';
    }
  });
  const count = document.querySelector('.header-favorite b');
  if (count) count.textContent = state.favorites.size;
}

function showToast(message, kind = 'success') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = `<div class="toast toast-${kind}">${escapeHtml(message)}</div>`;
  window.setTimeout(() => { root.innerHTML = ''; }, 2600);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  let line = '';
  let lines = 0;
  for (const char of text) {
    const next = line + char;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      line = char;
      lines += 1;
      if (lines >= maxLines) break;
    } else line = next;
  }
  if (lines < maxLines && line) ctx.fillText(line, x, y + lines * lineHeight);
  return y + Math.min(lines + 1, maxLines) * lineHeight;
}

function loadImage(src) {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

async function downloadShareCard(food) {
  await Promise.all([
    document.fonts.load('700 64px "Noto Serif SC"'),
    document.fonts.load('25px "Noto Serif SC"'),
    document.fonts.load('20px "Noto Serif SC"'),
    document.fonts.load('24px "Noto Sans SC"'),
    document.fonts.load('500 16px "Noto Sans SC"'),
    document.fonts.load('14px "Noto Sans SC"'),
  ]).catch(() => {});
  await document.fonts.ready.catch(() => {});
  const [sealImage, mapTexture] = await Promise.all([
    loadImage(assetUrl('images/brand/brand-seal.png')),
    loadImage(assetUrl('images/brand/share-card-map-texture.webp')),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  // 纸色底 + 细金边框
  ctx.fillStyle = '#f4eee4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (mapTexture) {
    ctx.save();
    ctx.globalAlpha = 0.48;
    ctx.drawImage(mapTexture, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
  ctx.strokeStyle = '#b99a62';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
  ctx.strokeStyle = 'rgba(185, 154, 98, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
  // 顶部栏目线
  ctx.fillStyle = '#526875';
  ctx.font = '500 16px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.letterSpacing = '4px';
  ctx.fillText('中国历代美食地图 · TASTE ATLAS', 88, 112);
  ctx.letterSpacing = '0px';
  // 朱砂印章角标
  if (sealImage) {
    ctx.drawImage(sealImage, 1044, 72, 68, 68);
  } else {
    ctx.fillStyle = '#a74b3a';
    ctx.fillRect(1044, 72, 68, 68);
    ctx.fillStyle = '#fcfaf5';
    ctx.font = '20px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('味', 1078, 100);
    ctx.fillText('游', 1078, 126);
  }
  // 菜名 + 朝代胶囊 + 起源地
  ctx.fillStyle = '#2f2a28';
  ctx.font = '700 64px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  wrapText(ctx, food.name, 600, 220, 1000, 78, 2);
  ctx.font = '24px "Noto Sans SC", sans-serif';
  const pillWidth = ctx.measureText(food.dynasty).width + 36;
  ctx.beginPath();
  ctx.roundRect(600 - pillWidth / 2, 258, pillWidth, 44, 22);
  ctx.fillStyle = 'rgba(167, 75, 58, 0.08)';
  ctx.fill();
  ctx.strokeStyle = '#a74b3a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#a74b3a';
  ctx.fillText(food.dynasty, 600, 289);
  ctx.fillStyle = '#2f2a28';
  ctx.fillText(`起源地 · ${food.origin.province}`, 600, 348);
  // 食物大图
  const image = await loadImage(foodImage(food));
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(110, 396, 980, 620, 18);
  ctx.clip();
  ctx.fillStyle = '#e9e1d2';
  ctx.fillRect(110, 396, 980, 620);
  if (image) {
    const ratio = Math.max(980 / image.width, 620 / image.height);
    const width = image.width * ratio;
    const height = image.height * ratio;
    ctx.drawImage(image, 110 + (980 - width) / 2, 396 + (620 - height) / 2, width, height);
  } else {
    ctx.fillStyle = 'rgba(167, 75, 58, 0.5)';
    ctx.font = '700 120px "Noto Serif SC", serif';
    ctx.fillText('味', 600, 760);
  }
  ctx.restore();
  ctx.strokeStyle = '#b99a62';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(110, 396, 980, 620, 18);
  ctx.stroke();
  // 一句故事（desc 原文）
  ctx.fillStyle = '#2f2a28';
  ctx.font = '25px "Noto Serif SC", serif';
  ctx.textAlign = 'left';
  wrapText(ctx, food.desc, 110, 1096, 980, 44, 3);
  // 分隔线
  ctx.strokeStyle = '#dcd1c0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(88, 1328);
  ctx.lineTo(1112, 1328);
  ctx.stroke();
  // 品牌落款
  if (sealImage) {
    ctx.drawImage(sealImage, 88, 1360, 44, 44);
  } else {
    ctx.fillStyle = '#a74b3a';
    ctx.fillRect(88, 1360, 44, 44);
    ctx.fillStyle = '#fcfaf5';
    ctx.font = '20px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('味', 110, 1390);
  }
  ctx.fillStyle = '#2f2a28';
  ctx.font = '24px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('中国历代美食地图', 150, 1382);
  ctx.fillStyle = '#526875';
  ctx.font = '14px "Noto Sans SC", sans-serif';
  ctx.letterSpacing = '3px';
  ctx.fillText('TASTE ATLAS · MODERN TASTE JOURNAL', 150, 1412);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#a74b3a';
  ctx.font = '20px "Noto Serif SC", serif';
  ctx.fillText('以食为脉，漫游山河', 88, 1456);
  // 右下角二维码：扫码直达该美食详情页
  const detailUrl = `${window.location.origin}${appUrl(`/food/${food.id}`)}`;
  const { default: QRCode } = await import('qrcode');
  const qrDataUrl = await QRCode.toDataURL(detailUrl, { width: 300, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#2f2a28', light: '#f4eee4' } });
  const qrImage = await loadImage(qrDataUrl);
  if (qrImage) ctx.drawImage(qrImage, 952, 1360, 150, 150);
  ctx.fillStyle = '#716962';
  ctx.font = '14px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('扫码看这一味', 1027, 1536);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    showToast('分享卡生成失败，请稍后重试。', 'warning');
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${food.id}-taste-atlas-card.png`;
  link.click();
  URL.revokeObjectURL(url);
  showToast('竖版分享卡已下载');
}

function bindEvents() {
  document.addEventListener('click', handleClick);
  document.addEventListener('error', handleImageError, true);
  document.addEventListener('input', event => {
    if (!event.target.matches('[data-province-search]')) return;
    const query = event.target.value.trim().toLowerCase();
    document.querySelectorAll('[data-province-name]').forEach(item => {
      item.hidden = !item.dataset.provinceName.toLowerCase().includes(query);
    });
  });
  window.addEventListener('popstate', render);
  document.addEventListener('keydown', event => {
    const modal = document.querySelector('.origin-modal');
    if (modal) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOriginModal();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = [...modal.querySelectorAll('button, a[href]')].filter(element => !element.disabled);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (event.key === 'Escape') {
      closeMapCard();
    }
  });
}

function handleClick(event) {
  const routeLink = event.target.closest('a[data-route]');
  if (routeLink) {
    event.preventDefault();
    navigate(new URL(routeLink.href).pathname);
    return;
  }
  const action = event.target.closest('[data-action]');
  if (!action) return;
  const food = action.dataset.foodId ? getFood(action.dataset.foodId) : null;
  switch (action.dataset.action) {
    case 'map-food':
      if (food) {
        showMapCard(food, action);
        focusMapFood();
      }
      break;
    case 'map-cluster': {
      const foods = action.dataset.foodIds.split(',').map(id => getFood(id)).filter(Boolean);
      showMapCluster(foods, action);
      break;
    }
    case 'open-food':
      if (food) navigate(`/food/${food.id}`);
      break;
      case 'dynasty-filter':
        mapState.activeDynasty = action.dataset.dynasty;
        document.querySelectorAll('[data-action="dynasty-filter"]').forEach(button => button.classList.toggle('is-active', button.dataset.dynasty === mapState.activeDynasty));
        addFoodMarkers(filteredFoods(mapState.activeDynasty));
        applyDynastyTerrain(mapState.map, mapState.activeDynasty);
        setHistoricalLayer();
        closeMapCard();
        break;
      case 'historical-slice':
        mapState.activeHistoricalSlice = mapState.activeHistoricalSlice === action.dataset.sliceId ? null : action.dataset.sliceId;
        setHistoricalLayer();
      break;
    case 'toggle-favorite':
      if (food) toggleFavorite(food);
      break;
    case 'share-food':
      if (food) downloadShareCard(food);
      break;
    case 'show-origin':
      if (food) showOriginModal(food);
      break;
    case 'copy-origin':
      if (food) copyOrigin(food);
      break;
    case 'close-map-card':
      closeMapCard();
      break;
    case 'close-modal':
      if (action.classList.contains('modal-backdrop') && event.target !== action) return;
      closeOriginModal();
      break;
    case 'toggle-sheet': {
      const sheet = action.closest('.mobile-bottom-sheet');
      if (!sheet) break;
      mapState.sheetExpanded = !sheet.classList.contains('is-expanded');
      sheet.classList.toggle('is-expanded', mapState.sheetExpanded);
      action.setAttribute('aria-expanded', String(mapState.sheetExpanded));
      action.setAttribute('aria-label', `${mapState.sheetExpanded ? '收起' : '展开'}地图信息面板`);
      break;
    }
    case 'retry-load':
      bootstrap();
      break;
    case 'clear-favorites':
      state.favorites.clear();
      saveFavorites();
      render();
      break;
    default:
      break;
  }
}

async function render() {
  clearRouteTransientUi();
  destroyMap();
  const route = getRoute();
  mapState.activeHistoricalSlice = null;
  let markup;
  if (route.type === 'home') markup = renderMapPage();
  else if (route.type === 'dynasty-index') markup = renderDynastyIndex();
  else if (route.type === 'province-index') markup = renderProvinceIndex();
  else if (route.type === 'collections') markup = renderCollectionsPage();
  else if (route.type === 'about') markup = renderAboutPage();
  else if (route.type === 'dynasty') {
    const dynasty = getDynasty(route.slug);
    markup = dynasty ? renderDynastyPage(dynasty) : renderNotFound();
  } else if (route.type === 'province') {
    const province = getProvince(route.slug);
    markup = province ? renderProvincePage(province) : renderNotFound();
  } else if (route.type === 'food') {
    const food = getFood(route.id);
    markup = food ? renderFoodPage(food) : renderNotFound();
  } else markup = renderNotFound();
  document.getElementById('app').innerHTML = markup;
  const mapTarget = route.type === 'home' ? ['map', filteredFoods(), null, 'all'] : route.type === 'dynasty' && getDynasty(route.slug) ? ['dynasty-map', filteredFoods(getDynasty(route.slug).name), null, getDynasty(route.slug).name] : route.type === 'province' && getProvince(route.slug) ? ['province-map', filteredFoods('all', getProvince(route.slug))] : route.type === 'food' && getFood(route.id) ? ['food-map', [getFood(route.id)], getFood(route.id).origin] : null;
  if (mapTarget) initMap(...mapTarget);
}

async function bootstrap() {
  renderLoading();
  try {
    const safeJson = response => response?.ok ? response.json().catch(() => null) : Promise.resolve(null);
    const [foodsResponse, mediaResponse, storiesResponse, historicalResponse] = await Promise.all([
      fetch(`${BASE_PATH}/data/foods.json`),
      fetch(`${BASE_PATH}/data/food-images.json`).catch(() => null),
      fetch(`${BASE_PATH}/data/food-stories.json`).catch(() => null),
      fetch(`${BASE_PATH}/map/historical/index.json`).catch(() => null),
    ]);
    if (!foodsResponse.ok) throw new Error(`foods HTTP ${foodsResponse.status}`);
    state.foods = await foodsResponse.json();
    const [media, stories, historical] = await Promise.all([safeJson(mediaResponse), safeJson(storiesResponse), safeJson(historicalResponse)]);
    if (media) state.media = media;
    if (stories) state.stories = stories.stories || [];
    if (historical) state.historicalManifest = historical;
    state.foodById = new Map(state.foods.map(food => [food.id, food]));
    state.favorites = loadFavorites();
    render();
  } catch (error) {
  document.getElementById('app').innerHTML = `<div class="loading-screen load-error"><img class="brand-seal" src="${assetUrl('images/brand/brand-seal.png')}" alt="" aria-hidden="true"><p class="eyebrow">DATA / UNAVAILABLE</p><h1>美食资料暂时无法载入</h1><p>请检查本地数据路径，或稍后重新尝试。</p><button class="primary-button" data-action="retry-load" type="button">重新加载 <span>↻</span></button></div>`;
  }
}

bindEvents();
bootstrap();
