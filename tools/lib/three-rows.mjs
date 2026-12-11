// three's own shader text, let out of the built text's reading BY EXACT TEXT ONLY (tools/lib/strict.mjs, net 2;
// the lead's ruling of Dec 10, 2026, 7:55 PM MT, (f)). three writes its shaders with bare normalize( and pow(, and
// its text arrives at the driver with ours. A row of a built text that holds a bare call is three's own only where
// it is, to the letter, a row of THREE_ROWS; nothing is let out by a pattern, by a name or by where it stands.
//
// A row: one statement of a shader text in the one form of `builtForm` (cut at `;`, `{` and `}`). Each row here was
// SEEN in a text the built app handed the driver and FOUND in three's own source (node_modules/three/src), and
// tests/tools-strict-nets.test.mjs fails when a row is no longer found there: a three that changed a row no longer
// vouches for it, and the row is then ours to read.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './facts.mjs';
import { builtForm } from './strict.mjs';

/** The rows, each with the date it was seen and where three holds it. Kept in the order they were entered. */
export const THREE_ROWS = [
  { row: 'return vec4(mix(pow(value.rgb*.9478672986+vec3(.0521327014),vec3(2.4)),value.rgb*.0773993808,vec3(lessThanEqual(value.rgb,vec3(.04045)))),value.a)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/colorspace_pars_fragment.glsl.js' },
  { row: 'return vec4(mix(pow(value.rgb,vec3(.41666))*1.055-vec3(.055),value.rgb*12.92,vec3(lessThanEqual(value.rgb,vec3(.0031308)))),value.a)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/colorspace_pars_fragment.glsl.js' },
  { row: 'return normalize((matrix*vec4(dir,0.)).xyz)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/WebGLCubeRenderTarget.js' },
  { row: 'return normalize((vec4(normal,0.)*viewMatrix).xyz)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/common.glsl.js' },
  { row: 'return normalize((vec4(dir,0.)*viewMatrix).xyz)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/common.glsl.js' },
  { row: 'float u=atan(dir.z,dir.x)*RECIPROCAL_PI2+.5', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/common.glsl.js' },
  { row: 'float v=asin(clamp(dir.y,-1.,1.))*RECIPROCAL_PI+.5', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/common.glsl.js' },
  { row: 'return pow((color*(6.2*color+.5))/(color*(6.2*color+1.7)+.06),vec3(2.2))', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js' },
  { row: 'color=pow(max(vec3(0.),color),vec3(2.2))', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js' },
];

/** three's own source, each file in the one form, read once. */
let source = null;
function threeSource(root) {
  if (source && source.root === root) return source.files;
  const files = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.js')) files.push({ file: full.slice(root.length + 1), text: builtForm(readFileSync(full, 'utf8')) });
    }
  };
  walk(join(root, 'node_modules', 'three', 'src'));
  source = { root, files };
  return files;
}

/** The file of three's source that holds `row` to the letter (in the one form), or null. */
export function threeHolds(row, root = ROOT) {
  const found = threeSource(root).find((one) => one.text.includes(row));
  return found ? found.file : null;
}

/** three's version as the tree's own copy says it. */
export const threeVersion = (root = ROOT) => JSON.parse(readFileSync(join(root, 'node_modules', 'three', 'package.json'), 'utf8')).version;
