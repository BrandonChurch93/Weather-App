// A LOOK'S OWN ENTRY, never the app's: it gives the part `map-slab` the land's drawer before the app starts, so the
// built app draws the slab in place of the stage's box. The laying used here is a STAND-IN for the stage's one function
// (the stage hangs the land with its own): a flat fit, by least squares, of the stage's present `mapGround` over the
// land, so no number of the stage is copied. Built only by scripts/land/look.mjs, into a folder outside the repo.
import meta from '../../data/showcase/day/fields/now/2026061902/meta.json';
import { loadConfig } from '../../src/core/config';
import { parseFieldsMeta } from '../../src/data/fields';
import { mapGround, mapStagingOf } from '../../src/scenes/map/chips';
import { registerPart } from '../../src/world/index';
import * as THREE from 'three';
import { landPart, landPlace, rectangleOf, type LandLay } from '../../src/world/land/index';
import { TOP_PICTURE } from '../../src/world/land/settings';

const fields = parseFieldsMeta(meta);
const layer = Object.values(fields.layers)[0]!;
const rectangle = rectangleOf(layer);
const config = loadConfig();
const lays = new Map<string, LandLay>();

/** The flat function nearest the stage's `mapGround` over the grid's rectangle: x and z each a + b gridX + c gridY. */
function fit(layout: Parameters<typeof mapGround>[1]): LandLay {
  const rows: [number, number, number, number][] = [];
  for (let j = 0; j <= 8; j++) for (let i = 0; i <= 12; i++) {
    const gx = 150 + (i / 12) * 1540, gy = 120 + (j / 8) * 860;
    const place = landPlace(fields.grid, gx, gy);
    const at = mapGround(config, layout, place.latitude, place.longitude);
    rows.push([gx, gy, at[0], at[2]]);
  }
  const n = rows.length;
  const mean = (k: number) => rows.reduce((sum, row) => sum + row[k]!, 0) / n;
  const mx = mean(0), my = mean(1);
  let sxx = 0, sxy = 0, syy = 0;
  for (const row of rows) { sxx += (row[0] - mx) ** 2; sxy += (row[0] - mx) * (row[1] - my); syy += (row[1] - my) ** 2; }
  const det = sxx * syy - sxy * sxy;
  const solve = (k: 2 | 3): [number, number, number] => {
    const mk = mean(k);
    let sxk = 0, syk = 0;
    for (const row of rows) { sxk += (row[0] - mx) * (row[k] - mk); syk += (row[1] - my) * (row[k] - mk); }
    const b = (sxk * syy - syk * sxy) / det, c = (syk * sxx - sxk * sxy) / det;
    return [mk - b * mx - c * my, b, c];
  };
  const x = solve(2), z = solve(3);
  return (gx, gy) => [x[0] + x[1] * gx + x[2] * gy, z[0] + z[1] * gx + z[2] * gy];
}

const land = { asked: [] as string[], settle: null as Promise<unknown> | null, trial: 0 };
(window as unknown as { __land: typeof land }).__land = land;

const tried = new URLSearchParams(location.search).get('dress');

