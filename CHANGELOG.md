# 变更记录

## 0.1.1

- Vite 集成切换到官方推荐的 `@webspatial/vite-plugin`
- 补齐 WebSpatial 官方要求的 peer dependencies：`@google/model-viewer`、`three`
- 移除手工 HTML 模板注入，改为在运行时根据 `window.XR_ENV` 切换空间模式样式
- 把项目说明文档统一翻译为中文
- 收敛文档结构，并整理 README 与核心文档的引用

## 0.1.0

- 搭建基于 Vite + React + TypeScript 的 WebSpatial 项目骨架
- 为 Vision Pro 添加 `volume` 场景 manifest
- 集成基于 Pretext 的可移动障碍区文本布局
- 接入 `Speedy.usdz` 和 `textcontent.md`
- 增加 `@webspatial/builder` 的自动热修补，兼容模拟器安装路径问题
- 将打包产物切换为相对资源路径，支持 App bundle 内加载
- 在 Vite 中增加 React dedupe，避免 `@webspatial/react-sdk` 引发 `Invalid hook call`
- 增加空白模拟器页面问题的复盘文档
- 验证 `npm install`、`npm run typecheck`、`npm run build`、`npm run build:avp` 和 `npx webspatial-builder run`
- 把模型拖拽从宿主布局位移切换为 `ModelRef.entityTransform`，修复抖动
- 让阅读面板铺满可用宽度，并关闭页面级缩放，只允许模型响应拖拽与 magnify
