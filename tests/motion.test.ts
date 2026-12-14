// The laws of kit/spec/MOTION.md, 11.1, wherever a law can be asserted on
// numbers alone, and the loop-closure test for every loop length the kit
// names. The laws that need a picture are left for the picture tests.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { BEATS_PER_BAR } from '../src/core/settings';
import { timesAtFrame } from '../src/core/time';
import * as motion from '../src/motion';
import { ROOT, filesUnder, readJson } from './helpers';

const config = loadConfig();
const camera = config.camera as Record<string, Record<string, number>>;
const filmBars = motion.filmBarsOfMap(readJson<{ bars: { t: number }[] }>('cut/MAP.json'));
const THREE_TIMES = [0.37, 5.125, 41.8];
const LINES: motion.EventLine[] = [
  { name: 'gust', timesPerSchedule: 2, lengthBeats: 2 },
  { name: 'ring', timesPerSchedule: 3, lengthBeats: 1 },
];

describe('M2: two clocks', () => {
  it('motion time holds no word of world time: moving the hours leaves every motion number as it was', () => {
    const bars = 3.4;
    const before = motion.READOUT_NAMES.map((name) => motion.readout(name, bars));
    const shown = motion.hoursShown({ nowHour: 10.5, lastHour: 34.5, fingerHour: 22 });
    expect(shown).toBe(22);
    expect(motion.skyHourToward(10.5, shown, 1)).toBe(14.5);
    expect(motion.READOUT_NAMES.map((name) => motion.readout(name, bars))).toEqual(before);
  });
  it('the module reads no clock, sets no timer and asks for no frame', () => {
    const banned = [['Date', 'now'].join('.'), ['performance', 'now'].join('.'), 'requestAnimation' + 'Frame', 'set' + 'Timeout', 'set' + 'Interval', 'new ' + 'Date', 'Math.' + 'random'];
    for (const path of filesUnder(join(ROOT, 'src/motion'))) {
      const text = readFileSync(path, 'utf8');
      for (const word of banned) expect(text.includes(word), `${path} holds ${word}`).toBe(false);
    }
  });
  it('the live bar comes from motion.liveBeatSeconds and the film bar from cut/MAP.json', () => {
    expect(motion.liveBeatSeconds()).toBe(config.motion.liveBeatSeconds);
    expect(motion.liveSecondsOfBars(1)).toBe(config.motion.liveBeatSeconds * BEATS_PER_BAR);
    expect(motion.liveMotionBars(motion.liveSecondsOfBars(7.25))).toBeCloseTo(7.25, 12);
    for (const bars of [0, 1.5, 12.25, filmBars.length - 0.5]) {
      expect(motion.filmMotionBars(motion.filmSecondsAtBars(bars, filmBars), filmBars)).toBeCloseTo(bars, 9);
    }
  });
  it('a page that was not drawn: motion goes on by no more than the cap, and world time picks its way back', () => {
    expect(motion.advanceLiveMotion(2, 600)).toBeCloseTo(2 + motion.motionSettings.LIVE_FRAME_CAP_SECONDS / motion.liveSecondsOfBars(1), 12);
    expect(motion.advanceLiveMotion(2, -1)).toBe(2);
    expect([0.5, 1, 5, 30, 31].map(motion.afterAway)).toEqual(['nothing', 'nothing', 'hour-to-hour', 'hour-to-hour', 'later-launch']);
  });
});

describe('M3: the same every time', () => {
  it('the same inputs give the same numbers, asked in any order', () => {
    const ask = (bars: number) => JSON.stringify([
      motion.READOUT_NAMES.map((name) => motion.readout(name, bars)),
      motion.eventsAt(motion.eventSchedule(config.seed, 'cloud', LINES), bars),
      motion.moveState(motion.screenMove('now', 'tonight'), 1.3, bars),
      motion.breathing(bars),
      motion.lightningTimetable(config.seed, 'storm', 4, 1),
    ]);
    const forward = THREE_TIMES.map(ask);
    const backward = [...THREE_TIMES].reverse().map(ask).reverse();
    expect(backward).toEqual(forward);
  });
  it('a frame number gives one motion time through src/core/time.ts', () => {
    const options = { fps: (config.film as { fps: number }).fps, bars: filmBars, liveBeatSeconds: config.motion.liveBeatSeconds, worldStartMs: 0 };
    const a = timesAtFrame(137, options);
    const b = timesAtFrame(137, options);
    expect(a).toEqual(b);
    expect(motion.filmMotionBars(a.filmSeconds, filmBars)).toBe(a.motionBars);
  });
});

