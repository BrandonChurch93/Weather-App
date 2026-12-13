// glass-vapour-half: the large cloud's vapour at a share of the frame's size (METHOD part 2 and 16; the vapour's
// seam, D109 and D143). The march is the vapour's and so is the laying up (`vapourLift`); the world's part is the
// two small draws, from the glass's own start and ray, and that nothing of them stands where the share is 1.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { VAPOUR } from '../src/world/vapour/settings';

const src = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
const MARCH = 'marchVapour(P2, dc, uVSteps, ign(gl_FragCoord.xy))';
const KEY = 'length(P2 - cameraPosition) - uVHalfRef';

describe('glass-vapour-half', () => {
  it('with no word the glass marches where it stands, as before', () => {
    const text = glassFrag(0, true);
    expect(text).toContain('#define VAPOUR_AT 0');
    expect(text).toBe(glassFrag(0, true, 'shell', true, {}));
  });

  it('the three texts are the one glass with one define, so the start and the ray are the same in all', () => {
    const strip = (t: string) => t.replace(/#define VAPOUR_AT \d\n/, '').replace('#define VAPOUR_HALF\n', '');
    const plain = strip(glassFrag(0, false));
    for (const vapour of ['march', 'key', 'lift'] as const) expect(strip(glassFrag(0, false, 'shell', true, { vapour }))).toBe(plain);
    expect(glassFrag(0, false, 'shell', true, { vapour: 'lift' })).toContain('#define VAPOUR_AT 1');
    expect(glassFrag(0, false, 'shell', true, { vapour: 'march' })).toContain('#define VAPOUR_AT 2');
    expect(glassFrag(0, false, 'shell', true, { vapour: 'key' })).toContain('#define VAPOUR_AT 3');
    // The vapour's word for its step rule stands in the small march alone, before the vapour's text.
    const march = glassFrag(0, false, 'shell', true, { vapour: 'march' });
    expect(march.indexOf('#define VAPOUR_HALF\n')).toBeGreaterThan(0);
    expect(march.indexOf('#define VAPOUR_HALF\n')).toBeLessThan(march.indexOf('vec4 marchVapour('));
    for (const vapour of ['key', 'lift'] as const) expect(glassFrag(0, false, 'shell', true, { vapour })).not.toContain('#define VAPOUR_HALF');
    expect(glassFrag(0, true)).not.toContain('#define VAPOUR_HALF');
  });

  it('the march, the key and the lift stand at the same two places, each from the start on the inner wall', () => {
    const text = glassFrag(0, false);
    expect(text.split(`vec4 vp = ${MARCH}; gl_FragColor = vp; return;`).length - 1).toBe(2);
    expect(text.split(`vec4 vp = vec4(${KEY}, 0.0, 0.0, 1.0); gl_FragColor = vp; return;`).length - 1).toBe(2);
    expect(text.split(`vec4 vp = vapourLift(uVHalf, uVHalfKey, suv, uVHalfSize, ${KEY});`).length - 1).toBe(2);
    expect(text.split(MARCH).length - 1).toBe(4); // twice for the small draw, twice for the glass that marches where it stands
    // The small draws read their own place in the smaller target; a ray that enters no hollow leaves nothing.
    expect(text).toContain('vec2 suv = gl_FragCoord.xy / uVHalfSize;');
    expect(text).toContain('gl_FragColor = vec4(0.0);');
  });

  it('a place with no start reads far from every start: the key stands a share of the width off zero', () => {
    // A start lies within half the width of the middle, so its key is at least (backShare - 0.5) widths; the lift
    // weighs a neighbour by exp(-difference / liftDepthM).
    const least = (GLASS.vapourKey.backShare - 0.5) * 0.6;
    expect(least / VAPOUR.liftDepthM).toBeGreaterThan(20);
  });

  it('the pipeline draws the two before the glass in both of its orders, and only under a share of 1', () => {
    expect(src).toContain("const halfShare = capture ? ((VAPOUR.halfSize as { capture?: number }).capture ?? 1) : VAPOUR.halfSize[layout];");
    expect(src).toContain("const vapourHalf = halfShare < 1 && floatOk && (route === 'full' || route === 'light');");
    expect(src).toContain("if (route !== 'none') { drawVapourHalf(r, cam); cloudMesh.material = glassMat; pass(rtScene, sCloud, cam, false); }");
    expect(src).toContain("if (pass.name === 'glass') drawVapourHalf(r, seen);"); // `seen`: the frame's camera, or the built cloud's where the kind has its own size (./glass/size.ts)
    expect(src).toContain("glassFrag(routeId, layout === 'desktop', 'shell', true, { ...(vapourHalf ? { vapour: 'lift' as const } : {}), outlinePx: GLASS.outlineCoverPx, arrival: true })");
    const draw = src.slice(src.indexOf('function drawVapourHalf('), src.indexOf('function render('));
    expect(draw).toContain('const into = r.getRenderTarget();');
    expect(draw).toContain('r.setRenderTarget(into);');
    expect(draw.indexOf('halfMarchMat; r.setRenderTarget(rtVapourHalf); r.clear(true, true, false);')).toBeGreaterThan(0);
    expect(draw.indexOf('halfKeyMat; r.setRenderTarget(rtVapourKey); r.clear(true, true, false);')).toBeGreaterThan(0);
  });

  it('the two targets follow a change of size and are let go with the rest', () => {
    const resize = src.slice(src.indexOf('function resize('));
    expect(resize.slice(0, resize.indexOf('\n  }\n'))).toContain('rtVapourHalf.setSize(w, h); rtVapourKey.setSize(w, h); halfU.uVHalfSize.value.set(w, h);');
    // Let go in the pipeline's two steps (a step of layout; tests/world-height.test.ts): the two targets with the other targets, the two materials with every material `mat` made.
    expect(src).toContain('...glowRT.flat(), rtVapourHalf, rtVapourKey].forEach((t) => t?.dispose());');
    expect(src).toContain('const halfMarchMat = vapourHalf ? mat({'); expect(src).toContain('const halfKeyMat = vapourHalf ? mat({');
    // The same step lets the dim's own picture go beside them (WORLD, the dim head d6be8208, Dec 13, 2026): the pin follows the line, its sense is unchanged.
    expect(src).toContain('if (last !== false) { ownMats.forEach((m) => m.dispose()); dimTex.dispose(); }');
  });

  it('the two targets are made with the pipeline and again at a change of size, not by the first frame that draws vapour (fault 152)', () => {
    const made = "  if (rtVapourHalf && rtVapourKey) { renderer.initRenderTarget(rtVapourHalf); renderer.initRenderTarget(rtVapourKey); }\n";
    expect(src).toContain(made);
    // Right after the two are named, before any pass is written.
    expect(src.indexOf(made)).toBeGreaterThan(src.indexOf('const rtVapourKey = vapourHalf ?'));
    expect(src.indexOf(made)).toBeLessThan(src.indexOf('function drawVapourHalf('));
    const resize = src.slice(src.indexOf('function resize('));
    expect(resize.slice(0, resize.indexOf('\n  }\n'))).toContain('halfU.uVHalfSize.value.set(w, h); renderer.initRenderTarget(rtVapourHalf); renderer.initRenderTarget(rtVapourKey); }');
    // The vapour's seeded textures with them.
    expect(src).toContain('for (const held of Object.values(vapOwn)) if (held.value instanceof THREE.Texture) renderer.initTexture(held.value);');
  });
});
