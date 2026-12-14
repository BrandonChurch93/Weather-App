// The small things in a move (kit/spec/MOTION.md 9.1 `form` and `unform`, 9.2 the fade): the three grades an arrival
// hands (glass, vapour, opacity) are all drawn, so a thing clouds over and clears across a move and never steps from
// whole to gone in one frame. And the `sunrise` glyph of the readings (MOTION 4.5), which the Now face is handed.
import { describe, expect, it } from 'vitest';
import type { WorldArrival } from '../src/core/frame';
import type { GlassDressOptions } from '../src/world/glass/dress';
import { piecesOf, type Moment } from '../src/world/small';
import { WHOLE, arrivalDress, gradeKey, gradeOf, gradeOfPhase, isWhole, kindChanges, sharesOf, thinPx } from '../src/world/small/arrival';
import { arrowSink } from '../src/world/small/motion';
import { ARRIVAL, DRAWN_CODES, SUNSET } from '../src/world/small/settings';

const SPAN = 0.02, PX = 30;
const arrival = (way: WorldArrival['way'], share: number, vapour: number, glass: number, opacity: number): WorldArrival => ({ way, share, vapour, glass, opacity, weatherBorn: false });
// The four ways a thing is handed across a move, as the stage hands them (src/motion/stageMove.ts, src/motion/opening.ts): `t` 0 to 1.
const ways: Record<string, (t: number) => WorldArrival> = {
  cloud: (t) => arrival('cloud', t, 1, 1 - t, 1),
  form: (t) => arrival('form', t, Math.min(1, t * 2), Math.max(0, t * 2 - 1), 1),
  unform: (t) => arrival('unform', t, Math.min(1, (1 - t) * 2), Math.max(0, 1 - t * 2), 1),
  fade: (t) => arrival('unform', t, 1, 1, 1 - t),
};
const clear: GlassDressOptions = { rim: 1.4, edgeCoverPx: 1.5, fire: { rgb: [4, 3, 2] } } as unknown as GlassDressOptions;

