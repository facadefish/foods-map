# 十二味互动与资料扩充验收

2026-09-08；本地产物 `http://127.0.0.1:4189/foods-map/`。本轮按用户修订采用每地域一味的首屏精选方案，清理基线提交为 `1a2f5f8`；本轮扩充尚未提交、推送或部署。

## 交付

- 十二道独立透明美食图像、十二个省级地域，首页加载一个真实地形 GLB；原有四道菜品 GLB 用于故事页。
- 点选聚焦、原生图像飞入、文化面板、手艺分步、热气、十二道问答集章、地域内其他美食。朗读与轻音效主动开启；离开页面释放音频、动画和 WebGL。
- 新增十九篇资料、三十八段正文、十九个机构来源，逐段及工序均有 sourceIds；资料页和关于页提供入口。来源核对的是公开机构页面，不代表追溯其全部原始文献。工序是文化示意，不是完整食谱或古法复原。
- 保留四篇图文长卷和七条原典线索。150 味并非全部完成历史考证；coverage 明确区分此次十九味、四篇长卷和其余待扩充条目。待扩充部分中三味已有旧原典线索，不能解释为完全没有资料。
- [素材记录](assets/shiwei-atlas-foods.md)；所有十二幅 PNG 原图均已复制到项目，WebP 共 1,146,708 bytes。

## 实际验证

`scripts/accept_shanhe_play.cjs` 在 Chrome 真实构建产物上通过 1440×900、834×900、390×844 三种视口：逐一点击十二幅图像，断言选中 ID、来源正文、全部工序、错误及正确问答反馈、12/12 集章、同地域入口、十九篇实际路由与来源链接、寻味集地图和故事模型。各视口运行错误为空。另验证 GLB 503 降级和减少动态偏好。

`scripts/accept_shanhe_play_edges.cjs` 通过实际 SPA 首页→寻味地图→首页：累计三个实际 WebGL context，最终只保活一个，原音频 context 为 closed。实际触发 WebGL context loss、图片 503、资料 503、SpeechSynthesis 不存在时仍可浏览；缺少资料时不展示无依据问答。

字体裁剪、`npm run build`（含 check 与 check:dist）、地形瓦片检查通过。578 张 relief 瓦片构建前后 SHA-256 相同。构建保留 Three.js / MapLibre 大于 500 kB 警告。构建恢复了两个 vendor shader 字符串的行尾空格，按既有基线清除后执行 diff 检查；未改 shader 指令。

最终 `git diff --check` 通过；补充浏览器检查四篇故事均实际加载单个 GLB、关于页出现 26 个资料入口（七条旧线索加十九篇新增），并再次打开 MapLibre，无运行异常，见 `final-smoke.json`。最终 `check:dist` 通过，见 `check-dist-final.log`。

证据位于 `output/shiwei-shanhe-play-2026-09-08/`：`browser-report.json`、`browser-edges.json`、`browser.log`、`edges.log`、`build.log`、`fonts.log`、`tiles.log`、`relief-before.json` 和 `diff-check.log`。当前截图为 `home-1440.png`、`home-834.png`、`home-390.png`、`taste-play-*.png`、`article-*.png`。`dev-acceptance/` 为开发阶段结果，不代替产物证据。首页采用视口截图，避免全页拼接捕获空闲 WebGL 缓冲造成地形缺失的截图假象。

## 证据边界

语音验证了真实 API 调用、状态及释放，未在扬声器上核听；系统缺中文语音时显示相应提示。集章为当前首页会话状态，不跨路由持久化。手机为桌面 Chrome 模拟视口，不是真机性能或小红书兼容结论。当前截图供审美评审，自动断言不证明趣味性或用户理解程度。未验证当前线上状态。
