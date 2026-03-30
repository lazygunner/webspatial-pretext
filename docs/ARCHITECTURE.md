# Architecture

English | [中文](./ARCHITECTURE_zh.md)

## Core Decision

The app uses a WebSpatial `volume` scene, but the reading experience is still centered on a text-first HTML surface.
The 3D model stays attached to the reading plane instead of moving freely in a full Reality scene.

## Why

This keeps the first implementation aligned with the product goal:

- The experience is still primarily about reading
- The model behaves more like a `Model3D` object pinned to the page
- Text reflow is the primary interaction feature

## Rendering Layers

1. `ReaderPage`
   - Page shell and title area
2. `ReadingSurface`
   - Measures the body region
   - Owns model position and scale state
   - Computes text layout around the model obstacle
3. `ModelViewport`
   - Renders the WebSpatial `<Model>`
   - Translates spatial gestures into `entityTransform`-driven drag, rotate, and scale updates
4. `layout/*`
   - Pretext caching
   - Obstacle geometry
   - Text flow logic around the obstacle

## WebSpatial Integration

The WebSpatial integration follows the recommended official path:

- Uses `@webspatial/vite-plugin` on the Vite side
- Uses `jsxImportSource: "@webspatial/react-sdk"` in the TS compiler configuration
- Switches root spatial styling at runtime based on `window.XR_ENV`

That means the project is not hardcoding a separate spatial-only site and is not bypassing the official React SDK with a custom runtime layer.

## Gesture Integration Notes

Only the `<Model>` itself uses `enable-xr`.
The reading surface, article container, and outer window remain regular DOM layout and do not participate in spatial drag or magnify handling.

The model state keeps two positions:

- A fixed host anchor for the `<Model>` element itself
- A logical center used by the shadow, obstacle projection, and text reflow

During drag, the code updates `ModelRef.entityTransform` instead of mutating the host element's `left` / `top`.
This is intentional.

The official WebSpatial visionOS gesture design notes explain that gesture coordinates are captured from the layout-positioned element, while the layout-to-scene proxy transform is tracked separately from visual transforms. In practice, changing the host layout box during an active drag tends to fight that coordinate system and shows up as bounce or jitter on visionOS.

Page-level pinch zoom is disabled.
Only the model responds to magnify, so the article surface stays visually stable while the model scales and triggers a reflow.

Official references:

- [WebSpatial `Model` API](https://github.com/webspatial/webspatial-sdk/blob/main/docs/Model.md)
- [visionOS transform and gesture design](https://github.com/webspatial/webspatial-sdk/blob/main/docs/visionos-transform-and-gesture-design.md)
- [official `model-test` example](https://github.com/webspatial/webspatial-sdk/blob/main/apps/test-server/src/pages/model-test/index.tsx)

## Pretext Layout Strategy

The body text is ultimately rendered as absolutely positioned line fragments.
Each line band subtracts the horizontal intervals occupied by the current obstacle, then passes the remaining slots to Pretext via `layoutNextLine(...)`.

This matches the official Pretext pattern: `prepareWithSegments(...)` once, then `layoutNextLine(...)` on the hot path for variable-width line layout.

## Current Constraints

- Manual line rendering means the default browser paragraph flow is not used
- Text selection and copy are intentionally out of scope for this scaffold
- The obstacle silhouette currently comes from a hand-authored front projection profile, not a runtime mesh-derived contour
