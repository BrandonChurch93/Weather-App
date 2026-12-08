// The shade of a frame in a move (src/scenes/shade.ts, `shadeInMove`; kit/spec/MOTION.md, D58, R04 and law M11): the keep-out is the
// sculpture's seen box under the camera and the glass of the instant, the depth is the number carried, and the blocks and the
// fall-off stay the arrived state's. With the instant's own camera, glass and depth it is the state drawn alone, to the last figure.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import * as motion from '../src/motion';
import { shadeDepthAt, shadeInMove, stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { KIND_VALUE, PLACE_AT_VALUES } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const DENVER = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 };
/** The showcase's own instant: the sun up over Denver, so a bright kind's shade is deep. */
const DAY_MS = Date.parse(config.showcase.moment);
/** A depth no end carries, so the test sees the number given and not an end's. */
const CARRIED = 0.123;

function frameOf(layout: Layout, address: string): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(address, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: DAY_MS,
    place: DENVER,
    values: null,
    config,
  });
}

describe('the shade of a frame in a move', () => {
  it('is the state drawn alone where the camera, the glass and the depth are the state\'s own', () => {
    for (const layout of LAYOUTS) {
      for (const address of ['/now?kind=snow', '/now?kind=rain', '/wind?kind=sunny', '/week?kind=fog']) {
        const frame = frameOf(layout, address);
        expect(shadeInMove(frame.shade, frame.format, frame, frame.shade!.depth), `${layout} ${address}`).toEqual(frame.shade);
      }
    }
  });

  it('keeps the sculpture as the instant stages it, carries the depth given, and leaves the blocks and the fall-off the arrived state\'s', () => {
    for (const layout of LAYOUTS) {
      const arrived = frameOf(layout, '/now?kind=snow'), left = frameOf(layout, '/wind?kind=snow');
      const first = shadeInMove(arrived.shade, arrived.format, left, CARRIED)!;
      expect(first.keep, layout).toEqual(left.shade!.keep);
      expect(first.keep, layout).not.toEqual(arrived.shade!.keep);
      expect(first.depth, layout).toBe(CARRIED);
      expect(first.blocks, layout).toBe(arrived.shade!.blocks);
      expect(first.fallPx, layout).toBe(arrived.shade!.fallPx);
      // The arrived shade is not written on.
      expect(arrived.shade!.depth, layout).not.toBe(CARRIED);
    }
  });

  it('a frame with no shade stays with none', () => {
    const frame = frameOf('desktop', '/now?kind=snow');
    expect(shadeInMove(null, frame.format, frame, CARRIED)).toBeNull();
    expect(shadeInMove(undefined, frame.format, frame, CARRIED)).toBeUndefined();
  });
});

