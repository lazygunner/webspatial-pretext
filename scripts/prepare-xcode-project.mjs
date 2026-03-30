#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const xcode = require('xcode')

const cwd = process.cwd()
const builderLibRoot = path.join(
  cwd,
  'node_modules',
  '@webspatial',
  'builder',
  'dist',
  'lib',
)

const resource = require(path.join(builderLibRoot, 'resource'))
const { PWAGenerator } = require(path.join(builderLibRoot, 'pwa'))
const { XcodeManager } = require(path.join(builderLibRoot, 'xcode'))

function isNetworkUrl(value) {
  return value.startsWith('http://') || value.startsWith('https://')
}

function normalizeLocalBundleScope(manifestJson) {
  if (isNetworkUrl(manifestJson.start_url)) {
    return
  }

  const startDir = path.posix.dirname(manifestJson.start_url)
  const normalizedStartDir = startDir === '.' ? '' : `${startDir}/`

  if (manifestJson.scope === normalizedStartDir) {
    manifestJson.scope = './'
  }
}

function parseArgs(argv) {
  const options = {
    base: '.',
    project: 'dist',
    out: 'build/visionos-xcode',
    bundleId: '',
    version: '1.0',
    skipBuild: false,
    platform: 'visionos',
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]

    if (arg === '--skip-build') {
      options.skipBuild = true
      continue
    }

    if (!arg.startsWith('--')) {
      throw new Error(`Unknown argument: ${arg}`)
    }

    const key = arg.slice(2)
    const value = argv[i + 1]

    if (!value || value.startsWith('--')) {
      throw new Error(`Missing value for ${arg}`)
    }

    switch (key) {
      case 'base':
        options.base = value
        break
      case 'project':
        options.project = value
        break
      case 'out':
        options.out = value
        break
      case 'bundle-id':
        options.bundleId = value
        break
      case 'version':
        options.version = value
        break
      case 'platform':
        options.platform = value
        break
      default:
        throw new Error(`Unknown argument: ${arg}`)
    }

    i += 1
  }

  return options
}

function ensureDir(pathname) {
  fs.mkdirSync(pathname, { recursive: true })
}

function resetDir(pathname) {
  fs.rmSync(pathname, { recursive: true, force: true })
  ensureDir(pathname)
}

function toPosixRelative(from, to) {
  return path.relative(from, to).split(path.sep).join('/')
}

function collectSwiftFiles(rootDir) {
  const ignoredDirs = new Set([
    'Assets.xcassets',
    'Preview Content',
    'static-web',
  ])
  const files = []

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (ignoredDirs.has(entry.name)) {
          continue
        }
        walk(path.join(dir, entry.name))
        continue
      }

      if (entry.isFile() && entry.name.endsWith('.swift')) {
        files.push(path.join(dir, entry.name))
      }
    }
  }

  walk(rootDir)
  return files.sort()
}

function findGroupKeyByPath(project, groupPath) {
  const groups = project.hash.project.objects.PBXGroup ?? {}

  for (const [key, value] of Object.entries(groups)) {
    if (key.endsWith('_comment')) {
      continue
    }

    const currentPath = typeof value.path === 'string'
      ? value.path.replace(/^"(.*)"$/, '$1')
      : ''

    if (currentPath === groupPath) {
      return key
    }
  }

  return null
}

function ensureAllSwiftFilesInSources(projectDir) {
  const projectPath = path.join(projectDir, 'web-spatial.xcodeproj', 'project.pbxproj')
  const appRoot = path.join(projectDir, 'web-spatial')
  const project = xcode.project(projectPath)
  project.parseSync()

  const targetUuid = project.getFirstTarget().uuid
  const rootGroupKey = findGroupKeyByPath(project, 'web-spatial')

  if (!rootGroupKey) {
    throw new Error('Failed to find web-spatial root group in generated Xcode project')
  }

  for (const sourceFile of collectSwiftFiles(appRoot)) {
    const relativePath = toPosixRelative(appRoot, sourceFile)
    if (project.hasFile(relativePath)) {
      continue
    }

    project.addSourceFile(relativePath, { target: targetUuid }, rootGroupKey)
  }

  fs.writeFileSync(projectPath, project.writeSync())
}

async function main() {
  const options = parseArgs(process.argv.slice(2))

  if (!options.skipBuild) {
    execFileSync('npm', ['run', 'build:avp'], {
      cwd,
      stdio: 'inherit',
    })
  }

  resource.ResourceManager.initPlatform(options.platform)

  const manifestInfo = await PWAGenerator.generator(
    {
      base: options.base,
      bundleId: options.bundleId,
    },
    true,
  )
  normalizeLocalBundleScope(manifestInfo.json)

  const icon = await resource.ResourceManager.generateIcon(manifestInfo)

  await resource.ResourceManager.moveProjectFrom(options.project)
  await XcodeManager.parseProject(
    {
      icon,
      manifestInfo,
      teamId: '',
      version: options.version,
      buildType: 'release-testing',
      export: './build',
    },
    true,
  )

  const outputDir = path.resolve(cwd, options.out)
  resetDir(outputDir)
  fs.cpSync(resource.PROJECT_DIRECTORY, outputDir, { recursive: true })
  ensureAllSwiftFilesInSources(outputDir)

  const projectFile = path.join(outputDir, 'web-spatial.xcodeproj')
  const manifestSwift = path.join(outputDir, 'web-spatial', 'manifest.swift')

  console.log(`Prepared Xcode project: ${projectFile}`)
  console.log(`Generated manifest: ${manifestSwift}`)
  console.log(
    'Open the .xcodeproj in Xcode and set signing, team, and bundle identifier there if needed.',
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
