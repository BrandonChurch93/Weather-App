#!/usr/bin/env node
// npm run look: the look log (kit/05-ARCHITECTURE.md, The helper commands).
// It prints the "Look lock" section of kit/PROGRESS.md with the settings in force and their hashes.
// It reads only and writes nothing.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, CONFIG, readConfig, readProgress, section, sha256, lookSampleId } from './lib/progress.mjs';

// Canonical text of a value, keys in order, so a hash does not move with key order or spacing.
function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const config = readConfig();
const lock = section(readProgress(), 'Look lock');
const out = [];
out.push('# The look log');
out.push('');
out.push(`Look sample: \`${lookSampleId(config)}\`. Tone curve in force: ${config.look && config.look.toneCurve}.`);
out.push('');
out.push('## Look lock (kit/PROGRESS.md)');
out.push('');
out.push(lock && lock !== 'none' ? lock : 'none (not written yet: Phase 3 writes it on the look sample; until then every number below is a starting number)');
out.push('');
out.push('## Settings in force');
out.push('');
out.push(`- config/showcase.json: sha256 ${sha256(readFileSync(CONFIG))}`);
// The config blocks a picture hangs on. `look` is owned by kit/04-LOOK.md.
for (const key of ['look', 'world', 'camera', 'tiers', 'formats', 'kinds', 'motion']) {
  if (config[key] === undefined) continue;
  out.push(`- config block \`${key}\`: sha256 ${sha256(canon(config[key]))}`);
}
out.push('');
out.push('The `look` block:');
out.push('');
out.push('```json');
out.push(JSON.stringify(config.look, null, 2));
out.push('```');
out.push('');
// The look settings in src/core/ (owned by the quality team) and the shared world they light.
const files = [...walk(join(ROOT, 'src', 'core')), ...walk(join(ROOT, 'src', 'world'))];
out.push('## Look code in force (src/core/, src/world/)');
out.push('');
if (!files.length) out.push('none yet (nothing is scaffolded)');
for (const f of files) out.push(`- ${relative(ROOT, f)}: sha256 ${sha256(readFileSync(f)).slice(0, 16)}`);
if (files.length) out.push(`\nAll of it together: sha256 ${sha256(files.map((f) => `${relative(ROOT, f)}:${sha256(readFileSync(f))}`).join('\n'))}`);
console.log(out.join('\n'));
