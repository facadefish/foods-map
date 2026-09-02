// 一次性给 public/map/china-atlas-lines.geojson 的 boundary feature 注入 shapeNameZh（34 省级行政区标准中文简称）。
// 运行：node scripts/add_atlas_shape_name_zh.mjs
// 幂等：重复运行结果相同；features 总数 51、boundary 34 不变，缺映射直接报错退出。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ATLAS_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'map', 'china-atlas-lines.geojson');

const SHAPE_NAME_ZH = {
  'Anhui Province': '安徽',
  'Beijing Municipality': '北京',
  'Chongqing Municipality': '重庆',
  'Fujian Province': '福建',
  'Gansu Province': '甘肃',
  'Guangzhou Province': '广东',
  'Guangxi Zhuang Autonomous Region': '广西',
  'Guizhou Province': '贵州',
  'Hainan Province': '海南',
  'Hebei Province': '河北',
  'Heilongjiang Province': '黑龙江',
  'Henan Province': '河南',
  'Hong Kong Special Administrative Region': '香港',
  'Hubei Province': '湖北',
  'Hunan Province': '湖南',
  'Inner Mongolia Autonomous Region': '内蒙古',
  'Jiangsu Province': '江苏',
  'Jiangxi Province': '江西',
  'Jilin Province': '吉林',
  'Liaoning Province': '辽宁',
  'Macau Special Administrative Region': '澳门',
  'Ningxia Ningxia Hui Autonomous Region': '宁夏',
  'Qinghai Province': '青海',
  'Shaanxi Province': '陕西',
  'Shandong Province': '山东',
  'Shanghai Municipality': '上海',
  'Shanxi Province': '山西',
  'Sichuan Province': '四川',
  'Taiwan Province': '台湾',
  'Tianjin Municipality': '天津',
  'Tibet Autonomous Region': '西藏',
  'Xinjiang Uyghur Autonomous Region': '新疆',
  'Yunnan Province': '云南',
  'Zhejiang Province': '浙江',
};

const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
if (atlas.features.length !== 51) {
  console.error(`expected 51 features, got ${atlas.features.length}`);
  process.exit(1);
}

const boundaries = atlas.features.filter(feature => feature.properties?.kind === 'boundary');
if (boundaries.length !== 34) {
  console.error(`expected 34 boundary features, got ${boundaries.length}`);
  process.exit(1);
}

const missing = boundaries.filter(feature => !SHAPE_NAME_ZH[feature.properties.shapeName]);
if (missing.length) {
  console.error(`missing zh mapping for: ${missing.map(feature => feature.properties.shapeName).join(', ')}`);
  process.exit(1);
}

boundaries.forEach(feature => {
  feature.properties.shapeNameZh = SHAPE_NAME_ZH[feature.properties.shapeName];
});

fs.writeFileSync(ATLAS_PATH, `${JSON.stringify(atlas, null, 2)}\n`);
console.log(`shapeNameZh written: ${boundaries.length} boundary features, total features still ${atlas.features.length}.`);
