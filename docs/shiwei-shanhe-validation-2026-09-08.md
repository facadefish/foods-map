# 食味山河 · 第一轮 Web 实施与验证

日期：2026-09-08。此记录是第一轮完成时的历史快照；其页面与浏览器脚本已被全站重构取代，当前入口与结果见 [重构验收记录](shiwei-shanhe-refactor-validation-2026-09-08.md)。下方数字和截图仅对应第一轮。当时没有提交、推送、部署。

## 本轮交付

- `/foods-map/`：青绿三维山河与真实美食模型；暖纸色、中文衬线、朱砂印章、青瓷材质与柔和投影。
- `/story/food-022`、`food-067`、`food-068`：东坡肉、粽子、饺子三味九章，空间视角随章节切换；正文、史料和控件保留为 DOM。地域明确区分文本见证地、节俗展示位置和现代代表地域。
- `/explore`：150 道美食全量列表和关键词搜索；77 组实际坐标经 MapLibre 原生聚类显示，不再人为移动菜品位置。聚合点与最大缩放后的同坐标点均打开完整列表。
- 收藏仍用永久 foodId，新增收藏重访入口、拒写回滚、有效 ID 过滤；搜索/朝代/镜头在返回探索页时恢复。
- 分享先生成真实 1200×1600 PNG 预览，提供下载、长按保存提示和可选择的故事链接；二维码直达对应故事。旧详情页的文化正文前移，地域弹层不再承诺未实现的导航。
- 首页只加载 Three.js；MapLibre JS/CSS 到地图路由才加载。卸载时移除 canvas 并释放资源，异步模型结果不挂回离开的页面。
- 模型、字体、校验工具与素材授权均在项目内交付；小红书仅做[适配准备](platforms/xiaohongshu.md)。

## 已执行验证

| 验证 | 结果与证据 |
|---|---|
| `npm run check` | 150 条 ID/资源、7 篇故事结构、运行时数据副本、3 个故事引用、4 个真实 GLB、聚合点全量 ID、worker 与安装版本内容一致性通过 |
| `npm run build` / `npm run check:dist` | 通过；`output/shiwei-shanhe-2026-09-08/build.log`；Three/MapLibre 大 chunk 警告保留 |
| `.venv/Scripts/python.exe scripts/check_tiles.py` | 578 张 WebP 数量、尺寸、可解码及抽样色值通过 |
| 资源保护 | 构建前 1547 个基线文件哈希一致；构建后 public/dist 两份 relief 共 1156 个文件哈希不变，见 `relief-integrity.json` |
| `git diff --check` | 通过；Git 的 LF/CRLF 提示不是空白错误 |
| 依赖 | 增加固定 Three.js 0.180.0 与项目字体生成依赖；修补现有 nanoid 锁定版本；`npm audit --omit=dev` 为 0 |
| 产物浏览器 | 实际 Chrome（Playwright 驱动），390×844、834×900、1440×900；每视口加载四模型、遍历九章、旋转/复位、史料、收藏刷新、收藏重访、分享、搜索、朝代筛选、返回恢复；正常路径 console warn/error=[] |
| 最大级别同坐标 | 用真实拖动、缩放按钮和点位点击，打开北京 8 条同坐标记录，ID 集合与源数据一致；可选烤鸭并关闭详情 |
| 深链与键盘 | 省份/朝代/美食直接进入，错误故事 ID 显示不存在；键盘跳到正文可用 |
| 故障注入 | Storage 拒写不显示已收藏；模型 503 / WebGL 创建失败后正文与章节可用；真实 `WEBGL_lose_context` 后仍可阅读；减少动态效果默认开启，旋转按钮能使静止场景重新绘制 |

主浏览器断言结果：`output/shiwei-shanhe-2026-09-08/acceptance.json`。边界结果：`acceptance-edges.json`。失败会退出非零，未吞掉断言失败或降低浏览器告警门槛。

本轮验证曾发现 MapLibre 6 在 `styleimagemissing` 回调中添加图标仍会告警；已按当前本地库 API 改用 `setMissingStyleImageResolver`，正常路径告警清零。最大级别点击测试曾因拖动阈值/惯性导致预期屏幕坐标偏移，已使用截图核对点位；不是将未命中的点击计作通过。

## 资源与性能事实

| 项目 | 当前测量 |
|---|---:|
| 四个 GLB 总计 | 2,040,672 字节 |
| 六个 woff2 总计 | 1,201,616 字节 |
| `dist/assets` 总计 | 约 3.05 MB |
| 首页资源样本 | Resource Timing 约 19 个资源、encodedBodySize 合计约 3.39 MB |
| 首页实际绘制计数 | 28 calls、72,113 triangles，含渲染器当帧统计 |

资源样本在 `resources-390.json` / `resources-834.json` / `resources-1440.json`；并非整站下载大小。此处是本机无节流样本，没有与旧版低速网络样本做不等条件的速度比较。页面 load 事件早于模型完全可交互，不能把 load 时间称为三维就绪时间；没有把以上计数当作手机 FPS 或流畅度结论。

## 视觉证据

以下均为当前产物的实际截图，未修图。

![桌面开卷](../output/shiwei-shanhe-2026-09-08/home-1440.png)

![桌面东坡肉故事](../output/shiwei-shanhe-2026-09-08/story-1440.png)

手机开卷与完整故事：`home-390.png`、`story-390.png`；平板：`home-834.png`、`story-834.png`；实际分享图片：`share-food-022.png`；同坐标最大缩放：`coincident-max-zoom.png`。

## 复现

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4189 --strictPort
# 另一个终端，PLAYWRIGHT_PATH 指向已有 Playwright 包目录：
$env:PLAYWRIGHT_PATH='C:/Users/xushe/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
node scripts/accept_shanhe.cjs
node scripts/accept_shanhe_edges.cjs
```

本轮保留的本机预览：[打开食味山河](http://127.0.0.1:4189/foods-map/)。服务重启后需按上述命令重新启动。

## 未验证或留待下一阶段

- 小红书 AppID/域名/开发工具尚缺；没有小程序包、真机 WebGL、相册权限或宿主分享验收。
- iOS/Safari 与 Android 真机的冷启动、长时间交互、低内存和后台恢复尚未测量。桌面触控模拟不替代真机。
- 公开发布后的跨设备二维码、逐页社交元数据、静态正文 SEO 尚未完成；目前使用既有 SPA/404 路由方式，本地分享地址只对本机有效。
- 当前是三道精选文化体验，未把其余 147 道全部升级为审定三维故事；原有图片 manifest 继续覆盖 32 道，其余保留 fallback。
- 审美高度、文化吸引与理解效果需用户视觉复核和真实受众观察；技术验收通过不等同于这类目标已被证明。
