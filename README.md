<p align="center"><img src="docs/images/shiwei-seal.svg" width="76" height="84" alt="食味山河印章"></p>

<h1 align="center">食味山河</h1>

<p align="center"><strong>一箸入口，千年山河。</strong></p>

<p align="center">把中华饮食文化做成可以逛的三维山河：150 味地方美食、34 处风土、12 篇文化长卷，<br>
每一条来历都挂着能点开的出处。纯前端，无后端，打开浏览器就能读。</p>

<p align="center">
  <a href="#quickstart"><strong>快速开始</strong></a> ·
  <a href="https://facadefish.github.io/foods-map/">在线体验</a> ·
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="#license"><img alt="License: MIT + CC BY-NC 4.0" src="https://img.shields.io/badge/license-MIT%20%2B%20CC%20BY--NC%204.0-2f6f4e?style=flat-square"></a>
  <a href="https://facadefish.github.io/foods-map/"><img alt="Live demo on GitHub Pages" src="https://img.shields.io/badge/demo-GitHub%20Pages-8a5a2b?style=flat-square"></a>
  <a href="https://github.com/facadefish/foods-map/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/facadefish/foods-map/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="150 dishes" src="https://img.shields.io/badge/data-150%20dishes-b5651d?style=flat-square">
  <img alt="34 regions" src="https://img.shields.io/badge/regions-34-6b7f6a?style=flat-square">
  <img alt="12 long-form stories" src="https://img.shields.io/badge/chapters-12-3d5a4a?style=flat-square">
  <img alt="MapLibre + Three.js" src="https://img.shields.io/badge/stack-MapLibre%20%2B%20Three.js-2f6f4e?style=flat-square">
  <img alt="No backend" src="https://img.shields.io/badge/backend-none-4c1?style=flat-square">
</p>

<p align="center"><img src="docs/images/readme-home-1440x900.png" alt="食味山河首页：三维山河地形上标注着各地美食，右侧是东坡肉图卡" width="100%"></p>

<p align="center"><sub>2026-09-09 本地构建，1440×900；页面不含个人信息。</sub></p>

<a id="toc"></a>
## 目录

