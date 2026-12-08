// The build step that ships three without the shader text no material of a visitor's page asks for (the lead's rulings
// of Dec 7, 2026, 10:13 and 11:03 AM MT; tests/world-three-chunks.test.mjs is its proof). three keeps every material's
// shader in one table of named texts, `ShaderChunk`, and looks a text up by name when a program is made, so no build
// can tell which are never asked for: all 141 are shipped. A visitor's page makes shader materials of its own and, in
// the stand-ins' file alone, the basic and the line material; the names below are the texts those do not reach. Among
// them since the lead's ruling of Dec 7, 2026, 2:15 PM MT: three's own inner materials (the scene's background, a
// cube and an equirect map, the depth, the distance and the shadow passes) and the texts they alone include. No page
// gives a scene a background, casts a shadow or makes a cube map, so three never draws with one of them.
//
// The step takes each named row out of the table. The text behind a row is then read by nothing and the bundler
// leaves it out. A page that still asked for one would stop by the text's name and draw nothing without it: a shader
// that includes a text left out meets three's own throw (`Can not resolve #include <name>`), and a material whose own
// two shaders are left out is handed, in their place, one line that includes a name no row has (`<name>.left_out`),
// so three throws the same way and says which. It FAILS THE BUILD where a name is not a row of the table, where a kept text includes a dropped one,
// where three is not the version the list was read against and where three never passed through it. It is handed to
// the product's build alone, by tools/build.mjs beside the other lean steps and under their switch (BUILD_LEAN=0 and
// BUILD_LEAN=shaders ship three whole): the film's page, whose phone is a standard material, the dev server, the
// tests, the lab's pages and the looks' builds never meet it.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The version of three the list was read against: package.json pins the same, and the step reads it beside the file it changes. */
export const THREE_PINNED = '0.187.0';
/** The one file of three the app's build reads its shader table from, by its last names (node_modules may be a link). */
export const THREE_FILE = '/three/build/three.module.js';

/**
 * The rows left out of the table. Kept, and so not here: every text the basic material's two shaders include,
 * `common` and `tonemapping_pars_fragment` (the app's own shaders include them), and the
 * two names three reads by hand for every program's first lines, `colorspace_pars_fragment` and
 * `tonemapping_pars_fragment`: nothing includes the first, and without it no program of any material compiles.
 */
export const DROPPED_CHUNKS = Object.freeze([
  // What only a lit material includes (lambert, phong, toon, standard, physical, matcap, normal).
  'bumpmap_pars_fragment', 'clearcoat_normal_fragment_begin', 'clearcoat_normal_fragment_maps', 'clearcoat_pars_fragment',
  'emissivemap_fragment', 'emissivemap_pars_fragment', 'envmap_physical_pars_fragment', 'gradientmap_pars_fragment',
  'iridescence_fragment', 'iridescence_pars_fragment', 'lights_fragment_begin', 'lights_fragment_end', 'lights_fragment_maps',
  'lights_lambert_fragment', 'lights_lambert_pars_fragment', 'lights_phong_fragment', 'lights_phong_pars_fragment',
  'lights_physical_fragment', 'lights_physical_pars_fragment', 'lights_toon_fragment', 'lights_toon_pars_fragment',
  'metalnessmap_fragment', 'metalnessmap_pars_fragment', 'normal_fragment_begin', 'normal_fragment_maps', 'normal_pars_fragment',
  'normal_pars_vertex', 'normal_vertex', 'normalmap_pars_fragment', 'roughnessmap_fragment', 'roughnessmap_pars_fragment',
  'transmission_fragment', 'transmission_pars_fragment',
  // What only the points' and the sprite's materials include.
  'map_particle_fragment', 'map_particle_pars_fragment',
  // The two shaders of each material a visitor's page never makes.
  'linedashed_frag', 'linedashed_vert', 'meshlambert_frag', 'meshlambert_vert', 'meshmatcap_frag', 'meshmatcap_vert',
  'meshnormal_frag', 'meshnormal_vert', 'meshphong_frag', 'meshphong_vert', 'meshphysical_frag', 'meshphysical_vert',
  'meshtoon_frag', 'meshtoon_vert', 'points_frag', 'points_vert', 'sprite_frag', 'sprite_vert',
  // The two shaders of each of three's inner materials: the scene's background, a cube and an equirect map, the depth, the distance and the shadow passes.
  'background_frag', 'background_vert', 'backgroundCube_frag', 'backgroundCube_vert', 'cube_frag', 'cube_vert',
  'depth_frag', 'depth_vert', 'distance_frag', 'distance_vert', 'equirect_frag', 'equirect_vert', 'shadow_frag', 'shadow_vert',
  // What only those include.
  'bsdfs', 'displacementmap_pars_vertex', 'displacementmap_vertex', 'lightprobes_pars_fragment', 'lights_pars_begin', 'packing',
  'shadowmap_pars_fragment', 'shadowmap_pars_vertex', 'shadowmap_vertex', 'shadowmask_pars_fragment',
]);

