// Only these browser paths and explicitly registered forecast permalinks get
// the application document. A file miss is never a navigation fallback.
export const screenPaths = Object.freeze([
  '/now', '/tonight', '/week', '/wind', '/humidity', '/pressure', '/sun', '/moon',
  '/map', '/storm', '/warning', '/places', '/search', '/sources',
])

export const helpFiles = Object.freeze([
  '404.html', 'weather-help.css', 'support/index.html', 'support/copy-note.js',
  'privacy/index.html',
])

const revalidate = 'no-cache, max-age=0, must-revalidate'
const immutable = 'public, max-age=31536000, immutable'
const reserved = new Set([
  'api', 'assets', 'data', 'icons', 'fonts', 'support', 'privacy', 'static',
  'manifest', 'sw', 'worker', 'service-worker', '404', 'src', 'tools', 'kit',
])
const nonVisitor = /(?:^|[/_.-])(?:film|cinema|capture|recorder|recordings?|renders?|reels?|shots?|review|preview|private|audio|music|sound|references?|fixtures?|intermediates?|cache|debug|tests?)(?=[/_.-]|$)/i

export function forecastPath(path) {
  if (typeof path !== 'string' || path.length > 256 ||
      !/^\/[a-zA-Z0-9][a-zA-Z0-9_-]*(?:\/[a-zA-Z0-9][a-zA-Z0-9_-]*)*\/?$/.test(path) ||
      reserved.has(path.split('/')[1].toLowerCase()) || nonVisitor.test(path)) {
    throw new Error('Expected a literal visitor pathname, without parameters or file extensions')
  }
  return path.replace(/\/$/, '')
}

// The map's seven public files and the bundled typeface's licence (ASSETS.md).
// Keep this list exact: no other map source or text file ships by extension.
const visitorAssets = new Set([
  'fonts/LICENSE.txt', 'land/first.png', 'land/land.json', 'land/lines.png',
  'land/relief.png', 'land/read/coasts.png', 'land/read/mesh.png', 'land/read/tops.png',
])

// The loader takes exact paths, not directories, from a reviewed visitor export.
// The shell and help documents are handled separately by the staging step.
export function visitorFile(file) {
  if (visitorAssets.has(file)) return true
  if (typeof file !== 'string' || file.length > 512 ||
      !/^(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(file) ||
      file.includes('..') || nonVisitor.test(file)) return false
  return /^(?:index\.html|manifest\.webmanifest|(?:sw|worker|weather-worker|weather-sw|service-worker)\.(?:m?js)|robots\.txt|favicon\.(?:ico|svg|png)|apple-touch-icon\.png)$/.test(file) ||
    /^icons\/.+\.(?:png|svg|ico|webp)$/.test(file) ||
    /^fonts\/.+\.(?:woff2?|ttf|otf)$/.test(file) ||
    /^data\/.+\.(?:json|geojson|bin|dat|webp|png|avif|pbf|wasm)$/.test(file) ||
    /^assets\/.+\.(?:m?js|css|wasm|woff2?|ttf|otf|png|jpe?g|avif|webp|svg|ico|ktx2|bin|json|geojson|glb|gltf|hdr|exr)$/.test(file)
}

// A hash-shaped word by itself isn't evidence. Require either the actual
// content digest in the URL or a hashed output in the visitor bundler manifest.
export function cacheControl(file, sha256, bundlerFiles = new Set()) {
  if (file === '404.html') return 'no-store'
  if (!/^assets\/.+\.(?:m?js|css|wasm|woff2?|ttf|otf|png|jpe?g|avif|webp|svg|ktx2|glb|hdr|exr)$/.test(file) ||
      /worker|workbox|(?:^|[/_.-])sw(?:[/_.-]|$)/i.test(file)) return revalidate
  const suffix = file.match(/[.-]([a-f0-9]{12,64})\.[^.]+$/i)?.[1]
  if (suffix && /^[a-f0-9]{64}$/.test(sha256) && sha256.startsWith(suffix.toLowerCase())) return immutable
  if (bundlerFiles.has(file) && /-[A-Za-z0-9_-]{8}\.[^.]+$/.test(file)) return immutable
  return revalidate
}

// Keep this table outside the document root. An adapter can serve only a file
// returned by resolveRequest, never a filesystem path taken from a request.
export function makePolicy(files, forecastPaths) {
  const aliases = new Map([['/', 'index.html']])
  for (const path of ['/support', '/privacy', ...forecastPaths.map(forecastPath)]) {
    const file = path.slice(1) + '/index.html'
    if (!files.has(file)) throw new Error('Missing route document: ' + file)
    aliases.set(path, file)
    aliases.set(path + '/', file)
  }
  if (!files.has('index.html') || !files.has('404.html')) throw new Error('Missing site documents')
  return {
    version: 1,
    aliases: Object.fromEntries(aliases),
    files: Object.fromEntries(files),
    notFound: { status: 404, file: '404.html' },
  }
}

export function resolveRequest(policy, target, method = 'GET') {
  if (method !== 'GET' && method !== 'HEAD') {
    return { status: 405, file: null, headers: { Allow: 'GET, HEAD', 'Cache-Control': 'no-store' } }
  }
  // Match the original pathname exactly. A query cannot turn a resource into
  // a forecast page. Rewrites leave the browser's path, query and hash intact.
  const path = target.split(/[?#]/, 1)[0]
  const file = Object.hasOwn(policy.aliases, path) ? policy.aliases[path]
    : path.startsWith('/') && Object.hasOwn(policy.files, path.slice(1)) ? path.slice(1) : null
  const result = file ? { status: 200, file } : policy.notFound
  return { ...result, headers: policy.files[result.file], headOnly: method === 'HEAD' }
}

// Optional convention-based files for static hosts. No /* -> index.html
// rewrite, no global cache rule overlapping a versioned asset's rule.
export function staticDirectives(policy) {
  const rewrites = []
  const headers = []
  const addHeaders = (path, fields) => {
    headers.push(path)
    for (const [name, value] of Object.entries(fields)) headers.push('  ' + name + ': ' + value)
  }
  for (const [path, file] of Object.entries(policy.aliases)) {
    if (path !== '/') rewrites.push(path + '  /' + file + '  200')
    addHeaders(path, policy.files[file])
  }
  for (const [file, fields] of Object.entries(policy.files)) {
    if (!file.startsWith('data/')) addHeaders('/' + file, fields)
  }
  addHeaders('/data/*', { 'Cache-Control': revalidate })
  return { _redirects: rewrites.join('\n') + '\n', _headers: headers.join('\n') + '\n' }
}
