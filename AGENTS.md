# Foods Map 项目规则

## 定位

这是一个 Vite + 原生 JavaScript + MapLibre GL 的静态中国美食地图 H5。

## 常用命令

- `npm ci`：安装锁定依赖
- `npm run dev`：启动本地开发服务
- `npm run check`：校验数据、ID、图片 manifest 和资源存在性
- `npm run build`：构建 GitHub Pages 产物
- `npm run check:dist`：校验构建产物

## 约定

- `data/foods.json` 是美食数据源，`public/data/` 是运行时副本。
- 美食实体使用永久 `food-xxx` ID；收藏、路由、分享和图片映射都按 ID 工作。
- 现役设计规范只引用 `docs/design/v2.0/`；`docs/design/archive/` 仅作历史追溯。
- 地图首页仍是主入口；保持 `/foods-map/` base path 和干净路径路由。
- 不把临时素材写成史实，不在 P1 提前接入腾讯地图导航、账号或后端。

## 当前状态（2026-09-02）

v2.0 P1、历史底图/古今美食故事试点和视觉氛围改版已在本地完成并提交到本地 master（未推送、未部署）。视觉改版包含：自托管 Noto Serif/Sans SC 中文字体、中文省名标签（maplibre 无 glyphs 时 symbol 层不渲染，实际用 DOM marker，见 `BLOCKED.md`）、墨色 marker、分享卡 v2（纸色墨纹底+印章+二维码）、移动端收起态 sheet 压缩、32 张统一风格美食插画、favicon 和品牌素材存在性校验。

- 已通过：`npm run check`、`node scripts/check_food_stories.mjs`、`npm run build`、`npm run check:dist`、`git diff --check`；390×844、834×900、1440×900 真实浏览器规定路径 console warn/error 为 0。
- 图片：`data/food-images.json` manifest 覆盖 32 道菜，其余走 fallback；续批生图提示词在 `docs/food-image-prompts.md`。
- 保留事项：834/1440 视口 marker 密集重叠、构建单 chunk 超 500 kB、地形瓦片内嵌英文残影（需重烘才消除）均为后续细化，不阻断；同一页签强制切换视口的 Canvas 报错仅作未复现的历史风险保留。
- 发布边界：本地提交未推送，不能等同于线上部署；Phase 2 需求见 `docs/requirements-phase2-travel-planning.md`。
