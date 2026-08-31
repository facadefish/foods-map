import * as maplibregl from 'maplibre-gl';
import './style.css';

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');
const FAVORITES_KEY = 'foods-map-favorites';
const TODAY_TASTE_IDS = ['food-001', 'food-004', 'food-018', 'food-021', 'food-026', 'food-038', 'food-052', 'food-079'];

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
  markers: [],
  selectedFoodId: null,
  activeDynasty: 'all',
};

const state = {
  foods: [],
  foodById: new Map(),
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
  const nextUrl = path.startsWith('/') ? path : `/${path}`;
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

function filteredFoods(dynasty = 'all', province = null) {
  return state.foods.filter(food => (dynasty === 'all' || food.dynasty === dynasty) && (!province || food.origin.province === province));
}

function foodImage(food) {
  return assetUrl(state.media.items?.[food.id]?.src || state.media.fallback);
}

function foodImageAlt(food) {
  return state.media.items?.[food.id]?.alt || `${food.name}，${food.origin.province}起源地插画`;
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
          <span class="brand-seal">味<br>游</span>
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
    </header>`;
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
      <div class="food-card-kicker"><span>${escapeHtml(food.origin.province)}</span>${dynastyChip(DYNASTIES.find(d => d.name === food.dynasty) || DYNASTIES[5])}</div>
      <h3>${escapeHtml(food.name)}</h3>
      <p class="food-origin">起源地：${escapeHtml(food.origin.province)} · ${escapeHtml(food.origin.lng)}, ${escapeHtml(food.origin.lat)}</p>
      ${compact ? '' : `<p class="food-card-desc">${escapeHtml(food.desc)}</p>`}
      <div class="food-card-meta"><span>现今分布</span><strong>${escapeHtml(food.spread.slice(0, 3).join('、'))}</strong></div>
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
    <span><i class="legend-marker marker-discovered"></i>已发现</span>
    <span><i class="legend-marker marker-exploring"></i>探索中</span>
    <span><i class="legend-marker marker-unvisited"></i>未探索</span>
  </div>`;
}

function renderMapStage({ id, foods, title = '中国味觉地图', note = '点击地图上的圆点，发现一段味觉故事。' }) {
  return `<section class="map-stage-panel">
    <div class="map-stage-head"><div><p class="eyebrow">MAP / 味觉坐标</p><h2>${escapeHtml(title)}</h2></div><span>${escapeHtml(note)}</span></div>
    <div class="map-stage" id="${escapeHtml(id)}">
      <div class="map-watermark" aria-hidden="true">TASTE<br>ATLAS</div>
      ${mapLegend()}
      <div class="map-scale" aria-hidden="true"><span>0</span><i></i><span>500km</span></div>
      <aside id="map-detail-card" class="map-detail-card" hidden></aside>
    </div>
  </section>`;
}

function renderDiscoveryRail() {
  const today = getTodayFood();
  return `<aside class="discovery-rail">
    <section class="discovery-block today-block">
      <div class="section-heading"><div><p class="eyebrow">DAILY DISCOVERY</p><h2>今日一味 <span>✦</span></h2></div><span class="date-mark">轮换中</span></div>
      ${today ? `<button class="today-card" data-action="open-food" data-food-id="${today.id}" type="button"><img src="${escapeHtml(foodImage(today))}" alt="${escapeHtml(foodImageAlt(today))}"><span><small>${escapeHtml(today.origin.province)} · ${escapeHtml(today.dynasty)}</small><strong>${escapeHtml(today.name)}</strong><em>打开详情 →</em></span></button>` : '<p class="muted">暂时没有今日推荐。</p>'}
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
  return `<div class="app-shell">
    ${renderHeader('map')}
    <main class="page food-detail-page">
      ${renderPageIntro({ kicker: `FOOD / ${food.id.toUpperCase()}`, title: food.name, description: '一味食物，沿着时间与地理留下自己的路径。', trail: [{ label: '首页', href: '/' }, { label: '地图', href: '/' }, { label: food.name }] })}
      <section class="food-hero">
        <div class="food-hero-image"><img src="${escapeHtml(foodImage(food))}" alt="${escapeHtml(foodImageAlt(food))}"><span class="image-caption">${escapeHtml(food.origin.province)} · TASTE ATLAS</span></div>
        <div class="food-hero-copy"><div class="food-card-kicker">${dynastyChip(dynasty, true)}<span>${escapeHtml(DYNASTY_YEARS[food.dynasty] || '')}</span></div><h2>${escapeHtml(food.name)}</h2><p class="lead-copy">${escapeHtml(food.desc)}</p><dl class="detail-meta"><div><dt>起源地</dt><dd>${escapeHtml(food.origin.province)}</dd></div><div><dt>现今分布</dt><dd>${escapeHtml(food.spread.join('、'))}</dd></div><div><dt>历史位置</dt><dd>${escapeHtml(food.dynasty)}</dd></div></dl><div class="hero-actions"><button class="primary-button" data-action="show-origin" data-food-id="${food.id}" type="button">去这里 <span>→</span></button><button class="outline-button" data-action="share-food" data-food-id="${food.id}" type="button">下载分享卡</button><button class="round-action ${state.favorites.has(food.id) ? 'is-saved' : ''}" data-action="toggle-favorite" data-food-id="${food.id}" type="button" aria-label="收藏${escapeHtml(food.name)}">${state.favorites.has(food.id) ? '♥' : '♡'}</button></div></div>
      </section>
      <section class="food-story-grid"><article class="story-panel history-panel"><div class="section-heading"><div><p class="eyebrow">A PAGE FROM HISTORY</p><h2>历史一页</h2></div><span>循味 · 观史</span></div><div class="history-line"><div class="history-node is-current"><span>${escapeHtml(food.dynasty)}</span><strong>${escapeHtml(DYNASTY_YEARS[food.dynasty] || '')}</strong><p>${escapeHtml(food.desc)}</p></div><div class="history-node"><span>今日</span><strong>继续流动</strong><p>从起源地走向更多餐桌，留下属于今天的理解。</p></div></div></article><article class="story-panel source-panel"><div class="section-heading"><div><p class="eyebrow">SOURCE NOTE</p><h2>资料与坐标</h2></div><span>可追溯</span></div><div class="mini-map" id="food-map" aria-label="美食起源地地图"></div><p>本条记录的起源坐标为 <strong>${food.origin.lng}, ${food.origin.lat}</strong>，资料来源可在新窗口查看。</p><a href="${escapeHtml(food.source)}" target="_blank" rel="noopener" class="text-link">查看资料来源 ↗</a><button class="origin-inline" data-action="show-origin" data-food-id="${food.id}" type="button">打开起源地信息 <span>→</span></button></article></section>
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
      <div class="about-grid"><article class="about-lead"><p class="eyebrow">WHY TASTE ATLAS</p><h2>以食为脉，漫游山河。</h2><p>我们把美食的起源、朝代和今日分布放回地图，让一次点击成为一次短暂的旅行，也让历史不只停留在书页上。</p><div class="about-seal">味<br>游</div></article><section class="about-list"><div><span>01</span><h3>资料来源</h3><p>每一道美食记录都保留来源入口，便于继续查阅和核对。</p><a href="#sources">查看来源说明 →</a></div><div><span>02</span><h3>地图方法</h3><p>地图上的坐标代表起源地或代表性地域，不等同于商业门店导航。</p></div><div><span>03</span><h3>设计方向</h3><p>新中式味觉漫游：让文化信息拥有轻盈、可收藏、可分享的入口。</p></div></section></div>
      <section class="source-table" id="sources"><div class="section-heading"><div><p class="eyebrow">DATA & SOURCES</p><h2>资料说明</h2></div><span>${state.foods.length} 条记录</span></div><p>当前数据为静态内容，适合浏览和学习。来源链接以记录中的 source 字段为准；如果地图资源加载失败，仍可从省份与美食页面浏览内容。</p><a class="outline-button" href="https://github.com/" target="_blank" rel="noopener">项目资料入口 <span>↗</span></a></section>
    </main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>
  </div>`;
}

function renderNotFound() {
  return `<div class="app-shell">${renderHeader()}<main class="page"><section class="empty-state"><span class="empty-orbit">?</span><p class="eyebrow">404 / NOT FOUND</p><h2>这段味道暂时没有找到</h2><p>可以回到地图，从一颗新的坐标开始探索。</p><a class="primary-button" data-route href="${appUrl('/')}">回到地图 <span>→</span></a></section></main></div>`;
}

function renderLoading() {
  document.getElementById('app').innerHTML = `<div class="loading-screen"><span class="brand-seal">味<br>游</span><p>正在铺开地图…</p></div>`;
}

function getTodayFood() {
  const candidates = TODAY_TASTE_IDS.map(id => getFood(id)).filter(Boolean);
  if (!candidates.length) return state.foods[0] || null;
  const day = Math.floor(Date.now() / 86400000);
  return candidates[day % candidates.length];
}

function mapStyle() {
  return {
    version: 8,
    sources: { terrain: { type: 'raster', tiles: [`${BASE_PATH}/tiles/relief/{z}/{x}/{y}.webp`], tileSize: 256, minzoom: 3, maxzoom: 7 } },
    layers: [{ id: 'terrain-layer', type: 'raster', source: 'terrain', paint: { 'raster-opacity': 1 } }],
  };
}

function initMap(containerId, foods, focus = null) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const center = focus ? [focus.lng, focus.lat] : [104, 35];
  mapState.map = new maplibregl.Map({ container, style: mapStyle(), center, zoom: focus ? 5.5 : 4.2, minZoom: 3, maxZoom: 7 });
  mapState.map.addControl(new maplibregl.NavigationControl(), 'top-right');
  mapState.map.on('load', () => {
    addFoodMarkers(foods);
    if (focus && !prefersReducedMotion) mapState.map.flyTo({ center, zoom: 6, duration: 600 });
  });
  mapState.map.once('error', () => showToast('地图资源加载失败，仍可从页面列表浏览美食。', 'warning'));
}

function addFoodMarkers(foods) {
  if (!mapState.map) return;
  mapState.markers.forEach(marker => marker.remove());
  mapState.markers = [];
  const counts = new Map();
  foods.forEach(food => {
    const key = `${food.origin.lng},${food.origin.lat}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  const indexes = new Map();
  foods.forEach(food => {
    const key = `${food.origin.lng},${food.origin.lat}`;
    const index = indexes.get(key) || 0;
    const count = counts.get(key);
    indexes.set(key, index + 1);
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    const radius = count > 1 ? Math.min(52, Math.max(20, count * 6)) : 0;
    const dynasty = DYNASTIES.find(item => item.name === food.dynasty) || DYNASTIES[5];
    const el = document.createElement('div');
    el.className = 'food-marker';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'food-marker-button';
    button.style.setProperty('--marker-color', dynasty.color);
    button.setAttribute('aria-label', `${food.name}，${food.dynasty}，${food.origin.province}`);
    button.dataset.action = 'map-food';
    button.dataset.foodId = food.id;
    if (state.favorites.has(food.id)) button.classList.add('is-discovered');
    const openMarker = event => {
      event.stopPropagation();
      showMapCard(food);
      mapState.map?.flyTo({ center: [food.origin.lng, food.origin.lat], zoom: 5.5, duration: prefersReducedMotion ? 0 : 600 });
    };
    button.addEventListener('click', openMarker);
    el.appendChild(button);
    el.addEventListener('click', event => {
      if (event.target === button) return;
      showMapCard(food);
      mapState.map?.flyTo({ center: [food.origin.lng, food.origin.lat], zoom: 5.5, duration: prefersReducedMotion ? 0 : 600 });
    });
    const marker = new maplibregl.Marker({ element: el, offset: [Math.cos(angle) * radius, Math.sin(angle) * radius] }).setLngLat([food.origin.lng, food.origin.lat]).addTo(mapState.map);
    mapState.markers.push(marker);
  });
}

function showMapCard(food) {
  const card = document.getElementById('map-detail-card');
  if (!card) return;
  mapState.selectedFoodId = food.id;
  card.innerHTML = `<button class="card-close" data-action="close-map-card" type="button" aria-label="关闭详情">×</button>${renderFoodCard(food)}`;
  card.hidden = false;
  mapState.markers.forEach(marker => marker.getElement().querySelector('button')?.classList.toggle('is-selected', marker.getElement().querySelector('button')?.dataset.foodId === food.id));
}

function closeMapCard() {
  const card = document.getElementById('map-detail-card');
  if (card) card.hidden = true;
  mapState.selectedFoodId = null;
  mapState.markers.forEach(marker => marker.getElement().querySelector('button')?.classList.remove('is-selected'));
}

function destroyMap() {
  mapState.markers.forEach(marker => marker.remove());
  mapState.markers = [];
  if (mapState.map) mapState.map.remove();
  mapState.map = null;
  mapState.selectedFoodId = null;
}

function showOriginModal(food) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="origin-modal" role="dialog" aria-modal="true" aria-labelledby="origin-title"><button class="card-close" data-action="close-modal" type="button" aria-label="关闭">×</button><p class="eyebrow">ORIGIN / P1</p><h2 id="origin-title">${escapeHtml(food.name)}的起源地</h2><p class="modal-lead">P1 阶段先为你标出这味美食从哪里来；后续版本将接入腾讯地图路线导航。</p><div class="origin-location"><span class="origin-pin">⌖</span><div><strong>${escapeHtml(food.origin.province)}</strong><small>${escapeHtml(food.origin.lng)}, ${escapeHtml(food.origin.lat)}</small></div></div><div class="origin-actions"><button class="outline-button" data-action="copy-origin" data-food-id="${food.id}" type="button">复制坐标</button><a class="primary-button" data-route href="${appUrl(`/province/${PROVINCE_SLUGS[food.origin.province] || food.origin.province}`)}">查看当地美食 <span>→</span></a></div><p class="modal-footnote">导航能力将在后续版本接入腾讯地图。</p></section></div>`;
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
  document.querySelectorAll(`[data-food-id="${food.id}"]`).forEach(element => {
    if (element.matches('.bookmark-button')) {
      element.classList.toggle('is-saved', state.favorites.has(food.id));
      element.textContent = state.favorites.has(food.id) ? '♥' : '♡';
    }
    if (element.matches('.round-action')) {
      element.classList.toggle('is-saved', state.favorites.has(food.id));
      element.textContent = state.favorites.has(food.id) ? '♥' : '♡';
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
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f4eee4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#d7c7ad';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
  ctx.globalAlpha = 0.18;
  for (let x = 70; x < 1150; x += 72) {
    ctx.beginPath();
    ctx.arc(x, 260 + (x % 240), 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#a74b3a';
  ctx.fillRect(84, 92, 58, 58);
  ctx.fillStyle = '#fffaf2';
  ctx.font = '28px serif';
  ctx.textAlign = 'center';
  ctx.fillText('味', 113, 130);
  ctx.fillStyle = '#2f2a28';
  ctx.textAlign = 'left';
  ctx.font = '24px sans-serif';
  ctx.fillText('中国历代美食地图', 172, 118);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#526875';
  ctx.letterSpacing = '4px';
  ctx.fillText('TASTE ATLAS  ·  MODERN TASTE JOURNAL', 172, 145);
  ctx.fillStyle = '#2f2a28';
  ctx.font = '58px serif';
  wrapText(ctx, food.name, 84, 250, 1030, 72, 2);
  ctx.fillStyle = '#a74b3a';
  ctx.font = '22px sans-serif';
  ctx.fillText(`${food.dynasty}  ·  ${food.origin.province}`, 88, 390);
  const image = await loadImage(foodImage(food));
  if (image) {
    const ratio = Math.max(1030 / image.width, 660 / image.height);
    const width = image.width * ratio;
    const height = image.height * ratio;
    ctx.save();
    ctx.beginPath();
    ctx.rect(84, 440, 1030, 660);
    ctx.clip();
    ctx.drawImage(image, 84 + (1030 - width) / 2, 440 + (660 - height) / 2, width, height);
    ctx.restore();
  }
  ctx.strokeStyle = '#b99a62';
  ctx.lineWidth = 3;
  ctx.strokeRect(84, 440, 1030, 660);
  ctx.fillStyle = '#2f2a28';
  ctx.font = '25px sans-serif';
  ctx.fillText(`起源地  ${food.origin.province}`, 88, 1170);
  ctx.fillStyle = '#526875';
  ctx.font = '21px sans-serif';
  wrapText(ctx, `现今分布  ${food.spread.join('、')}`, 88, 1215, 1020, 36, 2);
  ctx.fillStyle = '#2f2a28';
  ctx.font = '24px serif';
  wrapText(ctx, food.desc, 88, 1320, 1020, 42, 4);
  ctx.fillStyle = '#a74b3a';
  ctx.font = '18px sans-serif';
  ctx.fillText('以食为脉，漫游山河；在历史的烟火里，收藏每一次心动。', 88, 1490);
  ctx.fillStyle = '#526875';
  ctx.font = '16px sans-serif';
  ctx.fillText(`ID ${food.id}  ·  资料来源见详情页`, 88, 1530);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;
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
  document.addEventListener('input', event => {
    if (!event.target.matches('[data-province-search]')) return;
    const query = event.target.value.trim().toLowerCase();
    document.querySelectorAll('[data-province-name]').forEach(item => {
      item.hidden = !item.dataset.provinceName.toLowerCase().includes(query);
    });
  });
  window.addEventListener('popstate', render);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMapCard();
      document.querySelector('.modal-backdrop')?.remove();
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
        showMapCard(food);
        mapState.map?.flyTo({ center: [food.origin.lng, food.origin.lat], zoom: 5.5, duration: prefersReducedMotion ? 0 : 600 });
      }
      break;
    case 'open-food':
      if (food) navigate(`/food/${food.id}`);
      break;
    case 'dynasty-filter':
      mapState.activeDynasty = action.dataset.dynasty;
      document.querySelectorAll('[data-action="dynasty-filter"]').forEach(button => button.classList.toggle('is-active', button.dataset.dynasty === mapState.activeDynasty));
      addFoodMarkers(filteredFoods(mapState.activeDynasty));
      closeMapCard();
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
      action.closest('.modal-backdrop')?.remove();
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
  destroyMap();
  const route = getRoute();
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
  const mapTarget = route.type === 'home' ? ['map', filteredFoods()] : route.type === 'dynasty' && getDynasty(route.slug) ? ['dynasty-map', filteredFoods(getDynasty(route.slug).name)] : route.type === 'province' && getProvince(route.slug) ? ['province-map', filteredFoods('all', getProvince(route.slug))] : route.type === 'food' && getFood(route.id) ? ['food-map', [getFood(route.id)], getFood(route.id).origin] : null;
  if (mapTarget) initMap(...mapTarget);
}

async function bootstrap() {
  renderLoading();
  try {
    const [foodsResponse, mediaResponse] = await Promise.all([fetch(`${BASE_PATH}/data/foods.json`), fetch(`${BASE_PATH}/data/food-images.json`)]);
    if (!foodsResponse.ok) throw new Error(`foods HTTP ${foodsResponse.status}`);
    state.foods = await foodsResponse.json();
    if (mediaResponse.ok) state.media = await mediaResponse.json();
    state.foodById = new Map(state.foods.map(food => [food.id, food]));
    state.favorites = loadFavorites();
    render();
  } catch (error) {
    console.error('加载美食资料失败:', error);
    document.getElementById('app').innerHTML = `<div class="loading-screen"><span class="brand-seal">味<br>游</span><h1>美食资料暂时无法载入</h1><p>请检查网络或稍后刷新重试。</p></div>`;
  }
}

bindEvents();
bootstrap();
