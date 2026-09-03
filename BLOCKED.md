# 阻断记录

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
