// npm run unasked -- [--dist <folder>] [--log <folder>] [--listed]
// The cover for what the build's mark does not prove, public/ and data/: THE SHIPPED FOLDER'S FILES THAT NO PAGE RECEIVED,
// by path (tools/lib/asked.mjs; the lead's ruling of Dec 8, 2026, 9:46 AM MT). Opens no browser and reads no file's body
// but index.html: the folder's paths and bytes against the log every server of the dist keeps (the folder out/work/asked/
// beside the build's tree, a file a process; or `--log`, or WEATHER_ASKED).
//   - files not asked that are on the one named list of files asked outside a walk are counted by their reason (`--listed`
//     prints them by path too);
//   - the rest are printed by path with their bytes, and summed by folder; a file of a shipped set, whose name in the folder
//     is hashed, is printed with where it came from (the build's own lists, dist/assets/shipped*.js);
//   - a path a page asked for that the folder does not hold is printed: a page asking for a file that is not shipped.
// A list is a VERDICT only where the log holds the whole walk (`WALK`, in one run or in every one of its parts,
// `WALK_PARTS`); before that it is of the runs so far.
// Exit 0: the whole walk is in the log and no file is unasked off the list. Exit 1: the whole walk is in the log and some
// are. Exit 3: no whole walk in the log yet (no verdict). Exit 2: no log, or the log is of another build than the folder's.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ASKED_OUTSIDE_A_WALK, WALK, WALK_PARTS, askedLogOf, folderFiles, indexOf, readAsked, sourcesOf, unaskedOf, walkedBy } from './lib/asked.mjs';
import { ROOT } from './lib/facts.mjs';
import { arg, flag } from './lib/record.mjs';

const dist = resolve(arg('dist', process.env.WEATHER_DIST || join(ROOT, 'dist')));
if (!existsSync(join(dist, 'index.html'))) { console.error(`${dist} holds no build (no index.html): npm run build first`); process.exit(2); }
const logFile = arg('log') ? resolve(arg('log')) : askedLogOf(dist);
const log = readAsked(logFile);
if (!log) {
  console.error(`no log of what this build's pages asked (${logFile ?? `${dist} is no tree's build: name one with --log`}): every tool and script that opens the app writes it; open the pages first`);
  process.exit(2);
}
if (log.index !== indexOf(dist) || (!arg('log') && log.dist !== dist)) {
  console.error(`the log is of another build than ${dist} holds (${logFile}): open this build's pages first`);
  process.exit(2);
}

const files = folderFiles(dist);
const read = unaskedOf(files, new Set(log.asked), ASKED_OUTSIDE_A_WALK, sourcesOf(dist));
const sum = (list) => list.reduce((total, file) => total + file.bytes, 0);
const count = (list, key) => {
  const by = new Map();
  for (const one of list) by.set(key(one), (by.get(key(one)) ?? 0) + 1);
  return [...by].map(([name, times]) => `${name} ${times}`).join(', ');
};
const runs = Object.entries(log.runs ?? {});
const walked = walkedBy(runs.map(([name]) => name));

console.log(`folder ${dist}; log ${logFile}; ${runs.length} run${runs.length === 1 ? '' : 's'} of it: ${runs.map(([name, times]) => `${name}${times > 1 ? ` (${times})` : ''}`).join(' | ')}`);
console.log(`asked: ${read.asked.files} of ${files.length} files, ${read.asked.bytes} of ${sum(files)} B`);
if (read.bare.length > 0) {
  console.log(`NOT ASKED, on no list: ${read.bare.length} files, ${sum(read.bare)} B`);
  const folders = new Map();
  for (const file of read.bare) {
    const folder = file.path.includes('/') ? file.path.slice(0, file.path.lastIndexOf('/')) : '.';
    const held = folders.get(folder) ?? { files: 0, bytes: 0 };
    folders.set(folder, { files: held.files + 1, bytes: held.bytes + file.bytes });
  }
  console.log(` by folder: ${[...folders].map(([folder, held]) => `${folder} ${held.files} files ${held.bytes} B`).join('; ')}`);
  for (const file of read.bare) console.log(`  ${file.path} ${file.bytes} B${file.from ? ` (${file.from})` : ''}`);
}
if (read.listed.length > 0) {
  console.log(`not asked, and listed as asked outside a walk: ${read.listed.length} files, ${sum(read.listed)} B (${count(read.listed, (file) => file.why)})`);
  if (flag('listed')) for (const file of read.listed) console.log(`   ${file.why}: ${file.path} ${file.bytes} B${file.from ? ` (${file.from})` : ''}`);
}
if ((log.missing ?? []).length > 0) {
  console.log(`ASKED AND NOT IN THE FOLDER: ${log.missing.length} (a page asked for a file that is not shipped, and was sent the app's page)`);
  for (const path of log.missing) console.log(`  ${path}`);
}
if (!walked) {
  console.log(`NO VERDICT: the log holds no run of the whole walk (${WALK}); the list is of the runs so far`);
  console.log(` the walk in its ${WALK_PARTS.length} parts is the whole walk too, each part ended 0: the log holds ${WALK_PARTS.filter((name) => runs.some(([run]) => run === name)).length} of them`);
  process.exit(3);
}
if (read.bare.length > 0) {
  console.log(`unasked: ${read.bare.length} files, ${sum(read.bare)} B, that no page of the whole walk received and no list names`);
  process.exit(1);
}
console.log('unasked: none; every file of the folder was received by a page of the whole walk or is on the list');
