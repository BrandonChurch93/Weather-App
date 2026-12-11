// The mark tests/no-magenta.mjs looks for in the last pass's shader (src/world/light/post.ts), read out of that
// file's own text, against the two spellings of its numbers (the lead's ruling of Dec 11, 2026, 8:16 AM MT).
//   node --test tests/tools-magenta-mark.test.mjs
// The product's build takes a number's zeros (tools/lib/lean.mjs): "vec3(1.0, 0.0, 1.0)" reaches the driver as
// "vec3(1.,0.,1.)". The check gives in spelling only: with neither spelling in the shader it still finds no mark.
// No browser here: that the driver compiles the swapped text is the check's own run on a build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { PRODUCT_TEXT, leanPieces } from '../tools/lib/lean.mjs';

const check = readFileSync(join(ROOT, 'tests', 'no-magenta.mjs'), 'utf8');
const literal = check.match(/^\s*const MARK = \/(.+)\/;$/m);
const swap = check.match(/text = text\.replace\(MARK, '([^']+)'\);/);
const MARK = literal ? new RegExp(literal[1]) : null;
/** The lines of the last pass that hold the mark, as src/ writes them. */
const written = readFileSync(join(ROOT, 'src', 'world', 'light', 'post.ts'), 'utf8').split('\n').filter((line) => line.includes('c.r == c.r'));
/** A line as the product's build writes it: between two others, so that it is no piece's end. */
const built = (line) => leanPieces([`\nvoid main() {\n${line}\n  gl_FragColor = vec4(c, 1.0);\n}\n`], [], PRODUCT_TEXT)[0];

test('the check\'s mark and its swap are read out of tests/no-magenta.mjs', () => {
  assert.ok(MARK, 'no line `const MARK = /.../;` in tests/no-magenta.mjs');
  assert.ok(swap, 'no line `text = text.replace(MARK, \'...\');` in tests/no-magenta.mjs');
  assert.ok(written.length > 0, 'src/world/light/post.ts holds no line with the mark');
});

test('the mark is found as src/ writes it and as the build writes it', () => {
  for (const line of written) {
    assert.ok(MARK.test(line), line);
    const lean = built(line);
    assert.ok(lean.includes('c=vec3(1.,0.,1.)'), `the build made lean did not take the zeros (else this test proves nothing): ${lean}`);
    assert.ok(MARK.test(lean), lean);
  }
  for (const spelled of ['vec3(1.0, 0.0, 1.0)', 'vec3(1.,0.,1.)', 'vec3(1., 0.0, 1.0)', 'vec3( 1.0 ,0. , 1. )']) assert.ok(MARK.test(`if(!(c.r==c.r&&c.g==c.g&&c.b==c.b))c=${spelled};`), spelled);
});

test('a shader with neither spelling still has no mark', () => {
  for (const other of ['vec3(0.0, 1.0, 0.0)', 'vec3(0.,1.,0.)', 'vec3(1.0, 0.0, 0.0)', 'vec3(1, 0, 1)', 'vec3(1.00, 0.0, 1.0)', 'vec3(1.5, 0.0, 1.0)', 'vec3(1.0, 0.5, 1.0)', 'vec3(1.0)', 'vec4(1.0, 0.0, 1.0, 1.0)']) {
    assert.ok(!MARK.test(`if(!(c.r==c.r&&c.g==c.g&&c.b==c.b))c=${other};`), other);
  }
  // The colour alone, without the test for a not-a-number before it, is no mark.
  assert.ok(!MARK.test('c = vec3(1.0, 0.0, 1.0);'));
  assert.ok(!MARK.test('void main() { gl_FragColor = vec4(1.); }'));
});

test('the green swap writes another colour, whole, in both spellings, and leaves no mark', () => {
  for (const line of [...written, ...written.map(built)]) {
    const swapped = line.replace(MARK, swap[1]);
    assert.notEqual(swapped, line);
    assert.ok(!MARK.test(swapped), swapped);
    assert.ok(/c\s*=\s*vec3\(0\.0, 1\.0, 0\.0\)\s*;/.test(swapped), swapped);
    assert.ok(!/1\.0?\s*,\s*0\.0?\s*,\s*1\.0?/.test(swapped), swapped);
    // Nothing but the colour changed: the rest of the text is the driver's as it was.
    assert.equal(swapped.replace('vec3(0.0, 1.0, 0.0)', ''), line.replace(/vec3\(\s*1\.0?\s*,\s*0\.0?\s*,\s*1\.0?\s*\)/, ''));
  }
});
