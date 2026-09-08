# Foods Map 地图系统架构评估

> 2026-09-04 历史评审，非当前实施任务。后续产品方向已改变，当前见 [设计依据](design/shiwei-shanhe.md) 与 [验收记录](shiwei-shanhe-culture-validation-2026-09-08.md)。

## 结论先行

当前项目不需要先换地图引擎。更符合项目需求的方向是：保留 MapLibre 作为共享地理内核，把“历史证据层”“美食空间层”“旅行规划层”拆成正交的状态与图层配置；近期把 150 个 DOM 美食 marker 迁移为 GeoJSON + WebGL 图层/聚类，同时保留同步的 HTML 可访问列表；历史图像继续按需加载并明确标为参考图，等获得可追溯、可许可的时态矢量资料后再逐切片接入；只有当真实数据规模越过门槛时，才以 GeoJSON → PMTiles 的方式升级交付格式。

这不是一次“大重写”。它是一条可回退的渐进路线：先消除重复语义与高频 DOM 工作，再建立历史数据契约，最后用真实低端设备数据决定是否需要瓦片归档或重新评估引擎。

## 1. 评估边界与项目事实

本评估针对当前 GitHub Pages 静态 H5、`/foods-map/` base path、Vite + 原生 JavaScript + MapLibre GL 的地图系统。Phase 2 的路线规划需求仍明确“不自建地图引擎”，腾讯地图承担外部点位确认与导航；因此不能把历史叙事地图和旅行导航地图混成一个没有边界的超级页面。

代码与浏览器观察得到的事实包括：

- `src/main.js` 当前使用 raster terrain、GeoJSON atlas、line/symbol/circle 图层，并以 `maplibregl.Marker` 创建 150 个食物 DOM button。
- 省名同时存在 MapLibre `atlas-boundary-labels` symbol layer 和 34 个 `.province-label` DOM marker。实时渲染查询可见至少 19 个 symbol 标签，说明两条语义管线会重叠。
- 1440×900 视口一次观察中，地图内有 102 个食物 marker，矩形重叠对为 185；同坐标最多有 8 道菜，当前实现用手写环形偏移与移动端网格布局缓解。
- 现代方位 GeoJSON 约 702 KB、51 个要素；relief 目录有 578 张 WebP、约 10.86 MB；历史 1820/1911 PNG 各约 340 KB，但解码后单张纹理约 4.6–5.2 MB。
- 食物数据 150 条，按朝代统计约为：先秦 7、秦汉 7、魏晋南北朝 5、隋唐 6、宋元 15、明清 110；数据量不大，但明清分布明显偏重。
- 当前历史层只有 1820、1911 两个试点切片，以四角坐标拉伸的 `image` source 表示，已标为约略/参考性质；`render()` 会重置 `activeHistoricalSlice`，历史状态与路由生命周期尚未正交。
- 一次产物页资源观察为约 60 个资源、约 4.0 MB decoded；其中字体约 1.08 MB、MapLibre 运行时约 1.45 MB、地形约 0.25 MB、图片约 0.87 MB。由于本地浏览器缓存/服务策略，transfer 数不能当作严格冷启动结论，必须在真实低端设备和清空缓存条件下复测。

这些事实说明：当前的第一问题是 DOM marker、重复标签、状态生命周期和历史证据建模，不是 MapLibre 的能力不足。

## 2. 三种互补专业视角

### 2.1 时态 GIS 与历史制图证据视角

#### 为什么必要

它回答的是“画面上的线在什么意义上成立”，而不是“线看起来是否像古地图”。一个历史边界必须区分有效时间、资料制作时间、行政隶属/实际控制/声索等空间语义、几何误差、来源与再分发许可。没有这一层，增加朝代开关只会增加伪精确。

#### 重新定义问题

问题不应是“如何把更多朝代叠在地图上”，而应是：

> 如何让用户选择时间 `t` 时，只看到在该时段有证据支持的地理主张，并能知道它的来源、许可、空间误差、时间精度和争议状态；MapLibre 只是渲染端。