describe('M4: one tempo', () => {
  it('every natural event starts on a whole beat, and no two of one object on the same beat', () => {
    for (const object of ['cloud', 'ring', 'water']) {
      const schedule = motion.eventSchedule(config.seed, object, LINES);
      expect(schedule).toHaveLength(5);
      for (const event of schedule) expect(Number.isInteger(event.startBeat)).toBe(true);
      expect(new Set(schedule.map((event) => event.startBeat)).size).toBe(schedule.length);
    }
  });
  it('a live move starts at once and ends on a beat, lengthened by less than 1 beat', () => {
    for (const name of Object.keys(motion.MOVES) as motion.MoveName[]) {
      const move = motion.MOVES[name];
      if (move.lengthBeats === 0) { expect(motion.moveEndBars(move, 0.3)).toBe(0.3); continue; }
      for (const start of [0, 0.3, 1.26, 7.999]) {
        const end = motion.moveEndBars(move, start);
        const endBeats = motion.beatsOfBars(end);
        expect(endBeats).toBeCloseTo(Math.round(endBeats), 9);
        const extra = endBeats - motion.beatsOfBars(start) - move.lengthBeats;
        expect(extra).toBeGreaterThanOrEqual(-1e-9);
        expect(extra).toBeLessThan(motion.motionSettings.LIVE_LENGTHEN_BEATS);
      }
    }
  });
  it('a film move is exactly as long as written', () => {
    const move = motion.MOVES['kind-to-kind'];
    expect(motion.moveState(move, 1.3, 9, { film: true }).endBars).toBeCloseTo(1.3 + move.lengthBeats / BEATS_PER_BAR, 12);
  });
  it('a physical life in seconds is the same at the live bar and at a film bar of another length', () => {
    const life = 2.5;
    for (const loopSeconds of [motion.liveSecondsOfBars(motion.loopBars()), filmBars[3].lengthSeconds * motion.loopBars()]) {
      const copies = motion.slotCopies(0.4, 0.1, life, loopSeconds);
      const ages = copies.map((copy) => copy.ageSeconds);
      expect(Math.max(...ages)).toBeLessThan(life);
      expect(ages[0]).toBeCloseTo(0.3 * loopSeconds, 9);
    }
  });
  it('the half-speed kinds run at half, and S never steps across a move', () => {
    for (const kind of motion.motionSettings.HALF_SPEED_KINDS) expect(motion.timeScale(kind)).toBe(motion.motionSettings.HALF_SPEED);
    const real = Object.keys(config.kinds).find((kind) => !motion.motionSettings.HALF_SPEED_KINDS.includes(kind)) as string;
    let last = motion.timeScaleAcross(real, motion.motionSettings.HALF_SPEED_KINDS[0], 0);
    expect(last).toBe(motion.motionSettings.REAL_SPEED);
    for (let i = 1; i <= 240; i += 1) {
      const s = motion.timeScaleAcross(real, motion.motionSettings.HALF_SPEED_KINDS[0], motion.swell(i / 240));
      expect(Math.abs(s - last)).toBeLessThan(0.01);
      last = s;
    }
    expect(last).toBe(motion.motionSettings.HALF_SPEED);
  });
});

describe('M5: loops close', () => {
  it('every loop length the kit names closes: the value at the end equals the value at the start', () => {
    expect(motion.LOOP_LENGTHS).toMatchObject({ loop: 2, schedule: 8, 'map.play': 8, 'map.play.fallback': 10 });
    for (const [name, length] of Object.entries(motion.LOOP_LENGTHS)) {
      for (const t of [0, ...THREE_TIMES]) {
        expect(motion.loopPhase(t + length, length), `${name} at ${t}`).toBe(motion.loopPhase(t, length));
        expect(motion.loopPhase(t + 3 * length, length), `${name} at ${t}`).toBe(motion.loopPhase(t, length));
      }
      expect(motion.loopPhase(length, length)).toBe(0);
      expect(motion.loopBars(name === 'loop' ? undefined : name)).toBe(length);
    }
  });
  it('ambient motion at t and t + 2 bars is the same, for three values of t', () => {
    const loopSeconds = motion.liveSecondsOfBars(motion.loopBars());
    for (const t of THREE_TIMES) {
      const a = motion.loopPhase(t);
      const b = motion.loopPhase(t + motion.loopBars());
      expect(b).toBe(a);
      expect(motion.cycle(b, 3, 0.25)).toBe(motion.cycle(a, 3, 0.25));
      expect(motion.streamTravel(b, 2)).toBe(motion.streamTravel(a, 2));
      expect(motion.slotCopies(b, 0.6, 5, loopSeconds)).toEqual(motion.slotCopies(a, 0.6, 5, loopSeconds));
      expect(motion.breathing(t + motion.loopBars())).toEqual(motion.breathing(t));
      for (const name of ['loop.phase', 'breathe.sideMm', 'breathe.heightMm', 'beat', 'beat.offset']) {
        expect(motion.readout(name, t + motion.loopBars()), name).toBeCloseTo(motion.readout(name, t), 9);
      }
    }
  });
  it('a cycle and a stream need a whole number per loop', () => {
    expect(() => motion.cycle(0.2, 1.5)).toThrow();
    expect(() => motion.streamTravel(0.2, 0.5)).toThrow();
    expect(motion.cycle(0, 1)).toBe(0);
    expect(motion.cycleTurns(2.1, 4)).toEqual({ turns: 2, periodSeconds: 2, within: true });
    expect(motion.cycleTurns(3, 4).within).toBe(false);
  });
  it('a slot with a life longer than the loop runs ceil(life ÷ loop) copies, one loop apart', () => {
    const copies = motion.slotCopies(0.5, 0.25, 10, 4);
    expect(copies).toHaveLength(3);
    expect(copies[1].ageSeconds - copies[0].ageSeconds).toBeCloseTo(4, 12);
  });
  it('events at t and t + 8 bars are the same', () => {
    const schedule = motion.eventSchedule(config.seed, 'cloud', LINES);
    for (const t of THREE_TIMES) {
      const now = motion.eventsAt(schedule, t).map((event) => [event.name, event.share]);
      const later = motion.eventsAt(schedule, t + motion.scheduleBars()).map((event) => [event.name, event.share]);
      expect(later).toHaveLength(now.length);
      later.forEach((one, i) => { expect(one[0]).toBe(now[i][0]); expect(one[1] as number).toBeCloseTo(now[i][1] as number, 9); });
      expect(motion.readout('schedule.phase', t + motion.scheduleBars())).toBe(motion.readout('schedule.phase', t));
    }
  });
  it('the loop closes on the frame grid of the capture loop and across the film bars', () => {
    const loop = config.loop as { seconds: number; fps: number };
    const frames = loop.seconds * loop.fps;
    expect(motion.loopPhaseAtFrame(frames, frames)).toBe(motion.loopPhaseAtFrame(0, frames));
    expect(motion.loopPhaseAtFrame(frames + 7, frames)).toBe(motion.loopPhaseAtFrame(7, frames));
    for (const bar of [0, 6, 20]) {
      const start = motion.filmMotionBars(filmBars[bar].startSeconds, filmBars);
      const end = motion.filmMotionBars(filmBars[bar + 2].startSeconds, filmBars);
      expect(end - start).toBeCloseTo(motion.loopBars(), 9);
      expect(motion.loopPhase(end)).toBeCloseTo(motion.loopPhase(start), 9);
    }
  });
});

