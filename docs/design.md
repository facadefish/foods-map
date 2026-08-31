# 中国历代美食地图 · 设计文档

版本 v0.2（2026-08-13）｜状态：历史规格，已被 v2.0 取代

> 本文档保留早期 MVP 的产品、数据和地形管线记录，不是当前设计或交互实现依据。现役设计唯一入口为 [`docs/design/README.md`](design/README.md)，代码实现以 `src/` 和运行验证为准。

## 1. 产品概述

- 一句话：给全国旅游者的 H5「中国历代美食地图」——在立体地形图上看美食在各朝代的起源分布与演变，按省查当地美食文化。
- 用户：国内旅游者、美食文化爱好者。
- 场景：旅行前查目的地有什么名菜、什么来历；按朝代浏览中国饮食演变。
- 形态：纯静态 H5（PC/手机浏览器），部署 GitHub Pages。不做小程序端（小程序无 WebGL，跑不了 MapLibre GL JS）。

## 2. 功能范围

MVP 做：

- F1 仿古立体地形底图（自烘焙 DEM relief 瓦片）
- F2 朝代时间轴：先秦/秦汉/魏晋南北朝/隋唐/宋元/明清 6 期切换，地图 pin 按 dynasty 过滤
- F3 美食 pin：按 origin 经纬度落点，点击弹详情卡（名称/朝代/起源地/现今分布/简介/来源链接）
- F4 省份面板：34 个省级行政区列表，选省列出该省美食（可点进详情卡）

不做（非目标）：用户系统、评论收藏、搜索、路线规划、推荐算法、后端服务、小程序端、美食图片（版权风险，后续再议）。

## 3. 技术架构

- 前端：Vite + 原生 JS + MapLibre GL JS（不引框架，降低复杂度）
- 瓦片烘焙：Python 3.13 + numpy + PIL（已装），离线跑，产物提交仓库
- 部署：GitHub Pages，仓库 foods-map，base path `/foods-map/`
- 无后端；运行时只加载仓库内 tiles 与 data，无外部网络依赖

目录结构：

```
Foods/
  docs/                     # 本文档与实施计划
  data/foods.json           # 美食数据集
  scripts/                  # validate_data.py、bake_tiles.py
  public/tiles/relief/{z}/{x}/{y}.webp
  public/data/foods.json    # 或构建时从 data/ 拷贝
  src/                      # main.js、map.js、timeline.js、panel.js、detail.js、style.css
  index.html、vite.config.js、package.json
  PROGRESS.md、BLOCKED.md
```

## 4. 数据设计

`data/foods.json` 为数组，每条字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| name | string | 美食名，如「北京烤鸭」 |
| dynasty | string | 起源朝代，6 期之一 |
| year | integer | 雏形或文献首见年份，必须落在 dynasty 区间且不晚于 1912 年 |
| origin | object `{province, lng, lat}` | 起源省份与经纬度 |
| spread | string[] | 现今主要分布省份 |
| desc | string，≤80 字 | 一句来历/特点 |
| source | string URL | 资料来源，必须真实可打开 |

朝代分期（用于筛选）：先秦（~前221）、秦汉（前221–220）、魏晋南北朝（220–589）、隋唐（581–907）、宋元（960–1368）、明清（1368–1912）。
朝代归属以「该美食雏形/文献首见」为准；有争议取主流说法，并在 desc 注明。

规模：≥150 条，覆盖 34 个省级行政区，每省 ≥2 条。
采集：联网抓百科、文旅站、权威美食文章，逐条记录 source。

## 5. 地形瓦片管线

方法照 https://mp.weixin.qq.com/s/yonQBfdMgL35ywpQhVaiNw ：

1. 从 AWS S3 下载 Terrarium DEM：`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`
2. 解码：`elevation = R*256 + G + B/256 - 32768`
3. 中国 bounds (73, 54, 135, 18)（西/北/东/南），zoom 3–7 逐层下载、拼大画布
4. 高程着色（低绿→中黄褐→高灰白分段插值）+ 山体阴影（方位 315°、高度 48°）合成
5. Natural Earth 陆地 GeoJSON 做陆海遮罩，海洋铺纸色底
6. 切 256×256 WebP（质量约 88）输出 `public/tiles/relief/{z}/{x}/{y}.webp`

前端 MapLibre 用 raster source 加载本地瓦片。下载须支持断点续下（已存在的 tile 跳过）。
体积估算：z3–z7 中国范围约数百张 × ~20KB ≈ 10MB 级，可提交 git；若超 100MB，降 zoom 上限到 6 并记 BLOCKED。

## 6. 页面设计

- 布局：全屏地图；顶部横向朝代时间轴（6 个节点）；左侧可折叠省份面板；点 pin 右下角弹详情卡
- 视觉：仿古纸色系（米白底、赭石、黛青），中文衬线标题；pin 按朝代分色
- 交互：切朝代 → pin 淡出淡入过滤；选省 → 地图飞到该省并展示列表；详情卡含来源外链
- 移动适配：面板改底部抽屉，时间轴可横滑

## 7. 部署

gh 建仓库 foods-map → push master（含 tiles 与 data 产物）→ GitHub Actions 发布 Pages → `https://facadefish.github.io/foods-map/`。
vite `base` 必须配 `'/foods-map/'`。

## 8. 风险与对策

| 风险 | 对策 |
|---|---|
| S3 瓦片下载慢/断 | 重试 + 断点续下；仍失败记 BLOCKED |
| 数据朝代归属争议 | 取主流说法，desc 注明；source 可查 |
| Pages 生效延迟 | 部署后轮询 curl 最多 10 分钟；超时记 BLOCKED |
| 瓦片体积过大 | 超 100MB 降 zoom 上限到 6 并记 BLOCKED |
