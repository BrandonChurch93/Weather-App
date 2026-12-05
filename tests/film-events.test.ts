// The film's cues for the app's events and for the hour hand (src/film/events.ts): read once from the cut list,
// each on the bar of its cue, in the shape the runtime's `setCues` and `setHand` take.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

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

describe('film-events', () => {
  it('every event cue of the cut list is handed over on its own bar, in frame order, and the home icon is the film\'s own', () => {
    const cues = events.filmEventCues();
    const raw = JSON.parse(readFileSync('cut/CUTLIST.json', 'utf8')).cues as { id: string; fires?: string; on?: string; frame: number }[];
    expect(cues.length).toBe(29);
    expect(cues.find((cue) => cue.cue === 'home:glint')).toBeUndefined();
    for (const cue of cues) {
      const from = raw.find((one) => one.id === cue.cue)!;
      expect(cue.name).toBe(from.fires);
      expect(cue.atBars).toBe(moves.motionBars(from.frame));
    }
    expect(cues.map((cue) => cue.atBars)).toEqual([...cues.map((cue) => cue.atBars)].sort((a, b) => a - b));
  });

  it('the first lightning is on bar 29 and the strikes are on all three screens by one cue', () => {
    const strike = events.filmEventCues().find((cue) => cue.cue === 'desk:strike')!;
    expect(strike.name).toBe('lightning.strike');
    expect(strike.atBars).toBeCloseTo(28, 6);
    expect(strike.instant).toBe('start');
  });

  it('a cue says which instant of its event stands on the beat, and the start where the cue sheet gives one', () => {
    const by = (id: string) => events.filmEventCues().find((cue) => cue.cue === id)!;
    expect(by('closeups:glint').instant).toBe('peak');
    expect(by('closeups:drip').instant).toBe('let-go');
    expect(by('closeups:bow').instant).toBe('launch');
    expect(by('closeups:mercury').instant).toBe('overshoot');
    expect(by('closeups:mercury').startsAtBars).toBeCloseTo(36, 6);
    expect(by('closeups:mercury').beatsToInstant).toBeCloseTo(1, 1);
    expect(by('closeups:touchdown').instant).toBe('touch');
    expect(by('closeups:touchdown').beatsToInstant).toBeCloseTo(3, 1);
    expect(by('hand:gust').startsAtBars).toBeNull();
  });

  it('every hold of the cue sheet names an event and ends on the cue that fires it', () => {
    const holds = events.filmHolds();
    expect(holds.length).toBe(7);
    const bow = holds.find((hold) => hold.cue === 'opens:arrive')!;
    expect(bow.name).toBe('bow.shoot');
    expect(bow.untilBars).toBe(moves.motionBars(timeline.cueFrame('opens:bow')));
    const strike = holds.find((hold) => hold.cue === 'desk:gather' && hold.name === 'lightning.strike')!;
    expect(strike.untilBars).toBe(moves.motionBars(timeline.cueFrame('desk:strike')));
  });

  it('the hand: down on hand:close, 3 hours on at hand:turn, back from hand:now', () => {
    const hand = events.filmHand();
    expect(hand.hours).toBe(3);
    expect(hand.fromBars).toBe(moves.motionBars(timeline.cueFrame('hand:close')));
    expect(hand.landBars).toBe(moves.motionBars(timeline.cueFrame('hand:turn')));
    expect(hand.backBars).toBe(moves.motionBars(timeline.cueFrame('hand:now')));
    expect(hand.fromBars).toBeLessThan(hand.landBars);
    expect(hand.landBars).toBeLessThan(hand.backBars);
  });
});
