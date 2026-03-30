import fs from 'node:fs'
import path from 'node:path'

const xcrunTarget = path.resolve(
  process.cwd(),
  'node_modules/@webspatial/builder/dist/lib/xcode/xcrun.js',
)

const configTarget = path.resolve(
  process.cwd(),
  'node_modules/@webspatial/builder/dist/lib/pwa/config.js',
)

if (!fs.existsSync(xcrunTarget) || !fs.existsSync(configTarget)) {
  console.log('[patch-webspatial-builder] target not found, skipping')
  process.exit(0)
}

const xcrunSource = fs.readFileSync(xcrunTarget, 'utf8')
const xcrunMarker = 'const appFile = (0, path_1.join)(path, `Build/Products/Debug-xrsimulator/${appName}.app`);'
const scopeSource = fs.readFileSync(configTarget, 'utf8')
const scopeMarker = 'scope = (0, path_1.join)((0, utils_1.parseRouter)(manifestJson.start_url), scope);'

let patchedAnything = false

if (!xcrunSource.includes('fallbackAppFile')) {
  if (!xcrunSource.includes(xcrunMarker)) {
    console.error('[patch-webspatial-builder] expected installApp marker not found')
    process.exit(1)
  }

  const xcrunReplacement = `const defaultAppFile = (0, path_1.join)(path, \`Build/Products/Debug-xrsimulator/\${appName}.app\`);\n        const fallbackAppFile = (0, path_1.join)(resource_1.PROJECT_DIRECTORY, \`Build/Products/Debug-xrsimulator/\${appName}.app\`);\n        const appFile = fs.existsSync(defaultAppFile) ? defaultAppFile : fallbackAppFile;`
  fs.writeFileSync(xcrunTarget, xcrunSource.replace(xcrunMarker, xcrunReplacement))
  console.log('[patch-webspatial-builder] patched install path fallback')
  patchedAnything = true
}

if (!scopeSource.includes("scope === '/' || scope === './'")) {
  if (!scopeSource.includes(scopeMarker)) {
    console.error('[patch-webspatial-builder] expected local scope marker not found')
    process.exit(1)
  }

  const scopeReplacement = `if (scope === '/' || scope === './') {\n            scope = './';\n        }\n        else {\n            scope = (0, path_1.join)((0, utils_1.parseRouter)(manifestJson.start_url), scope);\n        }`
  fs.writeFileSync(configTarget, scopeSource.replace(scopeMarker, scopeReplacement))
  console.log('[patch-webspatial-builder] patched local bundle scope handling')
  patchedAnything = true
}

if (!patchedAnything) {
  console.log('[patch-webspatial-builder] already patched')
}
