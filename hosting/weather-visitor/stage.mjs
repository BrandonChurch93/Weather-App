// Local packaging only. No build, network, repository access or deployment.
import { createHash } from 'node:crypto'
import { lstat, mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  cacheControl, forecastPath, helpFiles, makePolicy, staticDirectives, visitorFile
} from './static-policy.mjs'

const overlay = dirname(fileURLToPath(import.meta.url))
const MiB = 1024 * 1024
const maxBytes = 192 * MiB
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const json = value => JSON.stringify(value, null, 2) + '\n'
const decode = bytes => new TextDecoder('utf-8', { fatal: true }).decode(bytes)
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const hash = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)

function requireThat(condition, message) {
  if (!condition) throw new Error(message)
}

function inside(root, path) {
  const part = relative(root, path)
  return !isAbsolute(part) && part !== '..' && !part.startsWith('..' + sep)
}

function literal(file) {
  requireThat(typeof file === 'string' && file.length <= 512 &&
    file.split('/').every(part => /^[A-Za-z0-9_~-][A-Za-z0-9_.~-]*$/.test(part)),
    'Expected a literal, relative visitor file name')
  return file
}

async function bytesAt(root, file, limit) {
  const path = join(root, file)
  requireThat(inside(root, path) && await realpath(path) === path, 'No linked inputs: ' + file)
  const stat = await lstat(path)
  requireThat(stat.isFile() && stat.size > 0 && stat.size <= limit, 'Invalid file or size: ' + file)
  const bytes = await readFile(path)
  requireThat(bytes.length === stat.size, 'Input changed during staging: ' + file)
  return bytes
}

// The manifest can establish a cache fingerprint, never grant permission to copy a file.
async function viteEvidence(root, pin, approved) {
  const emitted = new Set()
  if (pin === undefined) return emitted
  requireThat(hash(pin), 'Invalid Vite manifest digest')
  const bytes = await bytesAt(root, '.vite/manifest.json', 8 * MiB)
  requireThat(digest(bytes) === pin, 'Vite manifest differs from review')
  const manifest = JSON.parse(decode(bytes))
  requireThat(record(manifest) && manifest['index.html']?.isEntry === true,
    'Expected the visitor index.html entry in the Vite manifest')
  const pending = ['index.html']
  const seen = new Set()
  while (pending.length) {
    const key = pending.pop()
    if (seen.has(key)) continue
    seen.add(key)
    requireThat(typeof key === 'string' && Object.hasOwn(manifest, key) && record(manifest[key]),
      'Missing Vite dependency')
    const chunk = manifest[key]
    const { css = [], assets = [], imports = [], dynamicImports = [] } = chunk
    requireThat([css, assets, imports, dynamicImports].every(Array.isArray), 'Malformed Vite entry')
    for (const file of [chunk.file, ...css, ...assets]) {
      requireThat(approved.has(file), 'Visitor dependency missing from reviewed files: ' + literal(file))
      emitted.add(file)
    }
    for (const dependency of [...imports, ...dynamicImports]) pending.push(dependency)
  }
  return emitted
}

