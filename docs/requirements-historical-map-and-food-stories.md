# 历史底图与古今美食故事试点

> 早期历史资料试点合同：数据契约仍供参考，旧 UI 流程不再约束当前长卷。当前见 [设计依据](design/shiwei-shanhe.md)。

## 目标与边界

本阶段只做可追溯的小范围试点：地图提供两个历史时间切片，美食提供 7 条时间线。历史事实优先于覆盖数量；没有足够证据的朝代或食物显示“待考”，不把传说、现代省界或后世营销叙事写成史实。

不新增后端、导航、账号或依赖。`data/foods.json` 仍是现有 150 条基础数据源；`data/food-stories.json` 是独立的历史叙事试点，运行时副本为 `public/data/food-stories.json`。

## 历史底图数据契约

`public/map/historical/index.json` 的每个 `slice` 至少包含：

- `id`、`label`、`period`、`timeRange`：稳定标识、显示名称和时间范围；
- `asset`、`boundaryDataKind`、`georeferencing`、`boundaryStatus`：资源、边界类型、配准状态和不确定性说明；
- `sourceTitle`、`sourceUrl`、`license`、`attribution`：来源与许可；
- `layerDescription`、`capitals`：图层说明和都城/治所点位。

应用把地图拆为四层：固定方向底图（现有地形和河流）、历史行政边界（历史图像参考层）、都城/治所（点与文字）和食物标记（现有坐标）。历史图层通过时间切片按钮切换；现有 2019 现代 ADM1 线稿只降为“当代方位参考”，不冒充历史边界。

### 已交付切片

1. `qing-1820.png`：清代 1820 年行政区划图像，来源为 [Wikimedia Commons 文件页](https://commons.wikimedia.org/wiki/File:China,_administrative_divisions_-_en_-_colored_(1820).svg)，作者 Milenioscuro，许可 CC BY-SA 4.0。
2. `qing-1911.png`：清末 1911 年行政区划图像，来源为 [Wikimedia Commons 文件页](https://commons.wikimedia.org/wiki/File:China,_administrative_divisions_-_en_-_colored_(1911).svg)，作者 Milenioscuro，许可 CC BY-SA 4.0。

运行时资源是由原始文件按原始比例栅格化得到的真实 PNG（分别为 1288×999 与 1215×940）；原始文件页仍保留为来源依据。

两张图是位置图而非现代 GIS 边界，应用只做约略地理配准、低透明度显示，并在 UI 标明“约略范围”；北京/盛京/奉天点位也标明为按现今坐标的约略定位。它们用于验证时间切片和图层交互，不支持县级边界或精确历史疆域结论。

CHGIS V6 的 [官方数据页](https://chgis.fas.harvard.edu/data/chgis/v6/) 明确允许学术研究但禁止商业使用、转售或再分发，因此没有把 CHGIS 原始或加工数据放进静态公开资源。复用 CHGIS 需另行取得许可；在此之前其他朝代维持待考状态。

## 美食故事数据契约

每条记录包含 `foodId`、`timeline`、`period`、`region`、`claimType`、`statement`、`ancientMethod`、`modernMethod`、`evidenceGrade`、`sourceTitle`、`sourceUrl`、`edition`、`chapterOrPage`、`quote`、`license`、`reviewStatus`，并用 `defaultDisplay` 控制默认展示。

- A：原典直接记载；B：地方志、官方档案或可核对的历史研究；只有 A/B 可以写确定史实。
- C：后世综合推断，必须在 `statement` 中明确“推断/推测/后世说法”等边界；本轮豆腐条目仅作为这种状态的 UI 试点。
- D：传说，不进入默认展示；任何复原或推测的古法必须在文字中明确，不改写成原始配方。

试点条目为东坡肉、粽子、饺子、月饼、年糕、腊肉和豆腐。来源入口主要使用 CTP 的可定位文本页：CTP [FAQ](https://ctext.org/faq) 说明允许合理引用但禁止批量自动下载，且建议核对纸本版本；因此本项目只保留短引文、底本/卷章信息和链接，不复制整章或翻译。故事页同时明确“文本见证”和“现代地域起源”不是同一个结论。

## 校验与验收

```text
npm run check
node scripts/check_food_stories.mjs
npm run build
npm run check:dist
git diff --check
```

`scripts/check_food_stories.mjs` 检查 5–10 条试点、食物 ID、时间顺序、HTTP(S) 来源、A/B 的版本/卷章/引文、C 的推断标注和 D 的默认隐藏，并检查运行时副本同步。历史资源只允许在 `public/map/historical/**` 增加；构建时保护既有 `dist/tiles/relief/**`。
