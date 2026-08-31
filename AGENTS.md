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

## 当前状态

v2.0 P1 已在本地实现并完成 `check/build/check:dist` 与浏览器回归；本次提交未等同于线上部署。Phase 2 需求见 `docs/requirements-phase2-travel-planning.md`。
