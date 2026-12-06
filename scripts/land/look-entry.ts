// A LOOK'S OWN ENTRY, never the app's: it gives the part `map-slab` the land's drawer before the app starts, so the
// built app draws the land in place of the stage's box on the Map (the stage hangs the land with its own lines; this is
// how a look sees it before that). The land lies by the stage's ONE function, `mapGroundOfPlane` (src/scenes/map/chips.ts),
// handed the baked grid's points in the grid's plane: no number of the stage is copied and no fit is made here.
// Built only by scripts/land/look.mjs, into a folder outside the repo.
import meta from '../../data/showcase/day/fields/now/2026061902/meta.json';
import { loadConfig } from '../../src/core/config';
import { parseFieldsMeta } from '../../src/data/fields';
import { mapGroundOfPlane, mapStagingOf } from '../../src/scenes/map/chips';
import { registerPart } from '../../src/world/index';
import * as THREE from 'three';
import { landPart, planeOfGrid, rectangleOf, type LandLay, type LandReading } from '../../src/world/land/index';
import { LAND_READING, TOP_PICTURE } from '../../src/world/land/settings';

const fields = parseFieldsMeta(meta);
const layer = Object.values(fields.layers)[0]!;
const rectangle = rectangleOf(layer);
const config = loadConfig();
const lays = new Map<string, LandLay>();

/** The stage's laying of a layout: a point of the grid (cells) to the grid's plane (the data's numbers), then the stage's one function. */
function stageLay(layout: Parameters<typeof mapGroundOfPlane>[1]): LandLay {
  return (gridX, gridY) => {
    const plane = planeOfGrid(fields.grid, gridX, gridY);
    const at = mapGroundOfPlane(config, layout, plane.east, plane.north);
    return [at[0], at[2]];
  };
}

const land = { asked: [] as string[], settle: null as Promise<unknown> | null, trial: 0, framePerDevice: 1 };
(window as unknown as { __land: typeof land }).__land = land;

const asked = new URLSearchParams(location.search);
const tried = asked.get('dress');

// THE TRIAL OF THE PICTURE ON THE TOP (the lead's ruling of 8:36 AM, Dec 6; asked of the glass as `slabTop`). Until the
// glass reads the top's normal and lines itself, this look changes the text of the land's own front material as it is
// compiled, here and nowhere else: nothing in src/world/glass/ is touched and no other body's text changes. The three
// changes are the three strings below.
const top = { on: new URLSearchParams(location.search).get('top') === 'trial', drawing: false, normal: null as THREE.DataTexture | null, lines: null as THREE.DataTexture | null, uv: new THREE.Matrix3(), width: 1, height: 1 };
const lineTry = asked.get('line');
const lineOf = lineTry ? (JSON.parse(lineTry) as number[]) : [...TOP_PICTURE.lineColour, TOP_PICTURE.lineShare, ...TOP_PICTURE.linePx];

