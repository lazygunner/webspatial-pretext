# WebSpatial Pretext

[English](./README.md) | 中文

这是一个以文本阅读为主的 Vision Pro 原型项目，使用 [WebSpatial](https://github.com/webspatial/webspatial-sdk) 提供空间化能力，使用 [Pretext](https://github.com/chenglou/pretext) 负责逐行文本布局。

## 视频

- YouTube: [What if the web could be spatialized too?](https://youtu.be/QRWjRoKKuXI?si=RvC66Y7X_eyWoRwv)

## 仓库包含什么

- 基于 Vite + React + TypeScript 的 WebSpatial 项目骨架
- 面向 Vision Pro 打包的 `volume` 场景清单
- 基于 `@chenglou/pretext` 的文本排版管线
- 基于 WebSpatial `<Model>` 的拖拽、旋转、缩放交互
- 一个会围绕 3D 模型实时回流文字的阅读面板

## 当前实现范围

当前版本刻意保持收敛，只覆盖最小可验证链路：

- 一个阅读页面
- 一个居中的 USDZ 模型
- 模型支持空间拖拽、旋转、缩放
- 正文根据模型投影区域实时重排

暂不包含：

- 内容管理后台
- 多场景导航
- 面向手工逐行渲染的完整可访问性打磨
- 最终资产、品牌和发布素材

## 实现原则

项目按两条官方实践实现：

- WebSpatial
  - 采用官方推荐的 `@webspatial/vite-plugin`
  - `tsconfig.app.json` 使用 `jsxImportSource: "@webspatial/react-sdk"`
  - 3D 交互通过 `<Model>` 和 `ModelRef.entityTransform` 驱动，而不是用普通 DOM 位移伪装空间行为
- Pretext
  - 使用 `prepareWithSegments(...)` 做一次性预处理
  - 使用 `layoutNextLine(...)` 做逐行、可变宽度的文本流布局
  - 使用缓存避免重复 prepare，保持重排在热路径上只做纯计算

## 环境要求

- Node.js 20+
- npm 10+
- Xcode 与 visionOS Simulator（用于打包后运行）

## 安装

```bash
npm install
```

## 开发

桌面网页预览：

```bash
npm run dev
```

Vision Pro / AVP 目标开发服务：

```bash
npm run dev:avp
```

## 构建

标准网页构建：

```bash
npm run build
```

AVP 目标构建：

```bash
npm run build:avp
```

## 本地验证

本仓库已验证以下命令可以跑通：

- `npm install`
- `npm run typecheck`
- `npm run build`
- `npm run build:avp`
- `npx webspatial-builder run`

## 在 visionOS Simulator 上运行

1. 启动 AVP 开发服务。
2. 复制 Vite 输出的 AVP 基础 URL。
3. 运行：

```bash
npx webspatial-builder run --base=<XR_DEV_SERVER>
```

当前依赖的 `@webspatial/builder@1.4.0` 仍保留一个自动热修补，用来兼容该版本发布包中的模拟器安装路径与本地 bundle scope 问题。这个修补发生在打包链路，不影响应用本身的 WebSpatial / Pretext 架构。

## 在 Vision Pro 真机上运行

真机不要使用 `localhost` 或 `127.0.0.1` 作为打包 App 的基础 URL。

原因：

- 在设备上，`127.0.0.1` 指向的是 Vision Pro 自己，不是你的 Mac
- 首次加载会以 `NSURLErrorDomain -1004`（`cannotConnectToHost`）失败

推荐两种方式：

1. 直接把构建产物打进 App：

```bash
npm run build:avp
npx webspatial-builder build --base=. --teamId=<TEAM_ID> --bundle-id=<BUNDLE_ID> --version=<VERSION>
```

`--base=.` 会把 manifest 中的 `start_url: "/"` 重写到本地 bundle 的 `static-web/index.html`，从而不依赖外部开发服务器。

2. 如果你明确要走网络加载模式，请确保最终 `rootURL` 指向可达的局域网地址或 HTTPS 地址，而不是 `127.0.0.1` / `localhost`。

如果你只是想得到一个可在 Xcode 中打开的工程，而不想在 CLI 里配置签名，可以运行：

```bash
npm run prepare:xcode
```

这会在 `build/visionos-xcode/web-spatial.xcodeproj` 生成一个未签名的工程副本，之后再去 Xcode 中配置签名信息。

## 项目结构

```text
src/
  app/
  content/
  features/reader/
  hooks/
  layout/
public/
  manifest.webmanifest
  models/
docs/
```

## 内容与模型资产

当前正文读取自 [`src/content/textcontent.md`](./src/content/textcontent.md)，3D 模型来自 `public/models/Speedy.usdz`。

后续如果替换资源：

- 更新 `src/content/` 下的 markdown 文本
- 如果模型文件名变化，更新 [`src/features/reader/ModelViewport.tsx`](./src/features/reader/ModelViewport.tsx) 里的 `MODEL_SRC`

## 相关文档

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- [docs/ARCHITECTURE_zh.md](./docs/ARCHITECTURE_zh.md)
- [docs/SETUP.md](./docs/SETUP.md)
- [docs/SETUP_zh.md](./docs/SETUP_zh.md)
- [CHANGELOG.md](./CHANGELOG.md)

## 提交 GitHub 前检查

公开推送前建议再确认：

- `package.json` 里的 `repository.url`
- 许可证中的版权信息
- 应用名称、描述和品牌素材
- App 图标与最终模型资产
