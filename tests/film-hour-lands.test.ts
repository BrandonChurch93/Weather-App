// THE HOUR THE FILM LANDS ON IS ONE HOUR'S IN ALL IT SHOWS (LAB, the lead's word of Dec 18, 2026, 6:45 and 7:33 AM MT;
// look only, not passed). After the film's gesture on the ring of hours (cues `hand:close` to `hand:turn`) the time
// read, the seat the light stands on, that seat's hour of the forecast and its reading must be one whole hour's. At
// 1.8 hours the light rested at 9:30 PM between two seats and the header read 10:00 PM (MEASURED on stills, Dec 18).
// Held here with the app's own functions and the film's own script, no picture drawn: the scripted hand
// (src/motion/hand.ts) as the film hands it (src/film/events.ts), the header's hour (src/ui/screens/now/ring.tsx,
// `hourShown`), the ring's seat (src/scenes/ring.ts, `ringHourAt`, `clockDegOfHour`).
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { handScripted } from '../src/motion/hand';
import { clockDegOfHour, ringHourAt } from '../src/scenes/ring';
import { hourShown } from '../src/ui/screens/now/ring';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let events: typeof import('../src/film/events');
let moves: typeof import('../src/film/moves');
let timeline: typeof import('../src/film/timeline');
beforeAll(async () => {
  events = await import('../src/film/events');
  moves = await import('../src/film/moves');
  timeline = await import('../src/film/timeline');
});

// The capture's now: Thursday, June 18, 2026, 7:42 PM in Denver (UTC-6): the instant the film's page reads.
const HOUR_MS = 3600000;
const OFFSET_MINUTES = -360;
const NOW_MS = Date.UTC(2026, 5, 19, 1, 42);
const NOW_HOUR = 19 + 42 / 60;
// The forecast's hours as the values hold them: `hour[1]` is the whole hour nearest now (8 PM), then one an hour.
const LABELS = ['8 PM', '9 PM', '10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM', '7 AM', '8 AM'];
const WORDS = ['Rain', 'Partly cloudy', 'Clear', 'Clear', 'Clear', 'Clear', 'Clear', 'Clear', 'Clear', 'Clear', 'Sunny', 'Sunny', 'Sunny'];
const FIRST_MS = Date.UTC(2026, 5, 19, 2, 0);
const value = (text: string, raw: number | string, short?: string) => ({ text, spoken: text, raw, short });
const values = {
  count: (name: string) => (name === 'hour' ? LABELS.length + 1 : 0),
  get(name: string) {
    if (name === 'place.time') return value('7:42 PM', NOW_MS);
    const found = /^hour\[(\d+)\]\.(label|temp|icon)$/.exec(name);
    if (!found) return undefined;
    const i = Number(found[1]);
    if (i < 1 || i > LABELS.length) return undefined;
    if (found[2] === 'label') return value(LABELS[i - 1], FIRST_MS + (i - 1) * HOUR_MS);
    if (found[2] === 'temp') return value(`${63 - i}\u00b0`, 63 - i);
    return value(WORDS[i - 1], WORDS[i - 1], WORDS[i - 1]);
  },
};
/** The header's hour with the film's hand at a frame of the film. */
const shownAt = (frame: number, hours?: number) => {
  const script = { ...events.filmHand(), ...(hours === undefined ? {} : { hours }), nowHour: NOW_HOUR };
  const read = handScripted(script, moves.motionBars(frame));
  return { read, shown: hourShown({ hours: { read: () => read, nowHour: () => NOW_HOUR }, values } as never) };
};

