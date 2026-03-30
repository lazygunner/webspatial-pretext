# 环境与运行说明

[English](./SETUP.md) | 中文

## 已验证命令

以下命令已在本工作区于 2026-03-30 成功执行：

```bash
npm install
npm run typecheck
npm run build
npm run build:avp
npx webspatial-builder run
```

## 前置条件

- Node.js 20+
- npm 10+
- 如果要运行打包后的 Vision Pro App Shell，需要安装 Xcode 和 visionOS Simulator

## 安装

```bash
npm install
```

## 开发

桌面网页模式：

```bash
npm run dev
```

AVP / Vision Pro 目标模式：

```bash
npm run dev:avp
```

## 当前采用的官方接入路径

项目当前使用的 WebSpatial 接入方式如下：

- 运行时依赖：
  - `@webspatial/react-sdk`
  - `@webspatial/core-sdk`
  - `@google/model-viewer`
  - `three`
- 构建时依赖：
  - `@webspatial/builder`
  - `@webspatial/platform-visionos`
  - `@webspatial/vite-plugin`
- TS / JSX 配置：
  - `jsx: "react-jsx"`
  - `jsxImportSource: "@webspatial/react-sdk"`

也就是说，项目已经切回官方推荐的 Vite 集成方式，而不是继续维护一套手工 HTML 模板注入路径。

## 在 visionOS Simulator 上打包运行

1. 先启动 AVP 开发服务：

```bash
npm run dev:avp
```

2. 复制 Vite 打印出来的 AVP URL。

3. 运行：

```bash
npx webspatial-builder run --base=<XR_DEV_SERVER>
```

这个模拟器流程可以使用 `http://localhost:5175/...` 或 `http://127.0.0.1:5175/...`，因为 App Shell 和开发服务器都在同一台 Mac 上。

## 在 Vision Pro 真机上打包运行

不要把模拟器里的 loopback URL 直接复用到真机。

如果启动日志里出现：

```text
WebSpatial App Started -------- rootURL: http://127.0.0.1:5175/
```

那这个 App 实际会回连到 Vision Pro 自己，首屏加载会以 `NSURLErrorDomain -1004` 失败。

推荐两种方式：

### 方案 A：把站点打进 App

1. 先构建 AVP 资源：

```bash
npm run build:avp
```

2. 再用本地 bundle 路径生成 App：

```bash
npx webspatial-builder build --base=. --teamId=<TEAM_ID> --bundle-id=<BUNDLE_ID> --version=<VERSION>
```

对于这个项目，`--base=.` 会把 manifest 的 `start_url` 从 `/` 重写成 `static-web/index.html`，从而避免运行时依赖外部开发服务器。

如果你不想在 CLI 里传 `teamId`，只需要一个可在 Xcode 中打开的工程，可以运行：

```bash
npm run prepare:xcode
```

这个命令会先构建 AVP 资源，再生成 Vision Pro 工程，并把未签名副本复制到 `build/visionos-xcode/`。

### 方案 B：使用可达的网络地址

如果你明确想让打包后的 App Shell 从网络加载页面，就要重新生成它，确保最终 `rootURL` 指向局域网可达地址或 HTTPS 地址，而不是 `127.0.0.1` / `localhost`。

## Builder 热修补说明

当前项目仍然保留对 `@webspatial/builder@1.4.0` 的自动热修补。

原因：

- 发布包默认会去下面这个路径找模拟器生成的 `.app`：
  - `node_modules/.webspatial-builder-temp/platform-visionos/test/Build/Products/...`
- 而当前工作区实际产物落在：
  - `node_modules/.webspatial-builder-temp/platform-visionos/project/Build/Products/...`

热修补做了两件事：

- 给模拟器安装路径增加从 `test` 到 `project` 的 fallback
- 修正本地 bundle 场景下 `scope` 为 `/` 或 `./` 时的处理

相关文件：

- `scripts/patch-webspatial-builder.mjs`
- `package.json` 中的 `postinstall`

如有需要，可以手工重跑：

```bash
npm run repair:builder
```

这是一个针对已发布 builder 包缺陷的构建链兼容修补，不是应用运行时架构的绕行实现。

## 本地 WebSpatial SDK 仓库说明

如果你还想在这个工作区里运行旁边的 `webspatial-sdk` 仓库，请使用 `pnpm` 安装依赖，而不是 `npm`。

原因：

- SDK 根工作区声明了 `preinstall: npx only-allow pnpm`
- `apps/test-server` 依赖 workspace 管理的包，例如 `esbuild`

本地 SDK 仓库已验证可用的流程：

```bash
cd ../webspatial-sdk
pnpm install
npm run dev
```

## 前端打包注意事项

为了避免打包后的 App 出现空白页，这里有两个必须保留的前端约束：

1. 构建产物必须使用相对资源路径，例如 `./assets/...`，不能是 `/assets/...`
2. Vite 需要对 `react` 和 `react-dom` 做 dedupe，避免 `@webspatial/react-sdk` 触发 `Invalid hook call`

相关文件：

- `vite.config.ts`
