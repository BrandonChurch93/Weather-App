// THE WHOLE SKY TURNS BY ONE NUMBER (fault 180; the lead's rulings of Dec 7, 2026, 5:52 and 6:40 AM MT): the camera's heading
// less the rest heading of the frame's kind. The stage turns with the camera, so the sun already stands where the compass puts
// it; the sky's own parts were laid out at the kind's rest heading and stood still while the camera turned. Pinned here: the
// number on real frames (0 at rest on every Now page and in every frame of a move from kind to kind, never a step; the Map's
// own number by kind; a move going back ends on 0), the two doors that turn the sight line, and the sun turned with it.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { MOVES, moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { MAP_HEADING_DEG } from '../src/scenes/map/settings';
import { setSky, skyRestDeg, skyUniforms, SKY } from '../src/world/sky';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import { readFileSync } from 'node:fs';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const KINDS = Object.keys(config.kinds);
const headingOf = (kind: string): number | undefined => (config.kinds as Record<string, { headingDeg?: number } | undefined>)[kind]?.headingDeg;
const staged = (address: string, bars: number): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
  });
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
/** The sky's turn of a frame, as the pipeline works it. */
const turnOf = (frame: Pick<WorldFrame, 'camera' | 'air'>): number => frame.camera.headingDeg - skyRestDeg(frame.air, headingOf, frame.camera.headingDeg);
const SHARES = [0, 0.03, 0.2, 0.37, 0.5, 0.61, 0.8, 0.97, 0.999];

