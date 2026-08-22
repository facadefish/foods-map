import * as maplibregl from 'maplibre-gl';

// 状态
let foods = [];
let map;
let markers = [];
let mapReady = false;
let currentDynasty = 'all';
let currentProvince = null;
let detailTrigger = null;

// 朝代颜色
const DYNASTY_COLORS = {
  '先秦': '#6b8e23',
  '秦汉': '#b8860b',
  '魏晋南北朝': '#8b6914',
  '隋唐': '#cd853f',
  '宋元': '#a0522d',
  '明清': '#8b4513',
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileMedia = window.matchMedia('(max-width: 768px)');
const moveDuration = prefersReducedMotion ? 0 : 1000;

function getFilteredFoods() {
  return currentDynasty === 'all'
    ? foods
    : foods.filter(food => food.dynasty === currentDynasty);
}

// 初始化地图
function initMap() {
  try {
    map = new maplibregl.Map({
    container: 'map',
    style: {
      version: 8,
      sources: {
        'terrain': {
          type: 'raster',
          tiles: ['./tiles/relief/{z}/{x}/{y}.webp'],
          tileSize: 256,
          minzoom: 3,
          maxzoom: 7,
        },
      },
      layers: [
        {
          id: 'terrain-layer',
          type: 'raster',
          source: 'terrain',
          paint: {
            'raster-opacity': 1,
          },
        },
      ],
    },
    center: [104, 35],
    zoom: 4,
    minZoom: 3,
    maxZoom: 7,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    map.on('load', () => {
      mapReady = true;
      if (foods.length) addFoodMarkers();
    });
    map.once('error', () => {
      const status = document.getElementById('app-status');
      status.textContent = '部分地图资源加载失败，仍可从省份列表浏览美食资料。';
      status.hidden = false;
    });
  } catch (error) {
    console.error('地图加载失败:', error);
    const status = document.getElementById('app-status');
    status.textContent = '地图暂时不可用，仍可从省份列表浏览美食资料。';
    status.hidden = false;
  }
}

// 加载美食数据
async function loadFoods() {
  const status = document.getElementById('app-status');
  try {
    const resp = await fetch('./data/foods.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    foods = await resp.json();
    if (!Array.isArray(foods)) throw new Error('数据格式错误');
    if (mapReady) addFoodMarkers();
    renderProvinceList();
  } catch (e) {
    console.error('加载美食数据失败:', e);
    status.textContent = '美食资料暂时无法载入，请稍后刷新重试。';
    status.hidden = false;
  }
}

// 添加美食标记
function addFoodMarkers() {
  if (!mapReady) return;
  markers.forEach(marker => marker.remove());
  markers = [];

  const filtered = currentProvince
    ? getFilteredFoods().filter(food => food.origin.province === currentProvince)
    : getFilteredFoods();

  const coordinateCounts = new Map();
  filtered.forEach(food => {
    const key = `${food.origin.lng},${food.origin.lat}`;
    coordinateCounts.set(key, (coordinateCounts.get(key) || 0) + 1);
  });
  const coordinateIndexes = new Map();

  filtered.forEach(food => {
    const key = `${food.origin.lng},${food.origin.lat}`;
    const index = coordinateIndexes.get(key) || 0;
    const count = coordinateCounts.get(key);
    coordinateIndexes.set(key, index + 1);
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    const radius = count > 1 ? Math.min(60, Math.max(22, count * 7)) : 0;

    const el = document.createElement('div');
    el.className = 'food-marker';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'food-marker-button';
    button.style.setProperty('--marker-color', DYNASTY_COLORS[food.dynasty] || '#888');
    button.setAttribute('aria-label', `${food.name}，${food.dynasty}，${food.origin.province}`);
    button.addEventListener('click', () => showDetail(food));
    el.appendChild(button);

    const marker = new maplibregl.Marker({
      element: el,
      offset: [Math.cos(angle) * radius, Math.sin(angle) * radius],
    })
      .setLngLat([food.origin.lng, food.origin.lat])
      .addTo(map);
    markers.push(marker);
  });
}

// 显示详情卡
function showDetail(food) {
  detailTrigger = document.activeElement;
  document.getElementById('detail-name').textContent = food.name;
  document.getElementById('detail-dynasty').textContent = food.dynasty;
  document.getElementById('detail-origin').textContent = food.origin.province;
  document.getElementById('detail-spread').textContent = food.spread.join('、');
  document.getElementById('detail-desc').textContent = food.desc;
  const sourceLink = document.getElementById('detail-source');
  sourceLink.href = food.source;
  document.getElementById('detail-card').hidden = false;
  document.getElementById('detail-close').focus({ preventScroll: true });
}

// 渲染省份列表
function renderProvinceList() {
  const provinceCounts = {};
  getFilteredFoods().forEach(f => {
    const p = f.origin.province;
    provinceCounts[p] = (provinceCounts[p] || 0) + 1;
  });

  const list = document.getElementById('province-list');
  list.innerHTML = '';

  Object.entries(provinceCounts)
    .sort((a, b) => a[0].localeCompare(b[0], 'zh-CN'))
    .forEach(([province, count]) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'province-item';
      const name = document.createElement('span');
      name.className = 'province-name';
      name.textContent = province;
      const countLabel = document.createElement('span');
      countLabel.className = 'province-count';
      countLabel.textContent = `${count} 道`;
      item.append(name, countLabel);
      item.addEventListener('click', () => selectProvince(province));
      list.appendChild(item);
    });
}

// 选择省份
function selectProvince(province) {
  currentProvince = province;
  const provinceFoods = getFilteredFoods().filter(f => f.origin.province === province);
  addFoodMarkers();

  document.getElementById('province-list').style.display = 'none';
  document.querySelector('.panel-search').style.display = 'none';
  const foodList = document.getElementById('food-list');
  foodList.style.display = 'block';
  document.getElementById('current-province').textContent = `${province} (${provinceFoods.length} 道)`;

  const container = document.getElementById('province-foods');
  container.innerHTML = '';
  provinceFoods.forEach(food => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'food-item';
    const name = document.createElement('span');
    name.className = 'food-name';
    name.textContent = food.name;
    const dynasty = document.createElement('span');
    dynasty.className = 'food-dynasty';
    dynasty.textContent = food.dynasty;
    item.append(name, dynasty);
    item.addEventListener('click', () => {
      showDetail(food);
      map?.flyTo({
        center: [food.origin.lng, food.origin.lat],
        zoom: 6,
        duration: moveDuration,
      });
    });
    container.appendChild(item);
  });

  // 飞到省份中心
  if (provinceFoods.length > 0) {
    const avgLng = provinceFoods.reduce((s, f) => s + f.origin.lng, 0) / provinceFoods.length;
    const avgLat = provinceFoods.reduce((s, f) => s + f.origin.lat, 0) / provinceFoods.length;
    map?.flyTo({ center: [avgLng, avgLat], zoom: 6, duration: moveDuration });
  }
}

// 返回省份列表
function backToProvinces() {
  currentProvince = null;
  addFoodMarkers();
  document.getElementById('province-list').style.display = 'block';
  document.querySelector('.panel-search').style.display = 'block';
  document.getElementById('food-list').style.display = 'none';
}

function resetPanelForViewport() {
  const panel = document.getElementById('panel');
  const toggle = document.getElementById('panel-toggle');
  panel.classList.remove('collapsed', 'expanded');
  toggle.textContent = mobileMedia.matches ? '▲' : '◀';
  toggle.setAttribute('aria-expanded', String(!mobileMedia.matches));
  toggle.setAttribute('aria-label', `${mobileMedia.matches ? '展开' : '收起'}省份面板`);
}

// 初始化事件
function initEvents() {
  // 朝代切换
  document.querySelectorAll('.dynasty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dynasty-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      currentDynasty = btn.dataset.dynasty;
      document.getElementById('detail-card').hidden = true;
      backToProvinces();
      renderProvinceList();
    });
  });

  // 面板切换
  document.getElementById('panel-toggle').addEventListener('click', () => {
    const panel = document.getElementById('panel');
    const isMobile = mobileMedia.matches;
    const isOpen = isMobile
      ? panel.classList.toggle('expanded')
      : !panel.classList.toggle('collapsed');
    const toggle = document.getElementById('panel-toggle');
    toggle.textContent = isMobile ? (isOpen ? '▼' : '▲') : (isOpen ? '◀' : '▶');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', `${isOpen ? '收起' : '展开'}省份面板`);
  });

  // 返回按钮
  document.getElementById('back-to-provinces').addEventListener('click', backToProvinces);

  // 关闭详情卡
  document.getElementById('detail-close').addEventListener('click', () => {
    document.getElementById('detail-card').hidden = true;
    detailTrigger?.focus({ preventScroll: true });
  });

  // 搜索省份
  document.getElementById('province-search').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    document.querySelectorAll('.province-item').forEach(item => {
      const name = item.querySelector('.province-name').textContent;
      item.style.display = name.includes(query) ? '' : 'none';
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !document.getElementById('detail-card').hidden) {
      document.getElementById('detail-close').click();
    }
  });

  mobileMedia.addEventListener('change', resetPanelForViewport);

}

// 启动
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.dynasty-btn').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
  });
  initMap();
  initEvents();
  resetPanelForViewport();
  loadFoods();
});
