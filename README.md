# 食味山河

一箸入口，千年山河。以真实三维山河和美食为入口，走进中华饮食文化的日常与远方。目标为 Web 与小红书小程序，不制作独立 App。

## 当前版本（2026-09-08）

- 全站采用统一视觉与导航：山河长卷、循味成章、寻味集、我的珍藏。
- 首页为三维山河食图：150 味、77 组真实坐标，可缩放、循地域聚焦和完整展开同点美食。
- 寻味集收录 150 味，支持关键词、地域、时期组合筛选；切换到地图时才加载 MapLibre，聚类点与同坐标点可展开全部美食。
- 东坡肉、粽子、饺子、月饼四卷连续图文：青绿场景插画、历史时间线、人物典故、做法演变、工艺示意和逐项来源；保留可操作真实三维菜品。
- 统一的资料页、本地珍藏和 1200×1600 PNG 分享；四幅插画复用于选集与分享。
- 构建与产物检查、390×844 / 834×900 / 1440×900 实际 Chrome 流程和九组边界验证通过。详情见 [最新验收记录](docs/shiwei-shanhe-culture-validation-2026-09-08.md)。
- 未提交、未推送、未部署。小红书只完成 [适配准备](docs/platforms/xiaohongshu.md)，AppID、业务域名与真机环境待补齐。

## 本地运行

```bash
npm ci
npm run dev
```

默认地址为 `http://127.0.0.1:5173/foods-map/`。检查与产物预览：

```bash
npm run check
npm run build
npm run check:dist
npm run preview -- --host 127.0.0.1 --port 4189 --strictPort
```

`data/foods.json` 是数据源，构建前同步到 `public/data/`。构建生成 `dist/404.html` 支持 GitHub Pages 深链回退；本机 dev 通过不等于产物通过。

## 页面

| 路径（前缀 `/foods-map`） | 内容 |
|---|---|
| `/` | 三维山河开卷 |
| `/chapters` | 四篇图文文化长卷选集 |
| `/story/:id` | food-022、food-067、food-068、food-070 的图文长卷与三维菜品 |
| `/explore` | 寻味集；`q`、`region`、`era`、`view=map` 可组合 |
| `/food/:id` | 美食资料与来源 |
| `/collections` | 当前浏览器珍藏 |
| `/about` | 产品介绍与已整理文本索引 |

旧 `/province/:slug`、`/dynasty/:slug` 入口解析为寻味集筛选，不再保留另一套页面。

人工验收地址：[本地预览](http://127.0.0.1:4189/foods-map/)。先看首页地图与同地点美食，再进入四篇长卷，检查手机阅读、收藏与分享。

## 实现与资料

- Vite + 原生 JavaScript；Three.js 管理故事空间，MapLibre 管理地图，按需加载与释放。
- [文档与文件导航](docs/README.md)：现役、历史与重建输入分类。
- [全站设计依据](docs/design/shiwei-shanhe.md)；v2.0 仅保留为历史资料。
- [三维与字体资产、重做命令](docs/assets/shiwei-models.md)。普通构建使用现有资产，不需要 Blender / Python；改文案后应重跑字体裁剪。
- [PROGRESS.md](PROGRESS.md) / [BLOCKED.md](BLOCKED.md) 记录当前状态与限制。
- [图片 manifest](data/food-images.json) 继续覆盖 32 道菜；四道精选故事优先使用青绿场景插画，其余无素材菜品采用文字封面。

收藏保存在当前浏览器，无账号或云同步。本地分享地址不代表公开发布；真机性能、跨设备二维码及小红书宿主能力尚未验证。
