// npm run measure -- <unit> [--list] [--sheet <path>]
// Runs the measures of the unit being judged (kit/07-QUALITY-BAR.md, Measures):
// every test the unit's sheet names on its "Test" and "Tests" rows
// (kit/sheets/<unit>.md), and records what each found with the commit it was
// run on, apart from anything a critic says.
//
// A name on the sheet is looked for in tests/ three ways, in this order: a file
// of that name (tests/<name>.test.ts or .mjs); a file whose name ends in it
// (`rigid-glass` is tests/camera-rigid-glass.test.ts); a test file whose text
// holds the name (a hyphened name only: one plain word such as `turn` may be a
// word of the app and not a test). A name found in none of them is listed as
// "no test found": the tool does not say such a measure passes. Each file found is run once
// through `npm run test -- <file's name>`.
//
//   out/work/measure/<unit>.json   the record: commit, sheet hash, each name, its file, pass or fail
//   out/work/measure/<unit>.log    what each run printed
//
// `--list` prints the names and their files and runs nothing.
// Ends 0 when every test found passes, 1 when one fails. A name with no test
// does not fail the run: it is counted and printed, for the unit's owner.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, machine, readJson, sha256 } from './lib/facts.mjs';
import { WORK, arg, flag, writeJson } from './lib/record.mjs';

/**
 * The tests a unit's sheet gives on its "Test" and "Tests" rows, in the order of the sheet.
 * A row is a list of names when it starts with one in backticks: each item of the list (cut at commas and
 * semicolons, brackets left out) that starts with a name gives that name. A word in backticks later in an item
 * (`capture`, `turn`) is a word of the app, not a test. A row that starts with plain words is a test written in
 * words: it has no name to find a test by, and is returned apart.
 * Each carries the heading it stands under (the part that owns it) and the row's source cell.
 */
