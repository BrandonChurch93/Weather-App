// npm run strict
// Fails on a bare pow, normalize, asin, acos or atan in a shader, on a fragment
// shader that reads more than 16 textures and on any point that can be larger
// than 511 px; warns above 12 textures and on any point at all
// (kit/03-METHOD.md, 16. Devices and budgets; kit/05-ARCHITECTURE.md, The
// helper commands). It reads the shader text in src/ as written: text put into
// a shader by `${...}` is read where it is written, not where it lands, so a
// texture count is the count of that one piece. Writes out/work/strict/strict.json.
// Exit 0: nothing fails. Exit 1: at least one line fails.
import { join } from 'node:path';
import { WORK, writeJson } from './lib/record.mjs';
import { machine } from './lib/facts.mjs';
import { GUARDED, MOST_POINT_PX, MOST_TEXTURES, WARN_TEXTURES, scanAll } from './lib/strict.mjs';

const found = scanAll();
const most = found.shaders.reduce((best, shader) => (shader.textures > best.textures ? shader : best), { textures: 0, at: 'none' });
writeJson(join(WORK, 'strict', 'strict.json'), {
  tool: 'strict.mjs', machine: machine(), guarded: GUARDED, limits: { textures: MOST_TEXTURES, warnTextures: WARN_TEXTURES, pointPx: MOST_POINT_PX },
  files: found.files, fragmentShaders: found.shaders.length, mostTextures: most, fails: found.fails, warns: found.warns,
});
for (const line of found.warns) console.log(`warn  ${line}`);
for (const line of found.fails) console.log(`FAIL  ${line}`);
console.log(`strict: ${found.files} files of src/, ${found.shaders.length} fragment shader texts, most textures in one ${most.textures} (${most.at}); ${found.fails.length} fail, ${found.warns.length} warn`);
process.exit(found.fails.length === 0 ? 0 : 1);
