// npm run build: checks the whole config against what is on disk, then makes
// the static site in dist/, then checks what was made.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, gatherFacts, loadSource, readJson } from './lib/facts.mjs';

const full = process.argv.includes('--hash-pictures');

function filesUnder(folder) {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

const { module: validator, close } = await loadSource('/src/core/config/validate.ts');
const failures = validator.validateConfig(readJson('config/showcase.json'), gatherFacts({ hashPictures: full }));
await close();
if (failures.length > 0) {
  console.error(`config/showcase.json failed ${failures.length} check(s):`);
  for (const line of failures) console.error(`- ${line}`);
  process.exit(1);
}
console.log(`config: ok${full ? ' (every approved picture hashed)' : ''}`);

const { build } = await import('vite');
await build({ root: ROOT, logLevel: 'warn' });

// What was made.
const dist = join(ROOT, 'dist');
const problems = [];
// Hosts named anywhere in the built text. Named, not called: the proof that capture calls nothing outside is `npm run determinism`.
const hosts = new Set();
if (!existsSync(join(dist, 'index.html'))) problems.push('dist/index.html is missing.');
const files = existsSync(dist) ? filesUnder(dist) : [];
let bytes = 0;
for (const file of files) {
  bytes += statSync(file).size;
  if (!/\.(html|js|css)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  const name = file.slice(dist.length + 1);
  if (/src\/film\/|data\/recorded\//.test(text)) problems.push(`${name} names src/film/ or data/recorded/.`);
  if (name.endsWith('.html')) {
    for (const found of text.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (!found[1].startsWith('./') && !found[1].startsWith('data:')) problems.push(`${name}: the path ${found[1]} is not relative.`);
    }
  }
  if (/perplexity/i.test(text)) problems.push(`${name} carries the maker's name.`);
  for (const found of text.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) hosts.add(found[1].toLowerCase());
}
if (problems.length > 0) {
  console.error('dist/ failed its checks:');
  for (const line of [...new Set(problems)]) console.error(`- ${line}`);
  process.exit(1);
}
console.log(`dist: ok, ${files.length} files, ${(bytes / 1024).toFixed(0)} kB, relative paths, no server code`);
console.log(`hosts named in the built text (none is called in capture; see determinism): ${[...hosts].sort().join(', ') || 'none'}`);
