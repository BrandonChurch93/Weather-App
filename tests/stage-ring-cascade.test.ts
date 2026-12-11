// LAB (a scratch, the lead's ruling of Dec 9, 2026, 4:03 PM MT): the hours take their seats as a cascade round the ring from NOW,
// at most three forming at any instant, the hours' part no longer than 3 beats; the way out is the same clock read backward. The arc
// rises from nothing (its round end is the small sculptures') out of the NOW mark, which forms first and alone (the lead's ruling of 4:53 PM MT). Read on the stage's own staging of Now, with the change of size said to it as the runtime says it (`WorldFormat.reflow`).
// THE FIRST BEAD (the lead's rulings of Dec 10, 2026, 9:00, 9:10, 10:41 and 10:44 AM MT; src/scenes/now/settings.ts, `RING_CAP`): what comes
// first and alone is the arc's own first bead, not the light, which is handed nothing in a move. The arc is held at its first step
// (`stepShare`) while the bead's share of its size (`values.cap`) runs: over the light's part of the clock arriving, over its own
// short part (`capOutBeats`) leaving. So inside the bead's part the way out is not the way in read backward, by ruling; four of this
// file's tests said the light's design of Dec 9 and are brought to the bead here (the lead's order of Dec 11, 8:16 AM MT).

import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldFormat, WorldObject } from '../src/core/frame';
import { SIZE_RING } from '../src/motion/settings';
import { stageFrame } from '../src/scenes';
import { easeOverBeats } from '../src/motion/ease';
import { RING_CAP, RING_CLOSE, RING_ENTRANCE, RING_HOURS, RING_JOIN_SHARE, RING_MARK_ID, RING_RUN, RING_SEATS_AT_ONCE, RING_STEPS } from '../src/scenes/now/settings';
import { RING, RING_ARC } from '../src/world/small/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const NEAR = 1e-9;
const RINGED: Layout = 'ipad';
const RINGLESS = SIZE_RING.ringless as Layout;
/** The instants read: 240 to the beat, which holds every frame of 30 and of 60 a second. */
const PER_BEAT = 240;
/** An instant on a full hour at the test's place (12:00 at UTC minus 7): the light stands on a seat's middle, as on the film's road. */
const ON_THE_HOUR = '2026-06-18T19:00:00Z';
const INSTANTS = Array.from({ length: Math.round(SIZE_RING.beats * PER_BEAT) + 1 }, (_, n) => n / PER_BEAT);
/** The hours' part as the lead bounds it, and one seat's `form` as it stood before the cascade. */
const HOURS_PART_MOST_BEATS = 3;
const SEAT_BEATS_BEFORE = 1;
/** The arc's largest step between two instants: the swell's fastest (1.5 times its mean) over the head's beats. */
const ARC_STEP_MOST = 1.5 / (RING_ENTRANCE.headBeats * PER_BEAT) + NEAR;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });

/** The ring's layout staged at `beat` of the move that brings the ring (`arrives`) or takes it away. */
function ringAt(arrives: boolean, beat: number, worldMs: number = Date.parse(config.showcase.moment)): { mark: WorldObject; hours: WorldObject[] } {
  const [from, to] = arrives ? [RINGLESS, RINGED] : [RINGED, RINGLESS];
  const address = parseAddress(`/${SIZE_RING.route}`, config);
  const frame = stageFrame({
    address, format: { ...formatOf(RINGED), reflow: { from, to, share: beat / SIZE_RING.beats, beat, beats: SIZE_RING.beats } }, motionBars: 0,
    worldMs, place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 }, values: null, config,
  });
  const mark = frame.objects.find((one) => one.id === RING_MARK_ID);
  const hours = frame.objects.filter((one) => one.id.startsWith('now.ring.hour.')).sort((a, b) => Number(a.values.hoursAhead) - Number(b.values.hoursAhead));
  expect(mark, `mark at ${beat}`).toBeDefined();
  expect(hours.length, `hours at ${beat}`).toBe(RING_HOURS);
  return { mark: mark!, hours };
}
const shareOf = (one: WorldObject): number => one.arrival?.share ?? 1;
const forming = (one: WorldObject): boolean => shareOf(one) > NEAR && shareOf(one) < 1 - NEAR;
const drawnOf = (mark: WorldObject): number => Number(mark.values.drawn);
/** The first bead's share of its size as the stage hands it on the mark: 0 nothing, 1 the whole bead. */
const beadOf = (mark: WorldObject): number => Number(mark.values.cap);

