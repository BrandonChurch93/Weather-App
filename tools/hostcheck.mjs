// npm run hostcheck [-- --folder dist]
// The host check on a clean build (kit/05-ARCHITECTURE.md, The helper commands
// and Hosting and the live address): the size of what is published, and every
// published byte scanned for a maker's record and for a maker's name. It reads
// the folder and calls nothing. Run `npm run build` first.
//
//   fails on: the program over perf.codeKb, compressed (gzip, level 9, each file
//   alone, summed: the .js chunks that are program, and the style sheets); a
//   file over repo.maxFileMb; a maker's record in a picture (a C2PA or JUMBF
//   box, a PNG chunk that is not picture data, EXIF or XMP in a JPEG); a maker's
//   name in any byte, as plain text or as UTF-16.
//   measures only: the data chunks (tools/lib/chunks.mjs holds the rule that
//   tells data from program: a chunk that imports nothing and runs nothing),
//   which count toward perf.firstPaintMb and perf.loadedMb, not judged here;
//   the whole size; the largest files.
//   information only (decision D531): THE FIRST FILES, the program files index.html
//   itself names (script, style sheet, preloaded module; tools/lib/first-files.mjs),
//   compressed the same way. perf.codeKb's sum is every program file, so a door made
//   lazy does not lower the sum; it lowers this. Not judged.
//
// Written to out/work/hostcheck.json. Ends 0 clean, 1 on a find.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { ROOT, machine, readJson, sha256 } from './lib/facts.mjs';
import { WORK, arg, writeJson } from './lib/record.mjs';
import { NAMES, recordsIn } from './lib/makers.mjs';
import { isData } from './lib/chunks.mjs';
import { firstFilesOf } from './lib/first-files.mjs';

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
const program = { files: 0, bytes: 0, gzip: 0, largest: [] };
const data = { files: 0, bytes: 0, gzip: 0, largest: [] };
const all = [];
for (const file of files) {
  const name = relative(folder, file);
  const bytesOf = readFileSync(file);
  bytes += bytesOf.length;
  sizes.push([bytesOf.length, name]);
  all.push(`${sha256(bytesOf)}  ${name}`);
  if (/\.(js|mjs|css)$/.test(name)) {
    const into = name.endsWith('.css') || !isData(bytesOf.toString('utf8')) ? program : data;
    const gzip = gzipSync(bytesOf, { level: 9 }).length;
    into.files += 1;
    into.bytes += bytesOf.length;
    into.gzip += gzip;
    into.largest.push({ name, bytes: bytesOf.length, gzipBytes: gzip });
  }
  if (bytesOf.length > config.repo.maxFileMb * 1024 * 1024) finds.push(`${name}: ${(bytesOf.length / 1048576).toFixed(1)} MB, over ${config.repo.maxFileMb} MB`);
  for (const find of recordsIn(bytesOf, name)) finds.push(`${name}: ${find}`);
}
for (const group of [program, data]) group.largest = group.largest.sort((a, b) => b.gzipBytes - a.gzipBytes || (a.name < b.name ? -1 : 1)).slice(0, 5);
const indexHtml = join(folder, 'index.html');
const firstNames = existsSync(indexHtml) ? firstFilesOf(readFileSync(indexHtml, 'utf8')).filter((name) => /\.(js|mjs|css)$/.test(name) && existsSync(join(folder, name))) : [];
const first = { files: firstNames.length, bytes: 0, gzip: 0, names: firstNames };
for (const name of firstNames) { const bytesOf = readFileSync(join(folder, name)); first.bytes += bytesOf.length; first.gzip += gzipSync(bytesOf, { level: 9 }).length; }
const limit = config.perf.codeKb * 1024;
const share = program.gzip / limit;
if (program.gzip > limit) finds.push(`the program is ${(program.gzip / 1024).toFixed(0)} kB compressed, over perf.codeKb ${config.perf.codeKb} kB`);
sizes.sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1));
const kB = (n) => `${(n / 1024).toFixed(0)} kB`;
console.log(`hostcheck ${relative(ROOT, folder)}: ${files.length} files, ${kB(bytes)}`);
console.log(`  program: ${kB(program.gzip)} compressed of ${config.perf.codeKb} kB (perf.codeKb), ${(share * 100).toFixed(0)}% of the limit; ${program.files} files, ${kB(program.bytes)} as written; largest ${program.largest.slice(0, 3).map((one) => `${one.name} ${kB(one.gzipBytes)}`).join('; ')}`);
console.log(`  the first files, information only: ${first.gzip.toLocaleString('en-US')} B compressed in ${first.files} file${first.files === 1 ? '' : 's'} index.html names itself (${first.bytes.toLocaleString('en-US')} B as written), of the program's ${program.gzip.toLocaleString('en-US')} B; the rest is fetched by the program after it runs`);
console.log(`  data, apart and not judged here: ${kB(data.gzip)} compressed; ${data.files} chunks, ${kB(data.bytes)} as written; largest ${data.largest.slice(0, 3).map((one) => `${one.name} ${kB(one.gzipBytes)}`).join('; ')}`);
console.log(`  largest files: ${sizes.slice(0, 5).map(([size, name]) => `${name} ${kB(size)}`).join('; ')}`);
console.log(`  every byte scanned for: ${NAMES.join(', ')}; and each picture for a record that is not picture data`);
writeJson(join(WORK, 'hostcheck.json'), {
  what: 'hostcheck', folder: relative(ROOT, folder), folderSha256: sha256(all.join('\n')), files: files.length, bytes, program, first, data, programShareOfLimit: Number(share.toFixed(4)),
  limits: { maxFileMb: config.repo.maxFileMb, codeKb: config.perf.codeKb }, largest: sizes.slice(0, 10).map(([size, name]) => ({ name, bytes: size })),
  scannedFor: NAMES, finds, machine: machine(), toolSha256: sha256(readFileSync(new URL(import.meta.url))),
});
if (finds.length > 0) {
  for (const find of finds) console.error(`FAIL ${find}`);
  console.error(`hostcheck: ${finds.length} find${finds.length === 1 ? '' : 's'}`);
  process.exit(1);
}
console.log('hostcheck: clean, no maker\'s record and no maker\'s name in any byte');
