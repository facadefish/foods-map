# 收尾前状态文档快照

2026-09-08。以下原文仅作历史追溯，其中“当前”“待办”等均指写作当时，不代表现在。现状以根目录 PROGRESS.md / BLOCKED.md 为准。

## 原 PROGRESS.md

# 进度 v6

## 山河食图与文化长卷（2026-09-08，当前）

回应用户对审美、地图丰富度与图文文化深度的要求：

- 首页改为三维山河食图，150 味按 77 组源坐标展布；可缩放、循地域聚焦、点开同坐标全部美食。全国视角动态避让标签，保留全量名录入口。
- 四幅统一青绿金赭场景插画已生成、纠正饺子外形并归档，复用于长卷、选集和 PNG 分享；四图共 2,420,118 字节。
- 四味改为完整图文长卷，含五处阅读位置、时间线、人物故事、做法演变、SVG 工艺图与来源引用。精做内容目前为四味，不能称 150 味均已完成同等深度。
- 首页五 GLB，故事只加载当前一味；正文锚点不重建场景，离屏暂停绘制，WebGL/图片失败保持正文可读。
- 最终构建、产物检查、578 张瓦片和 diff 检查通过。产物 Chrome 三视口每视口遍历四卷 20 个阅读位置、150 味及核心流程，正常 warn/error/pageerror 为 0；九组边界通过。
- 当前证据：`docs/shiwei-shanhe-culture-validation-2026-09-08.md`；素材与提示方向：`docs/assets/shiwei-culture-illustrations.md`；原图及截图：`output/shiwei-shanhe-culture-2026-09-08/`。
- 预览仍为 `http://127.0.0.1:4189/foods-map/`。未提交、未推送、未部署；没有小红书真机或普通用户审美评价结论。


## 全站重构（2026-09-08，第二轮历史）

用户认可“循味入山河”，明确授权继续完善并重构，不要求强行关联旧页面/旧产物。全站改为共同的暖纸色、青绿、朱砂及衬线中文设计，v2.0 仅作历史资料。

- 四个主入口：山河长卷、循味成章、寻味集、我的珍藏；资料与关于页同步重做。路由、数据、收藏、通用 UI、地图与分享拆分为各自负责的模块。
- 增加月饼 GLB 与《燕京岁时记》三节故事，现为四味十二节、五个 GLB。四张透明模型封面用于选集、资料和 PNG 分享。
- 寻味集支持 150 味分批展开、关键词/地域/时期组合筛选，地图按需切换、初始全国范围、同坐标完整列表；历史图默认关闭。
- 收藏持久化、清空确认、分享下载/复制、关闭恢复焦点、前进后退恢复、异步离页取消及资源销毁已验证。
- `npm run check`、构建/产物检查、578 张地形瓦片、`git diff --check` 通过。产物 Chrome 三视口每个遍历十二节、五模型及全量 150 味；正常路径 warn/error 为 0。七组边界/失败注入通过。
- 五个 GLB 2,491,612 字节，四 PNG 1,179,514 字节，六字体 1,171,484 字节；`dist/assets` 2,979,588 字节（不含模型等 public 资源）。大 chunk 警告仍保留。
- 最新证据：`docs/shiwei-shanhe-refactor-validation-2026-09-08.md` 与 `output/shiwei-shanhe-refactor-2026-09-08/`。本机 preview 为 `http://127.0.0.1:4189/foods-map/`。
- 未提交、未推送、未部署；小红书缺 AppID/域名/工具，未声明小程序完成。尚未获得手机真机性能与受众观察证据。

以下空间叙事第一轮及更早内容均为完成当时的历史记录。


## 食味山河空间叙事（2026-09-08）

当前产品名为食味山河，主线是饮食文化展示与科普；目标为 Web 与小红书小程序，不开发独立 App。以下记录优先于早期“地图/旅行工具优先”的定位。

- 完成真实三维山河、三道原创菜品 GLB、三味九章、史料展开、可旋转/复位镜头、收藏与 PNG 分享预览。首页与探索地图分别加载 Three.js / MapLibre。
- 修复聚合/同坐标可达性、全量 150 道美食列表搜索、收藏重访链接、收藏写失败状态、返回恢复、地域按钮语义及分享内容与已审定证据不一致。旧详情页将历史内容前移；新品牌印章覆盖现有展示与分享。
- 字体真实裁剪合并为 6 个 woff2 / 1,201,616 字节；4 个 GLB / 2,040,672 字节。共享 worker 内容与已安装版本（忽略 CRLF）一致。
- 数据/7 篇故事/GLB/运行时副本/worker/构建/产物门禁通过，578 张 relief 通过；public 与 dist 共 1156 个 relief 文件相对任务开始哈希不变。
- 产物 390×844、834×900、1440×900 浏览器：每视口九章、四模型、收藏刷新、PNG 1200×1600、搜索、筛选及返回恢复通过，正常路径 console warn/error=[]。额外验证最大级别北京同坐标 8 道菜全部可选、深链/无效路由/键盘入口、WebGL 上下文丢失后仍可读。
- 异常注入：存储拒写、模型 503、WebGL 不可用、减少动态效果均通过。记录与截图在 `output/shiwei-shanhe-2026-09-08/`，复现入口见 `docs/shiwei-shanhe-validation-2026-09-08.md`。
- 本轮未提交、未推送、未部署。旧版线上地图在本次审查可正常显示，历史“疑似白板”不再作为当前线上结论。
- 小红书仅完成 `docs/platforms/xiaohongshu.md` 的适配准备；AppID、业务域名、官方工具和真机待补齐。视觉体验仍需用户审美复核与普通用户观察；没有将桌面模拟称为真机性能验收。

### 以下为历史记录

## 第三批验收与收尾（2026-09-03）

- 管理者复验：明卷全部亲手复跑——check_tiles/check/stories/build+check:dist/diff --check 全 exit=0；verify_visual_cdp 亲跑一遍，14 组 terrain paint 断言（首页 6 筛选+回全部、6 朝代路由、离开朝代页恢复默认）全过，console warn/error=[]，先秦/明清地图区截图字节差 241609。暗卷：产物 bundle 无 __foodsMap（DEV-gated）、git 中 public/tiles 零变更、验收脚本无 skip/|| true。
- 领导人工验收：六朝代页面观感通过；dev 服务已停。
- 环境事故记录：验收后 node_modules 曾被未知操作掏空到 5 个包且三个残留 vite 进程（PID 10244/50396/7340）锁定 rolldown 原生 binding 致 npm ci 首次失败；结束三进程后 npm ci 恢复（60 包），门禁复跑仍全绿。
- 发布状态：本批随收尾单次提交，仍未推送、未部署；线上 8-22 旧构建疑似白板待推送后验证。

## 白板热修与项目收尾（2026-09-02）

- 白板热修：用户反馈产物地图白板。排查根因=构建产物缺 `maplibre-gl-worker.mjs`/`maplibre-gl-shared.mjs`（按 import.meta.url 推导路径 404→SPA 回退 text/html→module worker MIME 校验失败→style 永不加载）；旧构建同样缺文件，线上 2026-08-22 版本疑似一直白板。修复：`public/vendor/` 补两文件、`main.js` 加 `setWorkerUrl()`、`check_app.mjs` 加 workerAssets 存在性断言（反向验证红→绿）。有头 Chrome 验证 labels=34、atlas 请求=1、console 全零；产物 preview 三视口回归全绿。
- 交互补做：地图卡片点击空白处收起（`map.on('click')` 判定 + `closeMapCard({restoreFocus})` 不抢焦点），真实浏览器桌面/移动仿真全路径实测。
- 收尾门禁（全绿）：`node scripts/check_tiles.py` exit=0；`npm run check` exit=0；`npm run build`+`check:dist` exit=0；`git diff --check` exit=0。
- 文档同步：AGENTS.md/README.md 当前状态更新到当日四轮迭代；AGENTS.md 约定补三条（maplibre 升级同步 vendor、uv 必须 UV_INDEX_URL 前缀、产物验收必须真实浏览器）；BLOCKED.md 白板条目+瓦片轮两条待裁决收口；`.gitignore` 补 `.tmp/dem-cache/`。
- 发布状态：本地单次提交，未推送、未部署；线上旧构建疑似白板，推送后需验证。
- 遗留（不阻断）：834/1440 marker 密集重叠；maplibre chunk >500 kB（预期）；glyphs 管线未做；约 118 道菜插画走 fallback（生图提示词在 docs/food-image-prompts.md，领导暂不续生图）；分朝代地图氛围为第三批待启动。