describe('the hours\' cascade round the ring', () => {
  it('the numbers: a seat is no longer than before and three starts long, the hours\' part is under the bound, and the move is its three parts end to end', () => {
    const hoursPart = (RING_HOURS - 1) * RING_ENTRANCE.seatApart + RING_ENTRANCE.seatBeats;
    expect(RING_ENTRANCE.seatBeats).toBeLessThanOrEqual(SEAT_BEATS_BEFORE);
    expect(RING_ENTRANCE.seatBeats).toBeLessThanOrEqual(RING_SEATS_AT_ONCE * RING_ENTRANCE.seatApart + NEAR);
    expect(hoursPart).toBeLessThanOrEqual(HOURS_PART_MOST_BEATS);
    // Restated Dec 11, 2026 for row 353 B (the first glass in one gesture, settings.ts, `RING_ENTRANCE`; before: `ringFrom` was the room and `tubeFrom` came `markBeats` after it):
    // the head's clock starts as the room comes to rest; the first bead comes before that and is still growing then.
    expect(RING_ENTRANCE.tubeFrom).toBe(SIZE_RING.room);
    expect(RING_ENTRANCE.ringFrom).toBeLessThan(RING_ENTRANCE.tubeFrom);
    expect(RING_ENTRANCE.ringFrom + RING_ENTRANCE.markFormBeats).toBeGreaterThan(RING_ENTRANCE.tubeFrom);
    expect(RING_ENTRANCE.seatsFrom).toBe(RING_ENTRANCE.tubeFrom + RING_ENTRANCE.ringBeats);
    expect(Math.abs(SIZE_RING.beats - (RING_ENTRANCE.seatsFrom + hoursPart))).toBeLessThan(NEAR);
  });

  it('at most three seats form at any instant, both ways, and three do at some instant', () => {
    for (const arrives of [true, false]) {
      let most = 0;
      for (const beat of INSTANTS) {
        const count = ringAt(arrives, beat).hours.filter(forming).length;
        expect(count, `${arrives ? 'in' : 'out'} at ${beat}`).toBeLessThanOrEqual(RING_SEATS_AT_ONCE);
        most = Math.max(most, count);
      }
      expect(most, arrives ? 'in' : 'out').toBe(RING_SEATS_AT_ONCE);
    }
  });

  it('the seats begin in the ring\'s order from NOW, none before the tube is whole, and every one is whole at the move\'s end', () => {
    const firstAt = Array.from({ length: RING_HOURS }, () => Infinity);
    for (const beat of INSTANTS) {
      const { mark, hours } = ringAt(true, beat);
      hours.forEach((one, k) => { if (shareOf(one) > NEAR && firstAt[k] === Infinity) firstAt[k] = beat; });
      if (hours.some((one) => shareOf(one) > NEAR)) expect(drawnOf(mark), `at ${beat}`).toBe(1);
    }
    expect(Math.min(...firstAt)).toBeGreaterThan(RING_ENTRANCE.seatsFrom);
    for (let k = 1; k < RING_HOURS; k += 1) expect(firstAt[k], `seat ${k}`).toBeGreaterThan(firstAt[k - 1]);
    for (const one of ringAt(true, SIZE_RING.beats).hours) expect(shareOf(one)).toBeGreaterThan(1 - 1e-6);
  });

  it('the way out is the way in read backward: the same seats at the mirrored instant, and the same arc from the tube\'s first beat on; before it the arc is its first step where the bead stands and nothing where it does not, each way by its own bead', () => {
    for (const beat of INSTANTS.filter((_, n) => n % 8 === 0)) {
      const [incoming, leaving] = [ringAt(true, beat), ringAt(false, SIZE_RING.beats - beat)];
      if (beat < RING_ENTRANCE.tubeFrom) for (const mark of [incoming.mark, leaving.mark]) expect(drawnOf(mark), `arc at ${beat}`).toBe(beadOf(mark) > 0 ? RING_CAP.stepShare : 0);
      else expect(Math.abs(drawnOf(incoming.mark) - drawnOf(leaving.mark)), `arc at ${beat}`).toBeLessThan(1e-6);
      incoming.hours.forEach((one, k) => expect(Math.abs(shareOf(one) - shareOf(leaving.hours[k])), `seat ${k} at ${beat}`).toBeLessThan(1e-6));
      expect(leaving.hours.every((one) => one.arrival?.way === 'unform')).toBe(true);
      expect(incoming.hours.every((one) => one.arrival?.way === 'form')).toBe(true);
    }
  });
});

