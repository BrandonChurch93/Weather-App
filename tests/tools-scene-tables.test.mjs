import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { Script } from 'node:vm'
import { rolldown } from 'rolldown'
import { isData } from '../tools/lib/chunks.mjs'
import { sceneTables, separateSceneTables } from '../tools/lib/scene-tables.mjs'

const entry = '/project/index.html'
const main = 'assets/main.js'
const numbers = Array.from({ length: 48 }, (_, i) => (i + 1) / 128).join(',')
const row = '{z:-0,4:1,a:[.25,-.5,1e-7],2:2,band:"dusk #1",values:[' + numbers + ']}'
const split = (code, path = main) => separateSceneTables(code, path)

// Only run the closed fixtures below. Load the generated data as an actual ES
// module, then bind its export in the fixture's context in place of the import.
async function run(original, result) {
  const binding = result.code.match(/import\{t as (\$weatherTables\$*)\}from"([^"]+)";/)
  assert.ok(binding)
  const { t } = await import('data:text/javascript;base64,' + Buffer.from(result.source).toString('base64'))
  const changed = new Script(result.code.replace(binding[0], '')).runInNewContext({ [binding[1]]: t })
  const expected = new Script(original).runInNewContext()
  assert.deepEqual(structuredClone(changed), structuredClone(expected))
  return changed
}

test('scene tables preserve number precision, signed zero, key order and separate identities', async () => {
  const code = 'const a=' + row + ',b=' + row + ';let c=[' + numbers + '];[a,b,c,a]'
  const result = split(code)
  assert.equal(result.count, 3)
  assert.equal(result.numbers, 2 * (48 + 6) + 48)
  const [a, b, c, again] = await run(code, result)
  assert.ok(Object.is(a.z, -0))
  assert.deepEqual(Object.keys(a), ['2', '4', 'z', 'a', 'band', 'values'])
  assert.equal(a, again)
  assert.notEqual(a, b)
  assert.notEqual(a.values, b.values)
  assert.notEqual(b.values, c)
  assert.equal(a.a[2], 1e-7)
})

test('non-ASCII text and occupied import names do not shift or capture replacements', async () => {
  const before = 'const label="風 𝄞 72°", $weatherTables=9,$weatherTables$=10;'
  const after = 'const end="nuit à 6°";[label,a,end,b,$weatherTables,$weatherTables$]'
  const code = before + 'var a=' + row + ';/* áé𝄞 */const b=[' + numbers + '];' + after
  const result = split(code)
  assert.equal(result.count, 2)
  assert.match(result.code, /import\{t as \$weatherTables\$\$\}/)
  assert.ok(result.code.includes(before))
  assert.ok(result.code.endsWith(after))
  await run(code, result)
})

test('reject an entire initializer for dynamic, lossy or executable members', () => {
  for (const bad of [
    'x', 'x.y', '1+2', 'call()', '() => 1', '...more', '[1,,3]', '1e999', '-1e999',
    '0n', '/sky/', 'undefined', 'NaN', '{x}', '{[key]:0}', '{m(){}}', '{get x(){return 1}}',
    '{set x(v){}}', '{...more}', '{x:1,"x":2}', '{0:1,"0":2}', '{__proto__:null}',
    '{"__proto__":{}}', '"void main(){gl_Position=vec4(1.);}"', '"a\\nb"', '"a/b"',
    JSON.stringify('x'.repeat(65)),
  ]) {
    const code = 'const mixed=[' + numbers + ',' + bad + ']'
    assert.equal(split(code), null, bad)
  }
})

test('leave small, non-numeric, destructured and per-call allocations in the entry', async () => {
  const retained = 'const tiny=[' + '1,'.repeat(20) + '],words=[' + '"rain",'.repeat(60) +
    '];const [first]=[' + numbers + '];function fresh(){const x=' + row + ';return x}'
  assert.equal(split(retained), null)
  const code = retained + 'const kept=' + row + ';[tiny,words,first,fresh()===fresh(),kept]'
  const result = split(code)
  assert.equal(result.count, 1)
  assert.ok(result.code.includes(retained))
  await run(code, result)
})