- 理解的目标：578 张地形瓦片（z3–z7）按「纸色 #F4EEE4 底 + hillshade 淡墨（#2F2A28 至多 28%）+ 海面 #DDE2DD 平色」水墨规格重烘，无文字残影；随后撤掉运行时三层洗白补偿（mapStyle paint、style.css:202 canvas filter、:203 米色蒙版），地图直接呈现手卷感。
- 顺序：任务0 基线（已过：uv sync 正常、瓦片 578、npm run check 绿）→ 任务1 管线拆雷（磁盘缓存+并发+断点续跑）→ 任务2 水墨着色（先 z4 出样再 --force 全量）→ 任务3 check_tiles 校验含反向验证 → 任务4 运行时去补偿+三视口截图。
- 最大风险：①2026-08-13 三轮重烘超时/OSError 的历史雷，必须靠磁盘缓存+并发拆掉；②水墨参数是领导半托拍板，观感可能返工一轮；③任务书要求 .tmp/dem-cache/ gitignore 掉，但 .gitignore 不在白名单，拟记 BLOCKED.md 待裁决。
- 让步顺序：视觉贴近设计稿 > 578 张全完成 > 速度。

## 水墨瓦片重烘任务书进度（2026-09-02）

- 任务1 已完成：bake_tiles.py 重写为磁盘缓存（.tmp/dem-cache/，原子 tmp+replace）+ ThreadPoolExecutor workers=6 + 断点续跑（有效瓦片跳过、--force 强制）；踩到 Windows WinError 5（多线程同 key 并发 replace），按 key 加锁修复。验收：z3 首跑 8s 中断缓存 17 张 DEM；续跑 6/6 完成、downloaded=0；--force 重跑 downloaded=0/cache_hit=42、3.1s 完成——中断重跑零重复下载。
- 任务2 已完成：colorize 替换为 inkwash——陆地 #F4EEE4 平铺，墨 #2F2A28 仅由 hillshade 阴影混入（darkness=(sin48°×255−shade) 归一，上限 28%），>3000m 墨减半，海面 #DDE2DD 平色；hillshade 3×3 邻域算法未动。z4 出样 12/12，人工看图通过（z4/11/6 喜马拉雅淡墨山形、z4/13/6 平原+平色海，无文字）。全量 --force：「计划: 578 张 / 实际: 578 张」，DEM downloaded=722 cache_hit=970，全程约 177 秒，无 ERROR/FAIL。mtime 证据：578/578 张均新于 2026-09-02 11:00。
- 任务3 已完成：新增 scripts/check_tiles.py（PIL，无新依赖）：断言 578 张、全 WEBP、全 256×256、全可解码；z5 三张抽查中心区均值 RGB≈(225,220,211) 极差<15，非旧绿 (180,200,150)。反向验证：z5/26/12 换坏文件 → exit=1 且两条 [FAIL]（首版抽查段 traceback 已修为优雅报红）；还原后 exit=0 全绿。
- 任务4 已完成：main.js terrain paint 改 raster-opacity 1.0 并删 saturation/brightness-min（git diff 仅此一行，diff 中其余 main.js 改动为开工前既有 dirty，未触碰）；style.css 删 canvas filter 行与 .map-stage::after 米色蒙版（拍板允许「删除或≤0.15」，取删除）。`npm run build`+`check:dist` 绿；verify_visual_cdp.mjs 三视口首页 A(390×844)/B2(834×900)/B(1440×900) 截图齐，console warn/error=[]、404 资源=[]、overflowX=0。截图：.tmp/visual-acceptance/{A-mobile-390-home,B2-tablet-834-home,B-desktop-1440-home}.png。
- 重要发现：三视口截图中残留英文地名（Kansu/Tsinghai 等）来源不是 relief 瓦片，而是默认开启的 1820 历史底图 qing-1820.png（opacity 0.22）；对照截图 .tmp/visual-acceptance/B-desktop-1440-home-no-historical.png（屏蔽该 PNG）显示新底图纯纸色+淡墨山脉+可读省界虚线/河流，无英文。已记 BLOCKED.md 待裁决。
- 收尾门禁（全绿，2026-09-02 复核）：瓦片 578 张；check_tiles exit=0（578/WEBP/256×256/可解码/z5 三张 RGB≈(225,220,211)）；npm run check 绿；npm run build+check:dist 绿。git status 白名单：M=BLOCKED.md/PROGRESS.md/scripts/bake_tiles.py/src/main.js(仅 paint 行)/src/style.css(仅两条规则)，??=scripts/check_tiles.py/.tmp/*；public+tiles 与 dist/tiles 共 578×2 张为本次重烘及 build 复制产物；uv.lock 被 uv sync 改写镜像源后已用 git show 还原 0 diff。未执行任何 git 写操作。
- 防作弊证据：578/578 张瓦片 mtime 新于 2026-09-02 11:00；反向验证红（exit=1 两条 [FAIL]）→绿（exit=0）输出在上文对话；校验阈值未降、无 skip/|| true。

## 项目收尾（2026-09-02，文档同步/空间整理/单次提交）

- 文档同步：AGENTS.md 与 README.md 的「当前状态」更新到视觉改版后（自托管字体、中文省名、墨色 marker、分享卡 v2、32 张插画、favicon、brand 素材校验）；BLOCKED.md 的 favicon 条目标记已解决。
- 空间整理：根目录 5 个数据清洗草稿 txt（changes/check/fail_names/food_names/remaining）`git mv` 至 `.tmp/`；续批生图提示词从 .tmp 迁至 `docs/food-image-prompts.md` 防丢（.tmp 部分路径被 gitignore）。
- 发布状态不变：本地单次提交，未推送、未部署；线上仍是旧构建。

## 收尾任务书开工记录（2026-09-02，favicon/brand素材校验/视觉回归）

- 理解的目标：①index.html 加 favicon 指向现有 brand-seal.png；②check_app.mjs 新增三张 brand 素材存在性断言（仅新增，不动既有）；③三视口首页+详情页+分享卡真实浏览器截图回归，console warn/error=0。
- 顺序：任务0基线（已完成，check/stories/build 全绿，150 foods/34 省/51 features）→ 任务1 favicon → 任务2 校验加固+反向红绿 → 任务3 视觉回归 → git status 白名单核对。
- 最大风险：favicon 路径须随 /foods-map/ base 在 dist/404.html 深链下也可解析；截图发现的 src 层 bug 只记 BLOCKED.md 不修；不加依赖、不提交 git。
- 任务1 已完成：index.html 加 `<link rel="icon" type="image/png" href="/images/brand/brand-seal.png">`；build 后 grep -c 'rel="icon"' dist/index.html=1、dist/404.html=1，href 已重写为 /foods-map/images/brand/brand-seal.png（绝对路径，深链 404 页同样可解析）；dist/images/brand/brand-seal.png 存在（343473 B）。浏览器侧 favicon 404 消失待任务3截图 run 复核。
- 任务2 已完成：check_app.mjs 第 30-32 行新增三张 brand 素材 access 断言（public 与 --dist 共用 assetRoot），既有断言未动。反向验证：改名 brand-seal.png → `npm run check` exit=1，报 ENOENT public\images\brand\brand-seal.png；还原后 check exit=0、`check_app.mjs --dist` exit=0。
- 任务3 已完成：verify_visual_cdp.mjs 增补 B2 平板 834×900 首页场景，C 改为 food-020 松鼠鳜鱼详情页（截图+插画 naturalWidth 校验）+分享卡真实生成。实测输出：A/B/B2/C 四页 404 资源列表均为 `[]`（favicon 404 已消失，任务1 浏览器侧验收通过）；`console warn/error: []`；A 移动端 sheet 收起/展开正常、legendSheetOverlap=false、overflowX=0；B 1440 marker=150、markerColor=#2f2a28；B2 834 marker=150、overflowX=0；C 详情页插画 food-020.webp natural 960×720、分享卡 1200×1600、fonts=606。截图 7 张存 .tmp/visual-acceptance/（A/A2×2/B/B2/C-detail/C-share-card），已人工目检：纸色底、墨色 marker、中文省名、印章、二维码、落款齐全，视觉无退化。
- 本轮新增 BLOCKED：无（既有 BLOCKED.md 历史条目保留）。dev server 仅绑定 IPv6 localhost（127.0.0.1 不通），截图以 FOODS_BASE=http://localhost:5173/foods-map 运行。

## 视觉氛围任务书开工记录（2026-09-01，字体/中文标签/色彩/分享卡/sheet）

- 理解的目标：地图省名中文化、marker 色彩收敛到墨灰+朱砂点缀、自托管 Noto 中文字体、分享卡按图板06重画（含二维码）、移动 sheet 收起态压缩+今日一味卡增强。
- 顺序：任务0基线核对（已做，三条命令全绿）→ 任务1字体 → 任务2中文标签+纸色化 → 任务3色彩 → 任务4分享卡 → 任务5 sheet/今日一味。
- 最大风险：canvas 分享卡依赖字体加载时机（需 await document.fonts.load）；geojson 加 shapeNameZh 不得改变 51 features 计数；纸色化观感属半托，以图板01目调为准。
- 基线输出：check=150条/34省/51 features 绿；check_food_stories=7 stories 绿；build+check:dist 绿（chunk 996 kB，保留既有 >500 kB 警告）。
- 边界：只改白名单文件；新增依赖仅 @fontsource/noto-serif-sc、@fontsource/noto-sans-sc、qrcode；不重烘地形瓦片；不做 git 提交/推送。

## 视觉氛围任务书进度（2026-09-01）

- 任务1 已完成：新增依赖 @fontsource/noto-serif-sc@5.3.0 与 @fontsource/noto-sans-sc@5.3.0；main.js 入口 import 两族 400/500/700 css；style.css 的 --serif/--sans 首位原本已是 Noto 名字，无需改。验收：build+check:dist 绿；dist CSS 中 @font-face 606 处、Noto Serif SC 304 处；woff/woff2 已打包进 dist/assets。
- 任务2 已完成：新增 scripts/add_atlas_shape_name_zh.mjs 给 34 个 boundary feature 注入 shapeNameZh（含 "Guangzhou Province"→广东、"Ningxia Ningxia Hui..."→宁夏两处原始英文名异常）；geojson 改为 2 空格缩进以满足逐行 grep 判据；main.js label 层 text-field 改 shapeNameZh，Map 构造加 localIdeographFontFamily:'Noto Sans SC'（maplibre v6 无 glyphs URL 时全部字形本地 TinySDF 渲染，故中文可出）；纸色化 raster-opacity 0.44→0.38 + raster-saturation -0.25 + brightness-min 0.42，canvas 滤镜 sepia(.14) saturate(.3) brightness(1.52) contrast(.62)，纸色蒙版 .5→.56。验收：check 绿（51 features）、geojson grep shapeNameZh=34、main.js text-field.*shapeNameZh=1、dist 无 googleapis。
- 任务3 已完成：marker 默认态 --marker-color 由朝代色改为墨 #2f2a28（原 dynasty 查找随之删除），选中态 ::before 补朱砂背景；图例 marker-default 同步 var(--ink)；.filter-dot 加 saturate(.55) brightness(1.06) 降饱和。验收：style.css:211 无 cinnabar；build+check:dist 绿。
- 任务4 已完成：新增依赖 qrcode；downloadShareCard 按图板06 重画：纸色底+细金框、右上角「味游」朱砂印章、居中菜名+朝代胶囊+起源地、980×620 圆角食物大图、desc 原文一句故事、左下品牌落款（印章+中英文）、右下 QRCode.toDataURL 二维码（内容=location.origin+详情页路由 URL）；绘制前 await document.fonts.load 六个字体规格 + fonts.ready；尺寸 1200×1600、文件名 {id}-taste-atlas-card.png 不变；.share-preview-panel 预览改为食物图+纸色落款，不再引用 tiles/relief 瓦片。验收：QRCode|qrcode=2 处；裸 serif/sans-serif canvas 字体 grep 为空；build+check:dist 绿。canvas 实际渲染待浏览器截图复核。
- 任务5 已完成：移动 sheet 收起态=细 handle(34px)+「今日一味 · 狗不理包子 →」摘要行(44px,点开详情)，展开态隐藏摘要；图例 bottom 公式随 sheet 高度 80px 更新避免重叠（实测 legendSheetOverlap=false）；桌面今日一味卡加日期（M月D日，heading「轮换中」同步改日期）、desc 短故事（2行截断）、spread 前 3 个 tag chip（茶绿描边），未造数据。
- 浏览器复核（scripts/verify_visual_cdp.mjs，本机 Chrome headless CDP，新鲜页签）：390×844 sheet 收起/展开截图正常、横向溢出 0；1440×900 中文省名 DOM 标签渲染（甘肃/宁夏/陕西等）、marker 墨色 #2f2a28×150；详情页分享卡真实生成 1200×1600、document.fonts=606、二维码/印章/落款齐全。截图在 .tmp/visual-acceptance/。
- 重要发现：symbol 文本层在无 glyphs URL 时整体不渲染（临时红色大字探测证实），此前「英文省名」实为 relief 烘焙瓦片内嵌文字；已保留 text-field=shapeNameZh 的 symbol 层（满足判据、glyphs 配好后即生效），实际可见标签改用 DOM marker（shapeNameZh，zoom<3.8 隐藏）。localIdeographFontFamily 保留。
- 顺手发现：favicon.ico 404（public/ 不在白名单，未修，记 BLOCKED）；同页签强制切视口偶发 InvalidStateError×2 为既有历史风险，新鲜页签规定路径 console 干净。
- 收尾门禁（全绿）：check=150/34/51；stories=7 exit=0；build+check:dist 绿。判据复核：dist CSS 含 Noto Serif SC（-o 计 304 处）与 @font-face（606 处）；geojson shapeNameZh=34；text-field.*shapeNameZh=1；dist 无 googleapis；style.css:213 marker-default 无 cinnabar（红→绿反向验证已做：临时改回 cinnabar 判红、还原后判绿）；QRCode|qrcode=2；裸 serif canvas 字体=0。
- git status 归属：本轮改动=src/main.js、src/style.css、package.json、package-lock.json、node_modules/.package-lock.json（npm install 副产物）、public/map/china-atlas-lines.geojson（位于上轮未提交的 public/map/ 目录内）、PROGRESS.md、BLOCKED.md、新增 scripts/add_atlas_shape_name_zh.mjs + scripts/verify_visual_cdp.mjs、.tmp/visual-acceptance/ 截图证据、dist/ 构建产物。其余 M/??（.gitignore、AGENTS.md、README.md、docs/plan.md、vite.config.js、scripts/check_app.mjs、check_food_stories.mjs、data|public|dist/food-stories.json、dist/tiles 等）均为开工前既有 dirty，未触碰；data/foods.json、food-images.json diff 为 0。未执行任何 git 提交/推送。

## 本任务目标与执行顺序（2026-09-01）

- 目标：解除路由弹层锁死；交付两个有许可、明确标注约略范围的历史底图切片；交付 5–10 条可追溯古今美食故事。
- 顺序：先基线与 dirty 保护，再修路由；随后核查授权并接入历史图层；再接入故事数据与校验脚本；最后做红→绿、构建保护和三视口浏览器验收。
- 最大风险：CHGIS 禁止再分发；历史图像不是精确 GIS 配准；CTP 转录有版权与引用边界；现有 dirty 的 dist/tiles 不能被构建覆盖。
- 本轮简化：先做两个清末/清代图像参考切片，其他朝代保持待考，不用现代省界伪装历史边界；理由是证据优先且范围符合领导拍板。

## 本任务已完成项（2026-09-01）

- 任务 1：路由渲染统一清理弹层；1440×900、834×900、390×844 真实链路均验证 `modal-open`/`.origin-modal` 清零、`overflow-y=auto`，滚轮后 `scrollTop>0`。
- 任务 1 反向：关闭按钮、Esc、遮罩、浏览器返回、`/foods-map/province/beijing` 深链和移动底栏均已实测。
- 任务 2：接入 CC BY-SA 4.0 的 1820/1911 历史图像试点；以低透明度约略范围层、都城点和来源入口呈现，其他时期待考。
- 任务 2 修复：发现 UTF-16 SVG 解码错误并转为 UTF-8；新鲜标签页加载和切换后 console error/warn 均为空。
- 任务 3：7 条古今故事试点、A=2/B=4/C=1，详情页已显示时间线、古法/现代观察、证据等级和原典入口；默认不展示 D。
- 任务 4 反向红测：5 条 fixture 缺 `chapterOrPage` 时以 exit=1 命中 `stories[0].chapterOrPage is required`；fixture 已删除，并已恢复正式数据完成绿测。
- 任务 4 绿测：`npm run check`、故事检查、`npm run check:dist`、`git diff --check` 全部 exit=0；data/public/dist 故事副本 SHA-256 一致。
- 构建保护：578 个 `dist/tiles/relief` 文件构建前后 SHA-256 差异 0，白名单外 dirty 差异 0；保留既有 chunk >500 kB 警告。
- 浏览器最终证据：三视口真实尺寸均完成标记→去这里→当地美食、滚轮、返回；历史 1820/1911 切换、待考状态、来源链接和 7 条故事详情均可用，console error/warn=0。
- 来源连通性：7 个唯一 CTP 来源 URL 均返回 HTTP 200；仅保留短引文、版本/卷章和链接，未打包 CTP 原始数据。
- 当前任务状态：无阻塞；工作区仍保留开工前 dirty changes，本轮新增改动仅限任务书允许的源码、数据、资源、脚本、文档和构建产物范围。

## 当前状态（2026-09-01）

- v2.0 P1 已实现：地图首页重做、多页面干净路径、永久 ID、收藏持久化、竖版分享卡、起源地信息弹层、“今日一味”轮换、12 张 WebP 代表素材和统一 fallback。
- 本地验证：`npm run check`、`npm run build`、`npm run check:dist`、`git diff --check` 均通过；浏览器已回归地图首页、朝代/省份/详情/收藏/关于路由和收藏刷新持久化。
- 运行边界：本次提交尚未推送，未声称 GitHub Pages 已切换到 v2.0；腾讯地图导航、行程规划、个性化推荐、账号和后端仍是后续范围。
- 现役设计：`docs/design/v2.0/`；历史设计、验收和早期计划保留原文并已显式标注历史状态。

## 阶段收尾复核（2026-09-01）

- **verified-current / 本地实现**：当前工作区基于 `master` 的 `61ee9e3`；本轮源码与 `dist` 改动仍未提交，不能把 HEAD 误写成包含全部验收修复的提交。
- **verified-current / 本地门禁**：`npm run check`、`npm run build`、`npm run check:dist`、`git diff --check` 均通过；构建保留单 chunk 超过 500 kB 的既有警告。
- **verified-current / 浏览器**：390×844 移动端实际复核为 `82` 个可操作目标、`79` 个可见、`zero-overlap=0`、`misses=0`、最小目标 `45×45`，去重覆盖 `150` 条记录；聚合入口、详情、收藏、起源地弹层、reduced-motion 和数据/瓦片/图片失败恢复均有证据。
- **pending / 响应式余项**：834/1440 视口仍有部分 marker 屏幕空间密集重叠。
- **historical-risk / 非阻断**：同一页签强制切换视口时曾出现 2 条 Canvas `InvalidStateError`；新鲜页签规定路径不复现，保留观察但不宣称额外操作通过。
- **pending / 发布**：`origin/master` 为 `b4a2898`；线上首页最后修改时间为 2026-08-22，引用旧资源 hash，当前本地改动尚未线上验证。
- **evidence / 当前复核截图**：`.tmp/design-audit-2026-09-01-verify/`；更早的 `acceptance-*`、`clean-*`、`final-*` 和 `goal/` 仅作候选清理对象，未在本轮收尾前删除。

## 本轮执行凭据（2026-08-31）
- 目标：按 v2.0 设计规范修正视觉、响应式、状态和无障碍，并用真实浏览器验收。
- 基线来源：`.tmp/design-audit-2026-08-31/audit-report.md`；源码起始状态无 dirty change。
- 实现文件：`src/main.js`、`src/style.css`、`public/map/china-atlas-lines.geojson`；未改数据、路由、base path、food ID 或事实。
- 静态凭据：`npm run check`、`npm run build`、`npm run check:dist`、`git diff --check` 全部通过；build 仅提示 chunk >500 kB。
- 浏览器凭据：`.tmp/design-audit-2026-08-31/after/` 保存 1440/834/390 首页、明清筛选、地图卡片、详情、弹窗、收藏反馈、空收藏和 sheet 截图。
- 几何/状态：地图顶部 358.47/358.47/370.78px，圆角 12/12/14px，marker 150、明清 110，390px 底栏 y=780 且 sheet 可展开，scrollWidth=clientWidth。
- 交互/反向：收藏刷新、Escape/焦点恢复、reduced-motion、无效路由、卡片关闭、数据重试、瓦片提示、媒体 fallback、分享失败提示均已实测；分享 PNG 为 1200×1600。
- 风险边界：Vite dev server 仍复现 `maplibre-gl-worker.mjs` optimize-deps 警告；新鲜页签浏览器 error/warn 为空；未声称线上部署。

## 历史记录

### 本轮任务书执行摘要（2026-08-13）
- 目标：完成本地数据/地形、双视口真实浏览器、反向门禁和线上发布验收；只改授权路径。
- 顺序：基线与修前截图 → 地形算法/全量烘焙 → 浏览器对抗回归 → 红绿门禁 → 发布与线上复核。
- 基线：master；npm run check/build/git diff --check 均通过；150条、34省、data/public/dist SHA256 同为 f1d389a4cf11c175097158948aed431b2411483bac53c3d6c7d1dc9b5314df5b；瓦片578张/0空/21830052字节。
- 最大风险：真实浏览器连接、地形视觉无接缝、gh 配置当前报 Access is denied；线上仍需证明新版本。
- 浏览器能力：已发现 in-app Browser 控制工具，待连接并保存证据截图；未声称验收通过。
- uv 能力：uv 0.11.7 可用；当前无 pyproject.toml/uv.lock，若烘焙需依赖则按任务书锁定。
- gh 能力：gh.exe 存在，但 gh --version 被配置目录权限阻断，需继续查明并记录。
- 2026-08-13进展：已确认真实浏览器访问本地页被安全策略拒绝；反向门禁已红→绿；只读功能/视觉子代理均判定浏览器未验收。地形邻域 padding、force/损坏修复能力已写入脚本，但三轮全量重烘均未在上限内完成，见 BLOCKED.md；当前 public/dist 各578张、0坏、WEBP、256×256。
- 2026-08-22 部署：已提交并推送 master（2ee0f4e）；GitHub Actions run 32562718305 成功；线上 https://facadefish.github.io/foods-map/ 返回 200，HTML 含 `中国历代美食地图`，`/data/foods.json` 返回 200 且数组长度 150，瓦片 `/tiles/relief/5/25/12.webp` 返回 200；既有 `.ua/` 与 `audit-desktop-*` 保留未动。

## 本轮二次验收开工回执（2026-09-01）
- 规则与 v2.0 设计文档已复核；保留现有 dirty changes，不修改数据源、运行时数据、ID、路由或 base path。
- 现有开发服务实际监听 `127.0.0.1:5174`；未重启前先复用并记录该端口。
- `npm run check`：通过；150 条记录、34 个省份、运行时副本同步。
- 现有浏览器基线复现移动端 marker 投影越界：`food-001` rect 在地图 stage 外；媒体失败仍可见 broken image。
- 当前验收重点：修复移动投影、DOM 图片 fallback、真实地图线稿资源与 Vite worker 优化依赖警告，再做全量浏览器回归。

## 本轮二次验收结果（2026-09-01）
- 改动：`src/main.js` 增加窄屏地图缩放/ResizeObserver、移动卡片锚点避让、全局图片失败 fallback、真实边界标签；`src/style.css` 调整移动地图控制位置；`vite.config.js` 排除 `maplibre-gl` 优化依赖。
- 资源：`public/map/china-atlas-lines.geojson` 为 51 个真实要素（34 个 geoBoundaries ADM1 边界、17 条 Natural Earth 主要河流），`check_app` 已加来源/要素门禁。
- 命令：`npm run check`、`npm run build`、`npm run check:dist`、`git diff --check` 均完成；build 仅保留既有 chunk >500 kB 提示，未再出现 worker 警告。
- 浏览器：Vite 重启后实际端口 `127.0.0.1:5173`；1440/834/390 地图顶部 `358.47/358.47/370.78px`，圆角 `12/12/14px`，150 marker；明清筛选 110。
- 手机：北京/陕西/宁夏/四川代表 marker 均完整落在 stage，真实点击北京打开卡片；bottom nav/sheet 均存在，sheet 收起/展开可操作，横向溢出为 0。
- 交互：卡片、详情、起源弹窗、复制坐标、Escape 焦点恢复、收藏 aria/刷新一致、空收藏、无效路由均通过；正常新页 console 无 error/warning。
- 动效：Chrome 真实页用媒体模拟验证 `prefers-reduced-motion=true`，CSS transition/animation 为 `1e-05s`、marker 仍为 150 且 console 为空；恢复正常媒体偏好后页面可用。
- 反向：临时断开 data 显示可理解错误并在恢复后回到 150 marker；临时断开 tile 显示降级提示；临时坏图显示 `fallback-map.svg` 且 naturalWidth/naturalHeight 有效。
- 分享：真实下载 `food-001-taste-atlas-card (5).png`，PNG 尺寸 `1200×1600`；“去这里”未跳转外部导航。
- 证据：`.tmp/design-audit-2026-09-01-final-*.png`；原有 dist/瓦片 dirty changes 保留，未部署线上。

## 本轮任务书基线复核（2026-09-01）
- `npm run check`：通过；实际输出：`App data checks passed: 150 reviewed records, 34 provinces, atlas 51 features, runtime copy in sync.`
- `npm run build`：通过；`dist/assets/index-BcUbRms5.js` 986.94 kB，实际输出保留既有 `Some chunks are larger than 500 kB after minification` 警告；未扩大拆包范围。
- `npm run check:dist`：通过；实际输出：`App data checks passed: 150 reviewed records, 34 provinces, atlas 51 features, runtime copy in sync.`
- `git diff --check`：通过，但实际输出包含现有工作区文件的 LF→CRLF warning，无 whitespace error。
- 基线与任务书一致：150 条记录、34 个省份、51 个地图要素；986.94 kB chunk 警告仍在。

## 历史底图 PNG 修复（2026-09-01）
- 目标：仅将清代 1820、清末 1911 历史参考切片改为真实 PNG，保留元数据、点位和约略参考语义。
- 顺序：基线核对 → 使用本机已有工具栅格化 → manifest/资源解码检查 → 三视口真实地图验收 → 红绿门禁与最终回归。
- 最大风险：本机可用栅格化工具及字体/透明度处理；构建不得改变既有 578 个地形瓦片。
- 任务 0 已核对：150 条数据、7 条故事、dist 检查通过；SVG 门禁 exit=1 且输出 2 个 SVG；其余现有 dirty 改动已保留。
- 任务 1 已完成：使用本机预装 Chrome 将原始 SVG 栅格化为真实 PNG，尺寸 1820=1288×999、1911=1215×940；未新增依赖。
- 任务 1 校验：manifest 仍为 2 个切片，仅 asset 路径改为 PNG；来源、许可、约略配准说明、layerDescription 与 capitals 保留。
- 任务 2 进展：390×844 默认 1820、点击 1911 均真实显示；map-stage 截图差异字节比 98.76%，console warn/error=0，横向溢出为 0。
- 任务 2 进展：834×900 默认/切换均真实显示；587×560 map-stage 截图差异字节比 96.42%，console warn/error=0，横向溢出为 0。
- 任务 2 已完成：1440×900 滚动后完整地图截图差异字节比 99.28%；390=99.01%、834=99.16%；三视口新鲜页签规定路径 console warn/error 均为 0，横向无溢出。
- 任务 2 证据：`.tmp/historical-layer-acceptance/` 保存三视口默认与滚动后 1820/1911 截图；页面文字仍标明约略范围，manifest capitals 保留。
- 任务 3 开始：先做临时 manifest SVG 反向红测，再恢复真实 manifest 做绿测；随后保护 578 个地形瓦片哈希并执行最终回归。
- 任务 3 反向门禁已完成：临时 manifest 1 个 PNG→SVG 时 exit=1（输出该 SVG），临时文件已删除；真实 manifest 恢复后 exit=0 且 `svgAssets=[]`。
- 任务 3 构建保护已完成：构建前后 `dist/tiles/relief` 均 578 个文件，聚合 SHA-256 均为 `26345c61976ae0a5e21b3b2dc69bfdf440d5df787643d6fd5ee2b0595db1021b`。
- 任务 3 回归已完成：`npm run build` exit=0；保留原样 chunk >500 kB warning；`npm run check`、故事校验、`npm run check:dist`、`git diff --check` 均 exit=0。
- 资源终检：public/dist manifest 均 2 个切片且 `svgAssets=[]`；PNG 签名、尺寸和 capitals 均通过，未新增依赖，未改 `src/main.js`。
- 交付状态：本轮规定范围内无阻塞；浏览器截图位于 `.tmp/historical-layer-acceptance/`，额外 Zoom out 探测的 7 条错误已记录到 BLOCKED.md。
- 构建保护：构建前备份 `dist/tiles/relief` 共 578 张到 `C:\Users\xushe\AppData\Local\Temp\foods-map-dist-tiles-5780eaaf7b064ed1afe9c69bb1e536f3`；恢复时部分文件因 Windows 用户映射区域拒绝覆盖，待 SHA256 复核后处理，未将其当作产品验收通过。
- 移动端修复前真实浏览器反向基线（390×844，稳定等待 2.5s，同一屏幕中心采样）：`total=150`、`visible=131`、`clickable=24`、`zero-overlap=54`、`misses=53`；另有 19 个中心在 stage 外。任务书给出的历史失败口径为约 `visible=140`、`clickable=58`、`zero-overlap=82`，本次浏览器因 clientWidth=375、图例/Sheet 覆盖导致可见数口径不同，但同样真实复现了大量不可独立命中目标，未修改采样逻辑制造绿灯。

## 本轮任务书执行结果（2026-09-01）

### 移动端可达性

- 采用无依赖的屏幕空间排布：390×844 初始地图从 150 个 marker 收敛为 82 个可操作目标，其中 32 个聚合目标；聚合目标携带完整 `foodIds`，展开列表后每项为真实 `44px` 触控项，代表性数据去重覆盖仍为 150 条。
- 修复后同一中心采样实际输出：`total=82`、`visible=79`、`clickable=79`、`zero-overlap=0`、`misses=0`、`smallest=45x45`；`representedRecords=150`。
- 五个代表记录均用真实屏幕坐标点击：`food-001 (319,559.78) → 北京烤鸭`、`food-046 (178,658.78) → 麻婆豆腐`、`food-056 (226,610.78) → 羊肉泡馍`、`food-063 (202,586.78) → 烩羊杂碎`、`food-121 (202,610.78) → 油泼面`，全部 `opened=true` 且名称匹配。
- 聚合反向验证：真实坐标命中 `7` 味聚合点，展开 `optionCount=7`、每项 `307x44`，再以真实坐标点击列表首项打开 `豆汁` 详情。
- 移动端详情卡改为固定底部安全区：实测 card `top=184.09,bottom=772`，bottom nav `top=780`，`cardAboveNav=true`；底部 Sheet 在详情打开时隐藏交互，未遮挡卡片。

### 视觉与触控

- 保留纸张、淡墨边界/河流、低饱和底图和朱砂/香槟金 marker；地形栅格改为低噪声呈现（`raster-opacity=0.44`，无 blur），选中点仍保留金色环与放大态。
- 390/834/1440 首页实测 `radius-card=12px`、`radius-sheet=14px`、`touch-size=44px`、`smallInteractiveCount=0`、横向 overflow 均为 0；三视口 marker target/代表记录覆盖分别为 `82/150`、`150/150`、`150/150`。
- 详情页三视口补测 `smallInteractiveCount=0`、overflow `0`；面包屑链接和移动端品牌入口均补齐至少 `44x44`。
- 地图详情卡三视口补测均为 `opened=true`、`smallInteractiveCount=0`、overflow `0`；移动端卡片底部与 nav 保持 8px 安全间距。
- 截图目录：`.tmp/design-audit-2026-09-01-goal/`；最终三视口首页、地图卡、详情页为 `home-390-final2.png` / `map-card-390-final2.png` / `detail-390-final2.png`、`home-834-final2.png` / `map-card-834-final2.png` / `detail-834-final2.png`、`home-1440-final2.png` / `map-card-1440-final2.png` / `detail-1440-final2.png`。人工检查确认底图不再压过 marker、文字和信息卡。

### 交互与故障反向证据

- 明清筛选真实结果：`active=明清`、`representedRecords=110`、Sheet 显示 `110`。
- 收藏链路：点击后 storage `["food-001"]`、刷新后仍保存且 marker `is-discovered=true`；再次点击后 storage `[]`、刷新后 header `收藏0`。
- “去这里”打开本地起源信息弹层，URL 保持 `http://127.0.0.1:5173/foods-map/food/food-001`；Escape 后 `modal=false`、焦点恢复到 `show-origin` 按钮。
- reduced-motion 实测 `reduced=true`、详情卡打开、`animation=1e-05s`、bad console logs `[]`。
- 全新页签 390/834/1440 加载后 `error/warn=[]`；点击代表点后仍为 `[]`。
- 地形阻断→恢复：阻断 `tiles/relief` 时实际 toast 为 `地图资源加载失败，仍可从页面列表浏览美食。`，地图内容保留；恢复后 `mapVisible=true`、`markerCount=82`、`toasts=[]`。
- 数据阻断→恢复：阻断 `/data/foods.json` 时实际显示 `DATA / UNAVAILABLE / 美食资料暂时无法载入 / 重新加载` 且 `foodCount=0`；恢复重试后 `bodyHas150=true`、`foodCount=82`、Sheet=`150`、`loadError=null`。
- 食物图片阻断→恢复：阻断 `food-*.webp` 后 `fallbackApplied=true`、`src=/foods-map/images/foods/fallback-map.svg`、`naturalWidth=222`、`naturalHeight=150`；恢复后 `mapVisible=true`、`markerCount=82`、`toasts=[]`。

### 最终静态门禁与 dirty 保护

- 最终 `npm run check`：通过，实际为 `App data checks passed: 150 reviewed records, 34 provinces, atlas 51 features, runtime copy in sync.`
- 最终 `npm run build`：通过；`dist/assets/index-B0dHkxJY.js` `990.38 kB`，保留既有 `Some chunks are larger than 500 kB after minification` 警告，未扩大拆包范围。
- 最终 `npm run check:dist`：通过，同样为 `150 reviewed records, 34 provinces, atlas 51 features, runtime copy in sync.`
- 最终 `git diff --check`：通过；仅报告既有/工作区文件的 LF→CRLF warning，无 whitespace error。
- 构建后核对既有 dirty 地形：备份/当前均 `578` 张，SHA256 `mismatches=0`；未修改 `scripts/check_app.mjs`、`vite.config.js`、数据源或 public 数据。构建 chunk 警告仍是本轮已知性能问题。

### 本轮理解（2026-07-29 开工前）
- 目标：B(76条搜索页+2条菜系页假source) 与 C(史实错标/1912后条目) 返工，验收全绿且来源史实真实优先。
- 顺序：先复核 acceptance-r2.md 证据 → 任务1 换真source+加强validator(冻结) → 任务2 史实+year字段 → 任务3 清理部署。
- 最大风险：逐条找真实词条页工作量大且网络验证不稳定；删条目后省份<2或总数<150需补真古代菜。

### 缺陷复核
- A 已修（瓦片相对路径），不回退。
- B 属实：166条中76条 zh.wikipedia 搜索页URL；松鼠鳜鱼挂Shanghai_cuisine、臭鳜鱼挂Anhui_cuisine；另有4条挂菜系页(Zhejiang/Cantonese/Huaiyang/Ou)按"菜系页不行"一并换。
- validator 无 -f、抽样10条，属实。
- C 待逐条复核（8条1912后、松鼠鳜鱼desc、盐水鸭/白切鸡、手扒肉/手抓羊肉合并、现代嫌疑）。

### 关键环境发现 (2026-07-29)
- 本机到 wikipedia.org/wikidata.org 全部 000 不通（curl 实测），上轮 wiki source 在本机无法验证。
- baike.baidu.com 桌面端 403；wapbaike.baidu.com 200 且正文完整、无词条返回真 404。
- baike.so.com(360百科) 搜索与词条页可用，无词条为「提示信息_360百科」软404页。
- baike.sogou.com/m/ 移动页可用。三域名均真实词条页 → 按「source 不限维基」拍板改用三百科域名。
- 史实考据（27条，来源见子任务记录）：重庆小面/老友粉/辣糊糊/椰子鸡/龙抄手(1941)/夫妻肺片(1930s)/十八街麻花(1927)/生煎包(上海形态1920s)/厦门沙茶面/丝娃娃/清补凉/卤肉饭 均无法确证1912前 → 删；葡国鸡(16世纪)/杏仁饼(1905)/茶粿/盆菜/马介休/耳朵眼(1892)/梨膏糖(1855)/高桥松饼(1900)/锅包肉(1907)/哈尔滨红肠(1900)/金凤扒鸡(1908)/潮汕牛肉丸(清末)/煎饼果子(清末) 确证1912前 → 留/补。

### 任务 1+2 数据改造（进行中）
- 删 27 条（8条铁证 + 上述现代菜 + 手扒肉[并入手抓羊肉] + 汤圆[与宁波汤圆重复] + 湖南米粉[与长沙米粉重复]）
- 补 11 条真古代条目：盆菜(香港,南宋1278相传)/茶粿(香港,清初相传)/马介休(澳门,1550)/梨膏糖(上海,1855)/耳朵眼炸糕(天津,1892)/担仔面(台湾,1895)/杏仁饼(广东,1905)/驴打滚(北京,1800)/豌豆黄(北京,1750)/艾窝窝(北京,1500相传)/茶馓(江苏,1850)
- 修：松鼠鳜鱼desc改乾隆松鹤楼(相传)；盐水鸭/白切鸡改明清；云吞面起源地改广东(同治年间广州)；酥油茶先秦→隋唐(文成公主相传)；羊肉泡馍→宋元(赵匡胤相传)；胡辣汤→宋元(北宋相传)；饵块先秦→明清(明代《滇略》记载)；浆水面→魏晋南北朝(《齐民要术》)；小笼包→明清(1871南翔)等
- 全量加 year 字段（整数，传说取雏形年代且 desc 写「相传」）
- 现状：150 条、34 省、每省 ≥2

### 任务 1 source 换真（进行中）
- 三域名真实词条页：wapbaike.baidu.com（无词条真404）、m.baike.so.com（360移动页）、baike.sogou.com/m/（搜狗移动页）
- 150 条全部分配成功并逐条验证过（分配时 200+含name+无软404标记）
- 反爬教训：三站点均按速率封 IP（百度验证码、360「访问异常页面」、搜狗403）；并行/高频必挂
- validator 对策：串行 + 每域名最小间隔 10s + 失败退避重试 2 次（判定规则不变，反爬页标记「验证_百度百科/访问异常页面」也判失败）
- 分配比例向搜狗倾斜（baidu≤25、360≤25、其余搜狗），迁移动作进行中

## 本轮性能与历史图层任务（2026-09-02）
- 任务0基线已核对：`npm run check` exit=0；`npm run build` exit=0；构建前后 `dist/assets=40074801 B`、字体=1176、CSS=841767 B、入口 JS=1022658 B，均与任务书一致；`dist/tiles/relief` 578 个且聚合 SHA-256 未变。
- 理解的目标：只裁剪实际命中字形并仅保留 woff2，拆出 maplibre/qrcode，四类数据并行加载，所有路由历史图层默认关闭且按钮可 toggle，主要功能不变。
- 顺序：任务1字体裁剪 → 任务2代码分割与数据并行 → 任务3历史图层默认关闭/toggle → 任务4静态与真实浏览器回归。
- 最大风险：字符集/Unicode range 解析漏字导致字体回退；Vite 8 rolldown 分包配置不生效；历史图层关闭逻辑漏掉明清路由或按钮状态。
- 任务1已完成：`scripts/prune_fonts.mjs` 读取三份数据、GeoJSON 中文省名、`main.js`/`index.html` 文案及 ASCII/中文标点，解析 400/500/700 CSS 后以实际字符集与 Unicode range 求交，只输出命中切片和 woff2；首次仅筛切片时 CSS=475.78 kB，补上范围交集后通过体积门槛。
- 任务1验收：`node scripts/prune_fonts.mjs` 输出 `FONT_CHARSET_CODEPOINTS=1245`、`FONT_SLICES_SELECTED=336/606`、`FONT_WOFF2_ONLY=true`，拍板字符串 12 字各为 `:6`；`npm run build` exit=0，`dist/assets=12063022 B`、CSS=224208 B、woff=0、woff2=336，relief 578 个且哈希未变；dist CSS 覆盖断言 12 字全为 `true`。
- 任务2已完成：qrcode 改为 `downloadShareCard` 内动态 import；foods/media/stories/historical 四个 fetch 在 `Promise.all` 中并行启动，三类可选数据仍可降级；Vite 8 `rolldownOptions.output.codeSplitting.groups` 输出独立 `maplibre-BarM-wOw.js`。
- 任务2验收：构建 exit=0，JS=4 个 chunk（maplibre=948399 B、入口 `index-B-ulmJA6.js`=51337 B、qrcode 实体 `browser-DRfDIH-w.js`=23478 B、runtime=658 B），入口低于 500 kB；静态断言无入口 qrcode import 且动态 import 存在；assets=12064336 B、CSS=224208 B。
- 任务3已完成：所有路由 render 时将 `activeHistoricalSlice` 重置为 `null`，移除 dynasty 自动选 1820 和关闭态 `slices[0]` 回退；关闭态显示「历史底图已关闭 / 选择 1820 或 1911 查看约略范围」，按钮仍可用；当前激活切片再次点击会置 null 并走 `removeHistoricalLayers`。
- 任务3验收：真实浏览器 390×844 初始按钮 `1820=false, 1911=false`、英文残留 `[]`、历史资源未启用、字体 `document.fonts.status=loaded`/Noto Serif+Sans `check=true`、console `[]`；1820 开启后 active/source 可见，再点关闭后 active=false/source hidden；开关截图差异 102913 B。
- 任务4浏览器部分已完成：`scripts/verify_visual_cdp.mjs` exit=0，A=390、B2=834、B=1440 三视口截图已生成；A/B/B2 404=`[]`，B marker=150 且颜色 `#2f2a28`，各 overflow=0；详情分享卡实际 1200×1600，fonts=336，console warn/error=`[]`。

### 本轮最终收口
- 最终产物：`dist/assets=12064311 B`（基线 40074801 B），CSS=`224208 B`（基线 841767 B），字体 `336` 个且全为 woff2、woff=`0`；JS=4 chunks，入口 `index-D7hDHNTw.js=51312 B`，`maplibre-BarM-wOw.js=948399 B` 独立，qrcode 实体 `browser-DRfDIH-w.js=23478 B`，runtime=658 B。
- 字符集终检：`node scripts/prune_fonts.mjs` exit=0，`1245` code points、`336/606` slices、拍板字符串 12 字全覆盖；dist CSS 覆盖断言 12 个 `true`、woff references=`336`。
- 静态终检：`npm run check` exit=0；`npm run build` exit=0（内含 check/check:dist，输出见本轮对话）；`npm run check:dist` exit=0；`git diff --check` exit=0（仅 LF→CRLF warning，无 whitespace error）。
- 浏览器终检：最终 `scripts/verify_visual_cdp.mjs` exit=0，A/B2/B 三视口截图已存 `.tmp/visual-acceptance/`；404=`[]`、marker=150、overflow=0、分享卡=1200×1600、fonts=336、console warn/error=`[]`。
- 最终代码页 toggle：默认 `1820=false,1911=false`、英文残留=`[]`、fonts status=`loaded`、Noto Serif/Sans check=`true`；点击 1820 为 active/source visible，再点为 inactive/source hidden，console=`[]`。
- 明清页边界复核：最终浏览器访问 `/foods-map/dynasty/ming-qing`，1820/1911 均 `pressed=false`、英文残留=`[]`、关闭态文案正确、console=`[]`。
- 保护核对：`dist/tiles/relief` 仍 578 个，构建前后聚合 SHA-256=`ab41dd9ac258a03dc039274457be5d6ab4af42f46cd830e95830aee5ebf2ede0`；未修改 protected path、未执行 Git 写操作。

## 第三批任务书：分朝代地图氛围（2026-09-03 开工回执）
- 目标：仅在运行时按六朝代切换 terrain-layer 的克制水墨色调，覆盖朝代路由与首页 dynasty-filter，并在全部/离开朝代页恢复默认。
- 顺序：五项基线门禁 → 记录瓦片哈希 → main.js 最小实现 → 六朝代真实浏览器断言/截图 → 全部门禁与产物复核。
- 前提核验：check_tiles、check、food stories、build/check:dist、verify_visual_cdp 均 exit=0；首页三视口 console warn/error=[]。
- 瓦片保护基线：public/tiles/relief 578 张，聚合 SHA-256=`8ba9b747841460563945b895a75dfa92153e165c3a18a7c1a128df225cd416db`。
- 最大风险：SPA 路由重建地图的异步时序导致调色未落到已加载 terrain-layer，或幅度超出设计约束；将用 getPaintProperty 与截图差异双重验证。

## 第三批任务书：验收收口（2026-09-03）
- 实现：`src/main.js` 新增六朝代 terrain paint 表与统一应用函数，覆盖 dynasty 路由、首页六项筛选、全部恢复和离开朝代页恢复默认；历史图层开关未改。
- 浏览器：`scripts/verify_visual_cdp.mjs` exit=0；六路由/六筛选 paint 断言全过，三视口首页 404=`[]`、overflow=`0`，console warn/error=`[]`。
- 视觉：先秦与明清 `.map-stage` 截图字节差异 `241609`；分享卡仍为 `1200×1600`；默认 paint 为 opacity=1、其余调色值全为默认。
- 静态门禁：check_tiles、check、food stories、build（含 check:dist）、git diff --check 均 exit=0；构建保留既有 chunk >500 kB warning。
- 保护与范围：瓦片 578 张聚合 SHA-256 仍为 `8ba9b747841460563945b895a75dfa92153e165c3a18a7c1a128df225cd416db`，protected-diff=[]；本轮仅改 main.js、验收脚本、PROGRESS 和 dist，未提交/推送。


## 原 BLOCKED.md

# 阻断记录


## 当前限制（2026-09-08）

- 当前山河食图与文化长卷没有未解决的已复现功能阻塞，三视口与九组边界产物验证见 `docs/shiwei-shanhe-culture-validation-2026-09-08.md`。前两轮记录为历史快照。
- 图文长卷目前精做四味；150 味资料可探索，但不能宣称全部拥有同样的历史、人物和工艺内容深度。
- 小红书适配准备已交付；缺 AppID、已验证 HTTPS 业务域名、官方工具/真机环境，因此未制作虚假可发布包、未声明小程序端验收完成。最小解阻条件与后续操作见 `docs/platforms/xiaohongshu.md`。
- Three.js（约 590 kB）与 MapLibre（约 976 kB）独立 chunk 仍超过 500 kB，保留真实构建警告。两引擎按路由加载；目前没有手机真机帧率、低内存长期运行或普通用户吸引/理解测试结果。
- 公开内容仍用 SPA 和 GitHub Pages 404 回退。独立静态正文、逐页社交元数据、生产域名二维码跨设备验收留待公开发布阶段；本地二维码只指向本机预览地址。
- 下方 `无 glyphs 因而省名不渲染` 是旧环境观察。本轮实际 MapLibre 6 支持本地字形生成，产物截图已确认单套中文省名；DOM 省名已移除，不能再按旧结论重复叠加。
- 旧版线上地图本次审查正常显示；以下“疑似白板”属于过去待验证状态，不代表当前线上故障。
- 未提交、未推送、未部署。

### 以下为历史阻断与解决记录

## 白板热修与收尾（2026-09-02）

- **产物地图白板（已修）**：根因为构建产物从未包含 maplibre worker 文件——运行时按 `import.meta.url` 推导的 `assets/maplibre-gl-worker.mjs` 返回 404（SPA 回退成 text/html），module worker MIME 校验失败导致 style 永不加载。修复：`public/vendor/` 放 worker+shared 两个文件，`main.js` 用 `maplibregl.setWorkerUrl()` 指向，`check_app.mjs` 加存在性断言（红→绿已反向验证）。**旧构建同样缺这两个文件，线上 2026-08-22 版本疑似一直白板，待推送后验证。**
- 教训已固化到 AGENTS.md 约定：升级 maplibre-gl 必须同步 `public/vendor/`；产物验收必须跑真实浏览器（dev 通过 ≠ 产物通过）。
- 当前阻塞：无。

## 水墨瓦片重烘任务书待裁决（2026-09-02，已收口）

- ~~**「英文残影」真凶不是 relief 瓦片**~~（已解决 2026-09-02）：残留英文地名（Kansu/Tsinghai 等威妥玛拼写）实为默认开启的 1820 历史底图 `qing-1820.png`；性能与历史图层批次已将所有路由历史图层默认关闭、按钮可 toggle，默认视图无英文。
- ~~**`.tmp/dem-cache/` 未能 gitignore**~~（已解决 2026-09-02）：`.gitignore` 已补 `.tmp/dem-cache/` 条目。
- **uv.lock 被 `uv sync` 改写后已还原**（2026-09-02 固化规则）：本机全局 UV_INDEX_URL 指向清华镜像，`uv sync` 会把 lock 里 pypi.org 源 URL 改成 tuna 镜像；已还原为 0 diff，并在 AGENTS.md 约定「跑 uv 必须前缀 `UV_INDEX_URL=https://pypi.org/simple`」。
- 顺手活（未动手）：834/1440 视口 marker 密集重叠；构建的 maplibre 独立 chunk >500 kB 属预期（入口约 51 kB）。

## 收尾任务书（2026-09-02，favicon/brand素材校验/视觉回归）

- 本轮新增阻断：无。

## 视觉氛围任务书待裁决（2026-09-01）

- **symbol 文本层不渲染（根因发现）**：本项目 maplibre style 无 glyphs URL，实测 symbol 层 text 全部不渲染（红色大字探测+历史都城中文标签均不可见）；任务书所述「英文省名」实为 relief 烘焙瓦片内嵌英文。本轮以 DOM marker 呈现中文省名作为绕行；若后续希望瓦片也不含英文，需要重烘瓦片（任务书已拍板不烘）或为 style 配置本地 glyphs PBF（需 fontnik 类工具链，未做）。
- **同页签强制切换视口偶发 Canvas InvalidStateError×2**：既有历史风险，本轮 CDP 同页签切视口时复现过一次；新鲜页签规定路径（加载→交互）console warn/error=0。
- 纸色化观感属半托：raster paint + CSS 滤镜已按图板01目调（brightness 1.47/contrast .7/overlay .42），领导截图亲验后再议是否继续调。
- ~~favicon.ico 404~~（已解决 2026-09-02：index.html 引入 `images/brand/brand-seal.png` 作为 icon，dist/index.html 与 404.html 均验证命中）。

## 当前收尾快照（2026-09-01）

- 当前阻塞：无。静态门禁、故事门禁、构建、构建后产物检查和三视口规定浏览器路径均已通过。
- 仍待后续处理：834/1440 视口 marker 密集重叠、构建单 chunk 超过 500 kB；两者不阻断本轮试点收尾。
- 发布仍为 pending：本地工作区未推送，不能把本地验证写成线上 live verified。

## 历史底图 PNG 修复证据（已收口，2026-09-01）

- 当前阻塞：无。ffmpeg 已实测无 SVG decoder，改用本机预装 Chrome 完成真实 SVG→PNG 栅格化，未安装或新增依赖。
- 已确认两个 PNG 均有 PNG 文件签名且可读；浏览器地图画布验收、反向门禁和构建后地形哈希均已完成。
- 历史探测风险（非任务规定路径）：同一页签强制切换视口或额外操作时曾复现 MapLibre `InvalidStateError: The source image could not be decoded.`；新鲜页签按规定的加载→切换路径仍为 0，未修改范围外代码或隐藏该输出。该风险未在本轮新鲜页签复核中重现，继续作为后续观察项而非当前阻断。
- 最终阻塞结论：无（任务规定的加载→切换验收路径在 390×844、834×900、1440×900 均为 0 条 console warn/error）；上述历史探测风险仍保留，未宣称额外操作通过。

## 本任务授权与证据边界（2026-09-01）

- CHGIS V6 官方页面标明仅供学术研究，禁止商业使用、转售或再分发；本任务不打包 CHGIS 原始或加工数据。替代方案是 Wikimedia Commons 明确 CC BY-SA 4.0 的 1820/1911 历史行政图像，作为低透明度、未精确配准的“约略范围”参考层。
- CTP 明确网站及内容受版权保护，允许合理引用但禁止批量自动下载；故事只保留少量原典短引文、版本/卷章和链接，不复制整章或翻译，并把 CTP 当检索/引用入口而非无条件权威版本。
- 以上授权边界不阻断本轮功能交付；其他朝代没有可公开分发且已核验的边界数据时保持“待考”，不画假线。
- 当前任务阻塞：无。CHGIS/CTP 的授权限制已通过替代底图、短引文和来源入口处理。

## 本轮基线差异（2026-09-01）

- 任务书给出的历史 390×844 口径为约 `visible=140`、`clickable=58`、`zero-overlap=82`；本次在真实浏览器按同一屏幕中心采样实际复现为 `total=150`、`visible=131`、`clickable=24`、`zero-overlap=54`、`misses=53`。差异来自当前页 `clientWidth=375`、stage 与图例/底部区域覆盖，未修改采样逻辑或数据；该失败基线已保留在 `PROGRESS.md`，修复后已达到 `visible=79`、`clickable=79`、`zero-overlap=0`、`misses=0`。

## 本轮状态（2026-09-01）

- 无阻断。允许范围内的移动端聚合、屏幕空间排布、视觉/触控修复和真实浏览器反向验证均已完成；历史条目仅作追溯。

## 独立收尾复核（2026-09-01）

- 当前移动端 P1 验收无阻断：390×844 已达到 `clickable=79`、`zero-overlap=0`、`misses=0`、最小触控目标 `45×45`，并覆盖 150 条去重记录。
- 待处理但不阻断本轮移动端收尾：834/1440 视口仍存在部分 marker 屏幕空间重叠，需作为后续响应式细化任务重新验收。
- 待处理但不阻断本轮收尾：同一页签强制切换视口时曾出现 2 条 Canvas `InvalidStateError`；新鲜页签加载与正常交互 console 为空。
- 发布状态为 pending：当前本地工作区未推送；`origin/master` 为 `b4a2898`，线上仍为 2026-08-22 旧构建，不能宣称本轮改动 live verified。

## 历史状态（2026-08-31）

- v2.0 P1 前端已完成本地构建和真实浏览器回归；本文件以下条目属于 2026-08-13 的历史阻断记录。
- 本次 v2.0 提交尚未推送，不能据此声称线上部署或线上 live verified。

- 2026-08-13：真实浏览器访问 `http://127.0.0.1:5173/foods-map/` 被浏览器安全策略拒绝（user declined permission）。按要求不绕过、不改用其他浏览器通道；因此修前/修后浏览器截图、双视口交互、键盘链路、资源阻断回归和线上桌面冒烟均未验收，禁止声称通过。
- ~~2026-08-13：`gh --version` 检查因 `C:\Users\xushe\AppData\Roaming\GitHub CLI\config.yml` Access is denied 失败；尚未推送或宣称工作流成功。~~（已解决：2026-08-22 `gh auth status` 登录正常，master 已推送，Actions run 32562718305 成功，线上冒烟通过。）
- 2026-08-13：地形全量重烘第1轮因 uv 下载依赖超时未进入脚本；第2轮直接使用工作区 Python 运行约10分钟后未完成并退出，故本轮没有足够证据证明578张均由邻域算法重生成；保留现有578张有效瓦片，视觉地形验收仍阻断。
- 2026-08-13：地形第3轮向量化后仍在10分钟上限内超时；日志显示部分目标写盘报 `OSError: [Errno 22] Invalid argument`。当前 public/dist 机器检查仍为578张、0坏、WEBP、256×256，但不能证明全量新算法完成，且 z6/z7视觉接缝/伪影未验收。

## 本轮性能与历史图层任务（2026-09-02）

- 当前阻断：无。字体裁剪、分包、并行加载、历史图层默认关闭/toggle、静态门禁和规定浏览器路径均已完成。
- 保留待裁决：834/1440 marker 密集重叠、无 glyphs 管线导致的 symbol 文本层限制，均为顺手项，本轮未修改。
- 构建仍会提示 maplibre 独立 chunk 大于 500 kB；任务验收约束的是入口 JS ≤500 kB，入口实测约 51 kB，因此不阻断本轮。