describe('M6: events on cue', () => {
  it('a cued event fires on its bar and beat and at no other time', () => {
    const cues: motion.EventCue[] = [{ name: 'lightning.strike', atBars: 12.5, lengthBeats: 1 }];
    expect(motion.cuedEventsAt(cues, 12.5 - 1 / 240)).toEqual([]);
    expect(motion.cuedEventsAt(cues, 12.5)).toEqual([{ name: 'lightning.strike', share: 0, startBars: 12.5 }]);
    expect(motion.cuedEventsAt(cues, 12.74)[0].share).toBeCloseTo(0.96, 9);
    expect(motion.cuedEventsAt(cues, 12.75)).toEqual([]);
  });
  it('held off for a whole schedule, no natural event fires; after it they start again on a beat', () => {
    const schedule = motion.eventSchedule(config.seed, 'cloud', LINES);
    const held = [{ startBars: 0, endBars: motion.scheduleBars() }];
    for (let beat = 0; beat < motion.scheduleBars() * BEATS_PER_BAR; beat += 0.25) {
      expect(motion.eventsAt(schedule, beat / BEATS_PER_BAR, held)).toEqual([]);
    }
    const after = Array.from({ length: 32 }, (_, beat) => motion.eventsAt(schedule, motion.scheduleBars() + beat / BEATS_PER_BAR, held)).flat();
    expect(after.length).toBeGreaterThan(0);
    for (const event of after) expect(Number.isInteger(motion.beatsOfBars(event.startBars))).toBe(true);
  });
  it('events do not fire during a move', () => {
    const state = motion.moveState(motion.MOVES['kind-to-kind'], 2, 2.5);
    expect(state.eventsHeldOff).toBe(true);
    expect(motion.moveState(motion.MOVES['kind-to-kind'], 2, 3).eventsHeldOff).toBe(false);
  });
});

