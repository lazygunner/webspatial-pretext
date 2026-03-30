# WebSpatial Pretext

Text-first Vision Pro reading app scaffold built with [WebSpatial](https://github.com/webspatial/webspatial-sdk) and [Pretext](https://github.com/chenglou/pretext).

## What This Repo Includes

- A Vite + React + TypeScript app scaffolded for WebSpatial.
- A `volume` scene manifest for Vision Pro packaging.
- A text layout pipeline powered by `@chenglou/pretext`.
- A `Model`-driven interaction layer for drag and scale.
- A reading surface that reflows text around a movable 3D obstacle.

## Current Scope

The scaffold is intentionally narrow:

- One reading surface.
- One central USDZ model.
- Drag moves the model across the reading plane.
- Magnify changes model scale.
- The article body reflows around a simplified rectangular obstacle.

It does not yet include:

- content management
- multi-scene navigation
- accessibility tuning for manual text line rendering
- production assets and branding

## Requirements

- Node.js 20+
- npm 10+
- Xcode + visionOS Simulator for packaged Vision Pro runs

## Install

```bash
npm install
```

## Development

Desktop web preview:

```bash
npm run dev
```

WebSpatial AVP-targeted dev server:

```bash
npm run dev:avp
```

## Build

Standard build:

```bash
npm run build
```

AVP-targeted build:

```bash
npm run build:avp
```

## Verification Status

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

If the builder is already installed through this project's dependencies, the package is patched automatically on `npm install` to work around a current install-path issue in `@webspatial/builder`.

## Run on Vision Pro Device

Do not use `localhost` or `127.0.0.1` as the packaged app base URL on a physical device.

Why:

- on-device, `127.0.0.1` points back to the Vision Pro itself, not your Mac
- the app shell then fails its first page load with `NSURLErrorDomain -1004` (`cannotConnectToHost`)

Use one of these flows instead:

1. Bundle the built site into the app for device install or distribution:

```bash
npm run build:avp
npx webspatial-builder build --base=. --teamId=<TEAM_ID> --bundle-id=<BUNDLE_ID> --version=<VERSION>
```

With `--base=.`, the builder rewrites `start_url: "/"` to the bundled `static-web/index.html` path instead of an external dev server URL.

2. If you intentionally want a network-backed app shell, regenerate it so the resolved `rootURL` points to a reachable LAN or HTTPS host, not `127.0.0.1` or `localhost`.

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

The current scaffold reads body copy from [`src/content/textcontent.md`](./src/content/textcontent.md) and renders the 3D model from `public/models/Speedy.usdz`.

If you replace either asset later:

- update the markdown source under `src/content/`
- update `MODEL_SRC` in [`src/features/reader/ModelViewport.tsx`](./src/features/reader/ModelViewport.tsx) when the model filename changes

## Architecture Notes

See:

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- [docs/SETUP.md](./docs/SETUP.md)
- [docs/ROADMAP.md](./docs/ROADMAP.md)
- [docs/BLANK_SIMULATOR_APP_POSTMORTEM.md](./docs/BLANK_SIMULATOR_APP_POSTMORTEM.md)
- [CHANGELOG.md](./CHANGELOG.md)

## Publishing Checklist

Before pushing this repo publicly, update:

- `package.json` repository URL
- license copyright line
- app branding and metadata
- app icons and final model assets
