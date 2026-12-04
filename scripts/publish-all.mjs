import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const PACKAGES_DIR = 'packages'
const isWindows = process.platform === 'win32'
const npm = isWindows ? 'npm.cmd' : 'npm'
const dryRun = process.argv.includes('--dry-run')

function run(args, options = {}) {
  // With stdio 'inherit' the output goes straight to the terminal and execFileSync returns null.
  return execFileSync(npm, args, { encoding: 'utf8', stdio: 'pipe', shell: isWindows, ...options })?.trim() ?? ''
}

function publishedVersion(name) {
  try {
    return run(['view', name, 'version'])
  } catch {
    return null
  }
}

const packages = readdirSync(PACKAGES_DIR, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && existsSync(join(PACKAGES_DIR, entry.name, 'package.json')))
  .map(entry => {
    const dir = join(PACKAGES_DIR, entry.name)
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    return { dir, manifest, name: manifest.name, version: manifest.version }
  })
  .filter(pkg => !pkg.manifest.private)

const names = new Set(packages.map(pkg => pkg.name))
const ordered = []
const seen = new Set()

function visit(pkg, trail = []) {
  if (seen.has(pkg.name)) return
  if (trail.includes(pkg.name)) throw new Error(`Circular dependency: ${[...trail, pkg.name].join(' -> ')}`)
  const deps = { ...pkg.manifest.dependencies, ...pkg.manifest.peerDependencies }
  for (const dep of Object.keys(deps)) {
    if (names.has(dep)) visit(packages.find(p => p.name === dep), [...trail, pkg.name])
  }
  seen.add(pkg.name)
  ordered.push(pkg)
}

packages.forEach(pkg => visit(pkg))

const outdated = []
for (const pkg of ordered) {
  const remote = publishedVersion(pkg.name)
  if (remote === pkg.version) {
    console.log(`= ${pkg.name}@${pkg.version} already published`)
  } else {
    outdated.push(pkg)
    console.log(`+ ${pkg.name} ${remote ?? 'never published'} -> ${pkg.version}`)
  }
}

if (!outdated.length) {
  console.log('\nNothing to publish.')
  process.exit(0)
}

if (dryRun) {
  console.log(`\nDry run: ${outdated.length} package(s) would be published.`)
  process.exit(0)
}

for (const pkg of outdated) {
  console.log(`\n--- ${pkg.name}@${pkg.version} ---`)
  run(['run', 'build', '--workspace', pkg.dir], { stdio: 'inherit' })
  run(['publish', '--workspace', pkg.dir, '--access', 'public'], { stdio: 'inherit' })
}

console.log(`\nPublished ${outdated.length} package(s).`)