describe('M10: reduced motion', () => {
  it('lightning: no two flashes within 3 beats, or 1.1 s where 3 beats are shorter', () => {
    for (const beatSeconds of [1, 0.5, 0.3]) {
      const gapBeats = Math.max(3, 1.1 / beatSeconds);
      for (const screen of ROUTES) {
        const starts = motion.lightningTimetable(config.seed, screen, 4, beatSeconds);
        const next = [...starts.slice(1), starts[0] + motion.scheduleBars() * BEATS_PER_BAR];
        starts.forEach((start, i) => expect(next[i] - start).toBeGreaterThanOrEqual(gapBeats));
        for (const start of starts) expect(Number.isInteger(start)).toBe(true);
      }
    }
    expect(motion.lightningTimetable(config.seed, 'storm', 4, 1)).toEqual(motion.lightningTimetable(config.seed, 'storm', 4, 1));
  });
  it('a showcase\'s flashes are one timetable (2.1; row 119): its glows and its strikes start at least 3 beats apart, round the schedule, and none is lost', () => {
    const beats = motion.scheduleBars() * BEATS_PER_BAR;
    const kinds = Object.keys(motion.KIND_EVENT_LINES).filter((kind) => motion.KIND_EVENT_LINES[kind]!.some((line) => line.name.startsWith('lightning.')));
    expect(kinds).toEqual(['thunderstorm', 'tornado']);
    for (const seed of [config.seed, ...Array.from({ length: 200 }, (_, n) => n + 1)]) {
      for (const kind of kinds) {
        const lines = motion.KIND_EVENT_LINES[kind]!;
        const schedule = motion.eventSchedule(seed, `showcase:${kind}`, lines);
        for (const line of lines) expect(schedule.filter((one) => one.name === line.name), `${seed} ${kind} ${line.name}`).toHaveLength(line.timesPerSchedule);
        const starts = schedule.filter((one) => one.name.startsWith('lightning.')).map((one) => one.startBeat);
        const next = [...starts.slice(1), starts[0]! + beats];
        starts.forEach((start, i) => expect(next[i]! - start, `${seed} ${kind} beat ${start}`).toBeGreaterThanOrEqual(3));
      }
    }
    // The showcase's seed, said whole: six flashes of thunderstorm and three of tornado, each at least 3 beats from the next.
    const flashes = (kind: string): string[] => motion.eventSchedule(config.seed, `showcase:${kind}`, motion.KIND_EVENT_LINES[kind]!).filter((one) => one.name.startsWith('lightning.')).map((one) => `${one.name.slice('lightning.'.length)} ${one.startBeat}`);
    expect(flashes('thunderstorm')).toEqual(['glow 0', 'glow 6', 'glow 13', 'glow 17', 'strike 20', 'glow 24']);
    expect(flashes('tornado')).toEqual(['glow 17', 'glow 23', 'glow 27']);
    // The flashes do not tick: a flash is drawn again and not walked on to the first beat the gap lets, and of its draws the first a beat clear
    // of the gap is taken. So of a round's gaps no more than two are exactly 3 beats on any seed (thunderstorm, six flashes), none on tornado (three).
    const threes = (seed: number, kind: string): number => {
      const starts = motion.eventSchedule(seed, `showcase:${kind}`, motion.KIND_EVENT_LINES[kind]!).filter((one) => one.name.startsWith('lightning.')).map((one) => one.startBeat);
      return starts.filter((start, i) => (starts[i + 1] ?? starts[0]! + beats) - start === 3).length;
    };
    const seeds = [config.seed, ...Array.from({ length: 200 }, (_, n) => n + 1)];
    expect(Math.max(...seeds.map((seed) => threes(seed, 'thunderstorm')))).toBe(2);
    expect(Math.max(...seeds.map((seed) => threes(seed, 'tornado')))).toBe(0);
    expect(threes(config.seed, 'thunderstorm')).toBe(1);
    // A line with no such word keeps its own starts alone: a kind with no lightning is scheduled as before.
    const plain = motion.KIND_EVENT_LINES.clear_night!;
    expect(plain.every((line) => line.apartWith === undefined)).toBe(true);
  });
  it('every move becomes a 1-beat fade: nothing travels and the camera does not move', () => {
    for (const from of ROUTES) for (const to of ROUTES) {
      const reduced = motion.reducedMove(motion.screenMove(from, to));
      expect(reduced.lengthBeats).toBe(1);
      expect(reduced.cameraMoves).toBe(false);
      expect(reduced.travels.map((one) => one.name)).toEqual(['fade']);
      expect(reduced.oldWeatherEndsBeat).toBeNull();
    }
  });
  it('the camera neither breathes nor answers, the scene does not scroll, the view does not ease back', () => {
    expect(motion.breathing(0.7, true)).toEqual({ sideMm: 0, heightMm: 0 });
    expect(motion.answering({ sideMm: 0, heightMm: 0 }, { across: 1, down: 1 }, 2, true)).toEqual({ sideMm: 0, heightMm: 0 });
    expect(motion.scrollUnderFinger(200, true)).toEqual({ panel: 200, scene: 0 });
    const turned = motion.viewUnderDrag(200, 0);
    const half = motion.viewAfterRelease(turned, 4, 4.125, true);
    expect(half.yawDegrees).toBe(turned.yawDegrees);
    expect(half.fadeToRest).toBeCloseTo(0.5, 12);
    expect(motion.viewAfterRelease(turned, 4, 4.25, true)).toEqual(motion.VIEW_AT_REST);
  });
});

