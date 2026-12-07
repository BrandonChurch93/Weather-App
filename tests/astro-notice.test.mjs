// The library's notice in the product (fault 167; kit/spec/DATA.md line 1330, "the licence text ships with the app";
// the lead's ruling of Dec 6, 2026, 11:15 PM MT; tools/lib/lean.mjs, `astroNotice` and `shipAstroNotice`): the
// product carries the library's own head comment as `licences/astronomy-engine.txt`, read from the file the product
// is built from. The build fails when the comment is not whole and when the product does not hold the file; both
// are held here on the build's own step, and the file's text against the library's letter for letter. The built
// product itself is read by tests/build-lean.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { ASTRO_FILE, ASTRO_NOTICE_FILE, astroNotice, astroNoticeHead, astroNoticeProblems, astroNoticeText, shipAstroNotice } from '../tools/lib/lean.mjs';

const library = readFileSync(join(ROOT, ASTRO_FILE), 'utf8');
const version = JSON.parse(readFileSync(join(ROOT, 'node_modules/astronomy-engine/package.json'), 'utf8')).version;

test('notice: the library\'s head comment is found whole, from its first line of words through the last SOFTWARE.', () => {
  const notice = astroNotice(library);
  // Letter for letter: the notice is one run of the library's own text, inside its head comment.
  const at = library.indexOf(notice);
  assert.ok(at > 0 && at < library.indexOf('*/'), 'the notice stands in the head comment');
  assert.equal(library.indexOf(notice, at + 1), -1, 'once');
  const lines = notice.split('\n');
  assert.equal(lines[0].trim(), 'Astronomy library for JavaScript (browser and Node.js).');
  assert.equal(lines[lines.length - 1].trim(), 'SOFTWARE.');
  assert.ok(lines.some((line) => line.trim() === 'MIT License'));
  assert.ok(lines.some((line) => /^Copyright \(c\) \d{4}(-\d{4})? \S/.test(line.trim())), 'the copyright line, with its years and its holder');
  assert.ok(notice.includes('Permission is hereby granted, free of charge, to any person obtaining a copy'));
  assert.ok(notice.includes('The above copyright notice and this permission notice shall be included in all'));
  // No mark of a comment came with it.
  assert.ok(!notice.includes('/*') && !notice.includes('*/') && !notice.includes('@preserve'));
});

test('notice: a library whose comment is not whole stops the build\'s step, each missing piece by name', () => {
  const notice = astroNotice(library);
  const without = (piece) => library.replace(piece, '');
  const copyright = notice.split('\n').find((line) => /Copyright \(c\)/.test(line));
  assert.throws(() => astroNotice(without('MIT License')), /"MIT License" are missing/);
  assert.throws(() => astroNotice(without(copyright)), /no "Copyright \(c\)" line/);
  assert.throws(() => astroNotice(without('Permission is hereby granted')), /"Permission is hereby granted" are missing/);
  assert.throws(() => astroNotice(without('The above copyright notice and this permission notice shall be included')), /the condition that the notice be included is missing/);
  assert.throws(() => astroNotice(without('THE SOFTWARE IS PROVIDED "AS IS"')), /AS IS/);
  assert.throws(() => astroNotice(without('Astronomy library for JavaScript')), /are not in the head comment/);
  // No head comment at all, a comment further down, a comment never closed, and a comment cut before its end.
  assert.throws(() => astroNotice(library.slice(library.indexOf('*/') + 2)), /not whole/);
  assert.throws(() => astroNotice(`'use strict';\n${library}`), /does not begin with a comment/);
  assert.throws(() => astroNotice(library.slice(0, library.indexOf('*/'))), /never closed/);
  assert.throws(() => astroNotice(`${library.slice(0, library.indexOf('OUT OF OR IN CONNECTION'))}*/\n${library.slice(library.indexOf('*/') + 2)}`), /not whole/);
  for (const text of ['', '/* */']) assert.throws(() => astroNotice(text), /not whole/);
});

test('notice: the build\'s step writes the file into a product, our one line above the library\'s text letter for letter', () => {
  const dist = mkdtempSync(join(tmpdir(), 'notice-'));
  try {
    // A product without the file fails the build's check.
    assert.deepEqual(astroNoticeProblems(ROOT, dist), [`${ASTRO_NOTICE_FILE} is missing: the product ships astronomy-engine without its notice`]);
    for (const changed of [true, false]) {
      const shipped = shipAstroNotice(ROOT, dist, changed);
      assert.equal(shipped.file, 'licences/astronomy-engine.txt');
      assert.equal(shipped.version, version);
      const held = readFileSync(join(dist, ASTRO_NOTICE_FILE), 'utf8');
      assert.equal(shipped.bytes, Buffer.byteLength(held));
      assert.equal(held, astroNoticeText(library, version, changed));
      const [head, empty, ...rest] = held.split('\n');
      assert.equal(head, astroNoticeHead(version, changed));
      assert.ok(head.startsWith(`astronomy-engine ${version}, `));
      // The changed copy says so and says what was changed; the whole copy does not.
      assert.equal(/changed copy: the tables of seven planets and of Pluto are emptied/.test(head), changed);
      assert.equal(empty, '');
      // Everything under our line is the library's own text and nothing more.
      assert.equal(rest.join('\n'), `${astroNotice(library)}\n`);
      assert.deepEqual(astroNoticeProblems(ROOT, dist), []);
      // Our line holds no mark the house's copy forbids.
      assert.ok(!/[\u2014!]/.test(head));
    }
    // A file whose text has moved from the library's by one letter fails the check, and so does one with no line of ours.
    const file = join(dist, ASTRO_NOTICE_FILE);
    const good = readFileSync(file, 'utf8');
    writeFileSync(file, good.replace('Don Cross', 'Don Crass'));
    assert.deepEqual(astroNoticeProblems(ROOT, dist), [`${ASTRO_NOTICE_FILE} does not hold the library's notice letter for letter`]);
    writeFileSync(file, good.replace('SOFTWARE.\n', 'SOFTWARE.'));
    assert.deepEqual(astroNoticeProblems(ROOT, dist), [`${ASTRO_NOTICE_FILE} does not hold the library's notice letter for letter`]);
    writeFileSync(file, `\n\n${astroNotice(library)}\n`);
    assert.deepEqual(astroNoticeProblems(ROOT, dist), [`${ASTRO_NOTICE_FILE} does not begin with the package's name and version`]);
  } finally { rmSync(dist, { recursive: true, force: true }); }
});