describe('the close', () => {
  it('the head eases to the ball and no farther: past home by no more than the ball\'s own radius, with the small sculptures\' own numbers, and it stands still there when the tube\'s beats end', () => {
    const DEG = 180 / Math.PI;
    expect(Math.abs(RING_CLOSE.headTurnDeg - (360 + RING_ARC.waveDeg + 3 * RING.tubeShare * DEG))).toBeLessThan(NEAR);
    expect(RING_CLOSE.pastHomeDeg).toBeLessThanOrEqual(RING.markTubes * RING.tubeShare * DEG + NEAR);
    const headAt = (beat: number): number => drawnOf(ringAt(true, beat).mark) * RING_CLOSE.headTurnDeg;
    // Restated Dec 11, 2026 for row 353 B (settings.ts, `RING_RUN`; before: the close was read at `tubeFrom + headBeats` on the whole number, and
    // `headBeats + ticksBeats` was `ringBeats`): the run and its landing end at the join, `RING_RUN.joinBeats` after the tube's first beat, a ball's radius
    // past home; the last ticks' part of the share starts `marksLeadBeats` before the join and is taken off here, so the run alone is read.
    const marksAt = (beat: number): number => (1 - RING_JOIN_SHARE) * easeOverBeats('swell', beat - RING_ENTRANCE.tubeFrom - (RING_RUN.joinBeats - RING_RUN.marksLeadBeats), RING_ENTRANCE.ringBeats - RING_RUN.joinBeats + RING_RUN.marksLeadBeats) * RING_CLOSE.headTurnDeg;
    const runAt = (beat: number): number => headAt(beat) - marksAt(beat);
    const close = RING_ENTRANCE.tubeFrom + RING_RUN.joinBeats;
    expect(Math.abs(runAt(close) - (360 + RING_CLOSE.pastHomeDeg))).toBeLessThan(1e-6);
    // The last frame of 30 a second before the close: the run is slower than a degree a frame.
    const frame = 1 / 30;
    expect(runAt(close) - runAt(close - frame)).toBeLessThan(1);
    // The ticks behind the head finish inside the glass's own beats: the hours' part opens on a whole ring.
    expect(RING_RUN.joinBeats).toBeLessThan(RING_ENTRANCE.ringBeats);
    expect(RING_RUN.marksLeadBeats).toBeLessThan(RING_RUN.joinBeats);
    expect(drawnOf(ringAt(true, RING_ENTRANCE.seatsFrom).mark)).toBe(1);
  });
});

