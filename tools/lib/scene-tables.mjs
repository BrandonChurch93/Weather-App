// Keep the renderer in the entry and its static, numerical calibration tables
// in one cacheable module. Run after tree shaking and closed-settings compaction
// so an unused table (or field) never becomes a new root of the module graph.
import { createHash } from 'node:crypto'
import { posix } from 'node:path'
import { parseAst } from 'rolldown/parseAst'
import { isData } from './chunks.mjs'

// A literal tree, not a general constant evaluator. Don't move references,
// computations, methods, sparse arrays, special prototype setters or programs
// stored as strings (including shaders). Preserve -0 and the order of the keys.
function literal(node, stats) {
  if (!node) return null
  switch (node.type) {
    case 'Literal':
      if (Number.isFinite(node.value)) {
        stats.numbers++
        return String(node.value)
      }
      if (typeof node.value === 'boolean' || node.value === null) return String(node.value)
      if (typeof node.value === 'string' && /^[\w .:#%+-]{0,64}$/.test(node.value))
        return JSON.stringify(node.value)
      return null
    case 'UnaryExpression':
      if (node.operator !== '-' || node.argument.type !== 'Literal' ||
          !Number.isFinite(node.argument.value)) return null
      stats.numbers++
      return '-' + String(node.argument.value)
    case 'ArrayExpression': {
      const values = []
      for (const item of node.elements) {
        const value = literal(item, stats)
        if (value === null) return null
        values.push(value)
      }
      return '[' + values.join(',') + ']'
    }
    case 'ObjectExpression': {
      const fields = []
      const keys = new Set()
      for (const p of node.properties) {
        if (p.type !== 'Property' || p.kind !== 'init' || p.computed || p.method || p.shorthand)
          return null
        const key = p.key.type === 'Identifier' ? p.key.name : p.key.value
        if (typeof key !== 'string' && !Number.isFinite(key)) return null
        const name = String(key)
        if (name === '__proto__' || keys.has(name)) return null
        keys.add(name)
        const value = literal(p.value, stats)
        if (value === null) return null
        fields.push(JSON.stringify(name) + ':' + value)
      }
      return '{' + fields.join(',') + '}'
    }
    default: return null
  }
}

export function separateSceneTables(code, entryFile, owner = entryFile) {
  const tables = []
  const edits = []
  let binding = '$weatherTables'
  while (code.includes(binding)) binding += '$'
  let numbers = 0
  // A top-level literal is evaluated once. Only follow direct container
  // edges: a function, getter, spread or computed key can execute code, and
  // a literal inside a callback must still be allocated on every invocation.
  // Take the largest safe subtree first so edits never overlap. Equal
  // subtrees get different slots: their identities are observable.
  function collect(node) {
    if (!node || node.end - node.start < 256 ||
        (node.type !== 'ObjectExpression' && node.type !== 'ArrayExpression')) return
    const stats = { numbers: 0 }
    const value = literal(node, stats)
    if (value !== null) {
      if (stats.numbers < 16) return
      edits.push([node.start, node.end, binding + '[' + tables.length + ']'])
      tables.push(value)
      numbers += stats.numbers
      return
    }
    if (node.type === 'ArrayExpression') {
      for (const element of node.elements) collect(element)
    } else {
      for (const property of node.properties) {
        if (property.type !== 'Property' || property.kind !== 'init' ||
            property.computed || property.method || property.shorthand ||
            (property.key.name ?? property.key.value) === '__proto__') continue
        collect(property.value)
      }
    }
  }
  for (const statement of parseAst(code).body) {
    if (statement.type !== 'VariableDeclaration') continue
    for (const { id, init } of statement.declarations) {
      if (id.type === 'Identifier') collect(init)
    }
  }
  if (!tables.length) return null

  const json = '[' + tables.join(',') + ']'
  const source = 'const t=JSON.parse(' + JSON.stringify(json) + ');export{t};'
  if (!isData(source)) throw new Error('Scene tables must remain a literal data module')
  // ES modules are singletons. Even identical tables in two different
  // chunks must not reuse the same mutable JSON.parse result.
  const hash = createHash('sha256').update(owner).update('\0').update(source).digest('hex').slice(0, 16)
  const fileName = 'assets/scene-tables-' + hash + '.js'
  const path = posix.relative(posix.dirname(entryFile), fileName)
  const specifier = path.startsWith('../') ? path : './' + path
  // The original variable still initializes at its original location. Repeated
  // literals must stay separate objects, even when their bytes are identical.
  const parts = ['import{t as ' + binding + '}from' + JSON.stringify(specifier) + ';']
  let cursor = 0
  for (const [start, end, replacement] of edits) {
    parts.push(code.slice(cursor, start), replacement)
    cursor = end
  }
  parts.push(code.slice(cursor))
  return { code: parts.join(''), source, fileName, numbers, count: tables.length }
}

// Only the page and deferred source modules own application data. In
// particular, do not rewrite a generated shared chunk or a vendor facade.
// Use project-relative names so a different checkout gets the same assets.
export function applicationChunk(chunk, entry) {
  const id = chunk.facadeModuleId
  if (!id || /[\0?#]/.test(id)) return null
  const facade = id.replaceAll('\\', '/')
  const page = entry.replaceAll('\\', '/')
  if (/(?:^|\/)(?:node_modules|vendor|\.\.?)(?:\/|$)/.test(facade)) return null
  if (chunk.isEntry && !chunk.isDynamicEntry && facade === page) return posix.basename(page)
  if (chunk.isEntry || !chunk.isDynamicEntry) return null
  const owner = posix.relative(posix.dirname(page), facade)
  return /^src\/[\w./-]+\.(?:[cm]?[jt]s|[jt]sx)$/.test(owner) ? owner : null
}

export function sceneTables(entry) {
  let preload
  return {
    name: 'weather:scene-tables',
    enforce: 'post',
    renderStart() { preload = undefined },
    renderChunk(code, chunk) {
      const owner = applicationChunk(chunk, entry)
      if (owner === null) return null
      // Use the source path relative to the page, not a temporary output
      // hash or an absolute checkout path. The transform only replaces
      // literal initializers; imports and live exports stay in their owner.
      const result = separateSceneTables(code, chunk.fileName, owner)
      if (!result) return null
      const { source, fileName, numbers, count } = result
      this.emitFile({ type: 'asset', fileName, source })
      if (chunk.isEntry) preload = './' + fileName
      console.log('Scene tables: ' + count + ' tables, ' + numbers + ' numbers, ' + fileName)
      return { code: result.code, map: null }
    },
    // Rollup's graph predates renderChunk. Add the same early hint that Vite
    // generates for the source graph, relative to the root HTML, not the host.
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!preload || ctx.filename !== entry) return
        return [{ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: '', href: preload },
          injectTo: 'head' }]
      },
    },
  }
}
