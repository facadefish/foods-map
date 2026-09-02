# 美食插画批量生图任务（交给 codex 执行）

## 存放与命名（硬性规则）

- 生成的美食插画保存为 `public/images/foods/food-xxx.webp`，文件名 = 该菜的永久 ID（见 `data/foods.json`），例如松鼠鳜鱼 = `food-020.webp`。
- 规格与现有 12 张一致：4:3 横版（参考 960×720）、webp、单张 ≤ 150KB、无文字无水印无人物。
- 每生成一张，在 `data/food-images.json` 的 `items` 里加一条：
  `"food-020": { "src": "./images/foods/food-020.webp", "alt": "松鼠鳜鱼统一风格插画" }`
- 全部完成后运行 `npm run sync:data && npm run check`（check 会校验 manifest 中每个文件真实存在），再 `npm run build`。
- 已有专属图的 12 个 ID 不要覆盖：food-001 004 007 017 018 021 022 026 038 046 049 052。

## 统一风格前缀（每张图拼在菜品描述前面）

```
New Chinese style food illustration, watercolor wash on rice paper texture,
{菜品描述}, served in rustic celadon ceramic ware, soft natural daylight,
muted palette of oat cream #F4EEE4, cinnabar red #A74B3A, champagne gold #B99A62,
tea green #A4AE8B accents, subtle ink-wash mountain silhouette in background corners,
editorial travel magazine aesthetic, no text, no watermark, no people, 4:3 aspect
```

## 第一批 20 张（按曝光优先级排序）

| 文件名 | 菜品 | {菜品描述} 替换为 |
|---|---|---|
| food-020.webp | 松鼠鳜鱼 | whole fried mandarin fish scored in squirrel shape, glossy sweet-sour amber glaze |
| food-057.webp | 肉夹馍 | braised pork stuffed in crispy white flatbread, halved to show filling |
| food-056.webp | 羊肉泡馍 | lamb soup with torn flatbread pieces in a ceramic bowl, cilantro on top |
| food-059.webp | 兰州牛肉面 | hand-pulled beef noodle soup, clear broth, red chili oil, white radish slices |
| food-003.webp | 炸酱面 | wheat noodles topped with dark soybean paste and cucumber julienne |
| food-016.webp | 锅包肉 | crispy sweet-sour pork slices with golden translucent coating |
| food-040.webp | 白切鸡 | sliced poached white-cut chicken with ginger-scallion dipping sauce |
| food-041.webp | 肠粉 | steamed rice noodle rolls with shrimp, light soy drizzle |
| food-053.webp | 汽锅鸡 | steam-pot chicken soup in a Yunnan clay pot with central chimney |
| food-013.webp | 朝鲜冷面 | cold buckwheat noodles in icy broth, pear slices and half boiled egg |
| food-032.webp | 德州扒鸡 | whole braised Dezhou chicken with glossy amber skin on a plate |
| food-034.webp | 胡辣汤 | Henan peppery hot soup, dark rich broth with beef and gluten pieces |
| food-035.webp | 洛阳水席 | Luoyang water banquet, a spread of small soup bowls on a table |
| food-039.webp | 剁椒鱼头 | steamed fish head covered with chopped red chilies |
| food-047.webp | 回锅肉 | twice-cooked pork slices with leeks, chili bean paste sheen |
| food-023.webp | 宁波汤圆 | glutinous rice balls in sweet clear soup, black sesame filling visible |
| food-019.webp | 扬州炒饭 | Yangzhou fried rice with shrimp and egg in blue porcelain plate |
| food-010.webp | 烤全羊 | whole roasted lamb on a wooden platter, cumin sprinkled |
| food-054.webp | 酥油茶 | Tibetan butter tea in a wooden bowl, tsampa beside it |
| food-005.webp | 驴肉火烧 | donkey meat in flaky baked bun, halved showing the filling |

## 专用素材 3 张（不进 manifest，需要小改动接线，生成后告诉我）

1. 分享卡地图纹理 → 存 `public/images/brand/share-card-map-texture.webp`：
   `Minimal Chinese ink-line map of China, mountain ranges and rivers drawn in pale ink strokes, indigo water lines #526875, on aged oat paper #F4EEE4, champagne gold #B99A62 coastline accent, lots of negative space, no text, no labels, flat 2D, 3:4 vertical`
2. 品牌印章 → 存 `public/images/brand/brand-seal.png`（透明底）：
   `Chinese seal carving, two characters in zhuanshu script, cinnabar red #A74B3A on transparent background, square seal with slightly weathered edges, flat vector style`
3. 今日一味栏目插画 → 存 `public/images/brand/discovery-flatlay.webp`：
   `Overhead flat-lay of a Chinese travel journal, fountain pen, dried osmanthus flowers, a folded ink-line map and a small bowl of tea, oat paper background, muted new-Chinese palette, soft shadows, editorial photography style, no text, 1:1`

第一批 20 张跑完验证通过后，剩余菜品的清单直接在 `data/foods.json` 里按 ID 续写，格式同上。