describe('the arc\'s birth', () => {
  it('nothing of the arc stands until the room is made; then its first bead alone, the arc held at its first step while the bead grows from its first size to whole with no step back, until the tube\'s first beat is past; then it rises with no step back and no step over the bound, and is whole when the first seat begins', () => {
    let before = 0, beadBefore = 0;
    for (const beat of INSTANTS) {
      const { mark } = ringAt(true, beat);
      const drawn = drawnOf(mark), bead = beadOf(mark);
      if (beat <= RING_ENTRANCE.ringFrom) { expect(drawn, `at ${beat}`).toBe(0); expect(bead, `the bead at ${beat}`).toBe(0); }
      else if (beat <= RING_ENTRANCE.tubeFrom) { expect(drawn, `at ${beat}`).toBe(RING_CAP.stepShare); expect(bead, `the bead at ${beat}`).toBeGreaterThanOrEqual(RING_CAP.capFrom); }
      // Restated Dec 11, 2026 for row 353 B (before: the bead was whole at the tube's first beat): the bead goes on growing `markFormBeats` from `ringFrom`,
      // past the tube's first beat, and until it is whole the head has not left it by a step.
      else if (beat < RING_ENTRANCE.ringFrom + RING_ENTRANCE.markFormBeats - NEAR) { expect(drawn, `at ${beat}`).toBeLessThan(2 * RING_CAP.stepShare); expect(bead, `the bead at ${beat}`).toBeGreaterThanOrEqual(RING_CAP.capFrom); }
      else expect(bead, `the bead at ${beat}`).toBe(1);
      expect(bead, `the bead at ${beat}`).toBeGreaterThanOrEqual(beadBefore);
      expect(bead, `the bead at ${beat}`).toBeLessThanOrEqual(1);
      expect(drawn, `at ${beat}`).toBeGreaterThanOrEqual(before);
      expect(drawn - before, `at ${beat}`).toBeLessThanOrEqual(ARC_STEP_MOST);
      if (beat >= RING_ENTRANCE.seatsFrom) expect(drawn, `at ${beat}`).toBe(1);
      before = drawn; beadBefore = bead;
    }
  });

  it('the first bead comes first: nothing of it or of the light before the room is made, the bead stands whole at every instant with any glass beyond it, both ways, is never a speck, and leaving is gone until its own last part', () => {
    for (const arrives of [true, false]) {
      for (const beat of INSTANTS) {
        const { mark } = ringAt(arrives, beat);
        // The way out reads the ring's clock backward.
        const clock = arrives ? beat : SIZE_RING.beats - beat;
        if (clock <= RING_ENTRANCE.ringFrom) { expect(shareOf(mark), `${arrives ? 'in' : 'out'} at ${beat}`).toBe(0); expect(beadOf(mark), `the bead, ${arrives ? 'in' : 'out'} at ${beat}`).toBe(0); expect(drawnOf(mark), `the arc, ${arrives ? 'in' : 'out'} at ${beat}`).toBe(0); }
        // Restated Dec 11, 2026 for row 353 B (before: any glass over the first step): the bead is whole wherever the glass stands a step beyond it.
        if (drawnOf(mark) >= 2 * RING_CAP.stepShare) expect(beadOf(mark), `the bead, ${arrives ? 'in' : 'out'} at ${beat}`).toBe(1);
        if (beadOf(mark) > 0) expect(beadOf(mark), `the bead, ${arrives ? 'in' : 'out'} at ${beat}`).toBeGreaterThanOrEqual(RING_CAP.capFrom);
        if (!arrives && clock <= RING_ENTRANCE.tubeFrom - RING_CAP.capOutBeats) expect(beadOf(mark), `the bead, out at ${beat}`).toBe(0);
      }
    }
  });

  it('the light is round all the way: no vapour, whole by half a beat coming and half a beat going; under a seat it gives way to that seat\'s hour, between two seats it stays; all of it times the lab cell\'s share of the light, which is nothing', () => {
    const opacityOf = (one: WorldObject): number => one.arrival?.opacity ?? 1;
    // LAB CELL, NO LIGHT AT NOW (settings.ts, `RING_CAP.light`): the light's ways stand, handed times `light`. At 0 none of it is drawn in a move: where the ways say some, the test holds it to nothing.
    const LIGHT = RING_CAP.light;
    const some = (opacity: number, word: string): void => { if (LIGHT > 0) expect(opacity, word).toBeGreaterThan(0); else expect(opacity, word).toBe(0); };
    // The film's road: 1:00 PM at the place, the light on a seat's middle. The app's own instant: 6:42 PM, the light between two seats.
    for (const [name, worldMs, under] of [['on the hour', Date.parse(ON_THE_HOUR), true], ['between seats', Date.parse(config.showcase.moment), false]] as const) {
      for (const arrives of [true, false]) {
        const word = `${name}, ${arrives ? 'in' : 'out'}`;
        for (const beat of INSTANTS) {
          const { mark, hours } = ringAt(arrives, beat, worldMs);
          const clock = arrives ? beat : SIZE_RING.beats - beat;
          const own = hours.find((one) => Math.hypot(one.at.position[0] - mark.at.position[0], one.at.position[1] - mark.at.position[1]) < 1e-6);
          expect(own !== undefined, word).toBe(under);
          // Handed no vapour: its glass is clear whenever any of it stands, so it thins from its outline and never clouds.
          expect(mark.arrival?.vapour, `${word} at ${beat}`).toBe(1);
          expect(mark.arrival?.glass, `${word} at ${beat}`).toBe(1);
          const whole = RING_ENTRANCE.ringFrom + (arrives ? RING_ENTRANCE.markFormBeats : RING_ENTRANCE.markBeats);
          const ownShare = own ? shareOf(own) : 0;
          // It dims and shrinks together: its radius' share is its opacity, one smooth number.
          expect(mark.values.radius, `${word} at ${beat}`).toBe(opacityOf(mark));
          if (clock <= RING_ENTRANCE.ringFrom) expect(opacityOf(mark), `${word} at ${beat}`).toBe(0);
          else if (clock < whole - NEAR) { some(opacityOf(mark), `${word} at ${beat}`); expect(opacityOf(mark), `${word} at ${beat}`).toBeLessThan(1); }
          else if (ownShare <= NEAR) expect(opacityOf(mark), `${word} at ${beat}`).toBe(LIGHT);
          // The cross: as its own hour forms the light goes, and it is gone when that hour is whole.
          if (ownShare >= 1 - NEAR) expect(opacityOf(mark), `${word} at ${beat}`).toBeLessThan(NEAR);
          if (own && forming(own)) { some(opacityOf(mark), `${word} at ${beat}`); expect(opacityOf(mark), `${word} at ${beat}`).toBeLessThan(1); }
        }
      }
    }
  });

  it('a seat\'s words begin after its sculpture and are whole with it', () => {
    expect(RING_STEPS.whole * SIZE_RING.beats).toBeCloseTo(RING_ENTRANCE.seatsFrom + RING_ENTRANCE.seatWordsAfter * RING_ENTRANCE.seatBeats, 9);
    expect((RING_STEPS.whole + RING_STEPS.long) * SIZE_RING.beats).toBeCloseTo(RING_ENTRANCE.seatsFrom + RING_ENTRANCE.seatBeats, 9);
    expect(RING_ENTRANCE.seatWordsAfter).toBeGreaterThan(0);
    expect(RING_ENTRANCE.seatWordsAfter).toBeLessThan(1);
  });
});
