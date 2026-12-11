// node --test tests/tools-address-parts.test.mjs
// tests/every-address.mjs in parts (tools/lib/address-parts.mjs; the lead's ruling of 7:55 PM MT, Dec 10, 2026): the
// parts' addresses together are the whole list, each once, and the proof goes red when a table says otherwise; a
// part's plan; the gate's line from the parts' own count lines and proof lines; the kept files; the walk in parts
// as the reader of what a build's pages asked for takes it; and the file and the gate read the one table. No
// browser opens here.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ADDRESS_BLOCKS, ADDRESS_PARTS, ADDRESS_PART_NAMES, addressCountLineOf, addressPartKept, addressPartText, addressPartsLine, addressesOf, partPlan, partsProof, wholeCountOf } from '../tools/lib/address-parts.mjs';
import { WALK, WALK_PARTS, walkedBy } from '../tools/lib/asked.mjs';
import { ROOT } from '../tools/lib/facts.mjs';

const SIZES = ['desktop', 'ipad', 'iphone'];
const SCREENS = Array.from({ length: 17 }, (_, i) => ({ name: `${String(i + 1).padStart(2, '0')}-screen` }));
const PROOF = partsProof(SIZES, SCREENS);
const count = (part, addresses, blocks, stills, failed, seconds = '12.3') => `every-address, part ${part}: ${addresses} addresses, ${blocks} blocks, ${stills} stills, ${failed} failed, in ${seconds} s (over the world)`;
const green = (part, addresses, blocks) => ({ part, status: 0, text: `${PROOF.line}\n${count(part, addresses, blocks, addresses, 0)}\n`, stderr: '', seconds: '10 s' });
const GREEN = [green('desktop', 17, 0), green('ipad', 17, 0), green('iphone', 17, 0), green('frames', 0, 5), green('window', 0, 2)];

test('the parts\' addresses together are the whole list, each once, and every block is in one part', () => {
  assert.equal(PROOF.ok, true);
  assert.deepEqual(PROOF.problems, []);
  assert.equal(PROOF.line, 'every-address: the 5 parts\' addresses together are the whole list, each once: 51 of 51 (desktop 17, ipad 17, iphone 17, frames 0, window 0); the 7 blocks after them each in one part (frames: wide-window, size-by-px, chrome, keys, frame-list; window: whole-window, set-address)');
  // By the lists themselves, not by the proof's own counting.
  const all = ADDRESS_PARTS.flatMap((part) => addressesOf(part.sizes, SCREENS));
  assert.deepEqual([...all].sort(), [...addressesOf(SIZES, SCREENS)].sort());
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(ADDRESS_PARTS.flatMap((part) => part.blocks), ADDRESS_BLOCKS);
  for (const part of ADDRESS_PARTS) assert.ok(Number.isInteger(part.limitS) && part.limitS > 0 && part.limitS <= 1800, `${part.name}: ${part.limitS}`);
  assert.equal(wholeCountOf(`a line\n${PROOF.line}\nanother`), 51);
});

test('the proof is red on a table that leaves an address out, opens one twice, opens a stranger or loses a block', () => {
  const table = (change) => ADDRESS_PARTS.map((part) => ({ ...part, ...(change[part.name] ?? {}) }));
  const out = partsProof(SIZES, SCREENS, table({ ipad: { sizes: [] } }));
  assert.equal(out.ok, false);
  assert.equal(out.problems.length, 17);
  assert.match(out.line, /^every-address: THE PARTS ARE NOT THE WHOLE LIST, EACH ONCE: 34 of 51 addresses are opened by exactly one part \(desktop 17, ipad 0, iphone 17, frames 0, window 0\); ipad 01-screen is opened by 0 parts; .* and 11 more$/);
  assert.equal(wholeCountOf(out.line), null);
  const twice = partsProof(SIZES, SCREENS, table({ frames: { sizes: ['desktop'] } }));
  assert.equal(twice.ok, false);
  assert.ok(twice.problems.includes('desktop 01-screen is opened by 2 parts'));
  const stranger = partsProof(SIZES, SCREENS, table({ window: { sizes: ['watch'] } }));
  assert.ok(stranger.problems.includes('watch 01-screen (part window) is no address of the whole list'));
  const lost = partsProof(SIZES, SCREENS, table({ window: { blocks: ['whole-window'] } }));
  assert.deepEqual(lost.problems, ['the block set-address is run by 0 parts']);
  const both = partsProof(SIZES, SCREENS, table({ window: { blocks: ['whole-window', 'set-address', 'keys', 'a-new-one'] } }));
  assert.deepEqual(both.problems, ['a-new-one (part window) is no block of the file', 'the block keys is run by 2 parts']);
});

