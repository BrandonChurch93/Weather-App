// node --test tests/tools-strict-nets.test.mjs
// The two nets under the strict reading (tools/lib/strict.mjs; the lead's ruling of 7:55 PM MT, Dec 10, 2026, (f)):
//   1. the static line: a string that does not look like a shader and holds a statement of shader text is read for
//      bare calls;
//   2. the built text: every shader text handed to the driver is read for bare calls, three's own rows let out by
//      exact text only (tools/lib/three-rows.mjs) and counted; and a row of that table no longer found in three's
//      own source FAILS HERE.
// The last two tests open the tool on a built page that is a fixture (as tests/tools-compile.test.mjs does): two
// small browsers, about 4 s.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { bareRows, builtFailLines, builtForm, scanBuilt, scanSource } from '../tools/lib/strict.mjs';
import { THREE_ROWS, THREE_ROW_FOLDERS, threeFileRows, threeHolds, threeVersion } from '../tools/lib/three-rows.mjs';

const tick = '`';

test('net 1: a string of statements that does not look like a shader is read for bare calls, by its line', () => {
  const source = [
    "import { Vector3 } from 'three';",
    'const v = new Vector3(1, 2, 3).normalize();',
    "export const SPARK_LINE = 'vec3 ax = normalize(modelMatrix[0].xyz), ay = normalize(modelMatrix[1].xyz);';",
    `export const LIGHT = ${tick}`,
    '  float a = 0.5;',
    '  a += atan(d.y, d.x); // atan(a, b) in a note is no call',
    `${tick};`,
    `export const FRAG = ${tick}void main(){ \${SPARK_LINE} \${LIGHT} gl_FragColor = vec4(ax, a); }${tick};`,
    '',
  ].join('\n');
  const found = scanSource('x.ts', source);
  assert.deepEqual(found.fails, [
    'x.ts:3: a bare normalize( in a piece of shader text (a string of statements, put into a shader where it is named); use the guarded one (safeNormalize)',
    'x.ts:3: a bare normalize( in a piece of shader text (a string of statements, put into a shader where it is named); use the guarded one (safeNormalize)',
    'x.ts:6: a bare atan( in a piece of shader text (a string of statements, put into a shader where it is named); use the guarded one (safeAtan)',
  ]);
  // A piece is no fragment shader of its own: the count of shader texts is of the whole texts, as before.
  assert.equal(found.shaders.length, 1);
});

test('net 1: what holds no statement of shader text is passed over as before, and a whole shader says what it said', () => {
  const quiet = [
    "const a = 'normalize(the address) before it is read';",
    "const b = 'pow(';",
    "const c = 'atan';",
    "const d = 'width: min(100%, 20rem); height: max(1px, 2px);';",
    "const e = 'float x = Math.pow(2.0, 3.0); vec3 n = v.normalize();';",
    "const f = 'vec3 n = safeNormalize(v); float p = safePow(a, 2.0);';",
    '',
  ].join('\n');
  assert.deepEqual(scanSource('x.ts', quiet), { fails: [], warns: [], shaders: [] });
  const whole = scanSource('x.ts', `export const FRAG = ${tick}\nvarying vec3 vN;\nvoid main(){\n  gl_FragColor = vec4(normalize(vN), 1.0);\n}\n${tick};\n`);
  assert.deepEqual(whole.fails, ['x.ts:4: a bare normalize( in a shader; use the guarded one (safeNormalize)']);
});

test('net 1 on this tree: the count of bare calls under src/ is read, and each line names a file and a line', () => {
  const done = spawnSync(process.execPath, ['tools/strict.mjs'], { cwd: ROOT, encoding: 'utf8' });
  const last = done.stdout.trim().split('\n').pop();
  const count = /^strict: (\d+) files of src\/, (\d+) fragment shader texts, most textures in one (\d+) \(.*\); (\d+) fail, (\d+) warn$/.exec(last);
  assert.ok(count, last);
  const fails = done.stdout.split('\n').filter((line) => line.startsWith('FAIL  '));
  assert.equal(fails.length, Number(count[4]));
  assert.equal(done.status, fails.length === 0 ? 0 : 1);
  for (const line of fails) assert.match(line, /^FAIL {2}src\/[\w./-]+:\d+: /);
});

test('net 2: one form for a text whatever build wrote it', () => {
  const plain = 'vec3 n = normalize( vNormal );  // the face\n#define HALF 0.5\nfloat p = pow( a , 2.0 ) * 0.5 + 10.0;\n/* a note */ float q = 1.0e-6;';
  const lean = 'vec3 n=normalize(vNormal);\n#define HALF .5\nfloat p=pow(a,2.)*.5+10.;float q=1.0e-6;';
  assert.equal(builtForm(plain), 'vec3 n=normalize(vNormal);;float p=pow(a,2.)*.5+10.;float q=1.0e-6;');
  assert.equal(builtForm(lean), builtForm(plain));
  // The guards' own bodies are the one place a bare call belongs.
  assert.equal(builtForm('float safePow(float b, float e){ return pow(max(b, 1e-6), e); }\nfloat x = safePow(a, 2.0);'), 'float x=safePow(a,2.);');
});