export function testsOnSheet(text) {
  const names = [];
  const inWords = [];
  let under = '';
  for (const line of text.split('\n')) {
    const heading = /^#{2,4}\s+(.*)$/.exec(line);
    if (heading) under = heading[1].trim();
    const cells = line.split('|').map((cell) => cell.trim());
    if (cells.length < 4 || !/^Tests?$/.test(cells[1])) continue;
    const source = cells.slice(3, -1).join(' | ').replace(/`/g, '');
    let cell = cells[2];
    for (let before = ''; before !== cell;) {
      before = cell;
      cell = cell.replace(/\([^()]*\)/g, '');
    }
    const found = cell.split(/[,;]/).map((item) => /^\s*`([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`/.exec(item)).filter(Boolean).map((m) => m[1]);
    if (found.length === 0) inWords.push({ under, source, says: cells[2] });
    for (const name of found) if (!names.some((one) => one.name === name)) names.push({ name, under, source });
  }
  return { names, inWords };
}

/** The names alone. */
export const namesOnSheet = (text) => testsOnSheet(text).names.map((one) => one.name);

/** Where a name's test is: { file, how } or null. `files` maps a test file's name to its text. */
export function fileOf(name, files) {
  const all = [...files.keys()].sort();
  const stem = (file) => file.replace(/\.test\.(ts|mjs)$/, '');
  const exact = all.find((file) => stem(file) === name);
  if (exact) return { file: stem(exact), how: 'a file of that name' };
  const ends = all.filter((file) => stem(file).endsWith(`-${name}`));
  if (ends.length === 1) return { file: stem(ends[0]), how: 'a file whose name ends in it' };
  // One plain word (`turn`, `capture`) is in the text of many tests without being their name: only a hyphened name is looked for in the text.
  if (!name.includes('-')) return null;
  const holds = all.filter((file) => new RegExp(`(^|[^a-z0-9-])${name}([^a-z0-9-]|$)`).test(files.get(file)));
  if (holds.length > 0) return { file: stem(holds[0]), how: `named in the text of ${holds.length} test file${holds.length === 1 ? '' : 's'}`, also: holds.slice(1).map(stem) };
  return null;
}

const here = process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());
if (here) {
  const unit = process.argv.slice(2).find((word, at, all) => !word.startsWith('--') && !(at > 0 && all[at - 1] === '--sheet'));
  if (!unit || !/^[a-z0-9-]+$/.test(unit)) {
    console.error('Usage: npm run measure -- <unit> [--list] [--sheet <path>]');
    process.exit(2);
  }
  const sheetPath = arg('sheet', join('kit', 'sheets', `${unit}.md`));
  if (!existsSync(join(ROOT, sheetPath))) {
    console.error(`${sheetPath} is not there: the unit has no sheet to read its measures from.`);
    process.exit(1);
  }
  const sheet = readFileSync(join(ROOT, sheetPath), 'utf8');
  const files = new Map(readdirSync(join(ROOT, 'tests')).filter((file) => /\.test\.(ts|mjs)$/.test(file) && !file.startsWith('tools-')).map((file) => [file, readFileSync(join(ROOT, 'tests', file), 'utf8')]));
  const read = testsOnSheet(sheet);
  const names = read.names.map((one) => ({ ...one, ...(fileOf(one.name, files) ?? { file: null, how: 'no test found' }) }));
  const toRun = [...new Set(names.filter((one) => one.file).map((one) => one.file))].sort();
  console.log(`measure ${unit}: ${names.length} names on ${sheetPath}, ${names.filter((one) => one.file).length} with a test in ${toRun.length} files, ${names.filter((one) => !one.file).length} with no test found; ${read.inWords.length} tests written in words, with no name`);
  // The names with no test, by the part of the sheet that owns each: a list to paste into orders.
  const owedList = () => {
    const groups = new Map();
    for (const one of names.filter((each) => !each.file)) {
      const key = `${one.under} (${one.source})`;
      groups.set(key, [...(groups.get(key) ?? []), one.name]);
    }
    return [...groups].map(([key, list]) => `- ${key}: ${list.map((name) => `\`${name}\``).join(', ')}`);
  };
  if (flag('list')) {
    for (const one of names) console.log(`  ${one.name}: ${one.file ? `tests/${one.file} (${one.how})` : 'no test found'}`);
    console.log(`no test found, by the part that owns each (${names.filter((one) => !one.file).length}):`);
    for (const line of owedList()) console.log(line);
    process.exit(0);
  }
  mkdirSync(join(WORK, 'measure'), { recursive: true });
  const git = (...words) => spawnSync('git', words, { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const results = {};
  let log = '';
  for (const file of toRun) {
    const began = process.hrtime.bigint();
    const run = spawnSync(process.execPath, [join(ROOT, 'tools', 'test.mjs'), file], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, CI: '1', NO_COLOR: '1' } });
    const seconds = Number(process.hrtime.bigint() - began) / 1e9;
    results[file] = run.status === 0 ? 'pass' : 'fail';
    log += `=== tests/${file}: ${results[file]} (exit ${run.status})\n${run.stdout}${run.stderr}\n`;
    console.log(`  tests/${file}: ${results[file]}, ${seconds.toFixed(1)} s`);
  }
  writeFileSync(join(WORK, 'measure', `${unit}.log`), log);
  const failed = toRun.filter((file) => results[file] === 'fail');
  const none = names.filter((one) => !one.file).map((one) => one.name);
  // No time and no seconds in the record: the same commit and sheet give the same bytes.
  writeJson(join(WORK, 'measure', `${unit}.json`), {
    what: `measures of ${unit}`, unit, commit: git('rev-parse', 'HEAD'), treeClean: git('status', '--porcelain') === '', sheet: sheetPath, sheetSha256: sha256(sheet),
    configSha256: sha256(readFileSync(join(ROOT, 'config', 'showcase.json'))), toolSha256: sha256(readFileSync(new URL(import.meta.url))),
    inWords: read.inWords,
    names: names.map((one) => ({ name: one.name, under: one.under, source: one.source, file: one.file ? `tests/${one.file}` : null, how: one.how, result: one.file ? results[one.file] : 'no test found' })),
    files: results, failed, noTestFound: none, machine: machine(), fps: readJson('config/showcase.json').film.fps,
  });
  if (none.length > 0) {
    console.log(`no test found, by the part that owns each (${none.length}):`);
    for (const line of owedList()) console.log(line);
  }
  console.log(`measure ${unit}: ${toRun.length - failed.length} of ${toRun.length} files pass${failed.length > 0 ? `; FAIL ${failed.join(', ')}` : ''}; ${none.length} names with no test found`);
  process.exit(failed.length > 0 ? 1 : 0);
}
