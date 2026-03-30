# WebSpatial Pretext

English | [中文](./README_zh.md)

Text-first Vision Pro prototype built with [WebSpatial](https://github.com/webspatial/webspatial-sdk) for spatial behavior and [Pretext](https://github.com/chenglou/pretext) for manual line-by-line text layout.

## Video

- YouTube: [What if the web could be spatialized too?](https://youtu.be/QRWjRoKKuXI?si=RvC66Y7X_eyWoRwv)

## What This Repo Includes

- A Vite + React + TypeScript WebSpatial app scaffold
- A `volume` scene manifest for Vision Pro packaging
- A text layout pipeline powered by `@chenglou/pretext`
- A WebSpatial `<Model>` interaction layer for drag, rotate, and scale
- A reading surface that reflows body text around a movable 3D obstacle

## Current Scope

This scaffold intentionally stays narrow and only covers the minimum end-to-end path:

- One reading page
- One centered USDZ model
- Spatial drag, rotate, and magnify on the model
- Live text reflow around the model projection

Not included yet:

- Content management
- Multi-scene navigation
- Full accessibility tuning for manual line rendering
- Final assets, branding, and publishing materials

## Implementation Principles

The project follows the official practices for both stacks:

- WebSpatial
  - Uses the recommended `@webspatial/vite-plugin`
  - Uses `jsxImportSource: "@webspatial/react-sdk"` in `tsconfig.app.json`
  - Drives 3D interaction through `<Model>` and `ModelRef.entityTransform` instead of faking spatial motion with plain DOM positioning
- Pretext
  - Uses `prepareWithSegments(...)` for one-time preprocessing
  - Uses `layoutNextLine(...)` for variable-width line flow
  - Caches prepared paragraphs so reflow stays on the pure-compute hot path

## Requirements

- Node.js 20+
- npm 10+
- Xcode and visionOS Simulator for packaged runs

## Install

```bash
npm install
```

## Development

Desktop preview:

```bash
npm run dev
```

AVP-targeted dev server:

```bash
npm run dev:avp
```

## Build

Standard web build:

```bash
npm run build
```

AVP build:

```bash
npm run build:avp
```

## Verification

Verified locally in this workspace:

- `npm install`
- `npm run typecheck`
- `npm run build`
- `npm run build:avp`
- `npx webspatial-builder run`

## Run on visionOS Simulator

1. Start the AVP dev server.
2. Copy the AVP base URL printed by Vite.
3. Run:

```bash
npx webspatial-builder run --base=<XR_DEV_SERVER>
```

The current dependency set still keeps an automatic patch for `@webspatial/builder@1.4.0` to handle its simulator install-path and local bundle scope issues. That patch is part of the packaging chain only and does not change the app's WebSpatial / Pretext architecture.

## Run on Vision Pro Device

Do not use `localhost` or `127.0.0.1` as the packaged app base URL on a physical device.

Why:

- On device, `127.0.0.1` points back to the Vision Pro itself, not your Mac
- The first page load then fails with `NSURLErrorDomain -1004` (`cannotConnectToHost`)

Recommended flows:

1. Bundle the built site into the app:

```bash
npm run build:avp
npx webspatial-builder build --base=. --teamId=<TEAM_ID> --bundle-id=<BUNDLE_ID> --version=<VERSION>
```

With `--base=.`, the builder rewrites `start_url: "/"` to the bundled `static-web/index.html` path so the app does not depend on an external dev server at runtime.

2. If you intentionally want a network-backed shell, make sure the final `rootURL` points to a reachable LAN or HTTPS host instead of `127.0.0.1` or `localhost`.

If you only want an Xcode-openable project without configuring signing in the CLI, run:

```bash
npm run prepare:xcode
```

This generates an unsigned project copy at `build/visionos-xcode/web-spatial.xcodeproj`. Open it in Xcode and configure signing there.

## Project Structure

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

## Content and Model Assets

The current body copy is loaded from [`src/content/textcontent.md`](./src/content/textcontent.md), and the 3D model is loaded from `public/models/Speedy.usdz`.

If you replace either asset later:

- Update the markdown source under `src/content/`
- Update `MODEL_SRC` in [`src/features/reader/ModelViewport.tsx`](./src/features/reader/ModelViewport.tsx) if the model filename changes

## Docs

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- [docs/ARCHITECTURE_zh.md](./docs/ARCHITECTURE_zh.md)
- [docs/SETUP.md](./docs/SETUP.md)
- [docs/SETUP_zh.md](./docs/SETUP_zh.md)
- [CHANGELOG.md](./CHANGELOG.md)

## Before Pushing to GitHub

Before publishing the repo, update:

- `package.json` repository URL
- License copyright line
- App name, description, and branding
- App icons and final model assets
