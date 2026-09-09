# 文档与文件导航

更新：2026-09-09。只从下列现役入口判断当前产品，历史评审和旧规范不再作为实施指令。

## 现役文档

| 目的 | 入口 |
|---|---|
| 启动、功能、路由 | [项目 README](../README.md) |
| Agent 项目规则 | [AGENTS.md](../AGENTS.md) |
| 当前进度与限制 | [PROGRESS](../PROGRESS.md) / [BLOCKED](../BLOCKED.md) |
| 产品与设计依据 | [山河食图与文化长卷](design/shiwei-shanhe.md) |
| 当前产物证据 | [150 味全量制作验收](full-production-2026-09-09.md) |
| 模型、字体及重建 | [三维与字体资产](assets/shiwei-models.md) |
| 十二幅青绿插画与批次提示 | [文化插画](assets/shiwei-culture-illustrations.md) |
| 小红书准备与解阻条件 | [平台适配准备](platforms/xiaohongshu.md) |
| 本次收尾、人工验收、删除候选 | [本轮全量制作收尾](closeout-full-production-2026-09-09.md)；[此前已完成的清理](closeout-2026-09-08.md) |

## 持续参考

- [历史图层与七条原典资料合同](requirements-historical-map-and-food-stories.md)：数据和证据边界仍有用，旧页面流程只作参考。
- [普通美食插画提示词](food-image-prompts.md)：对应 32 味既有插画，不是四幅新长卷场景的提示。
- [旧旅行规划设想](requirements-phase2-travel-planning.md)：未排期、未授权实施，不是当前产品的自动下一阶段。

## 历史记录

- [早期计划](plan.md)、[旧设计](design.md)、[早期缺陷验收](acceptance-r2.md)。
- [v2.0 规范](design/v2.0/DESIGN-SYSTEM.md)、[旧实施决策](design/v2.0/IMPLEMENTATION-DECISIONS.md)、[设计变更历史](design/CHANGELOG.md) 及 `design/archive/`。
- [09-04 地图评审](map-system-architecture-review-2026-09-04.md)、[09-08 实施前审查](project-audit-2026-09-08.md)。
- [第一轮原型验收](shiwei-shanhe-validation-2026-09-08.md)、[第二轮全站重构验收](shiwei-shanhe-refactor-validation-2026-09-08.md)。
- [收尾前进度与阻断完整快照](archive/status-history-2026-09-08.md)。

## 文件保留原则

- `src/`、`data/`、`public/`、`dist/`、依赖清单与锁文件：当前实现和人工验收产物，随本地提交交付。
- `scripts/accept_full_production.cjs`、`scripts/accept_shanhe_play.cjs` 与 `scripts/accept_shanhe_play_edges.cjs`：现役浏览器检查；region、culture 脚本保留为前轮页面证据。
- [全量150味独立素材](assets/shiwei-atlas-foods.md) 及 `output/shiwei-shanhe-play-2026-09-08/`：当前截图、报告与十二幅 PNG 原图。
- `output/shiwei-shanhe-culture-2026-09-08/`：前轮长卷截图、报告、分享图和 `art-masters/` 原图，保留。
- `output/shiwei-shanhe-2026-09-08/terrain-input.json` 与 `.tmp/dem-cache/`：**仍被重建脚本使用**，不可因日期旧或位于临时目录就删除。
- `output/shiwei-shanhe-refactor-2026-09-08/model-build.log`、既有历史报告/截图、`docs/references/诗词山河.mp4`、本地源码快照：仍用于追溯和复核，保留。
- `scripts/` 中旧数据整理脚本未在本次执行或改写；其可能直接修改数据源，不属于日常启动步骤。
- 清理按具体清单确认，不对 `.tmp/` 或 `output/` 整目录一刀切，也不将 `.gitignore` 当作删除清单。
