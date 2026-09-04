# Foods Map 项目规则

## 定位

这是一个 Vite + 原生 JavaScript + MapLibre GL 的静态中国美食地图 H5。

## 常用命令

- `npm ci`：安装锁定依赖
- `npm run dev`：启动本地开发服务
- `npm run check`：校验数据、ID、图片 manifest 和资源存在性
- `npm run build`：构建 GitHub Pages 产物
- `npm run check:dist`：校验构建产物
- `node scripts/check_tiles.py`：校验 578 张地形瓦片完整性（数量/格式/尺寸/可解码/抽查色值）
- `node scripts/prune_fonts.mjs`：按实际字符集重新裁剪字体（改文案/数据后重跑并重新构建）

## 约定

- `data/foods.json` 是美食数据源，`public/data/` 是运行时副本。
- 美食实体使用永久 `food-xxx` ID；收藏、路由、分享和图片映射都按 ID 工作。
- 现役设计规范只引用 `docs/design/v2.0/`；`docs/design/archive/` 仅作历史追溯。
- 地图首页仍是主入口；保持 `/foods-map/` base path 和干净路径路由。
- 不把临时素材写成史实，不在 P1 提前接入腾讯地图导航、账号或后端。
- 升级 maplibre-gl 后必须同步 `public/vendor/maplibre-gl-worker.mjs` 和 `maplibre-gl-shared.mjs`（从 node_modules 复制）；运行时通过 `maplibregl.setWorkerUrl()` 引用，产物缺这两个文件会导致地图白板。
- 本机全局 UV_INDEX_URL 指向清华镜像，跑任何 uv 命令必须前缀 `UV_INDEX_URL=https://pypi.org/simple`，否则会弄脏 uv.lock。
- 产物验收必须跑真实浏览器：dev server 通过 ≠ 产物通过（2026-09-02 产物缺 worker 文件致白板即为教训）。

## 当前状态（2026-09-02）

v2.0 P1、历史底图/古今美食故事试点、视觉氛围改版和 2026-09-02 的交互/瓦片/性能/热修四轮迭代均在本地完成（本轮改动提交后未推送、未部署）。视觉改版包含：自托管 Noto Serif/Sans SC 中文字体、中文省名标签（maplibre 无 glyphs 时 symbol 层不渲染，实际用 DOM marker，见 `BLOCKED.md`）、墨色 marker、分享卡 v2（纸色墨纹底+印章+二维码）、移动端收起态 sheet 压缩、32 张统一风格美食插画、favicon 和品牌素材存在性校验。

09-02 新增四块：①地图卡片支持点击空白处收起（含焦点不抢回细节）；②578 张地形瓦片按水墨规格重烘（纸色 #F4EEE4 + 淡墨 hillshade + 平色海面），运行时洗白补偿全部撤除，瓦片 23MB→12MB，「英文残影」真凶查明为 1820 历史图层威妥玛拼音；③性能瘦身：字体按字符集裁剪（336/606 切片、woff2-only）、maplibre 独立 chunk、qrcode 动态 import、四个数据 fetch 并行——产物 assets 40MB→12MB、CSS 842KB→224KB、入口 JS 约 51KB；④历史图层所有路由默认关闭、按钮可 toggle。热修：构建产物缺 maplibre worker 文件导致地图白板（旧构建同样坏），已补 `public/vendor/` 并在 `scripts/check_app.mjs` 加存在性门禁。09-03 第三批：分朝代地图氛围——`main.js` 的 `DYNASTY_TERRAIN_PAINT` 表对 terrain-layer 按朝代小幅调色（saturation [-0.48,-0.16]、hue-rotate ≤16°），朝代路由与首页筛选双路径即时切换、回「全部」/离页恢复默认；真实浏览器 14 组 getPaintProperty 断言全过，已经领导人工验收。

- 已通过：`node scripts/check_tiles.py`、`npm run check`、`node scripts/check_food_stories.mjs`、`npm run build`、`npm run check:dist`、`git diff --check`；390×844、834×900、1440×900 真实浏览器规定路径 console warn/error 为 0，产物 preview 三视口回归通过。
- 图片：`data/food-images.json` manifest 覆盖 32 道菜，其余走 fallback；续批生图提示词在 `docs/food-image-prompts.md`。
- 保留事项：834/1440 视口 marker 密集重叠、maplibre chunk 超 500 kB（入口仅约 51KB，警告属预期）、maplibre style 无 glyphs 管线均为后续细化，不阻断；同一页签强制切换视口的 Canvas 报错仅作未复现的历史风险保留。
- 发布边界：本地提交未推送，不能等同于线上部署；线上 2026-08-22 旧构建疑似地图白板（worker 缺失同源问题），推送后需验证。Phase 2 需求见 `docs/requirements-phase2-travel-planning.md`。