describe('the hour the film lands on is one hour\'s in all it shows', () => {
  it('from hand:turn until the tap on NOW the hand stands on a whole hour, exactly, on every frame', () => {
    const [turn, now] = [timeline.cueFrame('hand:turn'), timeline.cueFrame('hand:now')];
    expect(now - turn).toBeGreaterThan(60);
    for (let frame = turn; frame < now; frame += 1) {
      const { read } = shownAt(frame);
      expect(read.shownHour, `frame ${frame}`).toBe(Math.round(read.shownHour));
      expect(read.skyHour, `frame ${frame}`).toBe(read.shownHour);
      expect(read.atNow).toBe(false);
      expect(read.returning).toBe(false);
    }
  });

  it('the time read, the seat under the light, its hour of the forecast and its reading are that one hour\'s', () => {
    const [turn, now] = [timeline.cueFrame('hand:turn'), timeline.cueFrame('hand:now')];
    for (const frame of [turn, turn + 1, Math.round((turn + now) / 2), now - 1]) {
      const { read, shown } = shownAt(frame);
      expect(shown, `frame ${frame}`).not.toBeNull();
      // The seat the light stands on: the clock position of the hour the hand shows, a whole one, so a seat's own.
      const face = read.shownHour % 12;
      expect(clockDegOfHour(read.shownHour) % 360).toBeCloseTo((360 * face) / 12, 9);
      // That seat's hour of the forecast, by the ring's own rule at the capture's now, is the hour the header reads.
      const seat = ringHourAt(NOW_MS, OFFSET_MINUTES, face);
      expect(shown!.k).toBe(seat.k);
      expect(seat.hoursAhead).toBe(Math.round(read.shownHour) - Math.floor(NOW_HOUR));
      // The time read is on the hour and is the seat's label; the reading and the words are that hour's.
      expect(shown!.label).toBe(LABELS[seat.k - 1]);
      expect(shown!.clock).toBe(shown!.label.replace(' ', ':00 '));
      expect(shown!.clock).toMatch(/^\d{1,2}:00 [AP]M$/);
      expect(shown!.temp.text).toBe(`${63 - seat.k}\u00b0`);
      expect(shown!.words).toBe(WORDS[seat.k - 1]);
      // And the instant the sky stands at is that hour's own instant: the forecast's hour and the sky are one time.
      expect(NOW_MS + read.skyHoursFromNow * HOUR_MS).toBe(FIRST_MS + (seat.k - 1) * HOUR_MS);
      expect(shown!.settled).toBe(true);
      expect(shown!.nextDay).toBe(false);
    }
  });

  it('the sunset is travelled through: the landing is past 8:30 PM and the way there starts before it', () => {
    const [close, turn] = [timeline.cueFrame('hand:close'), timeline.cueFrame('hand:turn')];
    const SUNSET_HOUR = 20.5;
    expect(shownAt(close).read.skyHour).toBeLessThan(SUNSET_HOUR);
    expect(shownAt(turn).read.skyHour).toBeGreaterThan(SUNSET_HOUR);
    // The sky goes forward only on the way out: no frame of the drag is earlier than the one before it.
    let before = shownAt(close).read.skyHour;
    for (let frame = close + 1; frame <= turn; frame += 1) {
      const at = shownAt(frame).read.skyHour;
      expect(at, `frame ${frame}`).toBeGreaterThanOrEqual(before);
      before = at;
    }
  });

  it('both ways: it starts back on hand:now, never forward again, and on hand:gust the time shown is now and nothing is read ahead', () => {
    const [close, now, gust] = [timeline.cueFrame('hand:close'), timeline.cueFrame('hand:now'), timeline.cueFrame('hand:gust')];
    expect(shownAt(close).read.atNow).toBe(true);
    expect(shownAt(close).shown).toBeNull();
    expect(shownAt(now).read.returning).toBe(true);
    let before = shownAt(now).read.shownHour;
    for (let frame = now + 1; frame <= gust; frame += 1) {
      const at = shownAt(frame).read.shownHour;
      expect(at, `frame ${frame}`).toBeLessThanOrEqual(before);
      before = at;
    }
    expect(shownAt(gust).read.shownHour).toBe(NOW_HOUR);
    expect(shownAt(gust).read.atNow).toBe(true);
    expect(shownAt(gust).shown).toBeNull();
    expect(shownAt(gust + 60).shown).toBeNull();
  });

  it('this test can fail: at 1.8 hours the header reads an hour the light does not stand on', () => {
    // The fault the lead named, held so the checks above are known to bite: the light at 9:30 PM, the header on 10 PM.
    const { read, shown } = shownAt(timeline.cueFrame('hand:turn'), 1.8);
    expect(read.shownHour).toBe(21.5);
    expect(shown!.label).toBe('10 PM');
    expect(Math.abs(read.shownHour - 22)).toBe(0.5);
    expect(NOW_MS + read.skyHoursFromNow * HOUR_MS).not.toBe(FIRST_MS + (shown!.k - 1) * HOUR_MS);
  });
});