const TABLE_HEAD = '\nconst ShaderChunk = {\n';
/** What a material's own shader that is left out becomes: one line that three cannot resolve, so it throws by this name. */
export const LEFT_OUT = '.left_out';
const INCLUDE = /#include +<([\w.]+)>/g;

/** The table as written: its lines, and of each row the text's name, the name of the constant that holds it (none where the step has left the text out and the row stops by name), whether it is a material's own shader (the table's second half) and the row's own line. */
export function chunkRows(text) {
  const head = text.indexOf(TABLE_HEAD);
  if (head < 0 || text.indexOf(TABLE_HEAD, head + 1) >= 0) throw new Error('three: `const ShaderChunk = {` is not in the library once');
  const end = text.indexOf('\n};', head);
  const lines = text.slice(head + TABLE_HEAD.length, end).split('\n');
  // An empty line parts the table's two halves (the texts included, the materials' own shaders): it is no row and stays.
  const parted = lines.indexOf('');
  const rows = lines.map((line, at) => ({ line, own: parted >= 0 && at > parted })).filter((one) => one.line !== '').map(({ line, own }) => {
    const read = /^\t(\w+): (?:([\w$]+)|"#include <(\w+)\.left_out>"),?$/.exec(line);
    if (!read || (read[3] !== undefined && read[3] !== read[1])) throw new Error(`three: a row of the shader table is not a name and a text: ${line.trim()}`);
    return { name: read[1], holder: read[2] ?? null, own, line };
  });
  return { head, end, lines, rows };
}

/** One text of the table, read from the constant that holds it. */
export function chunkText(text, holder) {
  const at = ['var', 'const'].map((word) => text.indexOf(`\n${word} ${holder} = "`)).find((found) => found >= 0);
  if (at === undefined) throw new Error(`three: the text held by ${holder} is not found`);
  const open = text.indexOf('"', at), close = text.indexOf('";\n', open);
  return JSON.parse(text.slice(open, close + 1));
}

/** The library's text without the named rows, and what left. Throws on a name that is no row and on a kept text that includes a dropped one. */
export function dropChunksText(text, names = DROPPED_CHUNKS) {
  const { head, end, lines, rows } = chunkRows(text), out = new Set(names);
  if (out.size !== names.length) throw new Error('three: a text is named twice in the list of dropped ones');
  const twice = rows.find((row) => row.holder === null);
  if (twice) throw new Error(`three: the text ${twice.name} is already left out of this library`);
  const known = new Set(rows.map((row) => row.name));
  const unknown = names.filter((name) => !known.has(name));
  if (unknown.length > 0) throw new Error(`three: no row of the shader table is named ${unknown.join(', ')}`);
  let chars = 0;
  for (const row of rows) {
    const body = chunkText(text, row.holder);
    if (out.has(row.name)) { chars += body.length; continue; }
    for (const found of body.matchAll(INCLUDE)) if (out.has(found[1])) throw new Error(`three: the kept text ${row.name} includes ${found[1]}, which the list drops`);
  }
  // An included text's row goes; a material's own shader's row stays and stops by its name.
  const gone = new Map(rows.filter((row) => out.has(row.name)).map((row) => [row.line, row.own ? row.line.replace(`: ${row.holder}`, `: "#include <${row.name}${LEFT_OUT}>"`) : null]));
  const table = lines.map((line) => (gone.has(line) ? gone.get(line) : line)).filter((line) => line !== null).join('\n');
  return { text: `${text.slice(0, head + TABLE_HEAD.length)}${table}${text.slice(end)}`, dropped: names.length, chars };
}

/** The step for Vite's build: three's one file before anything else reads it. `totals` says what it did; a build of the app it never met fails. */
export function threeChunks() {
  const totals = { dropped: 0, chars: 0 };
  return {
    name: 'three-chunks',
    enforce: 'pre',
    apply: 'build',
    totals,
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (!path.endsWith(THREE_FILE)) return null;
      const version = JSON.parse(readFileSync(join(dirname(path), '..', 'package.json'), 'utf8')).version;
      if (version !== THREE_PINNED) this.error(`three is ${version}; the list of dropped shader texts was read against ${THREE_PINNED} (tools/lib/three-chunks.mjs)`);
      const made = dropChunksText(code);
      totals.dropped = made.dropped;
      totals.chars = made.chars;
      return { code: made.text, map: null };
    },
    buildEnd(error) {
      if (!error && totals.dropped === 0) this.error('three did not pass through the step that drops its unread shader texts (tools/lib/three-chunks.mjs)');
    },
    closeBundle() {
      if (totals.dropped > 0) console.log(`lean: ${totals.dropped} shader texts of three that no material of the app reaches left out, ${(totals.chars / 1024).toFixed(1)} kB as written`);
    },
  };
}
