> 当前共十二幅场景插画；新增八幅与其原图记录见 [全量制作](../full-production-2026-09-09.md)。下文保留最初四幅的批次说明。

# 食味山河 · 青绿图文长卷插画

2026-09-08。用于第三轮“审美、山河食图、文化底蕴”改版。四幅均为本轮使用 OpenAI ImageGen 新生成的场景想象，不是历史照片、古画或某个年代的准确复原。文中事实依据单独列出的古籍、博物馆、非遗及地方技艺资料。

## 交付资产

| 长卷 | 运行时插画 | 原始生成文件 |
|---|---|---|
| 东坡肉 | `public/images/culture/food-022-scene.webp` | `exec-04d57e90-0069-47d1-b19a-08b69d8afcbb.png` |
| 粽子 | `public/images/culture/food-067-scene.webp` | `exec-c386743f-eb06-4697-89fc-a606b928954e.png` |
| 饺子 | `public/images/culture/food-068-scene.webp` | `exec-9cfb68f1-c1fa-49dc-b666-de805a3f1e67.png` |
| 月饼 | `public/images/culture/food-070-scene.webp` | `exec-e72a7dfb-2d54-449b-8804-cc8a576f1eb3.png` |

原始文件位于本机生成缓存 `C:/Users/xushe/.codex/generated_images/01a07f19-f7fe-7131-81f7-c7f185c8034f/`。已全部复制到项目 `output/shiwei-shanhe-culture-2026-09-08/art-masters/`，以对应 food ID 命名，不依赖缓存才能继续维护。

原图与 WebP 均为 1536×1024。Pillow 只用于 PNG→WebP 格式与压缩转换，质量 88，method 6；没有二次绘画、合成或裁剪。网页根据版面使用 CSS `object-fit`。四张 WebP 共 2,420,118 字节。

## 统一提示方向

以下为可复用的提示词整理，保留本轮实际生成方向和主体约束：

> Create an intricate cinematic Chinese blue-green landscape illustration on antique golden silk, 3:2 landscape composition. Deep peacock teal, malachite green and mineral pigments, warm gold ochre, small cinnabar accents, atmospheric mountain mist, fine architecture and human-scale details. Sumptuous realistic food in the lower-right foreground, people preparing or sharing food on the left, layered riverside villages and mountains behind them, calmer upper-left space for editorial typography. Painterly yet materially convincing, unified light and perspective. No letters, labels, watermark, collage panels, cartoon faces or plastic rendering.

主体补充：

- **东坡肉**：江边敞开的灶房，文人与做饭的人，小炉与陶锅；右下方浓润酱色五花肉，远处舟船、村落与山水。表现文学与日常生活的相遇，不复原特定史实。
- **粽子**：桌边整理粽叶、包米与绕绳的人；右下方粽叶、拆开的米粽与馅料，远处端阳龙舟和江南村落。延续东坡肉画面的矿物色、丝绢质感、光照与构图。
- **饺子**：成都风格的街市、蒸笼、包饺手势；右下方明确的半月形、薄皮、有褶边的饺子。首张图的饺子偏包子，已用 ImageGen 修正为弯月饺子；未把不合格首图用于页面。
- **月饼**：中秋庭院、家人分饼、模具与制馅场景，右下方印花月饼及切面，满月、灯火与层叠山水。保持相同青绿与金赭材料语言。

后续三幅均以东坡肉图作为风格参考；饺子修正仅针对食物外形。叙事插画可复用于故事页、选集、珍藏、资料及分享图。三维几何仍由 GLB 实际渲染，未以插画替代可交互模型。

## 内容与来源

`src/culture-data.js` 保存四篇原创编辑文案、时间线、工艺概述和来源索引。`src/journey.js` 将数字引用链接到页内出处，并标明古籍记录、地方传说与当代技艺。

古籍中的时间和名目只支持相应文本见证；不同地方的实践并置不意味着已经证明直接传承关系。图文里的烹调示意用于文化理解，不宣称古法复原，也不是完整食谱。
