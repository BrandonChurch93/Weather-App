// npm run strict's reading (tools/lib/strict.mjs), on shader text written here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanSource } from '../tools/lib/strict.mjs';

const tick = '`';
const shader = (body) => `import { Vector3 } from 'three';\nconst v = new Vector3(1, 2, 3).normalize();\nconst p = Math.pow(2, 3);\nexport const FRAG = /* glsl */ ${tick}\n${body}\n${tick};\n`;

test('strict: the TypeScript round a shader is not read as a shader', () => {
  const found = scanSource('x.ts', shader('uniform sampler2D uTex; varying vec2 vUv;\nvoid main(){ gl_FragColor = texture2D(uTex, vUv); }'));
  assert.deepEqual(found.fails, []);
  assert.equal(found.shaders.length, 1);
  assert.equal(found.shaders[0].textures, 1);
});

test('strict: each of the five bare calls fails with its line, and a comment or a guard does not', () => {
  const body = 'varying vec3 vN;\nfloat safePow(float b, float e){ return pow(max(b, 1e-6), e); }\n// pow(a, b) in a comment\nvoid main(){\n  vec3 n = normalize(vN);\n  float a = pow(n.x, 2.0) + asin(n.y) + acos(n.z) + atan(n.y, n.x) + safePow(n.x, 2.0);\n  gl_FragColor = vec4(n * a, 1.0);\n}';
  const found = scanSource('x.ts', shader(body));
  assert.equal(found.fails.length, 5);
  assert.match(found.fails[0], /^x\.ts:9: a bare normalize\(/);
  assert.equal(found.fails.filter((line) => line.startsWith('x.ts:10:')).length, 4);
});

test('strict: a bare call round an interpolation is still found', () => {
  const source = `const k = '2.0';\nexport const F = ${tick}void main(){ gl_FragColor = vec4(pow(\${k}, 2.0)); }${tick};\n`;
  assert.equal(scanSource('x.ts', source).fails.length, 1);
});

test('strict: textures over 16 fail, over 12 warn, an array counts by its length', () => {
  const many = (n) => shader(`uniform sampler2D uA[${n}];\nvoid main(){ gl_FragColor = vec4(1.0); }`);
  assert.equal(scanSource('x.ts', many(12)).warns.length, 0);
  assert.equal(scanSource('x.ts', many(13)).warns.length, 1);
  assert.equal(scanSource('x.ts', many(16)).fails.length, 0);
  assert.equal(scanSource('x.ts', many(17)).fails.length, 1);
});

test('strict: a point warns when it is bounded to 511 px and fails when it is not', () => {
  const point = (value) => shader(`void main(){ gl_Position = vec4(0.0); gl_PointSize = ${value}; }`);
  assert.deepEqual([scanSource('x.ts', point('min(uSize, 511.0)')).fails.length, scanSource('x.ts', point('min(uSize, 511.0)')).warns.length], [0, 1]);
  assert.equal(scanSource('x.ts', point('uSize / gl_Position.w')).fails.length, 1);
  assert.equal(scanSource('x.ts', point('600.0')).fails.length, 1);
  assert.equal(scanSource('x.ts', 'const m = new PointsMaterial({ size: 2 });\n').fails.length, 1);
});