test('hash only the data, resolve relative imports from the entry and use the existing classifier', () => {
  const code = 'const a=' + row + ';use(a)'
  const result = split(code)
  const digest = createHash('sha256').update(result.source).digest('hex').slice(0, 16)
  assert.equal(result.fileName, 'assets/scene-tables-' + digest + '.js')
  assert.equal(isData(result.source), true)
  assert.equal(isData(result.code), false)
  assert.equal(isData('const t=compute();export{t};'), false)
  assert.notEqual(split(code.replace('dusk', 'dawn')).fileName, result.fileName)
  for (const path of [main, 'index.js', 'assets/chunks/nested/main.js']) {
    const next = split(code + ';more()', path)
    assert.equal(next.fileName, result.fileName)
    const [, specifier] = next.code.match(/from"([^"]+)"/)
    assert.match(specifier, /^\.\.?\//)
    const base = 'https://example.test/Weather-App/'
    assert.equal(new URL(specifier, base + path).href, base + result.fileName)
  }
})

test('only the visitor entry emits a single matching preload; a new render clears it', () => {
  const plugin = sceneTables(entry)
  const files = []
  const chunk = { isEntry: true, isDynamicEntry: false, facadeModuleId: entry, exports: [], fileName: main }
  const code = 'const a=' + row + ';use(a)'
  const render = (changes, program = code) =>
    plugin.renderChunk.call({ emitFile(file) { files.push(file) } }, program, { ...chunk, ...changes })
  const links = (filename = entry) => plugin.transformIndexHtml.handler('', { filename }) ?? []
  assert.equal(plugin.enforce, 'post')
  assert.equal(plugin.transformIndexHtml.order, 'post')
  plugin.renderStart()
  for (const skip of [{ isEntry: false }, { isDynamicEntry: true }, { exports: ['a'] },
    { facadeModuleId: '/project/film.html' }, { facadeModuleId: null }]) {
    assert.ok(render(skip) == null)
  }
  assert.ok(render({}, 'const a=[1,2]') == null)
  assert.deepEqual(files, [])
  assert.deepEqual(links(), [])
  const { fileName, source, code: changed } = split(code)
  assert.deepEqual(render({}), { code: changed, map: null })
  assert.deepEqual(files, [{ type: 'asset', fileName, source }])
  assert.deepEqual(links('/project/film.html'), [])
  assert.deepEqual(links(), [{ tag: 'link', attrs: {
    rel: 'modulepreload', crossorigin: '', href: './' + fileName,
  }, injectTo: 'head' }])
  plugin.renderStart()
  assert.deepEqual(links(), [])
})

test('the real bundler shakes unused tables before the post-render split', async () => {
  const bundle = await rolldown({
    input: entry,
    plugins: [{
      name: 'scene-table-test-input',
      resolveId(id) { if (id === entry) return id },
      load(id) {
        if (id === entry) return 'const unused=' + row.replace('dusk', 'UNUSED') +
          ';const live=' + row + ';globalThis.pair=[live,live]'
      },
    }, sceneTables(entry)],
  })
  try {
    const { output } = await bundle.generate({ format: 'es', entryFileNames: 'assets/[name]-[hash].js' })
    const asset = output.find(file => file.type === 'asset')
    const script = output.find(file => file.type === 'chunk')
    assert.equal(output.length, 2)
    assert.ok(isData(asset.source))
    assert.match(asset.source, /dusk #1/)
    assert.doesNotMatch(asset.source, /UNUSED/)
    assert.doesNotMatch(script.code, /UNUSED|dusk #1/)
    assert.ok(script.code.includes('./' + asset.fileName.slice('assets/'.length)))
  } finally {
    await bundle.close()
  }
})