describe('M11: transitions (9.2)', () => {
  const moves: motion.MoveSpec[] = [
    ...Object.values(motion.MOVES),
    ...ROUTES.flatMap((from) => ROUTES.filter((to) => to !== from).map((to) => motion.screenMove(from, to))),
    motion.hourMove(40), motion.sizeMove(7), motion.reducedMove(motion.MOVES['kind-to-kind']),
  ];
  it('no move jumps: sampled at 60 frames a second, no place steps', () => {
    const frameBars = 1 / 60 / motion.liveSecondsOfBars(1);
    for (const move of moves) {
      for (const start of [0, 0.31]) {
        const end = motion.moveEndBars(move, start);
        const frames = Math.ceil((end - start) / frameBars) + 2;
        // No word leaves faster than `spring` does, under 4.2 times its mean speed: a frame's step is bounded by that.
        const most = move.lengthBeats > 0 ? 4.2 / Math.max(frames - 2, 1) + 1e-9 : 1;
        let last = motion.moveState(move, start, start);
        expect(last.share).toBe(0 + (move.lengthBeats === 0 ? 1 : 0));
        for (let f = 1; f <= frames; f += 1) {
          const now = motion.moveState(move, start, start + f * frameBars);
          if (move.lengthBeats > 0) expect(Math.abs(now.place - last.place), `${move.name} ${move.from} to ${move.to}`).toBeLessThanOrEqual(most);
          now.travels.forEach((one, i) => {
            const span = (move.travels[i].toBeat - move.travels[i].fromBeat) / move.lengthBeats;
            expect(Math.abs(one.place - last.travels[i].place), `${move.name}: ${one.name}`).toBeLessThanOrEqual(most / span + 1e-9);
            if (one.glass) expect(one.glass.size).toBe(1);
          });
          last = now;
        }
        expect(last.done).toBe(true);
        expect(last.place).toBeCloseTo(1, 12);
        for (const one of last.travels) expect(one.share).toBe(1);
      }
    }
  });
  it('the weather keeps its own clock: a move leaves motion time and every loop number untouched', () => {
    for (const move of moves) {
      for (const now of [1.9, 2, 2.4, 3.1, 9]) {
        const state = motion.moveState(move, 2, now);
        expect(state.weatherBars).toBe(now);
        expect(motion.loopPhase(state.weatherBars)).toBe(motion.loopPhase(now));
        expect(motion.readout('loop.phase', state.weatherBars)).toBe(motion.readout('loop.phase', now));
      }
    }
  });
  it('kind to kind: the old weather stops being born on beat 1 and the new starts on beat 3; the screen move starts it on beat 4', () => {
    const kind = motion.MOVES['kind-to-kind'];
    expect(motion.moveState(kind, 0, -0.01).oldWeatherBorn).toBe(true);
    expect(motion.moveState(kind, 0, 0).oldWeatherBorn).toBe(false);
    expect(motion.moveState(kind, 0, 0.49).newWeatherBorn).toBe(false);
    expect(motion.moveState(kind, 0, 0.5).newWeatherBorn).toBe(true);
    const screen = motion.MOVES['screen-to-screen'];
    expect(motion.moveState(screen, 0, 0.74).newWeatherBorn).toBe(false);
    expect(motion.moveState(screen, 0, 0.75).newWeatherBorn).toBe(true);
    expect(motion.moveState(motion.MOVES['size-to-size'], 0, 0.2)).toMatchObject({ oldWeatherBorn: true, newWeatherBorn: true });
  });
  it('the table gives every move of 9.3 its length and its word', () => {
    const lengths = Object.fromEntries(Object.values(motion.MOVES).map((move) => [move.name, [move.lengthBeats, move.word]]));
    expect(lengths).toMatchObject({
      'opening-first': [8, 'swell'], 'opening-later': [2, 'swell'], 'opening-film': [10, 'swell'], 'kind-to-kind': [4, 'swell'],
      'place-to-place': [4, 'settle'], 'screen-to-screen': [4, 'swell'], 'tab-to-tab': [2, 'swell'], 'size-to-size': [2, 'swell'],
      'hour-to-hour': [4, 'swell'], hover: [0.5, 'settle'], pressed: [0, 'settle'], release: [1, 'spring'], 'scroll-stop': [2, 'settle'],
    });
    expect(motion.hourMove(8).lengthBeats).toBe(4);
    expect(motion.hourMove(40).lengthBeats).toBe(10);
    expect(motion.sizeMove(1).lengthBeats).toBe(2);
    expect(motion.sizeMove(7).lengthBeats).toBe(7);
  });
  it('the first opening: the interface arrives a quarter beat apart, in its order', () => {
    const parts = motion.MOVES['opening-first'].travels.filter((one) => (motion.ARRIVAL_ORDER as readonly string[]).includes(one.name));
    expect(parts.map((one) => one.name)).toEqual(['condition', 'readings', 'hours', 'week', 'tab-pill']);
    expect(parts.map((one) => one.fromBeat)).toEqual([4, 4.25, 4.5, 4.75, 5]);
  });
  it('something always travels on the pairs 9.4 names, and going back runs the other way', () => {
    const named: [string, string, string][] = [
      ['now', 'tonight', 'hour-sculptures'], ['now', 'week', 'pillars-rise'], ['now', 'wind', 'glyph:wind'], ['now', 'humidity', 'glyph:drop'],
      ['now', 'pressure', 'glyph:gauge'], ['now', 'sun', 'glyph:sunset'], ['now', 'map', 'slab-rises'], ['map', 'storm', 'storm-cell'],
      ['storm', 'warning', 'warning-sheet'], ['places', 'now', 'dome-glass-lifts'], ['map', 'search', 'search-list'],
    ];
    for (const [from, to, traveller] of named) {
      const there = motion.screenMove(from, to);
      const back = motion.screenMove(to, from);
      expect(there.travels.map((one) => one.name)).toContain(traveller);
      expect(back.travels.map((one) => one.name)).toContain(traveller);
      expect(back.lengthBeats).toBe(there.lengthBeats);
      there.travels.forEach((one, i) => {
        expect(back.travels[i].fromBeat).toBeCloseTo(there.lengthBeats - one.toBeat, 12);
        if (one.word === 'form') expect(back.travels[i].word).toBe('unform');
      });
    }
    expect(motion.screenMove('wind', 'moon').lengthBeats).toBe(2);
  });
  it('the bow launches 2 beats before the end of a long move and on the last beat of a short one', () => {
    expect(motion.bowLaunchBeat(motion.MOVES['kind-to-kind'])).toBe(2);
    expect(motion.bowLaunchBeat(motion.MOVES['opening-first'])).toBe(6);
    expect(motion.bowLaunchBeat(motion.MOVES['tab-to-tab'])).toBe(1);
  });
});

describe('9.1: the words', () => {
  it('each goes from 0 to 1 and holds outside', () => {
    for (const word of ['settle', 'swell', 'spring', 'steady'] as const) {
      expect(motion.ease(word, 0)).toBe(0);
      expect(motion.ease(word, 1)).toBeCloseTo(1, 12);
      expect(motion.ease(word, -3)).toBe(0);
      expect(motion.ease(word, 4)).toBeCloseTo(1, 12);
    }
    expect(motion.easeOverBeats('swell', 1, 2)).toBe(0.5);
    expect(motion.easeOverBeats('settle', 0, 0)).toBe(1);
  });
  it('settle: three quarters of the way in the first half of the time', () => {
    expect(motion.settle(0.5)).toBeCloseTo(0.75, 12);
  });
  it('swell: slow to start and slow to stop', () => {
    expect(motion.swell(0.5)).toBeCloseTo(0.5, 12);
    expect(motion.swell(0.01)).toBeLessThan(0.001);
    expect(1 - motion.swell(0.99)).toBeLessThan(0.001);
  });
  it('spring: passes its mark by no more than 5% and comes back once', () => {
    const samples = Array.from({ length: 2001 }, (_, i) => motion.spring(i / 2000));
    const most = Math.max(...samples);
    expect(most).toBeLessThanOrEqual(1.05 + 1e-9);
    expect(most).toBeGreaterThan(1.049);
    let crossings = 0;
    for (let i = 1; i < samples.length - 1; i += 1) if (samples[i - 1] < 1 && samples[i] >= 1) crossings += 1;
    expect(crossings).toBe(1);
  });
  it('steady: constant speed', () => {
    expect(motion.steady(0.3)).toBe(0.3);
  });
  it('form: vapour in beat 1, glass in beat 2, weather as the glass clears, never grown from nothing; unform is the reverse', () => {
    expect(motion.form(0)).toMatchObject({ vapour: 0, glass: 0, weatherBorn: false, size: 1 });
    expect(motion.form(1)).toMatchObject({ vapour: 1, glass: 0, weatherBorn: true, lit: false, size: 1 });
    expect(motion.form(2)).toMatchObject({ vapour: 1, glass: 1, weatherBorn: true, lit: true, size: 1 });
    expect(motion.unform(-0.1)).toMatchObject({ vapour: 1, glass: 1, weatherBorn: true });
    expect(motion.unform(0)).toMatchObject({ vapour: 1, glass: 1, weatherBorn: false });
    expect(motion.unform(1)).toMatchObject({ vapour: 1, glass: 0, weatherBorn: false });
    expect(motion.unform(2)).toMatchObject({ vapour: 0, glass: 0 });
    for (let i = 0; i <= 40; i += 1) expect(motion.unform(i / 20).glass).toBeCloseTo(motion.form(2 - i / 20).glass, 12);
  });
});