// THE TRIAL OF THE PICTURE ON THE TOP (the lead's ruling of 8:36 AM, Dec 6; asked of the glass as `slabTop`). Until the
// glass reads the top's normal and lines itself, this look changes the text of the land's own front material as it is
// compiled, here and nowhere else: nothing in src/world/glass/ is touched and no other body's text changes. The three
// changes are the three strings below.
const top = { on: new URLSearchParams(location.search).get('top') !== 'off', drawing: false, normal: null as THREE.DataTexture | null, lines: null as THREE.DataTexture | null, uv: new THREE.Matrix3() };
const lineTry = new URLSearchParams(location.search).get('line');
const lineOf = lineTry ? (JSON.parse(lineTry) as number[]) : [...TOP_PICTURE.lineColour, TOP_PICTURE.lineGain];
const picture = (bytes: Uint8Array, width: number, height: number): THREE.DataTexture => {
  const made = new THREE.DataTexture(bytes, width, height, THREE.RGBAFormat);
  made.minFilter = THREE.LinearMipmapLinearFilter; made.magFilter = THREE.LinearFilter; made.generateMipmaps = true; made.anisotropy = 8; made.needsUpdate = true;
  return made;
};
const TRIAL_DECLARE = 'uniform sampler2D uLandNormal, uLandLines; uniform mat3 uLandUv; uniform vec2 uLandTilt; uniform vec4 uLandLine; float landLineAt = 0.0;\n';
const TRIAL_NORMAL = `  { // the land's top by picture: where the mesh's own normal looks up, the picture's normal stands in its place
    vec2 landUv = (uLandUv * vec3(Wp.x, Wp.z, 1.0)).xy;
    float landTop = smoothstep(uLandTilt.x, uLandTilt.y, N.y);
    N = safeNormalize(mix(N, texture2D(uLandNormal, landUv).xyz * 2.0 - 1.0, landTop));
    landLineAt = texture2D(uLandLines, landUv).r * landTop;
  }
`;
const TRIAL_LINE = '  gl_FragColor.rgb += landLineAt * uLandLine.a * uLandLine.rgb * (L.zenith + L.horizon + sunNow); // the lines, lit by the light the top takes\n';
const NORMAL_AFTER = '  vec3 N = safeNormalize(vN);\n#endif\n';
type Compiled = { fragmentShader: string; uniforms: Record<string, { value: unknown }> };
const material = THREE.Material.prototype as unknown as { customProgramCacheKey(this: THREE.Material): string; onBeforeCompile(this: THREE.Material, shader: Compiled): void };
const keyBefore = material.customProgramCacheKey;
const trialOf = (one: THREE.Material): boolean => top.on && top.drawing && top.normal !== null && one.side === THREE.FrontSide;
material.customProgramCacheKey = function () { return trialOf(this) ? 'land-top-trial' : keyBefore.call(this); };
material.onBeforeCompile = function (shader) {
  if (!trialOf(this)) return;
  const text = shader.fragmentShader, main = text.lastIndexOf('void main(){'), normal = text.indexOf(NORMAL_AFTER, main), end = text.lastIndexOf('}');
  if (main < 0 || normal < 0) throw new Error('the trial of the top\'s picture does not find its places in the glass\'s text');
  shader.fragmentShader = text.slice(0, main) + TRIAL_DECLARE + text.slice(main, normal + NORMAL_AFTER.length) + TRIAL_NORMAL + text.slice(normal + NORMAL_AFTER.length, end) + TRIAL_LINE + text.slice(end);
  shader.uniforms.uLandNormal = { value: top.normal }; shader.uniforms.uLandLines = { value: top.lines }; shader.uniforms.uLandUv = { value: top.uv };
  shader.uniforms.uLandTilt = { value: new THREE.Vector2(TOP_PICTURE.tilt[0], TOP_PICTURE.tilt[1]) };
  shader.uniforms.uLandLine = { value: new THREE.Vector4(lineOf[0], lineOf[1], lineOf[2], lineOf[3]) };
  land.trial += 1;
};

const drawer = landPart({
  top(pictures, middle) {
    top.normal?.dispose(); top.lines?.dispose();
    top.normal = picture(pictures.normal, pictures.width, pictures.height);
    top.lines = picture(pictures.lines, pictures.width, pictures.height);
    const m = pictures.uvOfModel;
    // The pictures' matrix takes the body's own point; the body stands at its middle, so the stage's point less the middle.
    top.uv.set(m[0]!, m[1]!, m[2]! - m[0]! * middle[0] - m[1]! * middle[1], m[3]!, m[4]!, m[5]! - m[3]! * middle[0] - m[4]! * middle[1], 0, 0, 1);
  },

  ...(tried ? { dress: JSON.parse(tried) } : {}),
  read(path) {
    land.asked.push(path);
    const got = fetch(path).then(async (answer) => {
      if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
      return new Uint8Array(await answer.arrayBuffer());
    });
    land.settle = Promise.all([land.settle, got.catch(() => null)]);
    return got;
  },
  fields: () => ({ grid: fields.grid, rectangle }),
  laying(frame) {
    const key = frame.format.layout;
    let lay = lays.get(key);
    if (!lay) { lay = fit(mapStagingOf(frame.format, config)); lays.set(key, lay); }
    return { key, lay };
  },
});
registerPart('map-slab', (context) => {
  const part = drawer(context);
  return { ...part, draw(pass) { top.drawing = true; try { part.draw(pass); } finally { top.drawing = false; } } };
});
