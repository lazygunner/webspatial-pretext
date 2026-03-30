# Architecture

## Core Decision

The app uses a WebSpatial volume scene with a text-first HTML reading surface.
The 3D model stays attached to the reading plane instead of moving freely in a full Reality scene.

## Why

This keeps the first implementation aligned with the product requirements:

- the app is mostly text
- the model behaves like a `Model3D` object pinned to the reading page
- text reflow is the main feature

## Rendering Layers

1. `ReaderPage`
   - page shell and chrome
2. `ReadingSurface`
   - measures the content region
   - owns model position and scale state
   - computes text layout around the model obstacle
3. `ModelViewport`
   - renders the WebSpatial `<Model>`
   - translates spatial gesture events into `entityTransform`-driven drag and local magnify updates
4. `layout/*`
   - Pretext caching
   - obstacle geometry
   - line flow around the obstacle

## Gesture Integration Notes

Only the `<Model>` is spatialized with `enable-xr`.
The reading surface, article container, and window stay as regular DOM layout and do not participate in spatial drag or magnify handling.

The model uses two positions:

- a fixed host anchor for the `<Model>` element itself
- a logical center that drives obstacle layout, shadow placement, and text reflow

During drag, the app updates `ModelRef.entityTransform` instead of mutating the host element's `left` or `top`.
This is intentional.

The official WebSpatial gesture design notes explain that gesture coordinates are captured from the layout-positioned element and that the layout-to-scene proxy transform is tracked separately from visual transforms.
In practice, changing the host layout box during an active drag can fight the gesture coordinate system and show up as bounce or jitter on visionOS.

Page-level pinch zoom is disabled.
Only the model responds to magnify gestures, so the article surface stays visually fixed while the model scales and forces a reflow.

Official references:

- [WebSpatial `Model` API](https://github.com/webspatial/webspatial-sdk/blob/main/docs/Model.md)
- [visionOS transform and gesture design](https://github.com/webspatial/webspatial-sdk/blob/main/docs/visionos-transform-and-gesture-design.md)
- [official `model-test` example](https://github.com/webspatial/webspatial-sdk/blob/main/apps/test-server/src/pages/model-test/index.tsx)

## Layout Strategy

The body copy is rendered as absolute-positioned line fragments.
Each line band computes available slots after subtracting the current obstacle.
The engine then uses `layoutNextLine(...)` from Pretext to fill those slots.

## Known Constraints

- manual text rendering means default browser paragraph flow is not used
- text selection and copy are intentionally out of scope in this scaffold
- obstacle geometry follows a hand-authored front projection profile, not yet a runtime mesh-derived silhouette