describe('9.5: dragging the hours', () => {
  it('the time shown follows the finger, never into the past, never beyond the last hour', () => {
    expect(motion.hoursShown({ nowHour: 10.5, lastHour: 34.5, fingerHour: 9 })).toBe(10.5);
    expect(motion.hoursShown({ nowHour: 10.5, lastHour: 34.5, fingerHour: 40 })).toBe(34.5);
    expect(motion.hoursShown({ nowHour: 10.5, lastHour: 34.5, fingerHour: 17.2 })).toBe(17.2);
  });
  it('a 12-hour drag in under 1 beat: the sky takes 3 beats and steps no more than 4 hours per beat', () => {
    expect(motion.skyCatchUpBeats(10, 22)).toBe(3);
    let sky = 10;
    for (let i = 0; i < 12; i += 1) {
      const next = motion.skyHourToward(sky, 22, 0.25);
      expect(next - sky).toBeLessThanOrEqual(1 + 1e-12);
      sky = next;
    }
    expect(sky).toBe(22);
    expect(motion.skyHourToward(22, 10, 1)).toBe(18);
  });
  it('faster than 2 hours per beat the sculpture stays as vapour', () => {
    expect(motion.staysVapour(2)).toBe(false);
    expect(motion.staysVapour(2.1)).toBe(true);
    expect(motion.staysVapour(-6)).toBe(true);
  });
  it('letting go: the nearest whole hour, or now if nearer, by spring, landing on the next beat', () => {
    const release = motion.hoursRelease(17.3, 10.5, 34.5, 2.3);
    expect(release.toHour).toBe(17);
    expect(release.endBars).toBe(2.5);
    expect(motion.hoursAfterRelease(release, 2.3)).toBe(17.3);
    expect(motion.hoursAfterRelease(release, 2.5)).toBeCloseTo(17, 12);
    expect(motion.hoursAfterRelease(release, 9)).toBeCloseTo(17, 12);
    expect(motion.hoursRelease(10.7, 10.5, 34.5, 2).toHour).toBe(10.5);
    expect(motion.hoursRelease(10.9, 10.5, 34.5, 2).toHour).toBe(11);
    expect(motion.hoursRelease(10.9, 10.5, 34.5, 2).endBars).toBe(2.25);
  });
  it('the way back to now comes motion.hourHoldBars bars after the last touch', () => {
    expect(motion.hoursReturnDue(3, 3 + config.motion.hourHoldBars - 0.01)).toBe(false);
    expect(motion.hoursReturnDue(3, 3 + config.motion.hourHoldBars)).toBe(true);
  });
});

describe('9.6: hover and pressed', () => {
  const none = { hoverSinceBars: null, pressedSinceBars: null, releasedAtBars: null };
  it('hover: a medium object rises 3% and its rim brightens 15% in half a beat; small things brighten only', () => {
    expect(motion.touchState({ ...none, scale: 'medium' }, 5)).toEqual({ rise: 0, rimBrightness: 1, ringOfLight: null });
    const medium = motion.touchState({ ...none, scale: 'medium', hoverSinceBars: 1 }, 1.125);
    expect(medium.rise).toBeCloseTo(0.03, 12);
    expect(medium.rimBrightness).toBeCloseTo(1.15, 12);
    const small = motion.touchState({ ...none, scale: 'small', hoverSinceBars: 1 }, 2);
    expect(small.rise).toBe(0);
    expect(small.rimBrightness).toBeCloseTo(1.15, 12);
  });
  it('pressed: sinks 2% within one frame and a ring of light spreads for 1 beat', () => {
    const at = motion.touchState({ ...none, scale: 'medium', hoverSinceBars: 1, pressedSinceBars: 2 }, 2);
    expect(at.rise).toBeCloseTo(0.03 - 0.02, 12);
    expect(at.ringOfLight).toBe(0);
    expect(motion.touchState({ ...none, scale: 'small', pressedSinceBars: 2 }, 2.125)).toMatchObject({ rise: -0.02, ringOfLight: 0.5 });
    expect(motion.touchState({ ...none, scale: 'small', pressedSinceBars: 2 }, 2.25).ringOfLight).toBeNull();
  });
  it('release: back to rest in 1 beat with spring, with no step', () => {
    const input = { ...none, scale: 'medium' as const, releasedAtBars: 4, releasedFrom: { rise: 0.01, rimBrightness: 1.15 } };
    expect(motion.touchState(input, 4).rise).toBeCloseTo(0.01, 12);
    expect(motion.touchState(input, 4.25)).toEqual({ rise: 0, rimBrightness: 1, ringOfLight: null });
    let last = motion.touchState(input, 4).rise;
    for (let f = 1; f <= 60; f += 1) {
      const rise = motion.touchState(input, 4 + f / 240).rise;
      expect(Math.abs(rise - last)).toBeLessThan(0.002);
      last = rise;
    }
  });
});