// Only generated Vite shells are accepted. Keep the root document byte-for-byte;
// route copies resolve relative scripts, links and fetches from the origin root.
function routeShell(bytes, approved) {
  const html = decode(bytes)
  const head = /<head(?:\s[^>]*)?>/i
  requireThat(head.test(html) && !/<base\b/i.test(html), 'Expected a single-origin shell without a base tag')
  const origin = 'https://visitor.invalid'
  let hasEntry = false
  for (const [tag, kind] of html.matchAll(/<(script|link|img)\b[^>]*>/gi)) {
    const attr = kind.toLowerCase() === 'link' ? 'href' : 'src'
    const match = tag.match(new RegExp('\\s' + attr + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'))
    if (!match) continue
    const url = new URL(match[1] ?? match[2] ?? match[3], origin + '/')
    if (url.origin !== origin) {
      requireThat(kind.toLowerCase() !== 'script', 'Visitor entry scripts must be local')
      continue
    }
    if (url.pathname === '/' && attr === 'href') continue
    const file = literal(decodeURIComponent(url.pathname.slice(1)))
    requireThat(approved.has(file), 'Unlisted shell resource: ' + file)
    if (kind.toLowerCase() === 'script' && /\.m?js$/i.test(file)) hasEntry = true
  }
  requireThat(hasEntry, 'Missing reviewed visitor bootstrap script')
  return Buffer.from(html.replace(head, '$&\n    <base href="/">'))
}

function contactLink(kind, contacts) {
  if (contacts === undefined) return ''
  requireThat(record(contacts) && contacts.approvedForPublicUse === true,
    'Use only explicitly approved public contacts')
  const value = contacts[kind]
  requireThat(typeof value === 'string' && value.length <= 320 && !/[\s<>"'\\?#]/.test(value),
    'Expected one public contact for ' + kind)
  const mail = /^mailto:[a-z0-9_+.-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)
  const url = new URL(value)
  requireThat(mail || (url.protocol === 'https:' && url.hostname.includes('.') &&
    !url.username && !url.password && !url.port), 'Expected a mailto address or public HTTPS page')
  const label = kind === 'support' ? 'Contact Weather support' : 'Ask a privacy question'
  return '<a rel="noreferrer" href="' + url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;') +
    '">' + label + '</a>'
}

function withContact(file, bytes, contacts) {
  if (file !== 'support/index.html' && file !== 'privacy/index.html') return bytes
  const kind = file.split('/')[0]
  const parts = decode(bytes).split('<!-- weather:' + kind + '-contact -->')
  requireThat(parts.length === 2, 'Expected exactly one contact marker in ' + file)
  return Buffer.from(parts.join(contactLink(kind, contacts)))
}

async function stage(mode, exportPath, reviewPath, outputPath) {
  const [root, reviewDir, parent, project] = await Promise.all([
    realpath(exportPath), realpath(dirname(resolve(reviewPath))),
    realpath(dirname(resolve(outputPath))), realpath(join(overlay, '..', '..'))
  ])
  const output = join(parent, basename(resolve(outputPath)))
  requireThat(!inside(root, output) && !inside(project, output),
    'Choose a new output directory outside the export and checkout')
  requireThat(!inside(root, reviewDir) && !inside(project, reviewDir),
    'Keep the private review file outside the export and checkout')
  const review = JSON.parse(decode(await bytesAt(reviewDir, basename(resolve(reviewPath)), 4 * MiB)))
  requireThat(record(review) && review.version === 1 && review.reviewedPostFixVisitor === true &&
    typeof review.sourceRevision === 'string' && /^[a-f0-9]{40}$/.test(review.sourceRevision),
    'Expected a reviewed post-fix visitor export and full source revision')
  requireThat(Array.isArray(review.files) && review.files.length > 0 && review.files.length <= 4096,
    'Provide an explicit list of reviewed files')
  const help = new Set(helpFiles)
  const approved = new Map()
  for (const item of review.files) {
    requireThat(record(item) && hash(item.sha256), 'Missing reviewed file digest')
    const file = literal(item.path)
    requireThat(visitorFile(file) && !help.has(file) && !approved.has(file) &&
      (file === 'index.html' || !/\.html?$/i.test(file)), 'Disallowed or repeated visitor file: ' + file)
    approved.set(file, item.sha256)
  }
  requireThat(approved.has('index.html') && approved.has('manifest.webmanifest'),
    'Review both the visitor shell and its install manifest')
  requireThat(Array.isArray(review.forecastPaths) && review.forecastPaths.length <= 512,
    'List the exact forecast permalinks, or use [] for a root-only router')
  const paths = review.forecastPaths.map(path => {
    requireThat(typeof path === 'string' && path.startsWith('/'), 'Expected a forecast path')
    const canonical = forecastPath(path)
    requireThat(typeof canonical === 'string' && canonical !== '/' &&
      (canonical === path || canonical + '/' === path), 'Invalid forecast permalink')
    literal(canonical.slice(1))
    return canonical
  }).sort()
  requireThat(new Set(paths).size === paths.length, 'Repeated forecast permalink')
  const evidence = await viteEvidence(root, review.viteManifestSha256, approved)
  const payload = new Map()
  const headers = new Map()
  const inventory = []
  const used = new Set()
  let totalBytes = 0
  function add(file, bytes) {
    const key = literal(file).toLowerCase()
    requireThat(!used.has(key), 'Overlapping output: ' + file)
    used.add(key)
    totalBytes += bytes.length
    requireThat(totalBytes <= maxBytes, 'Visitor package exceeds 192 MiB')
    const sha256 = digest(bytes)
    const control = cacheControl(file, sha256, evidence)
    requireThat(typeof control === 'string' && control.length > 0, 'Missing cache policy: ' + file)
    headers.set(file, {
      'Cache-Control': control,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff'
    })
    payload.set(file, bytes)
    inventory.push({ path: file, bytes: bytes.length, sha256 })
  }
  for (const file of [...approved.keys()].sort()) {
    const bytes = await bytesAt(root, file, maxBytes - totalBytes)
    requireThat(digest(bytes) === approved.get(file), 'Visitor file differs from review: ' + file)
    add(file, bytes)
  }
  const shell = routeShell(payload.get('index.html'), approved)
  for (const path of paths) add(path.slice(1) + '/index.html', shell)
  for (const file of [...help].sort()) {
    const bytes = await bytesAt(overlay, literal(file), 2 * MiB)
    add(file, withContact(file, bytes, review.publicContacts))
  }

  const policy = makePolicy(headers, paths)
  const rules = staticDirectives(policy)
  const host = {
    'policy.json': json(policy),
    _headers: rules._headers ?? rules.headers,
    _redirects: rules._redirects ?? rules.redirects
  }
  const hostHashes = {}
  for (const [name, value] of Object.entries(host)) {
    requireThat(typeof value === 'string' && value.trim(), 'Missing hosting rules: ' + name)
    hostHashes[name] = digest(value)
  }
  const content = {
    version: 1, sourceRevision: review.sourceRevision, forecastPaths: paths,
    viteManifestSha256: review.viteManifestSha256 ?? null, totalBytes, files: inventory, hostHashes
  }
  // A changed byte, link, permalink or host rule invalidates the previous review.
  const packageSha256 = digest(json(content))
  if (mode === 'release') {
    const audit = review.privacyReview
    requireThat(review.publicContacts !== undefined && record(audit) &&
      audit.packageSha256 === packageSha256 && audit.requestsAndStorage === true &&
      audit.providersAndRetention === true && audit.noticeAndContacts === true,
      'Release requires approved contacts and a privacy review of this exact draft')
  }
  const receipt = { ...content, mode, packageSha256, privacyAttestationSupplied: mode === 'release' }

  // Reserve a fresh directory. An interrupted write cannot present a partial public tree.
  await mkdir(output, { mode: 0o700 })
  const config = join(output, 'host')
  const pending = join(output, '.pending')
  await mkdir(config, { mode: 0o700 })
  await mkdir(pending)
  for (const [file, value] of Object.entries({ ...host, 'receipt.json': json(receipt) })) {
    await writeFile(join(config, file), value, { flag: 'wx', mode: 0o600 })
  }
  for (const [file, bytes] of payload) {
    const target = join(pending, file)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, bytes, { flag: 'wx' })
  }
  const folder = mode === 'release' ? 'public' : 'draft'
  await rename(pending, join(output, folder))
  console.log(json({ folder, packageSha256, files: payload.size, totalBytes, published: false }).trim())
}

const args = process.argv.slice(2)
if (args.length !== 4 || !['draft', 'release'].includes(args[0])) {
  console.error('Usage: node stage.mjs <draft|release> <visitor-export> <private-review.json> <new-output>')
  process.exitCode = 2
} else {
  try {
    await stage(...args)
  } catch (error) {
    console.error('Weather visitor staging stopped:', error.message)
    process.exitCode = 1
  }
}