describe('the whole sky turns by one number', () => {
  it('is 0 to the bit on every Now page at rest, and the Map\'s own number by kind', () => {
    for (const kind of KINDS) {
      expect(turnOf(staged(`/?kind=${kind}`, 3)), kind).toBe(0);
      expect(turnOf(staged(`/map?kind=${kind}`, 3)), kind).toBe(MAP_HEADING_DEG - headingOf(kind)!);
    }
    expect(turnOf(staged('/map?kind=rainbow', 3))).toBe(0);
  });

  it('is 0 to the bit in every frame of a move from kind to kind: the rest heading eases with the camera\'s, by the same function and place', () => {
    let frames = 0;
    for (let i = 0; i < KINDS.length; i += 1) {
      for (const j of [1, 7, 12]) {
        const a = KINDS[i]!, b = KINDS[(i + j) % KINDS.length]!;
        const move = { ...MOVES['kind-to-kind'], from: a, to: b }, start = 3, end = moveEndBars(move, start);
        for (const share of SHARES) {
          const bars = start + (end - start) * share, state = moveState(move, start, bars);
          const frame = stageMove(asStaged(staged(`/?kind=${a}`, bars)), asStaged(staged(`/?kind=${b}`, bars)), state);
          expect(turnOf(frame), `${a} to ${b} at ${share}`).toBe(0);
          frames += 1;
        }
      }
    }
    expect(frames).toBe(KINDS.length * 3 * SHARES.length);
    // The half turn between two kinds (stars at 180 and a kind at 0) is the widest: read from the kind alone the number would step by it.
    expect(Math.abs(headingOf('stars')! - headingOf('cloudy')!)).toBe(180);
  });

  it('never steps in a move going back (the Map left for Now): the rest heading is the kind\'s own in every frame and the move ends on 0', () => {
    const back = screenMove('map', 'now');
    expect(back.back).toBe(true);
    let widest = 0;
    for (const kind of ['stars', 'hot', 'sunny', 'cloudy', 'rainbow']) {
      const start = 3, end = moveEndBars(back, start), own = headingOf(kind)!;
      const at = (bars: number) => {
        const state = moveState(back, start, bars), to = staged(`/?kind=${kind}`, bars);
        return state.done ? to : stageMove(asStaged(staged(`/map?kind=${kind}`, bars)), asStaged(to), state);
      };
      let last = turnOf(at(start));
      const whole = MAP_HEADING_DEG - own, way = ((whole % 360) + 540) % 360 - 180;
      for (let n = 1; n <= 240; n += 1) {
        const frame = at(start + ((end - start) * n) / 240);
        expect(skyRestDeg(frame.air, headingOf, frame.camera.headingDeg), `${kind} frame ${n}`).toBe(own);
        const turn = turnOf(frame), step = Math.abs((((turn - last) % 360) + 540) % 360 - 180);
        widest = Math.max(widest, step / Math.max(Math.abs(way), 1e-9));
        last = turn;
      }
      expect(last, kind).toBe(0);
    }
    // No frame of 240 takes more than a fortieth of the whole way: the turn is the camera's own ease.
    expect(widest).toBeLessThan(1 / 40);
    // A move going back that changes the kind too (Now left for Places): its camera is the forward move's at 1 - s and its
    // air's share is its own at s (../src/motion/stageMove.ts, goingBack); the two meet in every frame, to the bit.
    const places = screenMove('now', 'places');
    expect(places.back).toBe(true);
    for (const [a, b] of [['stars', 'cloudy'], ['cloudy', 'stars'], ['hot', 'sunny'], ['snow', 'rainbow']] as const) {
      const start = 3, end = moveEndBars(places, start);
      for (let n = 0; n <= 240; n += 1) {
        const bars = start + ((end - start) * n) / 240, state = moveState(places, start, bars), to = staged(`/places?kind=${b}`, bars);
        expect(turnOf(state.done ? to : stageMove(asStaged(staged(`/?kind=${a}`, bars)), asStaged(to), state)), `${a} to ${b} frame ${n}`).toBe(0);
      }
    }
  });

  it('hands the shader the cosine and the sine, and lays the break out by the sun in the rest frame', () => {
    const kind = config.kinds.rainbow as { testTime: string; headingDeg: number };
    const at = Date.parse(kind.testTime);
    const rest = sunInStage(at, SHOWCASE_PLACE, kind.headingDeg), turned = sunInStage(at, SHOWCASE_PLACE, kind.headingDeg + 40);
    const still = skyUniforms(), moved = skyUniforms();
    setSky(still, { sunDirection: rest.direction, sunAltitudeDeg: rest.altitudeDeg, loop01: 0, kind: 'rainbow', layout: 'desktop' });
    setSky(moved, { sunDirection: turned.direction, sunAltitudeDeg: turned.altitudeDeg, loop01: 0, kind: 'rainbow', layout: 'desktop', turnDeg: 40 });
    expect(Array.from(still.uSkyTurn!.value as number[])).toEqual([1, 0]);
    const [c, s] = Array.from(moved.uSkyTurn!.value as number[]);
    expect(c).toBeCloseTo(Math.cos((40 * Math.PI) / 180), 12);
    expect(s).toBeCloseTo(Math.sin((40 * Math.PI) / 180), 12);
    // The stage's sun under the camera turned 40 degrees, turned back by the same number, is the sun at rest: so the break stands where it stood.
    const [x, y, z] = turned.direction;
    expect(x * c! - z * s!).toBeCloseTo(rest.direction[0], 9);
    expect(y).toBeCloseTo(rest.direction[1], 9);
    expect(x * s! + z * c!).toBeCloseTo(rest.direction[2], 9);
    const a = Array.from(still.uBreakDir!.value as number[]), b = Array.from(moved.uBreakDir!.value as number[]);
    for (let i = 0; i < 3; i += 1) expect(b[i]).toBeCloseTo(a[i]!, 9);
  });

  it('turns the sight line at the sky\'s two doors and reads the sun through the same turn wherever its bearing is read', () => {
    expect(SKY).toContain('vec3 skyTurn(vec3 d){ return vec3(d.x * uSkyTurn.x - d.z * uSkyTurn.y, d.y, d.x * uSkyTurn.y + d.z * uSkyTurn.x); }');
    expect(SKY).toContain('vec3 skyBlendWith(vec3 d, float soft, float stars){\n  d = skyTurn(d);');
    expect(SKY.split('skyTurn(').length).toBe(7); // and the sharp sky's own turns for the windy day's high cloud (tests/sky-cirrus.test.ts), the night's broken cloud (tests/sky-night-broken.test.ts) and a heavy deck's slot (tests/sky-deck-relief.test.ts)
    const pano = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');
    expect(pano).toContain('d = skyTurn(d);');
    expect(pano).toContain("const SKY_NAMES = ['uSkyTurn', 'uSunDir',");
    // The sun's bearing is never read bare in the sky: only its height (which no turn about the upright moves).
    const body = SKY.slice(SKY.indexOf('vec3 skySun(){'));
    expect(body.replace('vec3 skySun(){ return skyTurn(uSunDir); }', '').replace(/uSunDir\.y/g, '')).not.toContain('uSunDir');
  });
});
