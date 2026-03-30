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