// The depth in a move (the lead's ruling of Dec 8, 2026, 12:40 AM MT): each end's depth is read at that end's OWN instant and the
// mover carries the number. Read at the frame's instant it stepped: between two kinds whose days stand apart the instant glides
// through every night between them (the stand-in of O27), and a bright kind's depth is 0 by night.
describe('the depth of the shade in a move', () => {
  const START_BARS = 3;
  /** Places of a move read here: sixteen to a beat, its first frame to a beat past its end. */
  const BEATS = Array.from({ length: 81 }, (_, n) => n / 16);
  const shown = (path: string): motion.Shown => ({ address: parseAddress(`${path}&mode=capture`, config), layout: 'desktop' });
  /** A state's own start, as the runtime reads a kind's (src/capture/drawn.ts, `setInstant`). */
  const startOf = (state: motion.Shown): number => Date.parse(config.kinds[state.address.kind as string].testTime);
  const inputOf = (state: motion.Shown, worldMs: number) => {
    const size = config.sizes[state.layout];
    return { address: state.address, format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final' as const, capture: true, diagnostic: null }, motionBars: 0, worldMs, place: DENVER, values: null, config };
  };
  /** The depth at each place as the runtime carries it: `own`, each end's at its own instant; else each end's at the frame's. */
  const walked = (from: string, to: string, own: boolean, crossOver: boolean): number[] => {
    const mover = motion.moverOfMove(shown(from), shown(to), START_BARS);
    return BEATS.map((beat) => {
      const bars = START_BARS + motion.barsOfBeats(beat);
      const carried = motion.moverSkyNumber(mover, bars, startOf, crossOver), frameMs = carried;
      return motion.moverNumber(mover, bars, (state) => shadeDepthAt(inputOf(state, frameMs), own ? frameMs - carried + startOf(state) : frameMs));
    });
  };
  const most = (config.look as { shade: { depthMost: number } }).shade.depthMost;

  it('is the state\'s own staged depth at the instant named', () => {
    for (const kind of ['rain', 'snow', 'blizzard', 'heavy_rain', 'clear_night']) {
      const state = shown(`/now?kind=${kind}`), at = startOf(state);
      expect(shadeDepthAt(inputOf(state, 0), at), kind).toBe(stageFrame(inputOf(state, at)).shade!.depth);
    }
  });

  // The fault of Dec 8, 2026 (the tools' cut of 4:08 AM MT, Denver to Nampa on Desktop: the move's last frame lighter by 6 where the
  // type stands than Nampa drawn alone, the handed frame and objects equal): the runtime hands every state the first place's
  // coordinates under the state's own id, and the stage moves the place to where the state's values say it is (src/scenes/place.ts)
  // and reads the kind the values give where the address names none. The depth read for a move was the first place's sun's.
  it('is the state\'s own staged depth where its values say its place and its kind: the sun down over Denver and up over Nampa', () => {
    const DUSK_MS = Date.parse('2026-06-19T02:40:00Z');
    const held = (rows: Record<string, number | string>): SceneValues => ({ get: (name: string) => (name in rows ? { raw: rows[name] } : undefined), count: () => 0, ids: () => [] }) as unknown as SceneValues;
    const nampa = { [PLACE_AT_VALUES.lat]: 43.5407, [PLACE_AT_VALUES.lon]: -116.5635 };
    for (const [path, values] of [['/now?kind=sunny', held(nampa)], ['/now?x=1', held({ ...nampa, [KIND_VALUE]: 'sunny' })]] as const) {
      const input = { ...inputOf(shown(path), DUSK_MS), values };
      const alone = stageFrame(input).shade!.depth;
      expect(alone, path).toBe(most); // Nampa's sun is up: the bright kind's shade is whole
      expect(stageFrame({ ...input, values: null }).shade!.depth, path).toBe(0); // and over Denver, or with no kind, it is none
      expect(shadeDepthAt({ ...input, worldMs: 0 }, DUSK_MS), path).toBe(alone);
    }
  });

  it('never turns back between two kinds: rain to snow goes from the day\'s depth down to 0 once', () => {
    for (const crossOver of [false, true]) {
      const depths = walked('/now?kind=rain', '/now?kind=snow', true, crossOver);
      expect(depths[0]).toBe(most);
      expect(depths[depths.length - 1]).toBe(0);
      for (let n = 1; n < depths.length; n += 1) expect(depths[n], `place ${n}`).toBeLessThanOrEqual(depths[n - 1]);
    }
    // The fault it mends, on the same pair: read at the frame's instant the depth falls to 0 and stands whole again inside the move.
    const stepped = walked('/now?kind=rain', '/now?kind=snow', false, false);
    expect(stepped.some((depth, n) => n > 0 && depth > stepped[n - 1])).toBe(true);
  });

  it('holds one depth at every place where both ends hold it: rain to blizzard, 154 days apart', () => {
    for (const crossOver of [false, true]) for (const depth of walked('/now?kind=rain', '/now?kind=blizzard', true, crossOver)) expect(depth).toBe(most);
  });

  it('the runtime carries it so: each end at its own instant, the frame\'s less the start the mover carries', () => {
    const runtime = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
    expect(runtime.includes('moverNumber(mover, motionBars, (shown) => shadeDepthAt(inputOf(shown), worldMs - worldStartNow() + worldStartOf(shown.address)))'), 'the line of the depth').toBe(true);
    expect(runtime).not.toMatch(/moverNumber\([^\n]*shade\?\.depth/);
  });
});