describe('9.7: scroll', () => {
  it('panels follow the finger one for one and the scene at 30%', () => {
    expect(motion.scrollUnderFinger(200)).toEqual({ panel: 200, scene: 60 });
  });
  it('let go: a glide that stops with settle in 2 beats', () => {
    const stop = motion.scrollStop(100, 300, 0, 1000, 5);
    expect(stop).toMatchObject({ toPx: 400, edgePx: null, lengthBeats: 2, overshootPx: 0 });
    expect(motion.scrollAfterStop(stop, 5).panel).toBe(100);
    expect(motion.scrollAfterStop(stop, 5.25).panel).toBeCloseTo(100 + 300 * 0.75, 9);
    expect(motion.scrollAfterStop(stop, 5.5).panel).toBe(400);
    const firstFrame = motion.scrollAfterStop(stop, 5 + 1 / 240).panel - 100;
    expect(firstFrame).toBeCloseTo(300 / 60, 0);
  });
  it('at either end: past the edge by no more than 5%, then back by spring in 1 beat', () => {
    const stop = motion.scrollStop(900, 600, 0, 1000, 5);
    expect(stop).toMatchObject({ toPx: 1050, edgePx: 1000, overshootPx: 50 });
    let most = 0;
    for (let f = 0; f <= 240; f += 1) most = Math.max(most, motion.scrollAfterStop(stop, 5 + f / 240).panel);
    expect(most).toBeLessThanOrEqual(1050 + 1e-9);
    expect(motion.scrollAfterStop(stop, 5.75).panel).toBeCloseTo(1000, 9);
    expect(motion.scrollStop(50, -600, 0, 1000, 5)).toMatchObject({ toPx: -50, edgePx: 0 });
  });
});

describe('12.9: turning the view', () => {
  it('a pointer drag of 400 px turns the view 15° and no further; a touch drag turns nothing', () => {
    expect(motion.viewUnderDrag(400, 0).yawDegrees).toBe(camera.turn.maxArcDeg);
    expect(motion.viewUnderDrag(-400, 0).yawDegrees).toBe(-camera.turn.maxArcDeg);
    expect(motion.viewUnderDrag(100, 0).yawDegrees).toBeCloseTo(100 * camera.turn.degPerPx, 12);
    expect(motion.viewUnderDrag(camera.turn.maxArcDeg / camera.turn.degPerPx, 0).yawDegrees).toBeCloseTo(camera.turn.maxArcDeg, 9);
    expect(motion.viewUnderDrag(0, 900).pitchDegrees).toBe(camera.turn.maxRiseDeg);
    expect(motion.viewUnderDrag(400, 300, 'touch')).toEqual(motion.VIEW_AT_REST);
  });
  it('on release the view returns by spring and is at rest 2 beats later', () => {
    const turned = motion.viewUnderDrag(400, 100);
    expect(motion.viewAfterRelease(turned, 3, 3)).toEqual(turned);
    const mid = motion.viewAfterRelease(turned, 3, 3.25);
    expect(Math.abs(mid.yawDegrees)).toBeLessThan(turned.yawDegrees);
    expect(motion.viewAfterRelease(turned, 3, 3.5)).toEqual(motion.VIEW_AT_REST);
    let last = turned.yawDegrees;
    for (let f = 1; f <= 120; f += 1) {
      const yaw = motion.viewAfterRelease(turned, 3, 3 + f / 240).yawDegrees;
      expect(Math.abs(yaw - last)).toBeLessThan(1);
      last = yaw;
    }
  });
});

describe('12.10: breathing and answering', () => {
  it('breathing: the config millimetres either way, 1 cycle per loop', () => {
    let side = 0;
    let height = 0;
    for (let f = 0; f < 480; f += 1) {
      const breath = motion.breathing((f / 480) * motion.loopBars());
      side = Math.max(side, Math.abs(breath.sideMm));
      height = Math.max(height, Math.abs(breath.heightMm));
    }
    expect(side).toBeCloseTo(camera.breathe.sideMm, 6);
    expect(height).toBeCloseTo(camera.breathe.heightMm, 6);
    expect(motion.breathing(motion.loopBars())).toEqual(motion.breathing(0));
  });
  it('answering: the config millimetres, by settle over 2 beats', () => {
    const still = { sideMm: 0, heightMm: 0 };
    expect(motion.answering(still, { across: 1, down: -1 }, 0)).toEqual(still);
    expect(motion.answering(still, { across: 1, down: -1 }, 1).sideMm).toBeCloseTo(camera.answer.sideMm * 0.75, 12);
    expect(motion.answering(still, { across: 1, down: -1 }, 2)).toEqual({ sideMm: camera.answer.sideMm, heightMm: camera.answer.heightMm });
    expect(motion.answering(still, { across: 9, down: 0 }, 2).sideMm).toBe(camera.answer.sideMm);
    expect(motion.cameraDrift({ sideMm: 1, heightMm: 0.5 }, { sideMm: 2, heightMm: -1 })).toEqual({ sideMm: 3, heightMm: -0.5 });
  });
});

