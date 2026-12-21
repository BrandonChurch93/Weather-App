// Only stage the visitor build next to this script. Never infer it from cwd,
// a previous export, the git common directory, or an unrelated worktree.
import { createHash } from 'node:crypto'
import { copyFileSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../', import.meta.url))
const [source, target, mode = 'public'] = process.argv.slice(2)
assert(source && target && isAbsolute(source) && isAbsolute(target),
  'Usage: node tools/stage-visitor.mjs /absolute/worktree/dist /absolute/new-directory [public|private]')
assert(['public', 'private'].includes(mode), 'Unknown release mode')
const dist = resolve(root, mode === 'public' ? 'dist' : 'dist-private')
assert.equal(realpathSync(source), dist, 'Release must come from this worktree, not a previous export')
assert(!resolve(target).startsWith(dist + '/') && resolve(target) !== dist, 'Stage outside the build')
const required = ['index.html', 'manifest.webmanifest', 'sw.js', 'assets', 'fonts', 'icons', 'land']
const forbidden = /(?:^|[\/._-])(?:film|recorder|recorded|private|receipts?|pending|capture|proof|review|studio|secrets?)(?:[\/._-]|$)/i
const digest = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
function inspect(base) {
  const html = readFileSync(join(base, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  assert(!/<base\b/i.test(html), 'Unexpected URL base')
  const scripts = [...html.matchAll(/<script\b([^>]*)>/gi)].map(([,attrs]) => attrs)
    .filter(attrs => /\ssrc\s*=/i.test(attrs))
  assert.equal(scripts.length, 1, 'Expected exactly one external script')
  assert(/\stype\s*=\s*["']module["']/i.test(scripts[0]), 'Not a module entry')
  const src = scripts[0].match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1]
  assert(src && /^\.\/assets\/index-[A-Za-z0-9_-]+\.js$/.test(src), 'Invalid visitor module path')
  assert(!src.includes('CluVU9Sq'), 'Refusing known legacy Denver-first runtime')
  const entry = join(base, src)
  assert.equal(realpathSync(entry), entry, 'Entry is a symlink')
  const bundle = readFileSync(entry, 'utf8')
  for (const marker of ['weather.location.v1', 'Choose a location', 'Forecast']) {
    assert(bundle.includes(marker), 'Missing visitor runtime marker: ' + marker)
  }
  return { src, sha256: digest(entry), html: digest(join(base, 'index.html')) }
}
const before = inspect(dist)
const files = []
function collect(name) {
  assert(!forbidden.test(name) && !name.split('/').some(part => part.startsWith('.')),
    'Non-visitor content: ' + name)
  const file = join(dist, name)
  const stat = lstatSync(file)
  if (stat.isDirectory()) {
    for (const leaf of readdirSync(file).sort()) collect(name + '/' + leaf)
    return
  }
  assert(stat.isFile() && stat.size > 0, 'Not a regular visitor file: ' + name)
  assert(required.includes(name) || /\.(?:js|css|png|svg|webp|avif|woff2?|otf|ttf|bin|gz|json|br|ico|jpe?g|txt)$/i.test(name),
    'Unexpected file type: ' + name)
  if (/^assets\/index-.*\.js$/.test(name)) assert.equal('./' + name, before.src, 'Mixed builds')
  if (mode === 'private' && /\.(?:js|html)$/i.test(name)) {
    assert(!/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(readFileSync(file, 'utf8')),
      'Private release contains a durable store: ' + name)
  }
  files.push(name)
}
for (const name of required) collect(name)
assert(files.includes(before.src.slice(2)), 'Entry outside visitor allowlist')
const icons = JSON.parse(readFileSync(join(dist, 'manifest.webmanifest'), 'utf8')).icons
assert(icons?.length && icons.every(icon => files.includes(icon.src.replace(/^\.\//,''))), 'Missing PWA icon')
mkdirSync(target) // Deliberately refuse an existing or partially-staged release.
for (const name of files) {
  const out = join(target, name)
  mkdirSync(dirname(out), { recursive: true })
  copyFileSync(join(dist, name), out)
  assert.equal(digest(out), digest(join(dist, name)), 'Copy mismatch: ' + name)
}
assert.deepEqual(inspect(target), before, 'Entry changed while staging')
console.log(JSON.stringify({ mode, dist, target, files: files.length, ...before }))
