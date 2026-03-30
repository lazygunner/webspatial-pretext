# Setup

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
- Xcode + visionOS Simulator if you want to run the packaged app shell

## Install

```bash
npm install
```

## Development

Desktop web target:

```bash
npm run dev
```

AVP-targeted web build target:

```bash
npm run dev:avp
```

## Packaging for visionOS Simulator

1. Start the AVP dev server with `npm run dev:avp`.
2. Copy the AVP base URL printed by Vite.
3. Run:

```bash
npx webspatial-builder run --base=<XR_DEV_SERVER>
```

This simulator flow can use `http://localhost:5175/...` or `http://127.0.0.1:5175/...` because the app shell and the dev server are both running on the same Mac.

## Packaging for Vision Pro Device

Do not reuse the simulator loopback URL on a real device.

If the startup log shows a line like:

```text
WebSpatial App Started -------- rootURL: http://127.0.0.1:5175/
```

the packaged app will try to connect back to the Vision Pro itself and the first load will fail with `NSURLErrorDomain -1004`.

Use one of these options instead:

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

If you do not want to provide `teamId` on the CLI and only need an Xcode-openable project, run:

```bash
npm run prepare:xcode
```

That command builds the AVP web assets, generates the Vision Pro shell project, and copies an unsigned project to `build/visionos-xcode/`.

### Option B: Use a reachable network host

If you intentionally want the packaged app shell to load from the network, regenerate it so the resolved `rootURL` points to a reachable LAN or HTTPS host instead of `127.0.0.1` or `localhost`.

The app's `Info.plist` already allows non-HTTPS loads, but loopback still fails on-device because it resolves to the Vision Pro itself.

## Builder Patch Note

This project applies an automatic postinstall patch to `@webspatial/builder`.

Why:

- the published builder currently looks for the simulator app bundle under:
  - `node_modules/.webspatial-builder-temp/platform-visionos/test/Build/Products/...`
- in this workspace, the actual `.app` was produced under:
  - `node_modules/.webspatial-builder-temp/platform-visionos/project/Build/Products/...`

The patch adds a fallback from the `test` path to the `project` path.

Relevant files:

- `scripts/patch-webspatial-builder.mjs`
- `package.json` `postinstall`

You can rerun the patch manually with:

```bash
npm run repair:builder
```

## Dependency Note

The public quick-start docs mention `@webspatial/vite-plugin`, but `@webspatial/vite-plugin@^1.4.0` was not resolvable from npm during setup in this workspace.

This scaffold therefore uses a simpler integration path:

- `@vitejs/plugin-react`
- `vite-plugin-html`
- `jsxImportSource: "@webspatial/react-sdk"`
- XR-aware HTML class injection in `index.html`
- Vite `resolve.dedupe` for `react` and `react-dom`
- relative build asset paths for packaged bundle loading

If WebSpatial later publishes a stable Vite plugin version, it can be added back without changing the app structure.

## Local WebSpatial SDK Workspace Note

If you also want to run the local `webspatial-sdk` repository in this workspace, install its dependencies with `pnpm`, not `npm`.

Reason:

- the root workspace declares `preinstall: npx only-allow pnpm`
- `apps/test-server` depends on workspace-managed packages such as `esbuild`

Verified flow for the local SDK workspace:

```bash
cd ../webspatial-sdk
pnpm install
npm run dev
```

## Frontend Packaging Notes

Two frontend details were necessary to avoid blank content in the packaged app:

1. build output must use relative URLs like `./assets/...`, not `/assets/...`
2. Vite must dedupe `react` and `react-dom` to avoid `Invalid hook call` from `@webspatial/react-sdk`

Relevant file:

- `vite.config.ts`

Related issue writeup:

- `docs/BLANK_SIMULATOR_APP_POSTMORTEM.md`
