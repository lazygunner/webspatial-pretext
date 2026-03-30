# Setup

English | [中文](./SETUP_zh.md)

## Verified Commands

The following commands were executed successfully in this workspace on 2026-03-30:

```bash
npm install
npm run typecheck
npm run build
npm run build:avp
npx webspatial-builder run
```

## Prerequisites

- Node.js 20+
- npm 10+
- Xcode and the visionOS Simulator if you want to run the packaged Vision Pro app shell

## Install

```bash
npm install
```

## Development

Desktop web target:

```bash
npm run dev
```

AVP / Vision Pro target:

```bash
npm run dev:avp
```

## Current Official Integration Path

The project currently uses the following WebSpatial integration path:

- Runtime dependencies:
  - `@webspatial/react-sdk`
  - `@webspatial/core-sdk`
  - `@google/model-viewer`
  - `three`
- Build-time dependencies:
  - `@webspatial/builder`
  - `@webspatial/platform-visionos`
  - `@webspatial/vite-plugin`
- TS / JSX configuration:
  - `jsx: "react-jsx"`
  - `jsxImportSource: "@webspatial/react-sdk"`

That means the project is now on the officially recommended Vite integration path rather than a hand-maintained HTML template injection route.

## Packaging for visionOS Simulator

1. Start the AVP dev server:

```bash
npm run dev:avp
```

2. Copy the AVP URL printed by Vite.

3. Run:

```bash
npx webspatial-builder run --base=<XR_DEV_SERVER>
```

This simulator flow can use `http://localhost:5175/...` or `http://127.0.0.1:5175/...` because both the app shell and the dev server run on the same Mac.

## Packaging for Vision Pro Device

Do not reuse the simulator loopback URL on a real device.

If the startup log shows:

```text
WebSpatial App Started -------- rootURL: http://127.0.0.1:5175/
```

the packaged app will try to connect back to the Vision Pro itself and the first load will fail with `NSURLErrorDomain -1004`.

Recommended options:

### Option A: Bundle the site into the app

1. Build the AVP assets:

```bash
npm run build:avp
```

2. Build the packaged app using the local bundle path:

```bash
npx webspatial-builder build --base=. --teamId=<TEAM_ID> --bundle-id=<BUNDLE_ID> --version=<VERSION>
```

For this project, `--base=.` rewrites the manifest `start_url` from `/` to `static-web/index.html`, which avoids any runtime dependency on a dev server.

If you do not want to pass `teamId` on the CLI and only need an Xcode-openable project, run:

```bash
npm run prepare:xcode
```

That command builds the AVP assets, generates the Vision Pro shell project, and copies an unsigned project to `build/visionos-xcode/`.

### Option B: Use a reachable network host

If you intentionally want the packaged app shell to load from the network, regenerate it so the final `rootURL` points to a reachable LAN or HTTPS host instead of `127.0.0.1` / `localhost`.

## Builder Patch Note

The project still keeps an automatic patch for `@webspatial/builder@1.4.0`.

Why:

- The published package looks for the simulator app bundle under:
  - `node_modules/.webspatial-builder-temp/platform-visionos/test/Build/Products/...`
- But in this workspace the actual app is produced under:
  - `node_modules/.webspatial-builder-temp/platform-visionos/project/Build/Products/...`

The patch does two things:

- Adds a fallback from the `test` path to the `project` path for simulator install
- Fixes local bundle scope handling when `scope` is `/` or `./`

Relevant files:

- `scripts/patch-webspatial-builder.mjs`
- `package.json` `postinstall`

If needed, rerun it manually:

```bash
npm run repair:builder
```

This is a packaging-chain compatibility patch for a published builder issue, not an application runtime workaround.

## Local WebSpatial SDK Workspace Note

If you also want to run the local `webspatial-sdk` repository in this workspace, install its dependencies with `pnpm`, not `npm`.

Reason:

- The SDK root workspace declares `preinstall: npx only-allow pnpm`
- `apps/test-server` depends on workspace-managed packages such as `esbuild`

Verified flow for the local SDK workspace:

```bash
cd ../webspatial-sdk
pnpm install
npm run dev
```

## Frontend Packaging Notes

Two frontend constraints are still required to avoid a blank packaged app:

1. Build output must use relative asset paths like `./assets/...`, not `/assets/...`
2. Vite must dedupe `react` and `react-dom` to avoid `Invalid hook call` from `@webspatial/react-sdk`

Relevant file:

- `vite.config.ts`
