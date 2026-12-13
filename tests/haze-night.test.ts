// Haze by night (the kinds' builder, Dec 12, 2026; SEEN on Now under Haze at 10 PM: a black core in a ring on a black sky
// with nothing of the haze in it). Held here: the band's second draw adds a little of the night's light and only by
// night; the day's draw is as it was; Haze's disc keeps a small share of its fire, less than Smoke's coal, and lays no road.
import { describe, expect, it } from 'vitest';
import { OneFactor, PerspectiveCamera, SrcColorFactor, ZeroFactor, type Mesh, type Scene, type ShaderMaterial, type WebGLRenderer } from 'three';
import { HAZE } from '../src/world/haze/settings';
import { HAZE_FRAG, createHazeBandDrawer, nightOf } from '../src/world/haze';
import { KIND_SUN_NIGHT, kindSunDay, kindSunFire } from '../src/world/family/settings';
import type { PartPass } from '../src/world';

/** One pass of the band with the true sun at a height: each draw's two blend factors and the night's share told. */
function drawn(sunDeg: number | null): { src: number; dst: number; night: number }[] {
  const made: { src: number; dst: number; night: number }[] = [];
  const renderer = { autoClear: true, render(scene: Scene) { const m = (scene.children[0] as Mesh).material as ShaderMaterial; made.push({ src: m.blendSrc, dst: m.blendDst, night: m.uniforms.uNight!.value as number }); } };
  const drawer = createHazeBandDrawer({ renderer: renderer as unknown as WebGLRenderer } as never);
  const camera = new PerspectiveCamera(40, 16 / 9, 0.1, 1e6); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  const object = { part: HAZE.part, box: [4000, 300, 1], at: { position: [0, 0, -5000], rotation: [0, 0, 0], scale: [1, 1, 1] }, values: {}, arrival: null };
  drawer.draw({ name: 'behind', mirrored: false, shared: { behind: null, mirror: null, light: sunDeg === null ? null : { sunAltitudeDeg: sunDeg } }, frame: { air: null, motionBars: 0 }, objects: [object], camera } as unknown as PartPass);
  return made;
}

describe('haze-night', () => {
  it('the night\'s share: none with the sun up, whole from the end of the twilight, half midway, never rising as the sun sinks; none where no height is told', () => {
    expect([nightOf(30), nightOf(HAZE.night.wholeDeg), nightOf(HAZE.night.goneDeg), nightOf(-40)]).toEqual([0, 0, 1, 1]);
    expect(nightOf((HAZE.night.wholeDeg + HAZE.night.goneDeg) / 2)).toBeCloseTo(0.5, 12);
    let before = 0;
    for (let deg = 2; deg >= -8; deg -= 0.25) { const now = nightOf(deg); expect(now).toBeGreaterThanOrEqual(before); before = now; }
    expect([nightOf(undefined), nightOf(null), nightOf(NaN)]).toEqual([0, 0, 0]);
  });

  it('by day one draw that takes light away, as it was; by night a second draw of the same card that adds, and the first is left as it was', () => {
    for (const deg of [30, 0, null]) expect(drawn(deg), String(deg)).toEqual([{ src: ZeroFactor, dst: SrcColorFactor, night: 0 }]);
    expect(drawn(-40)).toEqual([{ src: ZeroFactor, dst: SrcColorFactor, night: 0 }, { src: OneFactor, dst: OneFactor, night: 1 }]);
    const dusk = drawn(-3);
    expect(dusk.length).toBe(2);
    expect(dusk[1]!.night).toBeCloseTo(0.5, 12);
  });

  it('the light added is little: every share of the glow is over none and under a tenth, and the text adds it by the night and the cover alone, eased so the band is graded', () => {
    for (const share of HAZE.night.glow) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThan(0.1); }
    // Graded (the lead's term of 5:37 PM MT, Dec 12, 2026: no flat stripe): the light is eased by the band's own thickness (the natural logarithm of what it lets through, turned over), none where it is thin, whole only where it is
    // thickest, so it has no flat middle: the cover itself is near whole across the band's middle and read as one stripe at 1 to 1 (SEEN 6:25 PM MT).
    const [from, to] = HAZE.night.band, least = HAZE.night.least;
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    // The thickest the two layers get is under `to`, so the ease never ends in a flat top; and `least` keeps the logarithm from nothing, under what the thickest lets through.
    const thickest = -Math.log(HAZE.layers.reduce((through, layer) => through * (1 - layer.cover), 1));
    expect(thickest).toBeLessThan(to);
    expect(least).toBeGreaterThan(0);
    expect(-Math.log(least)).toBeGreaterThan(to);
    const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
    expect(HAZE_FRAG).toContain('uNight > 0.0 ? vec4(vec3(' + HAZE.night.glow.join(', ') + ') * (uNight * smoothstep(' + f(from) + ', ' + f(to) + ', -log(max(1.0 - cover, ' + f(least) + ')))), 1.0) : vec4(mix(vec3(1.0), vec3(');
    expect(HAZE_FRAG).not.toMatch(/sampler|texture\(/);
  });

  it('Haze\'s disc keeps a small share of its fire by night, less than Smoke\'s coal, and lays no road on the sea', () => {
    expect(KIND_SUN_NIGHT.coal.haze).toBeGreaterThan(0);
    expect(KIND_SUN_NIGHT.coal.haze).toBeLessThan(KIND_SUN_NIGHT.coal.smoke!);
    expect([kindSunFire('haze', 30), kindSunFire('haze', -6), kindSunFire('haze', -40)]).toEqual([1, KIND_SUN_NIGHT.coal.haze, KIND_SUN_NIGHT.coal.haze]);
    expect(kindSunDay('haze', -40)).toBe(0);
  });
});
