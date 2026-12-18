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
  it('every event cue of the cut list is handed over on its own bar, in frame order, and the four cues of the first eight bars fire the app\'s events', () => {
    const cues = events.filmEventCues();
    const raw = JSON.parse(readFileSync('cut/CUTLIST.json', 'utf8')).cues as { id: string; fires?: string; on?: string; frame: number }[];
    // RESTATED Dec 16, 2026 (the film seat, by D2115, 1; was: 29 cues, and `home:glint` not a cue of the app): 29 was the
    // street cut's count. With the street cut the first eight bars are the app's own picture, and five of their cues fire
    // the app's events on the rainbow. Each is named here with its event, not counted alone.
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was 34 cues, five of
    // them in the first eight bars, all on the rainbow of Now. In the product-first order the first eight bars are four
    // screens of the app (Week, Tonight, Humidity, Pressure), cut to cut, and four of their cues fire the app's events:
    // the Week's rain on 1.1 and Tonight's glint on 4.1 are the two cues that run a whole bar. Each is named with its event.
    expect(cues.length).toBe(33);
    const firstBars = ['street:open', 'street:drops', 'street:pocket', 'home:wake'];
    expect(cues.slice(0, 4).map((cue) => cue.cue)).toEqual(firstBars);
    expect(firstBars.map((id) => { const cue = cues.find((one) => one.cue === id); return [id, cue?.name, cue?.on, cue?.instant]; })).toEqual([
      ['street:open', 'drip', 'this week, rainy days', 'start'],
      ['street:drops', 'gust', 'rainbow', 'start'],
      ['street:pocket', 'glint', 'tonight, hour sculptures', 'start'],
      ['home:wake', 'gust', 'rainbow', 'start'],
    ]);
    // The other 29 are the cues from `opens:arrive` on, none of them from the first eight bars.
    expect(cues.slice(4)).toHaveLength(29);
    expect(cues.slice(4).some((cue) => cue.cue.startsWith('street:') || cue.cue.startsWith('home:'))).toBe(false);
    // No strike and no glow of lightning is fired before `desk:strike` (29.1).
    expect(cues.filter((cue) => cue.name.startsWith('lightning.')).every((cue) => cue.atBars >= moves.motionBars(timeline.cueFrame('desk:strike')))).toBe(true);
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
    // RESTATED Dec 16, 2026 (the film seat, by D2115, 1; was: 7 holds): the eighth is `street:open` (1.1), which holds the
    // bow from the film's first frame until `opens:bow` launches it. Every hold is named here with its event.
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): the count is 8 as it was.
    // Was: `tour:week holds lightning.glow`. The Week is the film's first screen now (1.1), and it holds the glow of its
    // Monday from the first frame; no cue `tour:week` is left.
    expect(holds.length).toBe(8);
    expect(holds.map((hold) => `${hold.cue} holds ${hold.name}`)).toEqual([
      'street:open holds bow.shoot',
      'street:open holds lightning.glow',
      'opens:arrive holds bow.shoot',
      'tour:map holds lightning.strike',
      'tour:map holds lightning.glow',
      'desk:gather holds lightning.strike',
      'desk:gather holds lightning.glow',
      'closeups:back holds bow.shoot',
    ]);
    const open = holds.find((hold) => hold.cue === 'street:open')!;
    expect(open.name).toBe('bow.shoot');
    expect(open.fromBars).toBe(moves.motionBars(timeline.cueFrame('street:open')));
    expect(open.fromBars).toBe(0);
    expect(open.untilBars).toBe(moves.motionBars(timeline.cueFrame('opens:bow')));
    const bow = holds.find((hold) => hold.cue === 'opens:arrive')!;
    expect(bow.name).toBe('bow.shoot');
    expect(bow.untilBars).toBe(moves.motionBars(timeline.cueFrame('opens:bow')));
    const strike = holds.find((hold) => hold.cue === 'desk:gather' && hold.name === 'lightning.strike')!;
    expect(strike.untilBars).toBe(moves.motionBars(timeline.cueFrame('desk:strike')));
    const glow = holds.find((hold) => hold.cue === 'street:open' && hold.name === 'lightning.glow')!;
    expect(glow.fromBars).toBe(0);
    expect(glow.untilBars).toBe(moves.motionBars(timeline.cueFrame('desk:glow')));
  });

  // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 6:45 AM MT; look only, not passed): was "3 hours on at
  // hand:turn" with `expect(hand.hours).toBe(3)`, the kit's number (kit/spec/FILM.md, `hand:turn`; not edited), red
  // since the lab left 3 (Dec 15, 16 and today). What the 3 stood for is kept and said: the script's hours are the
  // film's one number (HAND_HOURS), they carry the point forward, and the point lands ON a whole hour of the capture's
  // day (now is 7:42 PM), past the 8:30 PM sunset, so the hour read, its seat, its icon and its reading are one hour's.
  it('the hand: down on hand:close, a whole hour past sunset at hand:turn, back from hand:now', async () => {
    const hand = events.filmHand();
    const { HAND_HOURS } = await import('../src/film/settings');
    expect(hand.hours).toBe(HAND_HOURS);
    expect(hand.hours).toBeGreaterThan(0);
    const NOW_HOUR = 19 + 42 / 60, SUNSET_HOUR = 20.5;
    const lands = NOW_HOUR + hand.hours;
    expect(lands).toBe(Math.round(lands));
    expect(lands).toBeGreaterThan(SUNSET_HOUR);
    expect(hand.fromBars).toBe(moves.motionBars(timeline.cueFrame('hand:close')));
    expect(hand.landBars).toBe(moves.motionBars(timeline.cueFrame('hand:turn')));
    expect(hand.backBars).toBe(moves.motionBars(timeline.cueFrame('hand:now')));
    expect(hand.fromBars).toBeLessThan(hand.landBars);
    expect(hand.landBars).toBeLessThan(hand.backBars);
  });

  it('the 33 cues as the app takes them: each can be placed, and on its own bar the runtime fires it, by the cue', async () => {
    const motion = await import('../src/motion/events');
    const forTheApp = events.cuesForTheApp();
    const cues = events.filmEventCues();
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was 34 (see the first test).
    expect(forTheApp).toHaveLength(33);
    forTheApp.forEach((cue, index) => {
      // RESTATED Dec 12, 2026 (the small things' builder; was: every length null): `tour:hours` runs its whole bar, "one on each half beat of the bar"; every other cue keeps the event's written length.
      // RESTATED Dec 12, 2026 (the week icons' builder; was: 4 for `tonight, hour sculptures` alone): `tour:drip` runs its whole bar too, "the second on 22.3" falls and sinks inside it.
      expect(cue.lengthBeats).toBe(cue.on === 'tonight, hour sculptures' || cue.on === 'this week, rainy days' ? 4 : null);
      expect(motion.cueFault(cue)).toBeNull();
      // The runtime's own pure function, with the whole list held: on the cue's bar the event runs, fired by the cue.
      const running = motion.eventsOfFrame({ seed: 1, kind: null, motionBars: cue.atBars, moves: [], cues: forTheApp, reducedMotion: false });
      const fired = running.filter((one) => one.name === cue.name && one.by === 'cue' && one.on === (cues[index].on ?? null) && one.startBars <= cue.atBars);
      expect(fired.length, cues[index].cue).toBeGreaterThanOrEqual(1);
      // A cue on the start stands at share 0; a cue on a later instant stands inside the event.
      const share = Math.max(...fired.map((one) => one.share));
      if (cue.instant === 'start' || cue.instant === 'launch') expect(share, cues[index].cue).toBe(0);
      else expect(share, cues[index].cue).toBeGreaterThan(0);
      expect(running.every((one) => one.by === 'cue')).toBe(true);
    });
    // Where the cue sheet names the start, it is handed: the mercury from 37.1, the funnel from 41.1.
    const started = forTheApp.filter((cue) => cue.startBars !== undefined).map((cue) => [cue.name, cue.startBars]);
    expect(started).toEqual([['mercury.set', 36], ['funnel.touch', 40]]);
  });

  it('a cue a hold ends in carries the bar it is held from; a cue no hold ends in carries none', async () => {
    const motion = await import('../src/motion/events');
    const forTheApp = events.cuesForTheApp();
    const cues = events.filmEventCues();
    const bars = (id: string) => moves.motionBars(timeline.cueFrame(id));
    const of = (id: string) => forTheApp[cues.findIndex((cue) => cue.cue === id)];
    // The bow: held from `street:open` until `opens:bow`, not held before `hand:bow`, held from `closeups:back` until `closeups:bow`.
    // RESTATED Dec 16, 2026 (the film seat, by D2115, 1; was: held from `opens:arrive`, bar 8): two holds end in `opens:bow` now,
    // `street:open` (1.1) and `opens:arrive` (9.1); the first of them is handed, as for the strikes below.
    expect(of('opens:bow').heldFromBars).toBe(bars('street:open'));
    expect(bars('street:open')).toBe(0);
    expect(bars('street:open')).toBeLessThan(bars('opens:arrive'));
    expect(of('hand:bow').heldFromBars).toBeUndefined();
    expect(of('closeups:bow').heldFromBars).toBe(bars('closeups:back'));
    // Several holds that end in one cue: the first of them.
    expect(of('desk:strike').heldFromBars).toBe(bars('tour:map'));
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was held from `tour:week`
    // (bar 21). The Week stands on the film's first frame, so its glow is held from there.
    expect(of('desk:glow').heldFromBars).toBe(bars('street:open'));
    // Every hold of the cue sheet that ends in a cue is handed, and nothing else is.
    const holds = events.filmHolds();
    const held = forTheApp.filter((cue) => cue.heldFromBars !== undefined);
    expect(held.map((cue) => `${cue.name} at ${cue.atBars}`).sort()).toEqual([...new Set(holds.filter((hold) => hold.untilBars !== null).map((hold) => `${hold.name} at ${hold.untilBars}`))].sort());
    expect(held).toHaveLength(4);
    for (const cue of held) {
      expect(cue.heldFromBars!).toBeLessThanOrEqual(cue.atBars);
      expect(holds.some((hold) => hold.name === cue.name && hold.untilBars === cue.atBars && hold.fromBars === cue.heldFromBars)).toBe(true);
      expect(motion.cueFault(cue)).toBeNull();
    }
    // What the runtime makes of it: between the two bows of the close-ups' end the bow stands until the hold starts,
    // and from there it waits until its cue launches it.
    const bowsAt = (motionBars: number) => motion.eventsOfFrame({ seed: 1, kind: 'rainbow', motionBars, moves: [], cues: forTheApp, reducedMotion: false }).filter((one) => one.name === 'bow.shoot');
    const back = bars('closeups:back');
    const launch = bars('closeups:bow');
    expect(back).toBeLessThan(launch);
    expect(bowsAt(back - 0.5).some((one) => one.waiting)).toBe(false);
    expect(bowsAt((back + launch) / 2)).toMatchObject([{ waiting: true, by: 'cue', startBars: launch }]);
    expect(bowsAt(launch).some((one) => one.waiting)).toBe(false);
    expect(bowsAt(launch)).toMatchObject([{ by: 'cue', share: 0 }]);
    // Before the first bow of the film it waits from the start of motion time, hold or no hold.
    expect(bowsAt(0)).toMatchObject([{ waiting: true }]);
  });

  it('the cues and the hand are handed to the app at ready, and a frame of the film stops on an event the schedule fired', () => {
    const settings = readFileSync('src/film/settings.ts', 'utf8');
    expect(settings).toContain('export const EVENT_CUES_IN_THE_APP = true;');
    expect(settings).toContain('export const HAND_SCRIPT_IN_THE_APP = true;');
    const main = readFileSync('src/film/main.ts', 'utf8');
    expect(main).toContain('setCues(cuesForTheApp());');
    expect(main).toContain('setHand(filmHand());');
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toContain('function cueCheck(');
    expect(tool).toContain("by === 'schedule'");
    // A waiting bow is not counted as running: the record carries the two counts apart.
    expect(tool).toContain('framesRunning: eventFrames, framesWaiting: eventWaits');
    expect(tool).toContain('one.waiting ? eventWaits : eventFrames');
  });
});
