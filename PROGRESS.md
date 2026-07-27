# 进度

## 任务 0 环境核对 ✓ (2026-07-27)
- node v24.15.0 / python 3.13.11 / numpy 2.4.2 / PIL / gh facadefish ✓
- Terrarium DEM 瓦片 200 ✓

## M1 数据集 ✓ (2026-07-27)
- foods.json: 171 条, 34 省全覆盖
- validate_data.py: exit 0, 10/10 source 200
- 反向验证: 删除 source → exit 1, 还原 → exit 0

## M2 地形瓦片 ✓ (2026-07-27)
- bake_tiles.py: 578 张瓦片 (z3-z7), 23MB
- 计划 578 / 实际 578, exit 0

## M3 前端 ✓ (2026-07-27)
- Vite + MapLibre GL JS
- F1 地形底图, F2 朝代时间轴, F3 美食 pin, F4 省份面板
- build exit 0, preview 200

## M4 部署 ✓ (2026-07-27)
- GitHub 仓库: facadefish/foods-map
- GitHub Pages: https://facadefish.github.io/foods-map/
- 首页 200, foods.json 200