当前 `dynasty` 是 UI 分类，不是 GIS 有效区间；食物的现代代表坐标也不等于历史起源地。历史图像以四角拉伸展示，只能说明一种参考关系，不能承担边界查询或吸附。

#### 最推荐路径

先建立事实源契约，再做渲染：

1. 现代参考层固定为 terrain、河流、现代边界。
2. 历史政区、历史地点、美食证据事件、原图参考层分开建模。
3. 历史要素采用稳定 `entityId` + 变更 `revisionId`，时间用半开区间 `[validFrom, validTo)`，另存 `temporalPrecision`。
4. 每个要素记录 `featureType`、`adminLevel`、`geometryStatus`、`spatialAccuracy`、`claimStatus`、`sourceRefs`、`license`、`attribution`、`transformationMethod`、`contentHash`、`reviewStatus`。
5. 食物新增 `earliestAttested`、`locationBasis`、`historicalPlaceId`、`evidenceGrade`、`sourceRefs`；保留 `dynasty` 只作为导航分组。
6. 近期以可审查的按切片 GeoJSON 交付；数据规模增长且真实基准证明全量 GeoJSON 成为瓶颈时，再构建 PMTiles。
7. 1820/1911 PNG 降级为“历史地图参考图”，显示来源版本、访问日期、哈希和配准方式；除非有 CRS、控制点和残差报告，否则不称为精确边界。