describe('the small things: arriving and leaving in a move', () => {
  it('a thing with no arrival is whole, and its dress and its key are the ones it has at rest', () => {
    expect(gradeOf(undefined)).toBe(WHOLE);
    expect(isWhole(gradeOf(arrival('form', 1, 1, 1, 1))!)).toBe(true);
    expect(gradeKey(WHOLE)).toBe('');
    expect(arrivalDress(clear, WHOLE, SPAN, PX)).toBe(clear);
    expect(thinPx(1, PX)).toBe(0);
  });
  it('half clouded is neither whole nor absent: each of the three grades alone changes what is drawn', () => {
    for (const half of [arrival('cloud', 0.5, 1, 0.5, 1), arrival('form', 0.25, 0.5, 0, 1), arrival('unform', 0.5, 1, 1, 0.5)]) {
      const grade = gradeOf(half);
      expect(grade, half.way).not.toBeNull();
      expect(isWhole(grade!), half.way).toBe(false);
      expect(gradeKey(grade!)).not.toBe('');
      expect(arrivalDress(clear, grade!, SPAN, PX)).not.toEqual(clear);
    }
    // A thing all clouded over still stands (the stage's `cloud` at its thickest); only one with nothing of it here is not drawn.
    expect(gradeOf(arrival('cloud', 1, 1, 0, 1))).toEqual({ glass: 0, here: ARRIVAL.levels });
    expect(gradeOf(arrival('form', 0, 0, 0, 1))).toBeNull();
    expect(gradeOf(arrival('unform', 1, 1, 1, 0))).toBeNull();
  });
  it('across every way of a move the grades go a step at a time: no frame steps from whole to gone', () => {
    for (const [name, at] of Object.entries(ways)) {
      let before = gradeOf(at(0)) ?? { glass: 0, here: 0 }, seen = 0;
      const first = before;
      for (let k = 1; k <= 960; k++) {
        const now = gradeOf(at(k / 960)) ?? { glass: 0, here: 0 };
        expect(Math.abs(now.glass - before.glass), `${name} glass at ${k}`).toBeLessThanOrEqual(now.here === 0 || before.here === 0 ? ARRIVAL.levels : 1);
        expect(Math.abs(now.here - before.here), `${name} here at ${k}`).toBeLessThanOrEqual(1);
        if (now.glass !== before.glass || now.here !== before.here) seen++;
        before = now;
      }
      // Every way passes through at least the levels of one grade between its two ends.
      expect(seen, name).toBeGreaterThanOrEqual(ARRIVAL.levels);
      expect(before, name).not.toEqual(first);
    }
  });
  it('as the glass clouds over the vapour thickens and the rim and the own light go, level by level; as it thins the outline fade widens', () => {
    let cover = -1, rim = Infinity, light = Infinity, edge = clear.edgeCoverPx!;
    for (let glass = ARRIVAL.levels - 1; glass >= 0; glass--) {
      const worn = arrivalDress(clear, { glass, here: ARRIVAL.levels }, SPAN, PX);
      expect(worn.milk!.cover).toBeGreaterThan(cover); expect(worn.rim!).toBeLessThan(rim); expect(worn.fire!.rgb[0]).toBeLessThan(light);
      expect(worn.edgeCoverPx).toBe(clear.edgeCoverPx);
      cover = worn.milk!.cover; rim = worn.rim!; light = worn.fire!.rgb[0];
    }
    expect(cover).toBeCloseTo(ARRIVAL.clouded.cover, 9); expect(rim).toBe(0); expect(light).toBe(0);
    for (let here = ARRIVAL.levels - 1; here >= 1; here--) {
      const worn = arrivalDress(clear, { glass: ARRIVAL.levels, here }, SPAN, PX);
      expect(worn.edgeCoverPx!).toBeGreaterThan(edge); expect(worn.milk).toBeUndefined(); expect(worn.rim).toBe(clear.rim);
      edge = worn.edgeCoverPx!;
    }
    // The last level before nothing: the fade reaches across the whole body.
    expect(edge - clear.edgeCoverPx!).toBeGreaterThanOrEqual(PX / 2);
    expect(sharesOf({ glass: ARRIVAL.levels / 2, here: ARRIVAL.levels })).toEqual({ glass: 0.5, here: 1 });
  });
  it('the ring\'s last eighth leaves in parts of an eighth, its vapour thinning with it; the eighths above are whole eighths, and so is every eighth of a thing that is not the ring\'s, but for a night body drawn alone in a change of kind (D1846, 1)', () => {
    // Under one eighth the ring's share is kept in quarters of it, down to nothing; at one eighth and over it is a whole number, as before.
    const here = (vapour: number) => gradeOf(arrival('unform', 0.5, vapour, 0, 1), true)?.here ?? 0, plain = (vapour: number) => gradeOf(arrival('unform', 0.5, vapour, 0, 1))?.here ?? 0;
    expect([0.8, 0.5, 0.3, 0.1, 0.01].map((eighths) => here(eighths / ARRIVAL.levels))).toEqual([0.75, 0.5, 0.25, 0, 0]);
    // A thing that is not the ring's (the ice; a night body at sculpture size in every move that is not a change of kind) is in whole eighths all the way, as it was.
    // In a change of kind, and there alone, a night body drawn alone takes the ring's parts (the world seat's line in src/world/small/night.ts, bound by the lead's D1846 (1)).
    expect(kindChanges({ kind: 'clear_night' })).toBe(false); expect(kindChanges({ kind: 'clear_night', kindFrom: 'clear_night', kindTo: 'clear_night' })).toBe(false);
    expect(kindChanges({ kind: 'clear_night', kindFrom: null, kindTo: 'clear_night' })).toBe(false); expect(kindChanges({ kind: 'clear_night', kindFrom: 'thunderstorm', kindTo: 'clear_night' })).toBe(true);
    for (let k = 0; k <= 960; k++) expect(Number.isInteger(plain(k / 960)), `at ${k}`).toBe(true);
    expect([0.8, 0.5, 0.3].map((eighths) => plain(eighths / ARRIVAL.levels))).toEqual([1, 1, 0]);
    for (let k = ARRIVAL.levels; k <= 8 * ARRIVAL.levels; k++) expect(Number.isInteger(here(k / (8 * ARRIVAL.levels))), `at ${k}`).toBe(true);
    let before = 0;
    for (let k = 0; k <= 960; k++) { const now = here(k / 960); expect(now - before).toBeGreaterThanOrEqual(0); expect(now - before).toBeLessThanOrEqual(1); before = now; }
    // A body of vapour: its cover falls part by part under one eighth and is its own at one eighth and over.
    const own = piecesOf('I12', SPAN, 'small', PX)!.find((piece) => piece.dress.milk)!.dress, cover = (part: number) => arrivalDress(own, { glass: 0, here: part }, SPAN, PX).milk!.cover;
    expect(cover(0.75)).toBeLessThan(cover(1)); expect(cover(0.5)).toBeLessThan(cover(0.75)); expect(cover(0.25)).toBeLessThan(cover(0.5)); expect(cover(0.25)).toBeGreaterThan(0);
    expect(cover(1)).toBe(cover(2));
    // The fade from the outline is never wider under one eighth than at it.
    const edge = (part: number) => arrivalDress(clear, { glass: ARRIVAL.levels, here: part }, SPAN, PX).edgeCoverPx!;
    for (const part of [0.75, 0.5, 0.25]) expect(edge(part)).toBeLessThanOrEqual(edge(1));
  });
  it('an icon box is graded by the one share the interface hands it, a step at a time, and is whole at 1', () => {
    expect(gradeOfPhase(1)).toBe(WHOLE);
    expect(gradeOfPhase(0)).toBeNull();
    // A box is handed no vapour: its glass stays clear and it thins toward what is behind it (a clouded box stood darker than the sky at dusk).
    expect(gradeOfPhase(0.5)).toEqual({ glass: ARRIVAL.levels, here: ARRIVAL.levels / 2 });
    expect(arrivalDress(clear, gradeOfPhase(0.5)!, SPAN, PX).milk).toBeUndefined();
    let before = 0;
    for (let k = 1; k <= 960; k++) { const now = gradeOfPhase(k / 960)?.here ?? 0; expect(now - before).toBeGreaterThanOrEqual(0); expect(now - before).toBeLessThanOrEqual(1); before = now; }
    expect(before).toBe(ARRIVAL.levels);
  });
  it('a body with vapour of its own keeps its masses and they thicken', () => {
    const own = piecesOf('I12', SPAN, 'small', PX)!.find((piece) => piece.dress.milk)!.dress, worn = arrivalDress(own, { glass: 0, here: ARRIVAL.levels }, SPAN, PX);
    expect(worn.milk!.lobes).toBe(own.milk!.lobes);
    expect(worn.milk!.cover).toBeGreaterThanOrEqual(own.milk!.cover);
  });
});

describe('the small things: the sunrise glyph', () => {
  it('is drawn: the sunset\'s bodies with the arrow turned up, lifting where the sunset\'s sinks; still under reduced motion', () => {
    expect(DRAWN_CODES).toContain('sunrise');
    const lanes = (code: string, loop: number, reduced = false) => piecesOf(code, SPAN, 'small', PX)!.find((piece) => piece.key === 'frame')!.lanes!({ loop, px: PX, windMph: 9, reduced } as Moment);
    let most = 0, loopAt = 0;
    for (let k = 0; k <= 400; k++) if (-arrowSink(k / 400, PX) > most) { most = -arrowSink(k / 400, PX); loopAt = k / 400; }
    expect(most).toBeGreaterThan(0);
    const rise = lanes('sunrise', loopAt)[1]!, set = lanes('sunset', loopAt)[1]!;
    expect(rise.turn).toBe(Math.PI); expect(set.turn).toBe(0);
    expect(rise.y - SUNSET.arrowAt[1]).toBeCloseTo(most, 9);
    expect(set.y - SUNSET.arrowAt[1]).toBeCloseTo(-most, 9);
    expect(lanes('sunrise', loopAt, true)[1]!.y).toBe(SUNSET.arrowAt[1]);
  });
});