test('a run\'s plan: the whole with no part, a part\'s own row, null for a name that is none', () => {
  assert.deepEqual(partPlan(null, SIZES), { name: null, sizes: SIZES, blocks: ADDRESS_BLOCKS, limitS: null });
  // The short pass names no part and one size: it still runs every block its own lines let it (the file's `!SHORT`).
  assert.deepEqual(partPlan(null, ['desktop']).sizes, ['desktop']);
  assert.deepEqual(partPlan('ipad', SIZES), { name: 'ipad', sizes: ['ipad'], blocks: [], limitS: 900 });
  assert.deepEqual(partPlan('window', SIZES), { name: 'window', sizes: [], blocks: ['whole-window', 'set-address'], limitS: 1800 });
  assert.equal(partPlan('4', SIZES), null);
  assert.equal(partPlan('', SIZES), null);
  assert.deepEqual(ADDRESS_PART_NAMES, ['desktop', 'ipad', 'iphone', 'frames', 'window']);
});

test('a part\'s count line is read whole, and only its own', () => {
  const line = count('iphone', 17, 0, 17, 2, '357.0');
  assert.deepEqual(addressCountLineOf(`before\n${line}\nafter`, 'iphone'), { line, addresses: 17, blocks: 0, stills: 17, failed: 2 });
  assert.equal(addressCountLineOf(line, 'ipad'), null);
  assert.equal(addressCountLineOf('every-address: 17 addresses on 3 frames, 51 stills', 'iphone'), null);
  const over = `${count('frames', 0, 4, 0, 0, '1800.0')}; NOT DONE: OVER THE LIMIT of 1800 s, the part's own, a guard against a hang`;
  assert.equal(addressCountLineOf(over, 'frames').line, over);
});

test('the gate\'s line: green only where every part ended 0 with its count line and the parts are the list in sum', () => {
  const line = addressPartsLine(GREEN);
  assert.equal(line.pass, true);
  assert.match(line.note, /^part desktop: exit 0, "every-address, part desktop: 17 addresses, 0 blocks, 17 stills, 0 failed, in 12\.3 s \(over the world\)", 10 s, the whole of it: out\/work\/gate\/every-address-world-desktop\.log; part ipad: /);
  assert.ok(line.note.endsWith('; together 51 addresses of the list\'s 51, each once by the parts\' own proof line, 51 stills, 0 failed'));
  // A part that failed a line: red, with its last line.
  const red = GREEN.map((run) => (run.part === 'iphone' ? { ...run, status: 1, text: `${PROOF.line}\n${count('iphone', 17, 0, 17, 1)}\n`, stderr: 'iphone 15-search: page: Error: boom\nevery-address: 1 failed\n' } : run));
  const failed = addressPartsLine(red);
  assert.equal(failed.pass, false);
  assert.ok(failed.note.includes('part iphone: exit 1, "every-address, part iphone: 17 addresses, 0 blocks, 17 stills, 1 failed, in 12.3 s (over the world)", 10 s, its last line: "every-address: 1 failed"'));
  assert.ok(failed.note.endsWith('51 stills, 1 failed'));
  // A part with no count line (a browser that ended, a limit of the gate's): red, said so, and no sum.
  const cut = addressPartsLine(GREEN.map((run) => (run.part === 'window' ? { ...run, status: 124, text: 'every-address: the whole window\'s steps\n' } : run)));
  assert.equal(cut.pass, false);
  assert.ok(cut.note.includes('part window: exit 124, NO COUNT LINE (its last line: "every-address: the whole window\'s steps"), 10 s, the whole of it: out/work/gate/every-address-world-window.log'));
  assert.ok(cut.note.endsWith('the sum is not given: a part wrote no count line'));
  // A part over its own limit: its count line says NOT DONE and its exit is 3.
  const over = addressPartsLine(GREEN.map((run) => (run.part === 'frames' ? { ...run, status: 3, text: `${PROOF.line}\n${count('frames', 0, 4, 0, 0)}; NOT DONE: OVER THE LIMIT of 1800 s, the part's own, a guard against a hang\n` } : run)));
  assert.equal(over.pass, false);
  assert.ok(over.note.includes('NOT DONE: OVER THE LIMIT of 1800 s'));
  // A part not run; a part that ended 0 with 0 failed and fewer addresses than its share; a part with no proof line.
  assert.equal(addressPartsLine(GREEN.slice(0, 4)).pass, false);
  assert.ok(addressPartsLine(GREEN.slice(0, 4)).note.includes('part window: NOT RUN'));
  const short = addressPartsLine(GREEN.map((run) => (run.part === 'ipad' ? green('ipad', 16, 0) : run)));
  assert.equal(short.pass, false);
  assert.ok(short.note.includes('together 50 addresses of the list\'s 51: NOT THE WHOLE LIST'));
  const unproven = addressPartsLine(GREEN.map((run) => (run.part === 'ipad' ? { ...run, text: `${count('ipad', 17, 0, 17, 0)}\n` } : run)));
  assert.equal(unproven.pass, false);
  assert.ok(unproven.note.includes('THE WHOLE LIST\'S COUNT IS NOT PROVEN'));
  assert.equal(addressPartsLine([]).pass, false);
});

