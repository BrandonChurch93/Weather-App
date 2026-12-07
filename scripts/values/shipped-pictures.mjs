// The shipped pictures' two lists, written from the folders (src/data/shippedPictures.ts, src/data/shippedSteps.ts).
//
//   node scripts/values/shipped-pictures.mjs           writes both files
//   node scripts/values/shipped-pictures.mjs --check   writes nothing; exit 1 where a file is not what the folders give
//
// Each list is a file of addresses and nothing else, so that its piece of the built site is literals alone and is
// counted as data, not as program (tools/lib/chunks.mjs). A picture is named once by its path from the repo's root and
// once by the import that gives its address on the app's own origin. tests/values-shipped-pictures.test.ts holds both
// files equal to what this script writes and every line to a file that is there.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHOWCASE = 'data/showcase';

/** Every file under a folder of the repo, by its path from the root, sorted. */
function filesUnder(folder) {
  const found = [];
  for (const entry of readdirSync(join(ROOT, folder), { withFileTypes: true })) {
    const at = `${folder}/${entry.name}`;
    if (entry.isDirectory()) found.push(...filesUnder(at));
    else found.push(at);
  }
  return found.sort();
}

/** A set's `pres` and `wind` pictures, and the `temp` and `cloud` pictures of its step 0. */
const FIRST = /^data\/showcase\/(day|kinds\/[^/]+)\/fields\/((.*\/)?(pres|wind)[^/]*|now\/(.*\/)?(temp|cloud))\.png$/;
/** The showcase day's `temp` and `cloud` pictures of steps 9 to 32: what the Map alone reads. */
const STEPS = /^data\/showcase\/day\/fields\/forecast\/(.*\/)?(temp|cloud)-f(09|[12][0-9]|3[0-2])\.png$/;
/** The two rain pictures the Map's rain headline is judged on; files of their own whatever their size. */
const RAIN = /^data\/showcase\/day\/fields\/rain\/(20260619-004500|20260619-014000)\.png$/;

export const LISTS = [
  {
    file: 'src/data/shippedPictures.ts',
    says: 'The `pres` and the `wind` pictures of the shipped sets and the `temp` and `cloud` pictures of step 0',
    has: (path) => (FIRST.test(path) ? '?url' : null),
  },
  {
    file: 'src/data/shippedSteps.ts',
    says: 'The pictures the Map alone reads: of the showcase day the `temp` and `cloud` pictures of its later steps (what a chip shows at a step, 7.6) and the two `rain` pictures its rain headline is judged on (3.11)',
    has: (path) => (STEPS.test(path) ? '?url' : RAIN.test(path) ? '?url&no-inline' : null),
  },
];

/** The text of one list as the folders give it. */
export function listText(list, files = filesUnder(SHOWCASE)) {
  const lines = files.map((path) => [path, list.has(path)]).filter(([, query]) => query !== null);
  return [
    `// ${list.says}: each a file of the site, named by its path from the`,
    "// repo's root and held by its address on the app's own origin. This file is a piece of the site of its own, fetched the",
    '// first time one of its pictures is asked for, and it is addresses alone, so the build counts it as data.',
    '// WRITTEN by scripts/values/shipped-pictures.mjs from the folders; no line by hand (tests/values-shipped-pictures.test.ts).',
    ...lines.map(([path, query], n) => `import p${n} from '../../${path}${query}';`),
    '',
    'const LIST: Record<string, string> = {',
    ...lines.map(([path], n) => `  '${path}': p${n},`),
    '};',
    'export default LIST;',
    '',
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  let wrong = 0;
  for (const list of LISTS) {
    const text = listText(list);
    const at = join(ROOT, list.file);
    let stands = null;
    try { stands = readFileSync(at, 'utf8'); } catch { stands = null; }
    const count = text.split('\n').filter((line) => line.startsWith('import ')).length;
    if (stands === text) console.log(`${list.file}: ${count} pictures, as the folders give it`);
    else if (check) { wrong += 1; console.log(`${list.file}: NOT what the folders give (${count} pictures there)`); }
    else { writeFileSync(at, text); console.log(`${list.file}: ${count} pictures, written`); }
  }
  process.exit(wrong > 0 ? 1 : 0);
}
