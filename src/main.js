import * as maplibregl from 'maplibre-gl';

// 状态
let foods = [];
let map;
let currentDynasty = 'all';
let currentProvince = null;

// 朝代颜色
const DYNASTY_COLORS = {
  '先秦': '#6b8e23',
  '秦汉': '#b8860b',
  '魏晋南北朝': '#8b6914',
  '隋唐': '#cd853f',
  '宋元': '#a0522d',
  '明清': '#8b4513',
};

// 初始化地图
function initMap() {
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
    loadFoods();
  });
}

// 加载美食数据
async function loadFoods() {
  try {
    const resp = await fetch('./data/foods.json');
    foods = await resp.json();
    addFoodMarkers();
    renderProvinceList();
  } catch (e) {
    console.error('加载美食数据失败:', e);
  }
}

// 添加美食标记
function addFoodMarkers() {
  // 清除现有标记
  document.querySelectorAll('.maplibregl-marker').forEach(el => el.remove());

  const filtered = currentDynasty === 'all'
    ? foods
    : foods.filter(f => f.dynasty === currentDynasty);

  filtered.forEach(food => {
    const el = document.createElement('div');
    el.className = 'food-marker';
    el.style.cssText = `
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: ${DYNASTY_COLORS[food.dynasty] || '#888'};
      border: 2px solid white;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      transition: transform 0.2s;
    `;

    el.addEventListener('mouseenter', () => {
      el.style.transform = 'scale(1.5)';
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'scale(1)';
    });

    const marker = new maplibregl.Marker({ element: el })
      .setLngLat([food.origin.lng, food.origin.lat])
      .addTo(map);

    el.addEventListener('click', () => showDetail(food));
  });
}

// 显示详情卡
function showDetail(food) {
  document.getElementById('detail-name').textContent = food.name;
  document.getElementById('detail-dynasty').textContent = food.dynasty;
  document.getElementById('detail-origin').textContent = food.origin.province;
  document.getElementById('detail-spread').textContent = food.spread.join('、');
  document.getElementById('detail-desc').textContent = food.desc;
  const sourceLink = document.getElementById('detail-source');
  sourceLink.href = food.source;
  document.getElementById('detail-card').style.display = 'block';
}

// 渲染省份列表
function renderProvinceList() {
  const provinceCounts = {};
  foods.forEach(f => {
    const p = f.origin.province;
    provinceCounts[p] = (provinceCounts[p] || 0) + 1;
  });

  const list = document.getElementById('province-list');
  list.innerHTML = '';

  Object.entries(provinceCounts)
    .sort((a, b) => a[0].localeCompare(b[0], 'zh-CN'))
    .forEach(([province, count]) => {
      const item = document.createElement('div');
      item.className = 'province-item';
      item.innerHTML = `
        <span class="province-name">${province}</span>
        <span class="province-count">${count} 道</span>
      `;
      item.addEventListener('click', () => selectProvince(province));
      list.appendChild(item);
    });
}

// 选择省份
function selectProvince(province) {
  currentProvince = province;
  const provinceFoods = foods.filter(f => f.origin.province === province);

  document.getElementById('province-list').style.display = 'none';
  document.querySelector('.panel-search').style.display = 'none';
  const foodList = document.getElementById('food-list');
  foodList.style.display = 'block';
  document.getElementById('current-province').textContent = `${province} (${provinceFoods.length} 道)`;

  const container = document.getElementById('province-foods');
  container.innerHTML = '';
  provinceFoods.forEach(food => {
    const item = document.createElement('div');
    item.className = 'food-item';
    item.innerHTML = `
      <span class="food-name">${food.name}</span>
      <span class="food-dynasty">${food.dynasty}</span>
    `;
    item.addEventListener('click', () => {
      showDetail(food);
      map.flyTo({
        center: [food.origin.lng, food.origin.lat],
        zoom: 6,
        duration: 1000,
      });
    });
    container.appendChild(item);
  });

  // 飞到省份中心
  if (provinceFoods.length > 0) {
    const avgLng = provinceFoods.reduce((s, f) => s + f.origin.lng, 0) / provinceFoods.length;
    const avgLat = provinceFoods.reduce((s, f) => s + f.origin.lat, 0) / provinceFoods.length;
    map.flyTo({ center: [avgLng, avgLat], zoom: 6, duration: 1000 });
  }
}

// 返回省份列表
function backToProvinces() {
  currentProvince = null;
  document.getElementById('province-list').style.display = 'block';
  document.querySelector('.panel-search').style.display = 'block';
  document.getElementById('food-list').style.display = 'none';
}

// 初始化事件
function initEvents() {
  // 朝代切换
  document.querySelectorAll('.dynasty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dynasty-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentDynasty = btn.dataset.dynasty;
      addFoodMarkers();
    });
  });

  // 面板切换
  document.getElementById('panel-toggle').addEventListener('click', () => {
    const panel = document.getElementById('panel');
    panel.classList.toggle('collapsed');
    document.getElementById('panel-toggle').textContent =
      panel.classList.contains('collapsed') ? '▶' : '◀';
  });

  // 返回按钮
  document.getElementById('back-to-provinces').addEventListener('click', backToProvinces);

  // 关闭详情卡
  document.getElementById('detail-close').addEventListener('click', () => {
    document.getElementById('detail-card').style.display = 'none';
  });

  // 搜索省份
  document.getElementById('province-search').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    document.querySelectorAll('.province-item').forEach(item => {
      const name = item.querySelector('.province-name').textContent;
      item.style.display = name.includes(query) ? '' : 'none';
    });
  });

  // 移动端面板展开
  if (window.innerWidth <= 768) {
    document.getElementById('panel-toggle').addEventListener('click', () => {
      const panel = document.getElementById('panel');
      panel.classList.toggle('expanded');
    });
  }
}

// 启动
document.addEventListener('DOMContentLoaded', () => {
  initMap();
  initEvents();
});