test('net 2: the rows that hold a bare call, cut at ; { and }', () => {
  const text = 'void main(){ vec3 n = normalize( vN );\n if (a > 0.0) { return pow(a, 2.0); } x = pow2(a) + m.pow(1.0); for (int i = 0; i < 2; i++) { q += atan( y , x ) + acos(z); } }';
  assert.deepEqual(bareRows(text), [
    { row: 'vec3 n=normalize(vN)', calls: ['normalize'] },
    { row: 'return pow(a,2.)', calls: ['pow'] },
    { row: 'q+=atan(y,x)+acos(z)', calls: ['atan', 'acos'] },
  ]);
  assert.deepEqual(bareRows('void main(){ gl_FragColor = vec4(safeNormalize(v), 1.0); }'), []);
});

test('net 2: a row is three\'s own by its exact text only; every other bare row fails, once, with its count of texts', () => {
  const threes = ['vec3 normal=normalize(vNormal)'];
  const texts = [
    'void main(){ vec3 normal = normalize( vNormal ); vec3 mine = normalize( vMine ); }',
    'void main(){vec3 normal=normalize(vNormal);vec3 mine=normalize(vMine);vec3 mine=normalize(vMine);}',
    'void main(){ vec3 normal = normalize( vNormal.xyz ); }',
    'void main(){ gl_FragColor = vec4(1.0); }',
  ];
  const found = scanBuilt(texts, threes);
  assert.deepEqual(found, {
    texts: 4,
    fails: [{ row: 'vec3 mine=normalize(vMine)', calls: ['normalize'], in: 2 }, { row: 'vec3 normal=normalize(vNormal.xyz)', calls: ['normalize'], in: 1 }],
    blanked: [{ row: 'vec3 normal=normalize(vNormal)', in: 2 }],
  });
  assert.deepEqual(builtFailLines('desktop capture', found), [
    'desktop capture: a bare normalize( in a shader text the built app hands the driver (in 2 of the page\'s 4 texts), not three\'s own by its exact text; use the guarded one (safeNormalize): "vec3 mine=normalize(vMine)"',
    'desktop capture: a bare normalize( in a shader text the built app hands the driver (in 1 of the page\'s 4 texts), not three\'s own by its exact text; use the guarded one (safeNormalize): "vec3 normal=normalize(vNormal.xyz)"',
  ]);
  // With no row let out, three's own fails too: nothing is let out by a pattern.
  assert.equal(scanBuilt(texts, []).fails.length, 3);
  assert.deepEqual(scanBuilt([], threes), { texts: 0, fails: [], blanked: [] });
});

