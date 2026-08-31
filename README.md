# 中国历代美食地图

面向年轻美食与旅行用户的静态 H5：在中国地图上探索美食的起源、历史与地域流动。

## 当前状态

- 版本：v2.0 P1，地图首页、多页面路由、收藏、分享卡、起源地信息和“今日一味”已实现并完成本地验证。
- 部署：GitHub Pages 工作流已存在；本次 v2.0 提交尚未推送或宣称线上生效。
- 延后：腾讯地图导航、个性化推荐、行程规划、账号和后端能力属于后续阶段。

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
- 图片映射：[data/food-images.json](data/food-images.json)

页面通过图片 manifest 按永久 ID 读取素材；没有专属素材时使用统一 fallback。替换图片时只需替换资源文件或 manifest，不修改页面组件接口。
