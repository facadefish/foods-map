# Foods Map 设计资产

## 现役版本

- **v2.0**：`v2.0/`，现行设计语言和产品设计图板的唯一引用入口。
- 现行方向：**新中式味觉漫游 × 旅行杂志 × 可收藏的美食地图**。
- 权威规范：[DESIGN-SYSTEM.md](v2.0/DESIGN-SYSTEM.md)
- 实施决策：[IMPLEMENTATION-DECISIONS.md](v2.0/IMPLEMENTATION-DECISIONS.md)

## 版本目录

| 版本 | 状态 | 内容 |
| --- | --- | --- |
| v2.0 | active | 面向年轻、女性偏好和小红书客群的产品设计语言、页面、交互与状态图板 |
| v1.0 | archived | 原“考据档案馆 × 现代地图工具”设计资产，仅供历史追溯 |

## 现行图板

1. [01-design-language-board-v2.0.png](v2.0/01-design-language-board-v2.0.png)
2. [02-information-architecture-and-journeys-v2.0.png](v2.0/02-information-architecture-and-journeys-v2.0.png)
3. [03-core-pages-v2.0.png](v2.0/03-core-pages-v2.0.png)
4. [04-motion-interaction-v2.0.png](v2.0/04-motion-interaction-v2.0.png)
5. [05-responsive-states-v2.0.png](v2.0/05-responsive-states-v2.0.png)
6. [06-social-content-and-sharing-v2.0.png](v2.0/06-social-content-and-sharing-v2.0.png)

## 版本规则

- 设计语言、token、组件规则发生破坏性变化时升级主版本。
- 同一版本内只新增编号图板或修正文档，不覆盖历史资产。
- 开发实现只能引用 `v2.0/`；`archive/` 不得作为实现依据。
- 图板是视觉交付物；代码是否已实现必须以 `src/` 和运行验证为准。
