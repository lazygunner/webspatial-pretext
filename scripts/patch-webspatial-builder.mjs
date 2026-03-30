import fs from 'node:fs'
import path from 'node:path'

const target = path.resolve(
  process.cwd(),
  'node_modules/@webspatial/builder/dist/lib/xcode/xcrun.js',
)

if (!fs.existsSync(target)) {
  console.log('[patch-webspatial-builder] target not found, skipping')
  process.exit(0)
}

const source = fs.readFileSync(target, 'utf8')
const marker = 'const appFile = (0, path_1.join)(path, `Build/Products/Debug-xrsimulator/${appName}.app`);'

if (source.includes('fallbackAppFile')) {
  console.log('[patch-webspatial-builder] already patched')
  process.exit(0)
}

if (!source.includes(marker)) {
  console.error('[patch-webspatial-builder] expected installApp marker not found')
  process.exit(1)
}

const replacement = `const defaultAppFile = (0, path_1.join)(path, \`Build/Products/Debug-xrsimulator/\${appName}.app\`);\n        const fallbackAppFile = (0, path_1.join)(resource_1.PROJECT_DIRECTORY, \`Build/Products/Debug-xrsimulator/\${appName}.app\`);\n        const appFile = fs.existsSync(defaultAppFile) ? defaultAppFile : fallbackAppFile;`

fs.writeFileSync(target, source.replace(marker, replacement))
console.log('[patch-webspatial-builder] patched install path fallback')
