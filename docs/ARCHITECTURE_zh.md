# 架构说明

[English](./ARCHITECTURE.md) | 中文

## 核心决策

这个应用采用 WebSpatial 的 `volume` 场景，但阅读界面仍然以文本优先的 HTML 面板为主体。
3D 模型附着在阅读平面上，而不是放进一个完全自由移动的 Reality 场景里。

## 为什么这样做

这样可以让第一版实现直接对齐产品目标：

- 主体仍然是阅读体验
- 模型更接近“钉在页面上的 `Model3D` 对象”
- 文本回流才是最重要的交互能力

## 渲染分层

1. `ReaderPage`
   - 页面外壳与标题区
2. `ReadingSurface`
   - 测量正文容器尺寸
   - 持有模型位置与缩放状态
   - 计算围绕模型障碍区的文本布局
3. `ModelViewport`
   - 渲染 WebSpatial `<Model>`
   - 把空间手势事件翻译成由 `entityTransform` 驱动的拖拽、旋转和缩放
4. `layout/*`
   - Pretext 预处理缓存
   - 障碍区几何计算
   - 文本绕排逻辑

## WebSpatial 接入方式

项目的 WebSpatial 接入遵循官方推荐路径：

- Vite 侧使用 `@webspatial/vite-plugin`
- TS 编译器通过 `jsxImportSource: "@webspatial/react-sdk"` 接入 JSX 运行时
- 页面是否处于空间模式，由 `window.XR_ENV` 在运行时切换根节点样式

这意味着项目没有把空间模式硬编码成另一套页面，也没有绕开官方 React SDK 自己拼一层运行时。

## 手势接入说明

只有 `<Model>` 本身使用了 `enable-xr`。
阅读面板、文章容器和窗口外层仍然保持常规 DOM 布局，不参与空间拖拽或缩放。

模型状态里有两套坐标：

- `<Model>` 元素本身固定挂载的 host anchor
- 用来驱动阴影、障碍区和文本回流的逻辑中心点

拖拽时，代码更新的是 `ModelRef.entityTransform`，而不是直接改宿主元素的 `left` / `top`。
这是刻意为之。

WebSpatial 官方的 visionOS 手势设计说明里强调，手势坐标是基于布局后的元素采集的，而布局到场景的代理变换与视觉变换是分开的。实际经验也证明，在拖拽过程中直接改宿主盒子的布局位置，容易和手势坐标系互相打架，在 visionOS 上表现为跳动或抖动。

页面级 pinch zoom 被禁用。
只有模型响应 magnify，因此文章面板保持稳定，模型缩放后再触发正文回流。

官方参考：

- [WebSpatial `Model` API](https://github.com/webspatial/webspatial-sdk/blob/main/docs/Model.md)
- [visionOS transform and gesture design](https://github.com/webspatial/webspatial-sdk/blob/main/docs/visionos-transform-and-gesture-design.md)
- [官方 `model-test` 示例](https://github.com/webspatial/webspatial-sdk/blob/main/apps/test-server/src/pages/model-test/index.tsx)

## Pretext 布局策略

正文最终被渲染成绝对定位的行片段。
每一条文本带先减去当前障碍区所占的水平区间，再把剩余可用槽位交给 Pretext 的 `layoutNextLine(...)` 逐行填充。

这和 Pretext 官方推荐的“`prepareWithSegments(...)` 预处理一次，然后在热路径里用 `layoutNextLine(...)` 处理可变宽度行”的方式一致。

## 当前约束

- 因为采用手工逐行渲染，不走浏览器默认段落流布局
- 文本选择与复制刻意不纳入这个脚手架范围
- 障碍区轮廓目前来自手工定义的模型正投影 profile，还不是运行时根据网格轮廓自动生成
