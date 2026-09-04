# 中国历代美食地图

面向年轻美食与旅行用户的静态 H5：在中国地图上探索美食的起源、历史与地域流动。

## 当前状态（2026-09-02）

- 阶段：v2.0 P1、历史底图/古今美食故事试点、视觉氛围改版和随后的交互/瓦片/性能/分朝代氛围迭代均在本地完成。视觉改版：自托管 Noto 中文字体、中文省名标签、墨色 marker、分享卡 v2（纸色墨纹底+印章+二维码）、移动端收起态 sheet、32 张统一风格美食插画、favicon 与品牌素材校验。后续迭代：地图卡片点击空白处收起；578 张地形瓦片按水墨规格重烘（纸色+淡墨+平色海面）并撤除运行时洗白补偿；性能瘦身（字体按字符集裁剪、maplibre 独立 chunk、qrcode 动态加载、数据并行请求，产物 assets 40MB→12MB、入口 JS 约 51KB）；历史图层默认关闭可 toggle；六个朝代各有克制的水墨色调（朝代路由与首页筛选即时切换）；热修构建产物缺 maplibre worker 致地图白板的问题。
- 本地：`node scripts/check_tiles.py`、`npm run check`、`node scripts/check_food_stories.mjs`、`npm run build`、`npm run check:dist` 和 `git diff --check` 均通过，三视口真实浏览器回归（含产物 preview）console warn/error 为 0。
- 发布：`origin/master` 仍停留在更早版本，线上页面为旧构建且疑似地图白板（worker 缺失同源问题）；本地当前版本未部署，不能以线上 HTTP 200 证明本轮改动生效。
- 遗留：834/1440 视口仍有部分 marker 密集重叠；构建仍提示 maplibre 独立 chunk 超 500 kB（入口仅约 51KB，属预期）；同一页签强制切换视口的 Canvas 解码错误属于历史风险，详见 [PROGRESS.md](PROGRESS.md) 与 [BLOCKED.md](BLOCKED.md)。
- 延后：腾讯地图导航、个性化推荐、行程规划、账号和后端能力属于后续阶段；剩余菜品插画的续批生图提示词见 [docs/food-image-prompts.md](docs/food-image-prompts.md)。

## 开始使用

```bash
npm ci
npm run dev
```

打开 `http://127.0.0.1:5173/foods-map/`。

## 检查与构建

```bash
npm run check
npm run build
npm run check:dist
```

`data/foods.json` 是数据源；构建前会同步到 `public/data/`。构建后会生成 `dist/404.html`，支持 GitHub Pages 的干净路径深链回退。

## 路由

- `/foods-map/`：地图首页
- `/foods-map/dynasty`、`/foods-map/dynasty/:slug`：朝代浏览
- `/foods-map/province`、`/foods-map/province/:slug`：省份浏览
- `/foods-map/food/:id`：美食详情，`id` 使用永久 `food-xxx`
- `/foods-map/collections`：本地收藏
- `/foods-map/about`：项目与资料说明

## 设计与素材

- 现役设计唯一入口：[docs/design/README.md](docs/design/README.md)
- v2.0 规范：[docs/design/v2.0/DESIGN-SYSTEM.md](docs/design/v2.0/DESIGN-SYSTEM.md)
- 实施决策：[docs/design/v2.0/IMPLEMENTATION-DECISIONS.md](docs/design/v2.0/IMPLEMENTATION-DECISIONS.md)
- 历史底图与故事试点：[docs/requirements-historical-map-and-food-stories.md](docs/requirements-historical-map-and-food-stories.md)
- 图片映射：[data/food-images.json](data/food-images.json)

页面通过图片 manifest 按永久 ID 读取素材；没有专属素材时使用统一 fallback。替换图片时只需替换资源文件或 manifest，不修改页面组件接口。
