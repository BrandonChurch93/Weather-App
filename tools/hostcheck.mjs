// npm run hostcheck [-- --folder dist]
// The host check on a clean build (kit/05-ARCHITECTURE.md, The helper commands
// and Hosting and the live address): the size of what is published, and every
// published byte scanned for a maker's record and for a maker's name. It reads
// the folder and calls nothing. Run `npm run build` first.
//
//   fails on: a file over repo.maxFileMb; a maker's record in a picture (a C2PA
//   or JUMBF box, a PNG chunk that is not picture data, EXIF or XMP in a JPEG);
//   a maker's name in any byte, as plain text or as UTF-16.
//   measures only: the whole size, the code (.js, as it is and gzipped) beside
//   perf.codeKb, and the largest files. Which of the two code sizes the limit
//   means is not written in the kit, so the code size is printed and not judged.
//
// Written to out/work/hostcheck.json. Ends 0 clean, 1 on a find.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { ROOT, machine, readJson, sha256 } from './lib/facts.mjs';
import { WORK, arg, writeJson } from './lib/record.mjs';
import { NAMES, recordsIn } from './lib/makers.mjs';

const config = readJson('config/showcase.json');
const folder = join(ROOT, arg('folder', 'dist'));
if (!existsSync(folder)) {
  console.error(`${relative(ROOT, folder)} is not there. Run npm run build first.`);
  process.exit(1);
}
const under = (dir) => readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap((entry) => (entry.isDirectory() ? under(join(dir, entry.name)) : [join(dir, entry.name)]));
const files = under(folder);
const finds = [];
const sizes = [];
let bytes = 0;
let code = 0;
let codeGzip = 0;
const all = [];
for (const file of files) {
  const name = relative(folder, file);
  const data = readFileSync(file);
  bytes += data.length;
  sizes.push([data.length, name]);
  all.push(`${sha256(data)}  ${name}`);
  if (name.endsWith('.js')) {
    code += data.length;
    codeGzip += gzipSync(data, { level: 9 }).length;
  }
  if (data.length > config.repo.maxFileMb * 1024 * 1024) finds.push(`${name}: ${(data.length / 1048576).toFixed(1)} MB, over ${config.repo.maxFileMb} MB`);
  for (const find of recordsIn(data, name)) finds.push(`${name}: ${find}`);
}
sizes.sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1));
const kB = (n) => `${(n / 1024).toFixed(0)} kB`;
console.log(`hostcheck ${relative(ROOT, folder)}: ${files.length} files, ${kB(bytes)}; code ${kB(code)} as it is, ${kB(codeGzip)} gzipped (perf.codeKb ${config.perf.codeKb}, not judged here)`);
console.log(`  largest: ${sizes.slice(0, 5).map(([size, name]) => `${name} ${kB(size)}`).join('; ')}`);
console.log(`  every byte scanned for: ${NAMES.join(', ')}; and each picture for a record that is not picture data`);
writeJson(join(WORK, 'hostcheck.json'), {
  what: 'hostcheck', folder: relative(ROOT, folder), folderSha256: sha256(all.join('\n')), files: files.length, bytes, codeBytes: code, codeGzipBytes: codeGzip,
  limits: { maxFileMb: config.repo.maxFileMb, codeKb: config.perf.codeKb }, largest: sizes.slice(0, 10).map(([size, name]) => ({ name, bytes: size })),
  scannedFor: NAMES, finds, machine: machine(), toolSha256: sha256(readFileSync(new URL(import.meta.url))),
});
if (finds.length > 0) {
  for (const find of finds) console.error(`FAIL ${find}`);
  console.error(`hostcheck: ${finds.length} find${finds.length === 1 ? '' : 's'}`);
  process.exit(1);
}
console.log('hostcheck: clean, no maker\'s record and no maker\'s name in any byte');