// THE TRIALS OF THE RELIEF'S KIND (the lead's ruling of 8:53 AM, Dec 6: looks, no gate). `relief=A`, `B` or `C`, or a reading as
// json. A: a wider band (the ground softened a little less the ground under a far wider bell). B: A with the crests' own lines
// found and drawn as a narrow lip on a soft flank. C: B with every piece of a crest shorter than `shorterTexels` (28 texels, about 74 km), or nowhere strong, left out.
// With no `relief` the land is the settings' own (C with each crest judged against the ground near it).
const BAND = { narrowTexels: 4, wideTexels: 24, share: 1, floorM: 60, kneeM: 150 };
const CREST = { findTexels: 2, floorM: 30, least: 0.8, full: 14, shorterTexels: 0, strong: 0, lipM: 100, lipTexels: 0.7, flankM: 40, flankTexels: 2 };
const RELIEFS: Record<string, Partial<LandReading>> = {
  A: { band: BAND },
  B: { band: { ...BAND, crest: CREST } },
  C: { band: { ...BAND, crest: { ...CREST, shorterTexels: 28, strong: 0.6 } } },
  first: { band: undefined },                                // the first kind: ridges over a broad base
  flat: { baseShare: 0, band: { ...BAND, share: 0 } },       // no relief at all: the lines alone
};
const reliefTry = asked.get('relief'), linesTry = asked.get('lines');
const trial = {
  ...(reliefTry ? { reading: { ...LAND_READING, ...(RELIEFS[reliefTry] ?? (JSON.parse(reliefTry) as Partial<LandReading>)) } } : {}),
  ...(linesTry ? { lines: { ...TOP_PICTURE, ...(JSON.parse(linesTry) as object) } } : {}),
};
// The lines' picture is read between its texels with no smaller copies (`fine`): a line a texel wide keeps its width and its
// light where the Map shows a texel on about a device pixel (Desktop, iPad) or larger (iPhone). `mips=1` reads it the soft way.
const picture = (bytes: Uint8Array, width: number, height: number, fine = false): THREE.DataTexture => {
  const made = new THREE.DataTexture(bytes, width, height, THREE.RGBAFormat);
  made.minFilter = fine ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; made.magFilter = THREE.LinearFilter; made.generateMipmaps = !fine; made.anisotropy = fine ? 1 : 8; made.needsUpdate = true;
  return made;
};
const TRIAL_DECLARE = 'uniform sampler2D uLandNormal, uLandLines; uniform mat3 uLandUv; uniform vec2 uLandTilt; uniform vec4 uLandLine; uniform vec2 uLandWhite; uniform vec2 uLandCore; uniform vec3 uLandBell; float landLineAt = 0.0;\n';
const TRIAL_NORMAL = `  { // the land's top by picture: where the mesh's own normal looks up, the picture's normal stands in its place
    vec2 landUv = (uLandUv * vec3(Wp.x, Wp.z, 1.0)).xy;
    float landTop = smoothstep(uLandTilt.x, uLandTilt.y, N.y);
    N = safeNormalize(mix(N, texture2D(uLandNormal, landUv).xyz * 2.0 - 1.0, landTop));
    vec2 landTexel = landUv * uLandBell.yz;
    float landPerPx = sqrt(abs(dFdx(landTexel).x * dFdy(landTexel).y - dFdx(landTexel).y * dFdy(landTexel).x)); // texels to a pixel of the frame
    float landFar = uLandBell.x * sqrt(-log(max(texture2D(uLandLines, landUv).r, 0.004))) / max(landPerPx, 1e-4); // pixels to the line's middle, read back from the picture's bell
    landLineAt = (1.0 - smoothstep(uLandCore.x, uLandCore.y, landFar)) * landTop; // a line as wide as the screen says, not the texel
  }
`;
const TRIAL_LINE = '  gl_FragColor.rgb = mix(gl_FragColor.rgb, uLandLine.rgb * uLandWhite.x, landLineAt * uLandLine.a); // the lines: their own steady pale light (the display\'s, whatever the exposure), not lit by the sun\n';
const NORMAL_AFTER = '  vec3 N = safeNormalize(vN);\n#endif\n';
type Compiled = { fragmentShader: string; uniforms: Record<string, { value: unknown }> };
const material = THREE.Material.prototype as unknown as { customProgramCacheKey(this: THREE.Material): string; onBeforeCompile(this: THREE.Material, shader: Compiled, renderer: THREE.WebGLRenderer): void };
const keyBefore = material.customProgramCacheKey;
const trialOf = (one: THREE.Material): boolean => top.on && top.drawing && top.normal !== null && one.side === THREE.FrontSide;
material.customProgramCacheKey = function () { return trialOf(this) ? 'land-top-trial' : keyBefore.call(this); };
material.onBeforeCompile = function (shader, renderer) {
  if (!trialOf(this)) return;
  const text = shader.fragmentShader, main = text.lastIndexOf('void main(){'), normal = text.indexOf(NORMAL_AFTER, main), end = text.lastIndexOf('}');
  if (main < 0 || normal < 0) throw new Error('the trial of the top\'s picture does not find its places in the glass\'s text');
  shader.fragmentShader = text.slice(0, main) + TRIAL_DECLARE + text.slice(main, normal + NORMAL_AFTER.length) + TRIAL_NORMAL + text.slice(normal + NORMAL_AFTER.length, end) + TRIAL_LINE + text.slice(end);
  shader.uniforms.uLandNormal = { value: top.normal }; shader.uniforms.uLandLines = { value: top.lines }; shader.uniforms.uLandUv = { value: top.uv };
  shader.uniforms.uLandTilt = { value: new THREE.Vector2(TOP_PICTURE.tilt[0], TOP_PICTURE.tilt[1]) };
  shader.uniforms.uLandWhite = shader.uniforms.uRing!; // the glass's own: one over the frame's exposure
  // The line's width is the screen's (device pixels); the frame may be drawn coarser than the screen (a phone's cap), so it is told in the frame's own pixels.
  const framePerDevice = renderer.getPixelRatio() / window.devicePixelRatio;
  shader.uniforms.uLandCore = { value: new THREE.Vector2((lineOf[4] ?? TOP_PICTURE.linePx[0]) * framePerDevice, (lineOf[5] ?? TOP_PICTURE.linePx[1]) * framePerDevice) };
  land.framePerDevice = framePerDevice;
  shader.uniforms.uLandBell = { value: new THREE.Vector3((trial.lines ?? TOP_PICTURE).bellTexels, top.width, top.height) };
  shader.uniforms.uLandLine = { value: new THREE.Vector4(lineOf[0], lineOf[1], lineOf[2], lineOf[3]) };
  land.trial += 1;
};

const topTrial: Pick<Parameters<typeof landPart>[0], 'top'> = {
  top(pictures, middle) {
    top.normal?.dispose(); top.lines?.dispose();
    top.normal = picture(pictures.normal, pictures.width, pictures.height); top.width = pictures.width; top.height = pictures.height;
    top.lines = picture(pictures.lines, pictures.width, pictures.height, asked.get('mips') !== '1');
    const m = pictures.uvOfModel;
    // The pictures' matrix takes the body's own point; the body stands at its middle, so the stage's point less the middle.
    top.uv.set(m[0]!, m[1]!, m[2]! - m[0]! * middle[0] - m[1]! * middle[1], m[3]!, m[4]!, m[5]! - m[3]! * middle[0] - m[4]! * middle[1], 0, 0, 1);
  },
};

const drawer = landPart({
  ...(reliefTry || linesTry ? { trial } : {}),
  ...(top.on ? topTrial : {}),
  ...(tried ? { dress: JSON.parse(tried) } : {}),
  ...(new URLSearchParams(location.search).get('body') === 'whole' ? { whole: true } : {}),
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
    if (!lay) { lay = stageLay(mapStagingOf(frame.format, config)); lays.set(key, lay); }
    return { key, lay };
  },
});
registerPart('map-slab', (context) => {
  const part = drawer(context);
  // The Map's own slab alone: the piece under the Storm page is not built, and this look does not draw it.
  return { ...part, draw(pass) { top.drawing = true; try { part.draw({ ...pass, objects: pass.objects.filter((object) => object.id === 'map.slab') }); } finally { top.drawing = false; } } };
});