describe('12.12 and R05: a change of layout', () => {
  const from = { x: 0, y: 100, width: 300, height: 80 };
  const to = { x: 400, y: 20, width: 500, height: 120 };
  const change = { startBars: 6 };
  it('a part keeps one identity and travels to its new place by swell over 2 beats', () => {
    expect(motion.layoutChange(from, to, change, 6)).toEqual({ rect: from, opacity: 1, share: 0 });
    expect(motion.layoutChange(from, to, change, 6.25).rect).toEqual({ x: 200, y: 60, width: 400, height: 100 });
    expect(motion.layoutChange(from, to, change, 6.5)).toEqual({ rect: to, opacity: 1, share: 1 });
  });
  it('a part with no new place fades out in the first half; a new part fades in during the second', () => {
    expect(motion.layoutChange(from, null, change, 6.125)).toMatchObject({ rect: from, opacity: 0.5 });
    expect(motion.layoutChange(from, null, change, 6.25).opacity).toBe(0);
    expect(motion.layoutChange(null, to, change, 6.25).opacity).toBe(0);
    expect(motion.layoutChange(null, to, change, 6.375)).toMatchObject({ rect: to, opacity: 0.5 });
    expect(motion.layoutChange(null, to, change, 6.5).opacity).toBe(1);
  });
  it('the camera eases every rest value together by swell; in the film never in less than 2 beats', () => {
    const a = { heightM: 1, distanceM: 4, focalMm: 50 };
    const b = { heightM: 2, distanceM: 8, focalMm: 35 };
    expect(motion.cameraAcrossLayouts(a, b, change, 6)).toEqual(a);
    expect(motion.cameraAcrossLayouts(a, b, change, 6.25)).toEqual({ heightM: 1.5, distanceM: 6, focalMm: 42.5 });
    expect(motion.cameraAcrossLayouts(a, b, change, 6.5)).toEqual(b);
    expect(motion.cameraAcrossLayouts(a, b, { startBars: 6, lengthBeats: 1 }, 6.25)).toEqual({ heightM: 1.5, distanceM: 6, focalMm: 42.5 });
    expect(motion.cameraAcrossLayouts(a, b, { startBars: 6, lengthBeats: 8 }, 7)).toEqual({ heightM: 1.5, distanceM: 6, focalMm: 42.5 });
  });
  it('reduced motion: a 1-beat fade, and neither the part nor the camera travels', () => {
    const reduced = { startBars: 6, reducedMotion: true };
    const seen = new Set<string>();
    for (let f = 0; f <= 60; f += 1) seen.add(JSON.stringify(motion.layoutChange(from, to, reduced, 6 + f / 240).rect));
    expect([...seen].sort()).toEqual([JSON.stringify(from), JSON.stringify(to)].sort());
    expect(motion.layoutChange(from, to, reduced, 6.25)).toEqual({ rect: to, opacity: 1, share: 1 });
    expect(motion.layoutChange(from, from, reduced, 6.1).opacity).toBe(1);
    const a = { heightM: 1 };
    const b = { heightM: 2 };
    expect(motion.cameraAcrossLayouts(a, b, reduced, 6.1)).toBe(a);
    expect(motion.cameraAcrossLayouts(a, b, reduced, 6.2)).toBe(b);
    expect(motion.layoutFade(reduced, 6.125)).toBeCloseTo(0.5, 12);
  });
});

describe('R27: the Map plays', () => {
  it('24 steps at one a beat, a hold of 2 beats, back at 4 steps a beat: 8 bars', () => {
    expect([0, 1, 12.5, 24].map((beat) => motion.timeBarStep(beat))).toEqual([0, 1, 12.5, 24]);
    expect(motion.timeBarStep(26)).toBe(24);
    expect(motion.timeBarStep(29)).toBe(12);
    expect(motion.timeBarStep(32)).toBe(0);
    expect(motion.timeBarStep(33)).toBe(1);
    expect(motion.readout('map.play.step', 8)).toBe(motion.readout('map.play.step', 0));
  });
  it('the fallback: back at 2 steps a beat and a rest of 2 beats: 10 bars', () => {
    expect(motion.timeBarStep(26, true)).toBe(24);
    expect(motion.timeBarStep(38, true)).toBe(0);
    expect(motion.timeBarStep(39, true)).toBe(0);
    expect(motion.timeBarStep(40, true)).toBe(0);
    expect(motion.timeBarStep(41, true)).toBe(1);
  });
});

describe('readout', () => {
  it('gives each named number and throws on a name it does not carry', () => {
    expect(motion.readout('bar', 5.75)).toBe(5);
    expect(motion.readout('beat', 5.75)).toBe(3);
    expect(motion.readout('beats', 5.75)).toBe(23);
    expect(motion.readout('beat.offset', 5.8)).toBeCloseTo(0.2, 9);
    expect(motion.readout('loop.phase', 5)).toBe(0.5);
    expect(motion.readout('schedule.beat', 9.5)).toBe(6);
    expect(motion.readout('live.barSeconds', 0)).toBe(config.motion.liveBeatSeconds * BEATS_PER_BAR);
    for (const name of motion.READOUT_NAMES) expect(Number.isFinite(motion.readout(name, 3.3))).toBe(true);
    expect(() => motion.readout('no.such.number', 0)).toThrow();
  });
});
