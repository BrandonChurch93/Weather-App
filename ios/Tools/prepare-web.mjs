// Prepare from a reviewed visitor export, never a checkout or a review page.
// Xcode's sandboxed install phase needs only Node, this file and ios/Bundle.
import { createHash } from 'node:crypto'
import {
  lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync,
  rmSync, writeFileSync,
} from 'node:fs'
import { dirname, isAbsolute, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const tool = fileURLToPath(import.meta.url)
const ios = dirname(dirname(tool))
const bundle = join(ios, 'Bundle')
const prepared = join(bundle, 'Prepared')
const catalog = 'WeatherCatalog.json'
const receipt = 'Receipt.json'
const maxBytes = 128 * 1024 * 1024
const mime = new Map(Object.entries({
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/geo+json',
  '.topojson': 'application/json', '.bin': 'application/octet-stream',
  '.dat': 'application/octet-stream', '.f32': 'application/octet-stream',
  '.u8': 'application/octet-stream', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.ktx2': 'image/ktx2',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
}))
const excluded = /(?:^|[\/._ -])(?:films?|film[a-z]*scene|trailer|movies?|videos?|music|audio|sound|tracks?|stems?|street|prompts?|showcase|captures?|recordings?|recorded|recorder|renders?|previews?|reviews?|proofs?|reels?|references?|refs?|stills?|screenshots?|intermediates?|cache[sd]?|fixtures?|snapshots?|tests?|spec|mocks?|debug|dev|devtools|tools?|benchmarks?|scripts?|docs?|private|secrets?|kit|node_modules|coverage|src|package(?:-lock)?|tsconfig|vite\.config|vercel|sw|service-worker)(?=[\/._ -]|$)/i
const local = "'self' weather-local://app"
// Only data requests may leave WebKit's local origin. No remote script or style.
const feeds = [
  'https://api.weather.gov', 'https://services.swpc.noaa.gov',
  'https://www.nhc.noaa.gov', 'https://api.tidesandcurrents.noaa.gov',
  'https://raw.githubusercontent.com/BrandonChurch93/Weather-App-Data/',
  'https://brandonchurch93.github.io/Weather-App-Data/',
]

function check(ok, reason) {
  if (!ok) throw new Error(reason)
}
const sha = (input, encoding = 'hex') => createHash('sha256').update(input).digest(encoding)
const json = object => Buffer.from(JSON.stringify(object) + '\n')
const ext = name => posix.extname(name).toLowerCase()
const javascript = name => mime.get(ext(name)) === 'text/javascript'

function directory(path, create = false) {
  if (create && !lstatSync(path, { throwIfNoEntry: false })) mkdirSync(path)
  check(lstatSync(path, { throwIfNoEntry: false })?.isDirectory(), 'Expected a directory, not a link: ' + path)
}

// Visitor 84fddabb: the entry imports this reduced settings object (not film
// footage or source config). Re-review both path and bytes on any change.
const reviewedSettings = 'assets/showcase-B7fJJEgs.js'
const reviewedSettingsSHA = '09a9273c046c6b71bcd47de89c539baa137d67fc37a9eeeca8a356fe30ab869e'

function typeFor(name) {
  const type = name === 'fonts/LICENSE.txt' ? 'text/plain' : mime.get(ext(name))
  check(name.length < 512 && name.split('/').every(part =>
    /^[a-zA-Z0-9_@-][a-zA-Z0-9_@.+ -]*$/.test(part) && !/[. ]$/.test(part)),
  'Unsafe asset path: ' + name)
  check(type && (!excluded.test(name) || name === reviewedSettings) && name.toLowerCase() !== catalog.toLowerCase() &&
    name.toLowerCase() !== receipt.toLowerCase(), 'Not a visitor asset: ' + name)
  check(type !== 'text/html' || name === 'index.html', 'Unexpected document: ' + name)
  check(!javascript(name) || name.startsWith('assets/'), 'Expected a built Vite module: ' + name)
  return type
}

// Never follow a symlink, including one part way down an otherwise valid path.
function readInside(root, name, optional = false) {
  let path = root
  const parts = name.split('/')
  for (const [i, part] of parts.entries()) {
    path = join(path, part)
    const stat = lstatSync(path, { throwIfNoEntry: false })
    if (!stat && optional) return
    check(stat, 'Missing ' + name + ' in ' + root)
    if (i !== parts.length - 1) check(stat.isDirectory(), 'Invalid asset directory: ' + name)
    else check(stat.isFile() && stat.size > 0 && stat.size <= maxBytes, 'Invalid file: ' + name)
  }
  const data = readFileSync(path)
  if (name === reviewedSettings) check(sha(data) === reviewedSettingsSHA, 'Unreviewed visitor settings')
  return data
}

function resource(value, owner) {
  check(typeof value === 'string' && value.trim() === value && value &&
    !/^(?:[a-z][\w+.-]*:|\/\/)/i.test(value) && !/[\\\x00-\x1f]/.test(value),
  'Non-local resource in ' + owner + ': ' + value)
  const path = value.split(/[?#]/, 1)[0]
  check(path && !/%(?:2e|2f|5c|00)/i.test(path), 'Invalid URL in ' + owner)
  const name = posix.join(path.startsWith('/') ? '.' : posix.dirname(owner),
    decodeURIComponent(path.replace(/^\//, '')))
  typeFor(name)
  return name
}

function policy(hashes) {
  return [
    "default-src 'none'", "base-uri 'none'", "form-action 'none'", "object-src 'none'",
    "frame-src 'none'", "media-src 'none'", 'script-src ' + [local, ...hashes].join(' '),
    "style-src " + local + " 'unsafe-inline'", 'font-src ' + local + ' data:',
    'img-src ' + local + ' data: blob:', 'worker-src ' + local,
    'connect-src ' + local + ' ' + feeds.join(' '),
  ].join('; ')
}

// The input is the project's production Vite shell, not arbitrary user HTML.
// Keep the loader and app mount intact. Native launch and installation replace
// the site's manifest, service worker and browser-only resource hints.
function nativeShell(source, add, inspect) {
  const hashes = new Set()
  const attr = (tag, key) => new RegExp('\\s' + key +
    '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(tag)?.slice(1).find(x => x !== undefined)
  let html = source.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '')
  check(/<head\s*>/i.test(html) && /<body\b/i.test(html) &&
    !/<(?:base|iframe|object|embed|audio|video|source|form)\b|\son[a-z]+\s*=|\bsrcset\s*=/i.test(html),
  'Expected the visitor HTML shell without embedded content or event handlers')
  check(!/<meta\b[^>]*http-equiv\s*=\s*["']?(?:refresh|content-security-policy)/i.test(html),
    'Review the existing redirect or CSP before packaging')
  let entries = 0
  html = html.replace(/<link\b[^>]*>/gi, tag => {
    const rel = (attr(tag, 'rel') || '').toLowerCase()
    if (['manifest', 'preconnect', 'dns-prefetch', 'prefetch', 'canonical'].includes(rel)) return ''
    check(['stylesheet', 'modulepreload', 'preload', 'icon', 'shortcut icon', 'apple-touch-icon'].includes(rel),
      'Unrecognized link relation: ' + rel)
    const href = attr(tag, 'href')
    if (rel === 'modulepreload') check(javascript(resource(href, 'index.html')), 'Bad module preload')
    add(href, 'index.html')
    return tag
  })
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
  check(scripts.length === (html.match(/<script\b/gi) || []).length, 'Malformed script tag')
  for (const [, attributes, body] of scripts) {
    const src = attr(attributes, 'src')
    const kind = (attr(attributes, 'type') || 'text/javascript').toLowerCase()
    check(['module', 'text/javascript', 'application/javascript'].includes(kind), 'Unsupported script type: ' + kind)
    if (src !== undefined) {
      check(kind === 'module' && !body.trim() && javascript(resource(src, 'index.html')),
        'Expected an external local ES module')
      add(src, 'index.html')
      entries++
    } else if (body.trim()) {
      inspect(body, 'index.html')
      hashes.add("'sha256-" + sha(body, 'base64') + "'")
    }
  }
  check(entries > 0, 'No production visitor module found')
  for (const [img] of html.matchAll(/<img\b[^>]*>/gi)) add(attr(img, 'src'), 'index.html')
  for (const [, css] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)) styles(css, 'index.html', add)
  return html.replace(/<head\s*>/i, '<head>\n<meta http-equiv="Content-Security-Policy" content="' +
    policy(hashes) + '">\n<meta name="referrer" content="no-referrer">')
}

function styles(css, owner, add) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [, url] of clean.matchAll(/@import\s*["']([^"']+)["']/gi)) add(url, owner)
  for (const [, , url] of clean.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/gi)) {
    if (!url.startsWith('#')) add(url.trim(), owner)
  }
}

async function collect(root, extra) {
  directory(root)
  // Parse imports rather than executing the exported app. This dependency is
  // already needed for web development and is never loaded by Xcode.
  const { parseSync, Visitor } = await import('rolldown/utils')
  const files = new Map()
  const queue = []
  let bytes = 0
  function add(value, owner, optional = false) {
    if (/^data:(?:image|font)\//i.test(value)) return
    const name = resource(value, owner)
    if (files.has(name)) return
    const data = readInside(root, name, optional)
    if (!data) return
    bytes += data.length
    check(bytes <= maxBytes, 'Visitor payload exceeds the iOS packaging limit')
    files.set(name, data)
    queue.push(name)
  }
  function inspect(code, owner) {
    const parsed = parseSync(owner, code, { lang: 'js' })
    check(!parsed.errors.length, 'Could not parse ' + owner)
    const source = node => code.slice(node.start, node.end)
    const literal = node => node?.type === 'Literal' ? node.value :
      node?.type === 'TemplateLiteral' && !node.expressions.length ? node.quasis[0].value.cooked : null
    function dependency(node) {
      const path = literal(node.source)
      check(typeof path === 'string' && /^(?:\.{1,2}\/|\/)/.test(path) &&
        javascript(resource(path, owner)), 'Expected a literal local module import in ' + owner)
      add(path, owner)
    }
    function asset(node) {
      const value = literal(node)
      if (typeof value !== 'string') return
      const s = value.split(/[?#]/, 1)[0]
      // Vite glob keys may identify source files outside the export, not
      // runtime assets. Only infer hints that resolve within the export.
      const base = s.startsWith('.') ? owner : 'index.html'
      if (/^(?:\/(?!\/)|\.{1,2}\/|(?:assets|fonts|icons|data|maps|textures)\/)[\w@+./ -]+$/.test(s) &&
          !posix.join(posix.dirname(base), s).startsWith('../') &&
          mime.has(ext(s)) && !javascript(s) && ext(s) !== '.html' && !excluded.test(s)) {
        add(s, base, true)
      }
    }
    const fallbacks = new WeakSet()
    new Visitor({
      ImportDeclaration: dependency, ImportExpression: dependency, ExportAllDeclaration: dependency,
      ExportNamedDeclaration(node) { if (node.source) dependency(node) },
      ConditionalExpression(node) {
        // Vite's preload resolver names no additional asset; follow imports instead.
        const arg = node.alternate.arguments?.[0]
        if (arg?.type === 'Identifier' && source(node.test) === 'import.meta.resolve' &&
            source(node.consequent) === 'new URL(import.meta.resolve(' + arg.name + '))') {
          fallbacks.add(node.alternate)
        }
      },
      NewExpression(node) {
        if (node.callee.name !== 'URL' || !node.arguments[1] ||
            source(node.arguments[1]) !== 'import.meta.url' || fallbacks.has(node)) return
        const path = literal(node.arguments[0])
        check(typeof path === 'string', 'Resolve computed module URL in ' + owner + ' before packaging')
        add(path, owner)
      },
      Literal: asset, TemplateLiteral: asset,
    }).visit(parsed.program)
  }

  add('/index.html', 'index.html')
  // The map resolves texture names at runtime through the land manifest.
  // Do not copy the directory wholesale or follow arbitrary manifest paths.
  for (const name of ['land.json', 'first.png', 'lines.png', 'relief.png',
    'read/coasts.png', 'read/mesh.png', 'read/tops.png']) add('/land/' + name, 'index.html')
  add('/fonts/LICENSE.txt', 'index.html')
  for (const path of extra) {
    check(/^(?:data|maps|textures|fonts|icons)\/[\w@+./ -]+$/.test(path) && !path.includes('..') &&
      /^(?:image|font)\/|^application\/(?:json|geo\+json|octet-stream)$/.test(typeFor(path)),
    'Only named runtime data, images and fonts can be added: ' + path)
    add('/' + path, 'index.html')
  }
  for (const name of queue) {
    if (!javascript(name) && !['.html', '.css', '.svg'].includes(ext(name))) continue
    const source = new TextDecoder('utf-8', { fatal: true }).decode(files.get(name))
    check(!/data:(?:audio|video)\/|sourceMappingURL\s*=\s*data:|\/@vite\/client|\/@react-refresh/i.test(source),
      'Embedded media, source map or development client in ' + name)
    if (name === 'index.html') files.set(name, Buffer.from(nativeShell(source, add, inspect)))
    else if (javascript(name)) inspect(source, name)
    else if (ext(name) === '.css') styles(source, name, add)
    else check(!/<(?:script|foreignObject)\b|\son[a-z]+\s*=/i.test(source), 'Active SVG: ' + name)
  }
  return files
}

// The Swift scheme handler consumes only the version, byte counts and MIME
// values. The separate, deterministic receipt detects stale or mixed exports.
function describe(files) {
  check(files.get('index.html')?.includes('http-equiv="Content-Security-Policy"') &&
    [...files.keys()].some(javascript), 'Visitor entry or local module missing')
  const records = Object.create(null)
  const hashes = Object.create(null)
  const spellings = new Map()
  let bytes = 0
  for (const name of [...files.keys()].sort()) {
    for (let path = name; path !== '.'; path = posix.dirname(path)) {
      const key = path.toLowerCase()
      check(!spellings.has(key) || spellings.get(key) === path, 'Case collision: ' + name)
      spellings.set(key, path)
    }
    const data = files.get(name)
    bytes += data.length
    check(bytes <= maxBytes, 'Visitor payload exceeds the iOS packaging limit')
    records[name] = { bytes: data.length, mime: typeFor(name) }
    hashes[name] = sha(data)
  }
  const index = json({ version: 1, files: records })
  const proof = json({ version: 1, kind: 'weather-visitor', toolSHA256: sha(readFileSync(tool)),
    catalogSHA256: sha(index), files: files.size, bytes, sha256: hashes })
  return { index, proof, bytes }
}

function validated(base) {
  directory(base)
  const web = join(base, 'Web')
  directory(web)
  const files = new Map()
  let bytes = 0
  // Sandbox grants individual inputs, not directory enumeration. Never
  // install unlisted files. Recompute both catalog and receipt before writing.
  const manifest = readInside(web, catalog)
  for (const name of Object.keys(JSON.parse(manifest).files)) {
    typeFor(name)
    const data = readInside(web, name)
    bytes += data.length
    check(bytes <= maxBytes, 'Prepared package is too large')
    files.set(name, data)
  }
  const { index, proof, bytes: size } = describe(files)
  check(manifest.equals(index) && readInside(base, receipt).equals(proof),
    'Visitor bundle or packaging tool changed. Run prepare again from a fresh visitor export.')
  return { files, index, bytes: size }
}

function writeWeb(web, files, index) {
  mkdirSync(web)
  for (const [name, data] of files) {
    const path = join(web, name)
    if (dirname(path) !== web) mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, data, { flag: 'wx' })
  }
  // Write the catalog last: an interrupted copy must never look complete.
  writeFileSync(join(web, catalog), index, { flag: 'wx' })
}

async function prepare(input, extra) {
  const root = resolve(input)
  check(root !== dirname(ios) && !root.startsWith(bundle + '/'), 'Use a separate production visitor export')
  const files = await collect(root, extra)
  const { index, proof, bytes } = describe(files)
  directory(bundle)
  directory(prepared, true)
  const stage = mkdtempSync(join(prepared, '.stage-'))
  try {
    writeWeb(join(stage, 'Web'), files, index)
    writeFileSync(join(stage, receipt), proof, { flag: 'wx' })
    // Xcode's script sandbox does not infer all descendants of Bundle.
    // Declare the exact catalog and inputs, including directories we stat.
    const inputs = new Set([catalog])
    for (const name of files.keys()) {
      for (let part = name; part !== '.'; part = posix.dirname(part)) inputs.add(part)
    }
    const list = [...inputs].sort().map(part => '$(SRCROOT)/Bundle/Prepared/Web/' + part + '\n').join('')
    writeFileSync(join(stage, 'Inputs.xcfilelist'), list, { flag: 'wx' })
    const outputs = list.replaceAll('$(SRCROOT)/Bundle/Prepared/', '$(TARGET_BUILD_DIR)/$(UNLOCALIZED_RESOURCES_FOLDER_PATH)/')
    writeFileSync(join(stage, 'Outputs.xcfilelist'), outputs, { flag: 'wx' })
    validated(stage)
    const web = join(prepared, 'Web')
    const previous = join(stage, 'previous')
    const hadWeb = !!lstatSync(web, { throwIfNoEntry: false })
    if (hadWeb) {
      directory(web)
      renameSync(web, previous)
    }
    try {
      renameSync(join(stage, 'Web'), web)
      renameSync(join(stage, 'Inputs.xcfilelist'), join(prepared, 'Inputs.xcfilelist'))
      renameSync(join(stage, 'Outputs.xcfilelist'), join(prepared, 'Outputs.xcfilelist'))
      renameSync(join(stage, receipt), join(prepared, receipt))
    } catch (error) {
      if (lstatSync(web, { throwIfNoEntry: false })) renameSync(web, join(stage, 'Web'))
      if (hadWeb) renameSync(previous, web)
      throw error
    }
    console.log('Prepared ' + files.size + ' visitor files (' + bytes + ' bytes). Receipt: ' + join(prepared, receipt))
  } finally {
    if (!lstatSync(join(stage, 'previous'), { throwIfNoEntry: false }) ||
        lstatSync(join(prepared, 'Web'), { throwIfNoEntry: false })) rmSync(stage, { recursive: true, force: true })
  }
}

function install() {
  const { TARGET_BUILD_DIR: target, UNLOCALIZED_RESOURCES_FOLDER_PATH: folder,
    SCRIPT_OUTPUT_FILE_0: declared } = process.env
  check(target && isAbsolute(target) && folder && /^[^/\\]+\.app$/.test(folder) && declared &&
    isAbsolute(declared) && resolve(declared) === join(target, folder, 'Web'),
  'Install is restricted to the declared Xcode .app/Web output')
  directory(bundle)
  check(lstatSync(prepared, { throwIfNoEntry: false })?.isDirectory(),
    'Missing visitor package. See ios/README.md and run prepare before opening Xcode.')
  const { files, index, bytes } = validated(prepared)
  const web = resolve(declared)
  if (lstatSync(web, { throwIfNoEntry: false })) {
    directory(web)
    rmSync(web, { recursive: true })
  }
  writeWeb(web, files, index)
  console.log('Installed ' + files.size + ' validated Weather assets (' + bytes + ' bytes).')
}

try {
  const [mode, input, ...extra] = process.argv.slice(2)
  if (mode === 'install' && input === undefined) install()
  else if (mode === 'check' && input) {
    const files = await collect(resolve(input), extra)
    const { bytes } = describe(files)
    console.log('Checked ' + files.size + ' visitor files (' + bytes + ' bytes); no output written.')
  }
  else if (mode === 'prepare' && input) await prepare(input, extra)
  else throw new Error('Usage: node ios/Tools/prepare-web.mjs check|prepare <visitor-directory> [data/file ...] | install')
} catch (error) {
  console.error('error: Weather web package: ' + error.message)
  process.exitCode = 1
}
