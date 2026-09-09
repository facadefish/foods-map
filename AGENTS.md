# 食味山河项目规则

## 定位

这是一个 Vite + 原生 JavaScript + Three.js / MapLibre GL 的静态饮食文化交互长卷。首页是真实三维山河与美食；地图作为自由探索入口。目标为 Web 与小红书小程序，不制作独立 App。

## 常用命令

- `npm ci`：安装锁定依赖
- `npm run dev`：启动本地开发服务
- `npm run check`：校验数据、ID、图片 manifest 和资源存在性
- `npm run build`：构建 GitHub Pages 产物
- `npm run check:dist`：校验构建产物
- `.venv/Scripts/python.exe scripts/check_tiles.py`：校验 578 张地形瓦片完整性（数量/格式/尺寸/可解码/抽查色值）
- `node scripts/prune_fonts.mjs`：按实际字符集重新裁剪字体（改文案/数据后重跑并重新构建）

## 约定

- `data/foods.json` 是美食数据源，`public/data/` 是运行时副本。
- 美食实体使用永久 `food-xxx` ID；收藏、路由、分享和图片映射都按 ID 工作。
- 全站设计依据 `docs/design/shiwei-shanhe.md`；2026-09-08 用户明确授权整体重构，v2.0 与 archive 仅作历史追溯，不再约束当前页面。
- 三维首页为主入口，`/chapters` 为故事选集，`/explore` 为寻味集（列表及可切换地图）；保持 `/foods-map/` base path 和干净路径路由。
- 不把临时素材写成史实，不在 P1 提前接入腾讯地图导航、账号或后端。
- 升级 maplibre-gl 后必须同步 `public/vendor/maplibre-gl-worker.mjs` 和 `maplibre-gl-shared.mjs`（从 node_modules 复制）；运行时通过 `maplibregl.setWorkerUrl()` 引用，产物缺这两个文件会导致地图白板。
- 本机全局 UV_INDEX_URL 指向清华镜像，跑任何 uv 命令必须前缀 `UV_INDEX_URL=https://pypi.org/simple`，否则会弄脏 uv.lock。
- 产物验收必须跑真实浏览器：dev server 通过 ≠ 产物通过（2026-09-02 产物缺 worker 文件致白板即为教训）。

## 当前状态（2026-09-09）

首页十二味固定地图空间定位；选省聚焦并展开全省食单，选集十二篇完整长卷，150 幅透明食物图；149 篇地域资料加东坡肉长卷覆盖全部 150 味。最新验收见 `docs/full-production-2026-09-09.md`。`PROGRESS.md` 保留历史；限制见 `BLOCKED.md`。本轮全量制作纳入本地提交；未推送、未部署。收尾见 `docs/closeout-full-production-2026-09-09.md`。

- `npm run check` 包含基础资源、7 条文本资料、12 篇文化长卷的来源引用、十二幅插画以及真实 GLB/全量点位/运行时副本/worker 内容一致性检查。
- `scripts/accept_full_production.cjs`、`scripts/accept_shanhe_play.cjs` 与 `scripts/accept_shanhe_play_edges.cjs` 是当前产物浏览器断言；region 脚本对应前轮四长卷八小篇，保留历史用途；通过 `PLAYWRIGHT_PATH` 指向现有 Playwright，`FOODS_BASE` 指向 preview。culture 脚本对应前轮页面，不再代表当前首页。
- `data/food-culture.json` 是149篇地域资料的数据源，构建同步到 public；每段正文及工序保留 sourceIds。`scripts/build_culture_corpus.mjs` 是此次初始编辑导入脚本，不是自动爬虫或日常更新入口。扩充资料与150幅透明图像也纳入 check。
- 三维模型及字体须随项目交付，不依赖用户生成缓存；重做流程在 `docs/assets/shiwei-models.md`。字体工具依赖项目 `uv sync --dev`，普通 npm build 不需要 Python/Blender。
- 图文为 DOM，Three.js 负责空间；MapLibre 按探索路由加载。不要同时保活两个 WebGL 实例。
- 小红书 AppID/业务域名/工具未就绪；只完成 `docs/platforms/xiaohongshu.md` 中的准备，不宣称真机兼容或已发布。
- 当前 Three.js 与 MapLibre 独立 chunk 超 500 kB 警告保留；不得抬高警告阈值伪装无问题。
