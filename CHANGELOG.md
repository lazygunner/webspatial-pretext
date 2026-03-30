# Changelog

## 0.1.0

- Scaffolded a Vite + React + TypeScript WebSpatial project.
- Added a volume-scene manifest for Vision Pro.
- Integrated Pretext-based text layout around a movable obstacle.
- Wired the project to use `Speedy.usdz` and `textcontent.md`.
- Added an automatic `@webspatial/builder` patch for the simulator install-path mismatch.
- Switched packaged builds to relative asset URLs for app-bundle loading.
- Added React dedupe in Vite to avoid `Invalid hook call` with `@webspatial/react-sdk`.
- Added a postmortem document for the blank simulator app issue.
- Verified `npm install`, `npm run typecheck`, `npm run build`, `npm run build:avp`, and `npx webspatial-builder run`.
