// The seam (the lead's ruling of Dec 6, 2026, 12:40 PM MT): the week's suns enter light() at every frame's start, by
// the family's own formula of the frame, and not only while a flash gives light. What draws before the suns' own
// drawers (the glass in the mirror pass, the rain) then reads the frame's own small lights: a fresh frame and the same
// frame drawn after another hand the same lights to the first pass. Before the seam a frame with no flash handed the
// first pass the suns of the frame drawn before it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { fireShare, sunLights } from '../src/world/family';
import { nearUniforms, setNear, type NearLight, type NearUniforms } from '../src/world/light/bodies';
import { nearBook, ringLightsAsked, type NearBook } from '../src/world/light/near';
import { enterNear } from '../src/world/small/index';
import { readJson } from './helpers';
import { withRowCodes } from './family-row';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
type Layout = (typeof LAYOUTS)[number];

const frameOf = (address: string, layout: Layout, motionBars: number): WorldFrame => {
  const parsed = parseAddress(address, config);
  // Restated Dec 11, 2026 (the family's builder): the row's seven codes are given by the test (tests/family-row.ts); the family no longer fills them in for a frame with no values.
  return withRowCodes(stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  }));
};

const HEART: NearLight = { centreM: [0, 0.4, 0], radiusM: 0.05, colour: [2.1, 1.75, 2.8] }; // a flash's light inside the cloud
const MARK: NearLight = { centreM: [0, 0.5, 0.1], radiusM: 0.01, colour: [3, 3, 3] };
const RUNNER: NearLight = { centreM: [0.2, 0.6, 0.1], radiusM: 0.005, colour: [1.5, 1.5, 1.5] };
const ringOf = (frame: WorldFrame) => ringLightsAsked(frame.objects.filter((object) => object.part === 'hour-ring'));
const copy = (u: NearUniforms) => ({ at: [...u.uGlowAt.value], col: [...u.uGlowCol.value] });

/** The pipeline's lines at a frame's start, before the first pass (src/world/pipeline.ts, pinned by text below). */
function start(book: NearBook, frame: WorldFrame, sunDeg: number, flash: NearLight[], sunsAlways: boolean): void {
  book.open({ ring: ringOf(frame), lightning: flash.length });
  if (flash.length > 0) setNear(book.deskOf('light'), flash);
  if (sunsAlways || flash.length > 0) setNear(book.deskOf('platforms'), sunLights(frame, fireShare(sunDeg)));
}

/** What the frame's drawers write as they draw: the suns again by their two parts, the ring's mark and runner. */
function draw(book: NearBook, frame: WorldFrame, sunDeg: number, held: Map<number, string>): void {
  const suns = sunLights(frame, fireShare(sunDeg));
  setNear(book.deskOf('platforms'), suns); setNear(book.deskOf('small-icons'), suns);
  if (ringOf(frame) > 0) enterNear(book.deskOf('hour-ring'), [MARK, RUNNER], held);
}

/** The small lights the first pass of `frame` reads: on a fresh page, or after another frame was drawn whole. */
function firstPass(frame: WorldFrame, sunDeg: number, flash: NearLight[], sunsAlways: boolean, before?: { frame: WorldFrame; sunDeg: number; flash: NearLight[] }) {
  const real = nearUniforms(), book = nearBook(real), held = new Map<number, string>();
  if (before) { start(book, before.frame, before.sunDeg, before.flash, sunsAlways); draw(book, before.frame, before.sunDeg, held); }
  start(book, frame, sunDeg, flash, sunsAlways);
  return copy(real);
}

describe('the seam: the week\'s suns enter at every frame\'s start', () => {
  it('a fresh frame and the same frame drawn after another hand the same small lights to the first pass, on the three layouts', () => {
    for (const layout of LAYOUTS) {
      const frame = frameOf('/?kind=thunderstorm', layout, 37), day = 30, night = -18;
      const others = [
        { frame: frameOf('/?kind=sunny', layout, 0), sunDeg: night, flash: [] as NearLight[] }, // other suns, of another light
        { frame: frameOf('/?kind=thunderstorm', layout, 0), sunDeg: night, flash: [HEART] }, // a frame under a flash
        { frame: frameOf('/map', layout, 0), sunDeg: day, flash: [] as NearLight[] }, // another view
      ];
      for (const flash of [[] as NearLight[], [HEART]]) {
        const fresh = firstPass(frame, day, flash, true);
        for (const before of others) expect(firstPass(frame, day, flash, true, before), `${layout} after ${before.frame.objects.length} objects`).toEqual(fresh);
      }
    }
  });

  it('can fail: with the suns entered only while a flash gives light, a frame with no flash is handed the suns of the frame before', () => {
    let differs = 0;
    for (const layout of LAYOUTS) {
      const frame = frameOf('/?kind=thunderstorm', layout, 37);
      const before = { frame: frameOf('/?kind=sunny', layout, 0), sunDeg: -18, flash: [] as NearLight[] };
      if (sunLights(before.frame, fireShare(before.sunDeg)).length === 0) continue; // no sun stands in this layout's week: nothing to be left behind
      const fresh = firstPass(frame, 30, [], false), after = firstPass(frame, 30, [], false, before);
      expect(after).not.toEqual(fresh);
      expect(firstPass(frame, 30, [], true, before)).toEqual(firstPass(frame, 30, [], true));
      differs += 1;
    }
    expect(differs).toBeGreaterThan(0);
  });

  it('the pipeline enters the suns at the frame\'s start under no condition, once, after the book is opened and before the first pass', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    const suns = "\n    setNear(nearDesks.deskOf('platforms'), sunLights(frame, byAlt(fireShare)));\n";
    const at = pipeline.indexOf(suns);
    expect(at).toBeGreaterThan(pipeline.indexOf('nearDesks.open({ ring: ringLightsAsked('));
    expect(at).toBeLessThan(pipeline.indexOf('ringsNow(rainHere); call(\'stamp\', rtRings, true);'));
    expect(pipeline.match(/sunLights\(frame, byAlt\(fireShare\)\)/g)).toHaveLength(1);
    // the line before it is a whole statement of its own (the flash's entry): the suns' entry hangs under no `if`
    expect(pipeline.slice(0, at)).toMatch(/if \(bolts\.length > 0\) setNear\(nearDesks\.deskOf\('light'\), bolts\);$/);
    expect(pipeline).not.toMatch(/if \(bolts\.length > 0\) \{[^}\n]*sunLights/);
  });
});
