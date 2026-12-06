// The fall through a move that stops it (kit/spec/MOTION.md 9.1, 9.2, law M11; D48; the lead's order of Dec 5, 2026):
// the mover says the stage's two words (`weatherEnded`, `weatherStartedBeats`, src/scenes/contract.ts) and the stage
// keeps what is in the air of the old weather and says how long the new has run. Walked here through the real stage.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, BORN_VALUE, FALL_HELD_BEATS, FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const LAYOUT: Layout = 'desktop';
/** The bar the move starts on: on a beat, so a beat of the move is a beat of motion time. */
const START_BARS = 3;
const KIND = motion.MOVES['kind-to-kind'];
const ENDS = KIND.oldWeatherEndsBeat as number;
const STARTS = KIND.newWeatherStartsBeat as number;
/** Half a beat after an instant: well inside the hold and well before the next instant. */
/** How long past a move's end its fall's two words are still said (src/motion/settings.ts). */
const { FALL_AFTER_BEATS } = motion.motionSettings;
const HALF_A_BEAT = 0.5;
/** A sliver of a beat: just past, or just before, an instant. */
const SOON = 1e-6;

const address = (path: string): Address => parseAddress(`${path}&mode=capture`, config);
const shown = (kind: string): motion.Shown => ({ address: address(`/now?kind=${kind}`), layout: LAYOUT });
const staged = (state: motion.Shown, motionBars: number, falls?: motion.FallWords): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    ...(falls ? { weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : {}),
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values: null,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
/** The falls of the move's frame at `beat` of it, and the words the mover said to the stage for it. */
const at = (from: string, to: string, beat: number) => {
  const mover = motion.moverOfMove(shown(from), shown(to), START_BARS);
  const bars = START_BARS + motion.barsOfBeats(beat);
  const said: (motion.FallWords | undefined)[] = [];
  const frame = motion.moverStaged(mover, bars, (state, falls) => {
    said.push(falls);
    return staged(state, bars, falls);
  });
  const falls = frame.objects.filter((one) => one.id.startsWith('world.') && typeof one.values[BORN_VALUE] === 'number');
  return { falls, said: said.filter((one) => one !== undefined) as motion.FallWords[] };
};
const fallsOf = (kind: string): string[] => staged(shown(kind), START_BARS).objects.filter((one) => typeof one.values[BORN_VALUE] === 'number').map((one) => one.id);

describe('the fall through a move that stops it: the mover says the stage\'s two words', () => {
  it('the kinds walked are what they are taken for', () => {
    expect(fallsOf('rain')).toEqual(['world.rain']);
    expect(fallsOf('sunny')).toEqual([]);
    expect(fallsOf('thunderstorm')).toEqual(['world.rain']);
    expect(motion.fallStops(staged(shown('rain'), START_BARS), staged(shown('thunderstorm'), START_BARS))).toBe(true);
    expect(motion.BORN_STOPPED).toBe(BORN_STOPPED_VALUE);
    expect(motion.BORN).toBe(BORN_VALUE);
    // The hold ends before the new weather starts: the two never meet in this move.
    expect(ENDS + FALL_HELD_BEATS).toBeLessThan(STARTS);
  });
  it('a move says how long ago its old weather ended and how long its new has run: while it runs and for FALL_AFTER_BEATS after its end', () => {
    const state = (beat: number) => motion.moveState(KIND, START_BARS, START_BARS + motion.barsOfBeats(beat), { film: true });
    expect(state(-1).oldWeatherEndedBeats).toBeNull();
    expect(state(ENDS + HALF_A_BEAT).oldWeatherEndedBeats).toBeCloseTo(HALF_A_BEAT, 9);
    expect(state(ENDS + HALF_A_BEAT).newWeatherStartedBeats).toBeNull();
    expect(state(STARTS + HALF_A_BEAT).newWeatherStartedBeats).toBeCloseTo(HALF_A_BEAT, 9);
    // At the end and after it the beats run on with no step (9.2 law 2: what is in the air lands; the new fall fills).
    expect(state(KIND.lengthBeats).oldWeatherEndedBeats).toBeCloseTo(KIND.lengthBeats - ENDS, 9);
    expect(state(KIND.lengthBeats).newWeatherStartedBeats).toBeCloseTo(KIND.lengthBeats - STARTS, 9);
    expect(state(KIND.lengthBeats + HALF_A_BEAT).newWeatherStartedBeats).toBeCloseTo(KIND.lengthBeats - STARTS + HALF_A_BEAT, 9);
    expect(motion.fallInTheAir(state(KIND.lengthBeats + HALF_A_BEAT))).toBe(true);
    // From FALL_AFTER_BEATS after the end on, neither is said.
    for (const beat of [KIND.lengthBeats + FALL_AFTER_BEATS + SOON, KIND.lengthBeats + FALL_AFTER_BEATS + 1]) {
      expect([state(beat).oldWeatherEndedBeats, state(beat).newWeatherStartedBeats]).toEqual([null, null]);
      expect(motion.fallInTheAir(state(beat))).toBe(false);
    }
    // A move that stops no weather says neither.
    const hour = motion.moveState(motion.MOVES['hour-to-hour'], START_BARS, START_BARS + motion.barsOfBeats(HALF_A_BEAT), { film: true });
    expect([hour.oldWeatherEndedBeats, hour.newWeatherStartedBeats]).toEqual([null, null]);
  });
  it('rain to a kind with no fall: what is in the air lands, nothing is born, it never leaves as vapour, and it is gone when its hold has run out', () => {
    const early = at('rain', 'sunny', ENDS + HALF_A_BEAT);
    expect(early.said).toEqual([{ weatherEnded: { kind: 'rain', beats: expect.closeTo(HALF_A_BEAT, 9) }, weatherStartedBeats: null }]);
    expect(early.falls.map((one) => one.id)).toEqual(['world.rain']);
    expect(early.falls[0].arrival).toBeUndefined();
    expect(early.falls[0].values[BORN_VALUE]).toBe(0);
    expect(early.falls[0].values[BORN_STOPPED_VALUE]).toBeCloseTo(HALF_A_BEAT, 9);
    // Past the hold: gone, and it does not come back as vapour before the move ends.
    for (const beat of [ENDS + FALL_HELD_BEATS + 0.01, STARTS, STARTS + HALF_A_BEAT, KIND.lengthBeats - 0.01]) expect(at('rain', 'sunny', beat).falls).toEqual([]);
  });
  it('a kind with no fall to rain: no rain before the new weather starts; from that beat it is there with no arrival and says how long it has run', () => {
    for (const beat of [0.01, ENDS + HALF_A_BEAT, STARTS - 0.01]) expect(at('sunny', 'rain', beat).falls).toEqual([]);
    const begun = at('sunny', 'rain', STARTS + HALF_A_BEAT);
    // The old kind is still said with its beats; past the hold the stage keeps nothing of it.
    expect(begun.said).toEqual([{ weatherEnded: { kind: 'sunny', beats: expect.closeTo(STARTS + HALF_A_BEAT - ENDS, 9) }, weatherStartedBeats: expect.closeTo(HALF_A_BEAT, 9) }]);
    expect(begun.falls.map((one) => one.id)).toEqual(['world.rain']);
    expect(begun.falls[0].arrival).toBeUndefined();
    expect(begun.falls[0].values[BORN_STARTED_VALUE]).toBeCloseTo(HALF_A_BEAT, 9);
    expect(begun.falls[0].values[BORN_VALUE]).toBe(staged(shown('rain'), START_BARS).objects.find((one) => one.id === 'world.rain')?.values[BORN_VALUE]);
  });
  it('rain to a kind that rains too, with another sculpture: the one fall stops with the beats since, then starts with the beats since', () => {
    const stopped = at('rain', 'thunderstorm', ENDS + HALF_A_BEAT).falls;
    expect(stopped).toHaveLength(1);
    expect(stopped[0].arrival).toBeUndefined();
    expect(stopped[0].values[BORN_VALUE]).toBe(0);
    expect(stopped[0].values[BORN_STOPPED_VALUE]).toBeCloseTo(HALF_A_BEAT, 9);
    const begun = at('rain', 'thunderstorm', STARTS + HALF_A_BEAT).falls;
    expect(begun).toHaveLength(1);
    expect(begun[0].arrival).toBeUndefined();
    expect(begun[0].values[BORN_STARTED_VALUE]).toBeCloseTo(HALF_A_BEAT, 9);
    expect(begun[0].values[BORN_STOPPED_VALUE]).toBeUndefined();
  });
  it('before the move no word is said; after its end the words stay for FALL_AFTER_BEATS, then the frame is the arrived address staged alone', () => {
    expect(at('rain', 'sunny', -1).said).toEqual([]);
    const mover = motion.moverOfMove(shown('sunny'), shown('rain'), START_BARS);
    const end = START_BARS + motion.barsOfBeats(KIND.lengthBeats);
    // On the end frame the new fall still says how long it has run: no step in its births there.
    const justBefore = at('sunny', 'rain', KIND.lengthBeats - SOON).falls[0].values[BORN_STARTED_VALUE] as number;
    const onTheEnd = at('sunny', 'rain', KIND.lengthBeats).falls[0].values[BORN_STARTED_VALUE] as number;
    expect(onTheEnd).toBeCloseTo(KIND.lengthBeats - STARTS, 9);
    expect(onTheEnd - justBefore).toBeLessThan(2 * SOON);
    expect(at('sunny', 'rain', KIND.lengthBeats + HALF_A_BEAT).falls[0].values[BORN_STARTED_VALUE]).toBeCloseTo(KIND.lengthBeats - STARTS + HALF_A_BEAT, 9);
    // FALL_AFTER_BEATS after the end: no word, and the frame is the arrived address alone.
    const gone = end + motion.barsOfBeats(FALL_AFTER_BEATS + SOON);
    expect(at('sunny', 'rain', KIND.lengthBeats + FALL_AFTER_BEATS + SOON).said).toEqual([]);
    expect(motion.moverStaged(mover, gone, (state, falls) => staged(state, gone, falls))).toEqual(staged(shown('rain'), gone));
  });
  it('live, a move done is dropped and still says its fall: kept aside for FALL_AFTER_BEATS, said to another screen of the arrived kind, then forgotten', () => {
    const from = shown('sunny');
    const to = shown('rain');
    let mover = motion.moverFollow(motion.moverAt(from), to, START_BARS);
    const end = motion.legState(mover.legs[0], START_BARS).endBars;
    const after = end + motion.barsOfBeats(HALF_A_BEAT);
    mover = motion.moverSettle(mover, after);
    expect(mover.legs).toEqual([]);
    expect(mover.shown).toBe(to);
    expect(mover.landed).toHaveLength(1);
    expect(motion.moverStages(mover, after)).toBe(true);
    const said: motion.FallWords[] = [];
    const frame = motion.moverStaged(mover, after, (state, falls) => {
      if (falls) said.push(falls);
      return staged(state, after, falls);
    });
    expect(said).toHaveLength(1);
    expect(said[0].weatherStartedBeats).toBeCloseTo(KIND.lengthBeats - STARTS + HALF_A_BEAT, 9);
    expect(frame.objects.find((one) => one.id === 'world.rain')?.values[BORN_STARTED_VALUE]).toBeCloseTo(KIND.lengthBeats - STARTS + HALF_A_BEAT, 9);
    // A second move inside the span, to another screen of the same kind: both its ends carry the words, so the fall does not step in it.
    const week: motion.Shown = { address: address('/week?kind=rain'), layout: LAYOUT };
    const second = motion.moverFollow(mover, week, after);
    expect(second.legs).toHaveLength(1);
    const midway = after + motion.barsOfBeats(HALF_A_BEAT);
    const mixed = motion.moverStaged(second, midway, (state, falls) => staged(state, midway, falls));
    expect(mixed.objects.find((one) => one.id === 'world.rain')?.values[BORN_STARTED_VALUE]).toBeCloseTo(KIND.lengthBeats - STARTS + 2 * HALF_A_BEAT, 9);
    // FALL_AFTER_BEATS after the end the move is forgotten and the frame is the state shown alone.
    const gone = end + motion.barsOfBeats(FALL_AFTER_BEATS + SOON);
    const rested = motion.moverSettle(mover, gone);
    expect(rested.landed).toBeUndefined();
    expect(motion.moverStages(rested, gone)).toBe(false);
    expect(motion.moverStaged(rested, gone, (state, falls) => staged(state, gone, falls))).toEqual(staged(to, gone));
  });
});
