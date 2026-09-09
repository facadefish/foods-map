# 食味山河 · 三维与字体资产

生成日期：2026-09-08。代码与资源均保留在项目，运行时不依赖生成缓存。

| 资产 | 制作方式 | GLB 字节数 |
|---|---|---:|
| shanhe-relief | 已有高程、34 省边界及河流数据生成网格；材质与光照艺术化 | 1,266,168 |
| dongpo-pork | Blender 几何：肉皮、肥瘦分层、酱汁、葱、青瓷盘 | 297,156 |
| zongzi | Blender 几何：粽叶包裹、叶脉、绑绳、青瓷盘 | 241,464 |
| dumplings | Blender 几何：四枚捏褶饺子、青瓷盘 | 235,884 |
| mooncake | Blender 几何：波纹饼边、同心圈与花纹压模、青瓷盘 | 450,940 |

五个文件位于 `public/models/shiwei/`，共 2,491,612 字节。GLB 含真实顶点、索引、材质；浏览器通过 Three.js 绘制，支持镜头和旋转。未使用视频或平面图片冒充模型。菜品是现代艺术表达，非古代配方复原。

四道菜另有同名 640×640 透明 PNG，使用相同几何经 Cycles 32 samples 渲染，用于三维不可用时的静态预览；选集、资料与分享优先使用青绿场景插画。相机和灯光在 GLB 导出后添加，不进入运行时模型。生成日志：`output/shiwei-shanhe-refactor-2026-09-08/model-build.log`。

## 复现

使用项目 Python 环境及 Blender 4.5。只有重做资产时需要这些工具，普通 `npm ci && npm run build` 直接使用已交付在项目中的 GLB/woff2 文件。

```powershell
# 使用现有 .tmp/dem-cache/5/ 中 23 张 Terrarium 数据，不下载、不改 relief 瓦片。
.venv/Scripts/python.exe scripts/prepare_scene_terrain.py
& 'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/build_scene_models.py
# 改文案/数据后重新生成真实字符子集。
$env:UV_INDEX_URL='https://pypi.org/simple'
uv sync --dev
node scripts/prune_fonts.mjs
```

地形中间文件输出到 `output/shiwei-shanhe-2026-09-08/terrain-input.json`；模型生成脚本不保存或修改用户 Blender 偏好。重做地形需要现有 DEM 缓存，普通构建不需要缓存。

字体从 Fontsource 的 Noto Serif/Sans SC 字体按实际字符裁剪、合并为 400/500/700 六个 woff2。2026-09-09 核对当前总计 1,978,520 字节，包含新增文化资料；运行报告在 `output/font-build/font-output.json`。改文案需重新裁剪，未涵盖任意用户输入的所有汉字，浏览器可用系统字体回退。

## 来源与授权

- 四道菜品为脚本原创建模，无外部下载模型。
- 地理来源：现有 atlas 的 geoBoundaries CHN ADM1、Natural Earth 河流，以及缓存的 AWS Terrain Tiles / Mapzen / Tilezen DEM。高程夸张、边界简化及投影变换均属本项目改动。原始 atlas 的 `public domain` 标记不能泛指整个 geoBoundaries 数据库；该具体原始边界声明需保留，数据库分发按 [官方 gbOpen 说明](https://www.geoboundaries.org/api.html) 署名。
- [Terrain Tiles 署名清单](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) 随公开素材说明链接；不用地图模型提供测绘或导航精度承诺。
- 字体：Google / Noto，SIL OFL 1.1。完整协议复制至 `public/licenses/NotoSerifSC-OFL.txt` 与 `NotoSansSC-OFL.txt`，字体修改版继续适用 OFL。
- `public/licenses/shiwei-assets.txt` 随产物发布，并从“关于”页可达。新品牌印章为 `public/images/brand/shiwei-seal.svg`，既有资产保留供历史追溯。
