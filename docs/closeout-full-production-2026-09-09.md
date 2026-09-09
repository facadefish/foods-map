# 全量制作收尾与人工验收（2026-09-09）

本轮本地提交收录十二篇长卷、150 幅透明食物图、全量来源资料、坐标与交互修正，以及所需原图、脚本和验收证据。提交标识通过 `git log -1 --oneline` 查看；未推送、未部署。产品明细与历史验证见 [全量制作](full-production-2026-09-09.md)。

| 事实面 | 状态 | 依据 |
|---|---|---|
| 代码与数据 | verified-current | check、check:dist；十二长卷、149 篇地域资料加东坡肉长卷覆盖 150 味 |
| 本地运行 | verified-current | 4189 产物预览；本轮浏览器冒烟核对首页、长卷、探索地图 |
| 文档 | changed-and-verified | README、文档索引、资产批次、当前限制与历史收尾指针同步 |
| 规则 | changed-and-verified | 全局与项目 AGENTS 分层；无项目 CLAUDE 重复正文；现役验收入口有效 |
| 记忆 | out-of-scope | 宿主生成记忆只读；用户未要求修改记忆 |
| 工作区 | pending | 单 worktree；原图与正式证据随提交保留；四项候选待确认删除，三项原有 .tmp 不动 |
| 线上、小红书、手机真机 | out-of-scope | 本次只提交本地和启动预览，不据此声明发布或真机验收 |
| 人工验收 | pending | 由用户判断视觉、听感、兴趣与阅读体验 |

## 人工验收入口

- [山河首页](http://127.0.0.1:4189/foods-map/)：旋转、缩放，切换新疆、浙江等地域，逐道选菜；密集近邻可放大或从食单选择。
- [十二篇长卷](http://127.0.0.1:4189/foods-map/chapters)：查看新增八篇的完整叙述、工序和出处。
- [寻味集](http://127.0.0.1:4189/foods-map/explore)：查看资料、收藏、分享，切换列表与地图。

服务采用 `npm run preview -- --host 127.0.0.1 --port 4189 --strictPort`，展示 dist；源码修改后需重新构建。当前复核报告在 `output/closeout-full-production-2026-09-09/`。

## 保留现场与候选

已枚举项目文件；清单 `file-inventory.txt` 排除 Git 内部、依赖与本地会话目录。PNG 母版、生成记录、资料导入脚本、最终截图、浏览器报告、字体证据、地形数据与缓存均保留。不删除分支或 worktree。

四项仅用于开发/排错，已由正式产物证据覆盖，暂不纳入本次提交，未经确认不删除：

1. `scripts/inspect_full_geo.cjs`
2. `output/full-production-2026-09-09/geo-national.png`
3. `output/full-production-2026-09-09/geo-xinjiang.png`
4. `output/full-production-2026-09-09/tablet-hit.png`

逐文件大小与 SHA256 见 `cleanup-candidates.json`。三项原有 `.tmp/bake-full.log`、`.tmp/shot-no-hist.mjs`、`.tmp/tile-backup.webp` 不属于本轮新增，不提交、不删除。复核现场仍保留，等待用户确认后清场。

## 检查与限制

本次 check、check:dist、git diff --check 通过。第三方产物 GLSL、构建日志行尾空白及源码文件末尾空行已消除，未改业务逻辑、依赖或检查阈值。该空白可能在未来构建时再生成，届时仍需检查。

上一轮三视口全量浏览器报告继续保留：36 次长卷阅读、34 地域 150 味选择、447 次地域资料阅读、十二味问答和故障降级均有实际证据。本轮只重验服务和关键页面，不重复全部正文测试，也不重建未变化的产物。

现有简化省界在四平附近偏差仍保留；城市坐标已核实。Three.js / MapLibre 大 chunk 警告、小红书环境及真机限制见 [BLOCKED](../BLOCKED.md)。