test('each part has a kept file of its own, and what it wrote as errors goes in after what it printed', () => {
  assert.deepEqual(ADDRESS_PART_NAMES.map((part) => addressPartKept(part)), ['desktop', 'ipad', 'iphone', 'frames', 'window'].map((part) => `out/work/gate/every-address-world-${part}.log`));
  assert.equal(addressPartKept('ipad', false), 'out/work/gate/every-address-ipad.log');
  assert.equal(addressPartText('a\nb\n', ''), 'a\nb\n');
  assert.equal(addressPartText('a\n', 'x failed\n'), 'a\n\n--- written as errors (stderr) ---\nx failed\n');
  assert.equal(addressPartText(undefined, undefined), '');
});

test('the walk in its parts is the whole walk for the reader of what a build\'s pages asked for', () => {
  assert.deepEqual(WALK_PARTS, ADDRESS_PART_NAMES.map((part) => `tests/every-address.mjs --world --part ${part}`));
  assert.equal(walkedBy([WALK]), true);
  assert.equal(walkedBy(['tests/no-magenta.mjs', ...WALK_PARTS]), true);
  assert.equal(walkedBy(WALK_PARTS.slice(1)), false);
  // A part that ended red is entered under other words, and is no part of a walk.
  assert.equal(walkedBy([...WALK_PARTS.slice(1), `${WALK_PARTS[0]} (exit 1)`]), false);
  assert.equal(walkedBy([`${WALK} (exit 1)`]), false);
  assert.equal(walkedBy([]), false);
});

test('the file refuses a part that is none, and a part with --short, before any browser opens', () => {
  const run = (...args) => spawnSync(process.execPath, ['tests/every-address.mjs', ...args], { cwd: ROOT, encoding: 'utf8' });
  const none = run('--world', '--part', '4');
  assert.equal(none.status, 2);
  assert.equal(none.stderr.trim(), 'every-address: --part 4 is no part of this file; the parts are desktop, ipad, iphone, frames, window, or none for the whole');
  const bare = run('--part');
  assert.equal(bare.status, 2);
  const short = run('--short', '--part', 'desktop');
  assert.equal(short.status, 2);
  assert.match(short.stderr, /--part and --short do not go together/);
});

test('the file and the gate read the one table', () => {
  const file = readFileSync(join(ROOT, 'tests', 'every-address.mjs'), 'utf8');
  assert.ok(file.includes("import { ADDRESS_PART_NAMES, partPlan, partsProof } from '../tools/lib/address-parts.mjs';"));
  assert.ok(file.includes('for (const size of PLAN.sizes) {'));
  // Every block of the table is asked for by its name once in the file, and no block runs unasked.
  for (const block of ADDRESS_BLOCKS) assert.equal(file.split(`runs('${block}')`).length - 1, 1, block);
  assert.equal((file.match(/runs\('[a-z-]+'\)/g) ?? []).length, ADDRESS_BLOCKS.length);
  assert.equal((file.match(/^ {2}if \(!SHORT\) \{$/gm) ?? []).length, 0, 'a block of the file is under no part');
  assert.ok(file.includes("const proof = partsProof(['desktop', 'ipad', 'iphone'], ALL_SCREENS);"));
  assert.ok(file.includes('if (!proof.ok) failures.push(proof.line);'));
  const gate = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  assert.ok(gate.includes("const one = timed(() => heavy('tests/every-address.mjs', '--world', '--part', part.name));"));
  assert.ok(gate.includes('writeFileSync(join(ROOT, addressPartKept(part.name)), addressPartText(one.text, clean(one.stderr)));'));
  assert.ok(gate.includes('const line = addressPartsLine(runs);'));
  assert.ok(!gate.includes("heavy('tests/every-address.mjs', '--world'))"), 'the gate still runs the walk over the world whole');
});