OHM 可作为候选/对照数据源，先审核中国目标朝代覆盖、中文名、逐要素日期和许可，再决定是否固化子集。CHGIS 的公开使用边界必须取得覆盖本项目部署方式的书面许可；不能把学术数据默认打包进公开静态资源。CHGIS 官方页面说明其数据存在学术/非商业和再分发限制，[复旦用户协议](https://yugong.fudan.edu.cn/CHGIS/bqsm.htm) 对互联网重新发布更为严格。OHM 的复用文档提供 `start_decdate`/`end_decdate` 等字段，但边界多边形较重，且协作数据会漂移，应冻结版本并做许可审查。[OHM Reuse](https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Reuse)

#### 其他视角最容易忽略的风险

- 年份字段不等于时态模型；连续滑块会填补没有证据的年份。
- 透明度、纸纹和动画不能修复未知投影与四角粗配准。
- 行政边界不一定是美食传播的最佳叙事单位，文本见证点和传播关系可能更合适。
- 开放许可与史实可信是两条轴；Commons 的二次绘制图可以合法复用，却不自动成为权威历史边界。
- 远程 OHM/活跃 Commons 文件会发生版本漂移，必须记录 revision 和内容哈希。

#### 什么证据会让它改变判断

如果产品明确只要“历史氛围”而不做边界判断，可继续使用 PNG 并停止矢量化；如果取得合适的 CHGIS 书面许可，会重新评估其作为资料源；如果历史扫描件给出已知 CRS、足够控制点和可接受 RMSE，纠正后的栅格可升级为正式参考底图；如果未来需求转向 WMS/WFS、COG、任意 CRS、空间分析或编辑，OpenLayers 的价值会上升。

### 2.2 Web 渲染与性能工程视角

#### 为什么必要

历史正确和产品易懂，不代表手机能顺畅加载。性能应拆成首屏、交互、可读性和内存四个预算，而不是只比较引擎包体积。当前 150 个 DOM marker、34 个重复标签和 185 对遮挡重叠，已经提供了比“换框架”更直接的优化靶点。

#### 重新定义问题

问题应改写为：

> 在静态托管、有限移动内存和持续增长的数据条件下，如何让点位、过滤、历史切换和地图拖动的网络、主线程、worker、GPU、DOM 成本都可测、可回退、可设门禁？

#### 最推荐路径

1. 保留 MapLibre。官方大型 GeoJSON 指南建议裁属性、简化几何、分块并对点聚类；`GeoJSONSource` 直接提供聚类和 `getClusterLeaves()`，能覆盖当前需求。[MapLibre large-data guide](https://maplibre.org/maplibre-gl-js/docs/guides/large-data/)、[GeoJSONSource API](https://maplibre.org/maplibre-gl-js/docs/API/classes/GeoJSONSource/)
2. 将食物变成一个 Point FeatureCollection，使用 `cluster`、cluster circle/symbol、unclustered layer、`promoteId` 和 feature-state。朝代筛选时对过滤后的 FeatureCollection `setData()`，避免“视觉隐藏但 cluster 成员仍包含”的语义错误。
3. 地图负责空间表达与命中；地图旁/下方 HTML 列表负责搜索、键盘、读屏、收藏和打开详情。选中态可保留一个 DOM 浮层，不需要 150 个常驻 DOM button。
4. 省名先做真实浏览器/字体实验。若 symbol 中文稳定显示，删除 34 个 DOM fallback 和主线程 atlas 重读；若不稳定，只保留一条可靠 fallback。MapLibre style 可使用本地字体；不要同时维护两条相同语义管线。[Glyphs](https://maplibre.org/maplibre-style-spec/glyphs/)、[local font example](https://maplibre.org/maplibre-gl-js/docs/examples/style-labels-with-local-fonts/)
5. 历史 source 采用按需加载、最多双层驻留和小型 LRU；暖切换优先改 visibility，避免无谓的 remove/add 和重复解码。
6. worker 可做独立 spike，改用 MapLibre v6 官方 Vite `?worker&url` 方式生成带 hash 的 worker；官方特别指出只用 `?url` 会遗漏 shared sibling。[MapLibre Vite 文档](https://maplibre.org/maplibre-gl-js/docs/)
7. PMTiles 只在真实 A/B 证明 ZXY/GeoJSON 已成为瓶颈时采用。它需要 Range 请求、CORS、协议注册和额外部署验证；当前 578 张 relief WebP 约 10.86 MB、两张历史 PNG 各约 340 KB，不足以单独证明切换格式。[PMTiles + MapLibre](https://docs.protomaps.com/pmtiles/maplibre)

建议门禁：资源数、transfer/decoded、map-ready、LCP、filter-to-paint、历史切换耗时、长动画帧、DOM 数、地图内重叠对和键盘完成一次筛选所需步数都应同时记录。受控低端模拟的地图交互 p95 到绘制可暂以 100 ms 为目标，真实用户 p75 INP 以 200 ms 为良好线；这些目标需在项目中实测校准，不能用单次本地刷新替代。

#### 其他视角最容易忽略的风险

- GL 点没有天然按钮语义；性能迁移必须配套可访问列表。
- PNG 压缩体积很小，不代表 GPU 纹理内存小；多层叠加会按解码尺寸增长。
- worker 存在性门禁不能证明主包与 worker 版本匹配；固定 public URL 有缓存错配风险。
- PMTiles 的 Range/CORS/缓存并非免费收益，单 archive 更新也会改变缓存策略。
- 换框架后如果仍使用 HTML marker，原问题会原样保留。

#### 什么证据会让它改变判断

若真实用户 WebView 大量不支持 WebGL2，需评估 Canvas/栅格降级或更换引擎；若 trace 显示主要耗时来自 MapLibre 初始化而不是 DOM/布局，才有理由对比 Leaflet；若历史数据扩展到多 zoom、多时期、数十 MB 以上，PMTiles 的门槛被触发；若大多数访问不进入地图首页，才值得把 MapLibre 动态导入作为首屏策略。

### 2.3 产品认知、无障碍与演进边界视角

#### 为什么必要

地图既是历史认知界面，也是未来行程入口。技术上能叠很多层，不代表用户知道当前看什么、能找到想要的菜、能记住选择并顺利离开地图。W3C 对密集地图目标尺寸有“必要性”例外，但仍鼓励提供等价操作；因此地图可视化和线性操作应分别使用最适合的媒介。[WCAG 2.2 Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

#### 重新定义问题

问题应改写为：

> 如何用一个共享地理内核支持“历史探索”和“旅行规划”两种任务，使用户始终知道时间、对象、证据可信度和下一步操作，同时不让地图成为唯一入口？

判断标准是认知清晰度、操作可达性、状态连续性和产品模式边界。

#### 最推荐路径

1. 共用 MapLibre 实例封装、投影、视口、数据适配、选中事件和降级策略；分开两套 layer profile 与状态生命周期。
2. 历史探索模式显示现代参考、当前历史切片、都城/治所和证据说明；旅行规划模式只显示现代访问点、已加入行程节点、顺序和腾讯地图导出，不默认加载历史边界。
3. 美食空间层采用 GL + 聚类，HTML 列表承担完整键盘/读屏路径。不要为了缩短 Tab 序列直接套 ARIA grid；复合组件需要自行实现方向键和焦点保持。[ARIA APG keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)
4. 历史默认单切片，显式比较最多双切片；提供图例、来源、清除对比和不确定性说明。不建议自由叠加六个以上透明层。
5. 历史切片、朝代筛选、选中美食成为三个正交状态，写入 URL 的是可复现的稳定 ID；不要让每次 `render()` 自动清空历史选择。
6. 聚类排序要考虑收藏、当前筛选、证据等级和同坐标展开顺序，而不只是显示一个数字。

#### 其他视角最容易忽略的风险

- GIS 视角可能把边界当成美食叙事的默认单位，并把没有证据的年份做成连续时间轴。
- 性能视角可能把“少 DOM”误当作“少认知成本”；路由重建、焦点丢失和状态跳变同样会破坏体验。
- 聚类可能把高密度地区的重要故事对象埋在“8”这个数字后面；需要显式展开和排序。
- 旅行规划若与历史面板继续共存于首页，用户会把证据解释为路线事实，任务边界会模糊。

#### 什么证据会让它改变判断

如果用户研究证明逐点空间漫游比列表更高效，且目标辅助技术下 150 个 DOM 点确实可用，可保留更多 DOM 交互；若辅助技术无法建立 GL 点与列表的语义关系，应提高 HTML/SVG 比重；若用户路径显示发现美食后立刻规划占主导，可在探索页提供轻量“加入行程”，但完整路线编辑仍进独立模式；若产品转为专业 GIS，则重新评估 OpenLayers。

## 3. 三种视角互相质疑后的结果

### 3.1 共同认可的事实

1. MapLibre 当前已经具备 GeoJSON、过滤、symbol/circle、worker 和聚类所需能力，现有证据不足以证明渲染引擎是主瓶颈。
2. 150 个 DOM marker、185 对遮挡、34 个重复省名和历史状态重置是明确的系统性问题。
3. 当前历史数据只有两个约略参考切片，不能据此建设无证据的连续朝代滑块或自由多层叠加。
4. 现代方位、美食坐标、历史边界和历史原图的语义必须分开；`dynasty` 不能同时充当时间区间、行政版本和食物起源证明。
5. 旅行规划属于 Phase 2，不应把导航、行程、历史叙事全部耦合进现有地图首页。
6. 任何结构优化都必须以真实浏览器、移动设备、键盘/读屏和构建产物验收为准；静态文件大小或本地 dev server 通过都不够。

### 3.2 真正的分歧

| 分歧 | 时态 GIS 视角 | 性能视角 | 产品/无障碍视角 |
|---|---|---|---|
| 历史数据先做什么 | 尽快建立时态矢量契约 | 先解决高频渲染和 DOM，再决定格式 | 先限制用户看到的状态，防止伪连续性 |
| 点位呈现 | 关注要素语义和来源 | 优先 GL/worker/cluster | GL 负责空间，HTML 列表负责任务 |
| PMTiles | 规模化时态交付的自然终点 | 不是当前第一步，要 A/B | 只有用户任务与数据规模都需要时才引入 |
| 引擎选择 | 资料与投影问题不能靠换引擎 | MapLibre 先留；OpenLayers 需 trace | 以任务和可达性决定，不以能力清单决定 |

### 3.3 分歧背后的不同假设

- GIS 假设未来会得到足够多、足够可靠的历史矢量资料；产品视角不接受把资料取得当作必然。
- 性能假设数据会继续增长且移动端成本会先暴露；产品视角要求任何 GL 迁移先证明列表和读屏等价。
- PMTiles 支持者假设 Range、缓存与发布面可控；保守者假设当前静态 ZXY 规模尚未构成运维问题。
- 引擎替换支持者假设 MapLibre 初始化成本主导体验；当前实测更支持 DOM、重复消费和状态生命周期是优先靶点。

## 4. 综合推荐方案

### 4.1 架构形态：共享内核 + 两个产品模式

建议形成以下最小结构：

```text
MapCore（MapLibre、投影、视口、数据源注册、命中、选中、降级）
├─ HistoryExploreProfile
│  ├─ modern-reference
│  ├─ historical-slice (默认 1，比较最多 2)
│  ├─ historical-places
│  └─ food-evidence / accessible-food-list
└─ TripPlanningProfile
   ├─ modern-reference
   ├─ itinerary-nodes / order
   ├─ route-export-to-Tencent
   └─ trip-list / day-plan
```

### 4.2 渲染与状态

- food source：单一 GeoJSON source，按 `foodFilter` 生成数据；GL circle/symbol + cluster layer；`promoteId`/feature-state 管 selected/favorite。
- accessible list：与 source 共用永久 food ID；支持搜索、朝代/省份筛选、分组/分页，列表选中与地图选中双向同步。
- historical source：manifest + slice ID；默认不加载；首次选择才加载；保留当前切片与最多一个比较切片，离开时按 LRU 释放。
- URL state：`mode=history|trip`、`slice=...`、`compare=...`、`dynasty=...`、`food=food-xxx` 等稳定参数；路由渲染不得无条件重置历史/选中状态。
- labels：先做多浏览器 symbol 字体 spike；稳定则只保留 symbol，失败则保留单一 DOM fallback，禁止双重常驻。
- worker：单独验证官方 Vite hash worker；验证通过才删除手工 public worker，保留可回退版本。

### 4.3 历史资料层级

把资料分成“事实源”和“交付产物”：

| 层级 | 用途 | 近期处理 |
|---|---|---|
| 审定 GeoJSON/表 | 可审查、可 diff、保存来源与许可 | 作为事实源，先做少量切片 |
| PMTiles | 静态高效交付 | 规模门槛触发后构建 |
| 1820/1911 PNG | 视觉参考/史料图像 | 保留版本、哈希、误差说明，不做精确查询 |
| OHM | 候选/补充 | 审核覆盖、日期、许可、稳定性后固化子集 |
| CHGIS | 高价值候选资料 | 书面许可解决前不公开打包 |

## 5. 适用条件、最大风险、退出条件

### 适用条件

- 部署继续以 GitHub Pages 等静态托管为主。
- 产品仍以历史探索与轻量行程规划为主，不转为专业 GIS 编辑器。
- 食物规模从 150 增长到数百或低千，而不是即时数百万点。
- 可以逐步补齐有来源、许可和不确定性字段的历史切片。
- 团队愿意同时验收视觉性能、键盘/读屏和史实表达。

### 最大风险

最大风险不是 MapLibre，而是资料语义和许可：没有可公开再分发、可追溯、时态明确的历史数据时，技术架构越先进，越可能把不确定的历史主张渲染得像确定事实。第二风险是 GL 迁移只减了 DOM，却忘了列表、焦点、聚类叙事和路由状态。

### 退出条件

出现以下任一条件，应暂停或回退相应阶段：

1. 历史矢量无法取得合适许可，或抽样无法达到项目证据等级；停止扩展时间轴，保留参考图。
2. GL 点层在目标辅助技术中无法建立等价列表路径；保留筛选后的 DOM/SVG 交互层。
3. 官方 worker spike 引入构建白板、shared worker 404 或缓存错配；保留现有受门禁的 public worker。
4. PMTiles A/B 在同一设备、同一数据、同一缓存条件下没有改善首开/切换/内存，或 Range/CORS 不稳定；继续使用 GeoJSON/ZXY。
5. 需求转为任意 CRS、WMS/WFS、编辑/分析或专业历史 GIS；另开 OpenLayers 原型评估。
6. 需求收缩为少量静态点和栅格参考图，且 MapLibre 冷启动成为主要成本；才评估 Leaflet/SVG。

## 6. 第一行动：一个不改正式页面的 A/B spike

第一步不是迁移全站，而是在当前仓库建立一个可删除的实验分支/页面，使用同一份 150 条数据完成以下最小闭环：

1. 生成 food GeoJSON source、cluster/unclustered layers 和 `getClusterLeaves()` 展开。
2. 旁边生成同步 HTML 列表，验证搜索、朝代/省份过滤、键盘进入/离开、收藏和打开详情。
3. 暂时关闭 34 个 DOM 省名，比较 symbol-only 与 fallback 两种路径。
4. 保留一个历史切片和一个比较切片，记录 source 生命周期，不扩展新史实。
5. 在 390×844、834×900、1440×900 以及至少一台低端移动设备上，记录：DOM 数、重叠对、首屏 transfer/decoded、map-ready、filter-to-paint、历史切换耗时、长动画帧、键盘完成一次目标筛选的步数、console error。
6. 只有当 A/B 同时满足“性能改善、所有 food ID 可达、状态不丢失、历史语义不变、产物 worker 正常”时，才把结果拆成小 PR。

建议的首个验收门槛是：地图内常驻 food DOM marker 从 150 降到 0（选中态可例外）；重复省名只保留一条管线；同坐标 cluster 可展开全部 leaves；三视口 console error 为 0；历史默认 transfer 为 0；键盘/读屏可以不依赖地图精准点按完成同一筛选与详情打开。性能数值以实测基线为准，不预先承诺某个百分比。

## 7. 备选方案的有条件判断

### Leaflet

只有当产品收缩为“简单栅格 + 少量点 + 极低端 WebView”，且 trace 证明 MapLibre 初始化是主成本时才考虑。普通 Leaflet marker 仍是 UI 层，换库不会自动解决 150 个 HTML marker 或重复状态。

### OpenLayers

只有当专业 GIS 能力成为核心：任意 CRS、WMS/WMTS/COG、浏览器重投影、编辑、空间分析或标准 GIS 互操作。它不能替未知投影、缺少控制点的历史图像“自动变准”。

### 多层自由叠加

当前不推荐。若未来成为研究者产品，必须同时具备同尺度/同基准/同许可的资料、明确图例、冲突表达和研究型用户验证。

## 8. 证据与参考链接

- 项目地图实现：src/main.js（历史位置 `src/main.js:504`）
- 第二阶段路线规划边界：docs/requirements-phase2-travel-planning.md（历史位置 `docs/requirements-phase2-travel-planning.md:1`）
- MapLibre 大数据、GeoJSON、样式和本地字体：[Large data](https://maplibre.org/maplibre-gl-js/docs/guides/large-data/)、[GeoJSONSource](https://maplibre.org/maplibre-gl-js/docs/API/classes/GeoJSONSource/)、[Style layers](https://maplibre.org/maplibre-style-spec/layers/)
- 静态时态瓦片交付：[PMTiles concepts](https://docs.protomaps.com/pmtiles/)、[MapLibre integration](https://docs.protomaps.com/pmtiles/maplibre)
- 历史数据复用与日期字段：[OHM Reuse](https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Reuse)、[start_date](https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Tags/Key/start_date)
- 无障碍目标尺寸与键盘交互：[WCAG Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)、[ARIA APG Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)

## 9. 最短回答

有更优雅、性能更好、可叠加朝代且更符合需求的方案，但它不是“换成 Leaflet/OpenLayers”，也不是“把所有朝代 PNG 同时叠上去”。最稳妥的方案是：**MapLibre 不换；食物点改为 GL/worker/cluster，HTML 列表承担可达性；历史按有证据的时态切片按需加载，默认单层、显式双层比较；现代参考与历史主张分离；历史图像保留为参考；旅行规划与历史探索共用内核但分成两种模式；PMTiles 和引擎更换都由数据规模与真实 trace 触发。**
