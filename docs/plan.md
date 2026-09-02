# 中国历代美食地图 · 实施计划

版本 v0.1（2026-07-27）｜状态：历史实施计划

> 本计划保留早期 M0–M4 里程碑和 Phase 2 入口。当前 v2.0 P1 的设计与实现状态以 `README.md`、`docs/design/README.md` 和 `PROGRESS.md` 为准；早期设计规格 `docs/design.md` 已被 v2.0 取代。

## 里程碑

- M0 环境核对：node / python+numpy+PIL / gh 登录 / Terrarium 瓦片源四项核对 → 写 PROGRESS.md 开工回执
- M1 数据集：`data/foods.json` ≥150 条 + `scripts/validate_data.py` 全绿（含反向验证）
- M2 地形瓦片：`scripts/bake_tiles.py` 跑通，`public/tiles/relief/` 各层张数与计划一致
- M3 前端：F1–F4 完成，`npm run build` 绿，preview 冒烟通过
- M4 部署：GitHub Pages 返回 200
- M5 美食之旅规划（Phase 2，远期目标）：从收藏美食、生成路线、跳转在线地图，逐步扩展到交通/住宿/日程/心得/拍照视频素材的一站式行程规划。详见 `docs/requirements-phase2-travel-planning.md`。

## 顺序与依赖

M0 → M1 → M2 → M3 → M4。M1、M2 互不依赖，但都必须在 M3 前（前端要有真数据、真瓦片联调）；M4 最后。数据排最前：它是全站内容的源头，出问题最早暴露。

## 每个里程碑的完成判据

详细验收命令与反向验证以当期任务书和 `PROGRESS.md` 的实测凭据为准；现行设计规格以 `docs/design/v2.0/` 为准，`docs/design.md` 仅作历史追溯。两者冲突时应先记录差异，再更新现行文档或设计版本。
