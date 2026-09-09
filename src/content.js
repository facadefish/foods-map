import { getJourney } from './journey-data.js';

export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const content = { foods: [], byId: new Map(), stories: [], culture: { items: {}, sources: {}, coverage: {} }, media: { items: {} }, historical: { slices: [] } };
export const h = (value = '') => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
export const appUrl = (path = '/') => `${BASE}/${path.replace(/^\/+/, '')}`;
export const assetUrl = path => appUrl(path.replace(/^\.\//, ''));
export const getFood = id => content.byId.get(id);
export const evidenceFor = id => content.stories.find(story => story.foodId === id && story.defaultDisplay !== false && story.evidenceGrade !== 'D');
export const summaryFor = food => content.culture.items[food.id]?.deck || getJourney(food.id)?.summary || evidenceFor(food.id)?.statement || `地域名录中的${food.name}。历史与手艺资料待核。`;
export const foodHref = food => appUrl(getJourney(food.id) ? `/story/${food.id}` : `/food/${food.id}`);
export const foodCutout = food => content.media.items[food.id]?.src ? assetUrl(content.media.items[food.id].src) : null;
export const foodImage = food => {
  const journey = getJourney(food.id);
  return journey ? assetUrl(`images/culture/${journey.id}-scene.webp`) : content.media.items[food.id]?.src ? assetUrl(content.media.items[food.id].src) : null;
};

async function readData(path, optional = false) {
  try {
    const response = await fetch(assetUrl(path), { signal: AbortSignal.timeout(optional ? 4000 : 12000) });
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    if (!optional) throw error;
    return null;
  }
}

export async function loadContent() {
  const [foods, media, stories, historical, culture] = await Promise.all([
    readData('data/foods.json'), readData('data/food-images.json', true),
    readData('data/food-stories.json', true), readData('map/historical/index.json', true),
    readData('data/food-culture.json', true),
  ]);
  if (!Array.isArray(foods) || !foods.length) throw new Error('美食资料格式有误');
  content.foods = foods;
  content.byId = new Map(foods.map(food => [food.id, food]));
  content.media = media || { items: {} };
  content.stories = stories?.stories || [];
  content.historical = historical || { slices: [] };
  content.culture = culture || { items: {}, sources: {}, coverage: {} };
}

export const DYNASTIES = [
  { name: '先秦', slug: 'xian-qin', color: '#88966f' },
  { name: '秦汉', slug: 'qin-han', color: '#d2a873' },
  { name: '魏晋南北朝', slug: 'wei-jin-nan-bei', color: '#a77e59' },
  { name: '隋唐', slug: 'sui-tang', color: '#b86f4f' },
  { name: '宋元', slug: 'song-yuan', color: '#c58b62' },
  { name: '明清', slug: 'ming-qing', color: '#a74b3a' },
];

export const DYNASTY_YEARS = {
  先秦: '— 公元前221年',
  秦汉: '公元前221 — 220年',
  魏晋南北朝: '220 — 589年',
  隋唐: '581 — 907年',
  宋元: '960 — 1368年',
  明清: '1368 — 1912年',
};

export const PROVINCE_SLUGS = {
  安徽: 'anhui', 澳门: 'aomen', 北京: 'beijing', 重庆: 'chongqing', 福建: 'fujian', 甘肃: 'gansu',
  广东: 'guangdong', 广西: 'guangxi', 贵州: 'guizhou', 海南: 'hainan', 河北: 'hebei', 河南: 'henan',
  黑龙江: 'heilongjiang', 湖北: 'hubei', 湖南: 'hunan', 吉林: 'jilin', 江苏: 'jiangsu', 江西: 'jiangxi',
  辽宁: 'liaoning', 内蒙古: 'neimenggu', 宁夏: 'ningxia', 青海: 'qinghai', 山东: 'shandong', 山西: 'shanxi',
  陕西: 'shaanxi', 上海: 'shanghai', 四川: 'sichuan', 台湾: 'taiwan', 天津: 'tianjin', 西藏: 'xizang',
  香港: 'xianggang', 新疆: 'xinjiang', 云南: 'yunnan', 浙江: 'zhejiang',
};