| 开始使用 | 功能与原理 | 参考 |
| :-- | :-- | :-- |
| [快速开始](#quickstart) | [为什么值得逛](#why) | [150 味从哪来](#data) |
| [本地运行](#quickstart) | [三种逛法](#ways) | [常见问题](#faq) |
| [开发与构建](#dev) | [技术上怎么做的](#tech) | [已知限制](#limits) |
| [目录结构](#structure) | | [许可](#license) |

<a id="intro"></a>
## 这是什么

一个开源的中华饮食文化图鉴。它不按菜系罗列，而是把 150 味地方美食放回真实的山河、年代与日常里：

- **在山河上找**：三维地形按经纬度展开，点一个省，省内的菜全部亮出来，每味都有自己的图像和按钮。
- **把一段读完**：12 篇文化长卷，从初见、溯源写到人物、做法演变、工序与出处，不是一张卡片。
- **核对每一句**：149 篇地域资料逐段标注来源，加上东坡肉既有的完整长卷，覆盖全部 150 个永久 ID。
- **收进自己的册子**：收藏保存在本机浏览器，不需要账号；也能导出一张 1200×1600 的分享图。

<a id="why"></a>
## 为什么值得逛

多数美食地图回答「在哪」，这里更想回答「为什么是这里、为什么是这个时候、谁在吃」。

| 你原来会怎么做 | 在这里 |
| :-- | :-- |
| 想查一道菜的来历，搜出来十篇互相抄的营销号 | 150 味逐条整理；149 篇资料逐段挂出处，点开就能核对原文 |
| 看美食地图，只有平面点位和一句简介 | 真实三维地形上按省聚焦，每味有自己的图像、资料页和阅读顺序 |
| 读饮食长文，读完不知道和地图有什么关系 | 长卷、地图、资料页共用同一套 150 个永久 ID |
| 收藏了一堆链接，回头找不到 | 「我的珍藏」就在本机浏览器里，不登录也能用 |

<a id="ways"></a>
## 三种逛法

### 山河长卷：先看见山河，再看见一味

<p align="center"><img src="docs/images/readme-map-detail-800x700.png" alt="三维山河地图局部：兰州牛肉面、肉夹馍、北京烤鸭、东坡肉等美食标注" width="100%"></p>

首页是一个固定世界坐标的三维世界。旋转、缩放、拖动只改变相机，图卡和引线始终贴着真实经纬度，不会随视角互相挤开。点省之后按省界聚焦，省内每味独立成图、独立可选；同城共用一个明确锚点。桌面上还有上席与飞入、悬停热气、选中光圈、十二味问答，以及主动开启的朗读与轻音效。

### 循味成章：十二篇能读完的长卷

<p align="center"><img src="docs/images/readme-chapters-1440x900.png" alt="十二篇文化长卷的章节页「韵味成章 · 十二段相遇」" width="100%"></p>

每篇都有场景插画、历史时间线、人物与地方生活、做法演变、工序和出处。四篇配真实三维菜品——东坡肉、饺子、月饼、粽子；新增八篇用统一风格的场景插画，不把插画说成模型。长卷、资料页和分享图复用同一批图像。

### 寻味集：150 味的索引

<p align="center"><img src="docs/images/readme-explore-1440x900.png" alt="寻味集页面：150 味、三十四处风土，可按关键词、地域与时期筛选" width="100%"></p>

关键词、地域、时期可以组合筛选；切到「在地图上看」时才加载 MapLibre，聚类点和同坐标点能展开全部美食。从列表、地图或资料页都能进同一张美食资料。

### 在手机上

<p align="center"><img src="docs/images/readme-home-mobile-780x1688.png" alt="食味山河手机端首页" width="300"></p>

移动端布局按 390×844 与 834×900 视口验收，默认减少动效；三维与地图仍可用。真机性能与跨设备分享尚未验证，见[已知限制](#limits)。

<a id="data"></a>
## 150 味从哪来

34 个省级行政区逐一整理，每味都有永久 ID、省域、年代、坐标、简述和来源。12 篇完整长卷之外，其余条目是逐条资料页——不把资料页冒充长卷。

| 资产 | 数量 | 说明 |
| :-- | :-- | :-- |
| 美食 | 150 味 | 永久 ID；省域、年代、坐标与资料 |
| 风土 | 34 个省级行政区 | 城市尺度的地域展示点，不是店铺定位 |
| 资料 | 149 篇 + 1 篇 | 149 篇逐段标注出处；东坡肉沿用既有完整长卷 |
| 长卷 | 12 篇 | 4 篇配真实三维菜品，8 篇配场景插画 |
| 食物图 | 150 张透明 WebP | 每味一张，统一青绿、暖光 |
| 场景插画 | 12 幅 | 长卷、资料页与分享图复用 |
| 地形 | 1 份 | `shanhe-relief.glb` 与 578 张 relief 瓦片（z3–7） |
| 字体 | 6 份 | 按站内正文裁剪，合计约 1.98 MB |

资料核对针对每条正文的具体来源与范围，不意味着名录里所有起源年代都已得到史学证实；没有来源支撑的传说不会写成事实。

<a id="tech"></a>
## 技术上怎么做的

- **固定世界坐标是核心。** 旋转、缩放、拖动只改变相机投影，地图标注与图卡不重排；验收脚本要求地理锚点、投影位置与引线误差小于 1 px。
- **Vite + 原生 JavaScript**，没有框架运行时。Three.js 管故事空间，MapLibre 管地图，两者按路由按需加载并及时释放。
- **全静态**：578 张本地 relief 瓦片、六份裁剪字体、150 张食物图与场景插画都在仓库里；运行时不请求外部服务，唯一的外链是资料出处。
- **单一数据源**：`data/*.json` 在开发与构建前同步到 `public/data/`；同一个永久 ID 贯穿长卷、地图、资料页与分享图。
- **质量门**：`npm run check` / `check:dist` 校验 150 个 ID、透明图、12 幅场景与 12 篇长卷、149 篇资料和运行时副本一致性；浏览器验收覆盖 1440×900、834×900、390×844 三视口及降级路径。
- **页面**：`/`、`/chapters`、`/story/:id`、`/explore`、`/food/:id`、`/collections`、`/about`；旧入口解析为寻味集筛选。

<a id="quickstart"></a>
## 快速开始

**在线体验**：<https://facadefish.github.io/foods-map/>

**本地运行**（建议 Node.js 20 及以上；Vite 8 的具体下限以 Vite 官方文档为准）：

```bash
git clone https://github.com/facadefish/foods-map.git
cd foods-map
npm ci
npm run dev
```

打开 <http://127.0.0.1:5173/foods-map/>。

**构建与预览**：

```bash
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4189 --strictPort
```

打开 <http://127.0.0.1:4189/foods-map/>。本机 dev 通过不等于产物通过，发布前请跑 `check:dist`。

<a id="faq"></a>
## 常见问题

### 能离线用吗？

构建产物是纯静态的，瓦片、字体、图片都在仓库里；把 `dist/` 放到任意静态服务器即可离线浏览（首次 `npm ci` 需要联网）。资料出处的外链需要网络。

### 手机上能逛吗？

可以。布局按 390×844 与 834×900 视口验收，移动端默认减少动效；真机性能与跨设备分享未验证。

### 数据和图片能商用吗？

不能。代码是 MIT；原创文字、整理数据、插画与食物图是 CC BY-NC 4.0，禁止商业使用。第三方资料以原站许可为准。详见[许可](#license)。

### 150 味都有长文吗？

没有。12 篇完整长卷，其余是逐条资料页；资料页会标明出处，但不会扩写成一篇长卷。

### 地图上是餐厅位置吗？

不是。坐标是城市尺度的地域展示点，用来把菜放回它的风土，不是店铺定位，也不用于导航。

### 会做独立 App 吗？

目标形态是 Web 与小红书小程序，不制作独立 App。小程序目前只完成适配准备，宿主能力尚未验证。

### 为什么有的菜是三维模型，有的是插画？

只有东坡肉、饺子、月饼、粽子四道做了真实 GLB 菜品；其余用透明食物图和场景插画，不把插画声明为模型。

<a id="limits"></a>
## 已知限制

- 省界使用 2019 年简化边界；四平市中心是唯一已核实、但落在该边界外的点位，记录在 `docs/province-containment.json`，不计作「省界包含」通过。
- 坐标是城市尺度，不是商铺定位。
- 12 篇长卷不等于 150 篇长文；其余条目是资料页。
- 收藏只存在当前浏览器的 `localStorage` 里，没有账号与云同步。
- 首次加载仍然偏重（地形与字体），构建保留大 chunk 警告；已做按需加载与代码分割，但没有彻底消除。
- 小红书小程序适配、真机性能、跨设备二维码均未验证。
- 分享图是静态 1200×1600 PNG，长文排版在图中不可交互。
- 历史年代与起源以列出的资料为准；未获证实的内容不写成事实。

<a id="structure"></a>
## 目录结构

```text
foods-map/
├─ index.html              # 单页入口（部署前缀 /foods-map）
├─ src/                    # 页面与交互
│  ├─ main.js              # 路由与启动
│  ├─ shanhe-scene.js      # Three.js 故事空间
│  ├─ map.js               # MapLibre 地图、省聚焦与瓦片
│  ├─ culture-data.js      # 十二篇长卷文案与出处
│  ├─ generated-fonts/     # 按正文裁剪的六份字体
│  └─ …
├─ data/                   # 数据源：foods / food-culture / food-images / food-stories
├─ public/
│  ├─ images/atlas/        # 150 张透明食物图
│  ├─ images/culture/      # 12 幅场景插画
│  ├─ tiles/relief/        # 578 张地形瓦片（z3–7）
│  ├─ models/shiwei/       # 4 道菜 GLB + 1 份地形
│  └─ data/                # 构建前同步的运行时副本
├─ scripts/                # 数据检查、构建与浏览器验收
└─ docs/                   # 设计、资产、验收记录与 README 截图
```

<a id="dev"></a>
## 开发与构建

| 命令 | 作用 |
| :-- | :-- |
| `npm run dev` | 同步数据、跑检查、启动 Vite |
| `npm run check` | 校验 150 个 ID、素材与长卷一致性 |
| `npm run build` | 生产构建，结束后自动跑 `check:dist` |
| `npm run preview` | 预览构建产物 |
| `npm run sync:data` | 把 `data/*.json` 同步到 `public/data/` |

数据源在 `data/`；改文案后需重跑字体裁剪（见 [三维与字体资产](docs/assets/shiwei-models.md)）。构建会生成 `dist/404.html`，支持 GitHub Pages 深链回退。

更多文档：[文档与文件导航](docs/README.md)（现役、历史与重建输入分类）、[全站设计依据](docs/design/shiwei-shanhe.md)、[资产说明](docs/assets/)（模型、字体、食物图与插画）。

每次 pull request 或向非 `master` 分支 push，[GitHub Actions CI](.github/workflows/ci.yml) 都会在完整 checkout 上跑 `npm ci`、`npm run check` 与 `npm run build`。

内容纠错（出处失效、年代有误）欢迎开 Issue，附上可核对的来源；不接受把项目改成账号体系或后端的改动。

<a id="license"></a>
## 许可

| 范围 | 许可 |
| :-- | :-- |
| 代码（`src/`、`scripts/`、构建配置） | [MIT](LICENSE) |
| 原创文字、整理数据、插画与食物图像 | [CC BY-NC 4.0](docs/LICENSE-CONTENT.md) |

转载或引用请署名「食味山河」并保留出处链接，且不得用于商业用途。第三方底图、字体与模型仍归各自许可，详见 [docs/assets/](docs/assets/)。

## Star History

<a href="https://star-history.com/#facadefish/foods-map&Date">
  <img src="https://api.star-history.com/svg?repos=facadefish/foods-map&type=Date" alt="Star History Chart" width="600">
</a>

如果它帮你找到下一道想吃的菜，欢迎 Star 或提 Issue。