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
   - translates spatial gesture events into local drag and magnify updates
4. `layout/*`
   - Pretext caching
   - obstacle geometry
   - line flow around the obstacle

## Layout Strategy

The body copy is rendered as absolute-positioned line fragments.
Each line band computes available slots after subtracting the current obstacle.
The engine then uses `layoutNextLine(...)` from Pretext to fill those slots.

## Known Constraints

- manual text rendering means default browser paragraph flow is not used
- text selection and copy are intentionally out of scope in this scaffold
- obstacle geometry is rectangular for now, not the exact projected mesh silhouette
