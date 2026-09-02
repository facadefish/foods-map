# 中国历代美食地图

面向年轻美食与旅行用户的静态 H5：在中国地图上探索美食的起源、历史与地域流动。

## 当前状态（2026-09-02）

- 阶段：v2.0 P1、历史底图/古今美食故事试点和视觉氛围改版已在本地完成：自托管 Noto 中文字体、中文省名标签、墨色 marker、分享卡 v2（纸色墨纹底+印章+二维码）、移动端收起态 sheet、32 张统一风格美食插画、favicon 与品牌素材校验。
- 本地：已提交本地 `master`（2026-09-02 收尾提交），未推送；`npm run check`、`node scripts/check_food_stories.mjs`、`npm run build`、`npm run check:dist` 和 `git diff --check` 均通过，三视口真实浏览器回归 console warn/error 为 0。
- 发布：`origin/master` 仍停留在更早版本，线上页面为旧构建；本地当前版本未部署，不能以线上 HTTP 200 证明本轮改动生效。
- 遗留：834/1440 视口仍有部分 marker 密集重叠，构建仍有单 chunk 超过 500 kB 的警告，地形瓦片内嵌英文残影需重烘才消除；同一页签强制切换视口的 Canvas 解码错误属于历史风险，详见 [PROGRESS.md](PROGRESS.md) 与 [BLOCKED.md](BLOCKED.md)。
- 延后：腾讯地图导航、个性化推荐、行程规划、账号和后端能力属于后续阶段；剩余菜品插画的续批生图提示词见 [docs/food-image-prompts.md](docs/food-image-prompts.md)。

## 开始使用

```bash
npm ci
npm run dev
```

打开 `http://127.0.0.1:5173/foods-map/`。

## 检查与构建

```bash
npm run check
npm run build
npm run check:dist
```

`data/foods.json` 是数据源；构建前会同步到 `public/data/`。构建后会生成 `dist/404.html`，支持 GitHub Pages 的干净路径深链回退。

## 路由

- `/foods-map/`：地图首页
- `/foods-map/dynasty`、`/foods-map/dynasty/:slug`：朝代浏览
- `/foods-map/province`、`/foods-map/province/:slug`：省份浏览
- `/foods-map/food/:id`：美食详情，`id` 使用永久 `food-xxx`
- `/foods-map/collections`：本地收藏
- `/foods-map/about`：项目与资料说明

## 设计与素材

- 现役设计唯一入口：[docs/design/README.md](docs/design/README.md)
- v2.0 规范：[docs/design/v2.0/DESIGN-SYSTEM.md](docs/design/v2.0/DESIGN-SYSTEM.md)
- 实施决策：[docs/design/v2.0/IMPLEMENTATION-DECISIONS.md](docs/design/v2.0/IMPLEMENTATION-DECISIONS.md)
- 历史底图与故事试点：[docs/requirements-historical-map-and-food-stories.md](docs/requirements-historical-map-and-food-stories.md)
- 图片映射：[data/food-images.json](data/food-images.json)

页面通过图片 manifest 按永久 ID 读取素材；没有专属素材时使用统一 fallback。替换图片时只需替换资源文件或 manifest，不修改页面组件接口。