test('net 2: EVERY ROW LET OUT IS STILL FOUND IN THREE, to the letter, holds a bare call, and is entered once', () => {
  assert.ok(Array.isArray(THREE_ROWS));
  assert.match(threeVersion(), /^\d+\.\d+\.\d+/);
  const seen = new Set();
  for (const entry of THREE_ROWS) {
    assert.equal(typeof entry.row, 'string');
    assert.ok(!seen.has(entry.row), `entered twice: ${entry.row}`);
    seen.add(entry.row);
    assert.equal(builtForm(entry.row), entry.row, `not in the one form: ${entry.row}`);
    assert.deepEqual(bareRows(entry.row).map((one) => one.row), [entry.row], `holds no bare call, or is more than one row: ${entry.row}`);
    assert.equal(threeHolds(entry.row), entry.in, `three ${threeVersion()} no longer holds this row where it was found (${entry.in}); it is not three's own any more: ${entry.row}`);
    assert.equal(Number('seen' in entry) + Number('read' in entry), 1, `seen on an address or read from the file, one of the two: ${entry.row}`);
    assert.match(entry.seen ?? entry.read, /^[A-Z][a-z]{2} \d{1,2}, \d{4}, /, `no date it was seen or read on: ${entry.row}`);
  }
  // The reader of three's source itself: a row of three's is found with its file, a row of ours is not.
  assert.equal(threeHolds('vec3 normal=normalize(vNormal)'), 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_fragment_begin.glsl.js');
  assert.equal(threeHolds('vec3 ax=normalize(modelMatrix[0].xyz)'), null);
});

test('net 2: the table holds EVERY bare row of three\'s ShaderChunk and ShaderLib, read from the files', () => {
  const rows = threeFileRows();
  const table = new Set(THREE_ROWS.map((entry) => entry.row));
  assert.equal(THREE_ROW_FOLDERS.length, 2);
  assert.ok(rows.length > 40, `${rows.length} rows read from three's two folders`);
  assert.deepEqual(rows.filter((one) => !table.has(one.row)).map((one) => `${one.file}: ${one.row}`), [], `three ${threeVersion()} holds bare rows the table does not`);
  // Every row of the table that was read, and not seen, is one of the files' rows: nothing was entered by hand as "read".
  const files = new Set(rows.map((one) => one.row));
  assert.deepEqual(THREE_ROWS.filter((entry) => 'read' in entry && !files.has(entry.row)).map((entry) => entry.row), []);
});

test('net 2 is in the compile read: the texts are kept as handed, the rows are in the record\'s key, the line is printed', () => {
  const tool = readFileSync(join(ROOT, 'tools', 'compile.mjs'), 'utf8');
  assert.ok(tool.includes('window.__shaderRaw = raw;'));
  assert.ok(tool.includes('raw.add(String(text));'));
  assert.equal(tool.split('bare: THREE_ROWS.map((entry) => entry.row)').length - 1, 2, 'the walk\'s key and the once pages\' key');
  assert.equal(tool.split('const bare = await bareOf(').length - 1, 2, 'the walk and the live page');
  assert.ok(tool.includes('whole.fails.push(...bare.fails);'));
  assert.ok(tool.includes("line: `three's own text: ${rows.size} rows blanked ("));
});

// The fixture's built page: a capture's `window.drawn`, linking one program whose fragment text is chosen by a word of the address.
const folder = mkdtempSync(join(tmpdir(), 'strict-nets-fixture-'));
after(() => rmSync(folder, { recursive: true, force: true }));
writeFileSync(join(folder, 'index.html'), `<!doctype html><meta charset="utf-8"><canvas id="c" width="8" height="8"></canvas><script>
  const gl = document.getElementById('c').getContext('webgl2');
  const VERTEX = '#version 300 es\\nin vec2 at;\\nout vec2 shade;\\nvoid main() { shade = at; gl_Position = vec4(at, 0.0, 1.0); }';
  const head = '#version 300 es\\nprecision highp float;\\nin vec2 shade;\\nout vec4 colour;\\n';
  const FRAGMENTS = {
    guarded: head + 'vec3 safeNormalize(vec3 v){ return v * inversesqrt(max(dot(v, v), 1e-12)); }\\nvoid main() { colour = vec4(safeNormalize(vec3(shade, 1.0)), 1.0); }',
    bare: head + 'void main() {\\n  vec3 ours = normalize( vec3(shade, 1.0) ); // put in by a name\\n  colour = vec4(ours, pow(shade.x, 2.0));\\n}',
  };
  const which = new URLSearchParams(window.location.search).get('fixture');
  window.drawn = {
    ready: Promise.resolve(true),
    frame: async () => {
      const program = gl.createProgram();
      for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENTS[which]]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, text);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
    },
    pixelHash: async () => '0',
  };
</script>`);
const run = (fixture) => {
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'compile.mjs'), '--size', '64x64', '--query', `fixture=${fixture}`, '--frame', '1'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, WEATHER_DIST: folder } });
  return { status: done.status, lines: done.stdout.trim().split('\n'), stderr: done.stderr };
};

test('the tool on a built page whose shaders call only the guards: exit 0, no row failed, none blanked', () => {
  const good = run('guarded');
  assert.equal(good.status, 0, good.stderr + good.lines.join('\n'));
  assert.equal(good.lines.length, 2, good.lines.join('\n'));
  assert.match(good.lines[0], /^three's own text: 0 rows blanked \(in 0 places of 2 texts handed to the driver; each by its exact text, of the \d+ rows of tools\/lib\/three-rows\.mjs, three \d+\.\d+\.\d+\)$/);
  assert.deepEqual(JSON.parse(good.lines[1]), { size: '64x64', programs: 1, lost: 0, bad: [], errors: [] });
});

test('the tool on a built page that hands the driver a bare call: exit 1, each row on a FAIL line, the size\'s line as it was', () => {
  const bare = run('bare');
  assert.equal(bare.status, 1, bare.stderr + bare.lines.join('\n'));
  assert.deepEqual(bare.lines.slice(0, 2), [
    'FAIL  64x64 ?fixture=bare: a bare normalize( in a shader text the built app hands the driver (in 1 of the page\'s 2 texts), not three\'s own by its exact text; use the guarded one (safeNormalize): "vec3 ours=normalize(vec3(shade,1.))"',
    'FAIL  64x64 ?fixture=bare: a bare pow( in a shader text the built app hands the driver (in 1 of the page\'s 2 texts), not three\'s own by its exact text; use the guarded one (safePow): "colour=vec4(ours,pow(shade.x,2.))"',
  ]);
  assert.match(bare.lines[2], /^three's own text: 0 rows blanked /);
  // The program itself compiled and linked: the driver is not what failed the run.
  assert.deepEqual(JSON.parse(bare.lines[3]), { size: '64x64', programs: 1, lost: 0, bad: [], errors: [] });
});
