// The hours' hand (MOTION 9.5, its Tests line), the Map's time bar playing
// (8.2) and the portfolio loop as a ring (kit/01-BRIEF.md, The card).
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import * as motion from '../src/motion';

const config = loadConfig();
const FRAMES_PER_BEAT = 60 * config.motion.liveBeatSeconds;
const FRAME_BARS = 1 / (FRAMES_PER_BEAT * 4);
const SKY = motion.motionSettings.SKY_HOURS_PER_BEAT;
const NOW = 14.4;
const LAST = NOW + 11;

describe('dragging the hours (9.5)', () => {
  it('a drag from now to the last hour in 1 beat: the sky never moves faster than 4 hours per beat, and catches up after', () => {
    let hand = motion.handAt(NOW, LAST, 2);
    let sky = NOW;
    let frames = 0;
    for (let f = 1; f <= FRAMES_PER_BEAT; f += 1) {
      hand = motion.handDrag(hand, NOW + (11 * f) / FRAMES_PER_BEAT, 2 + f * FRAME_BARS);
      const read = motion.handRead(hand, 2 + f * FRAME_BARS);
      expect(read.shownHour).toBeCloseTo(NOW + (11 * f) / FRAMES_PER_BEAT, 9);
      expect(read.skyHour - sky).toBeLessThanOrEqual(SKY / FRAMES_PER_BEAT + 1e-9);
      expect(read.skyHour).toBeGreaterThanOrEqual(sky);
      expect(read.vapour).toBe(f > 1);
      sky = read.skyHour;
    }
    // One beat at the limit, less the one frame the sky starts after the finger.
    expect(NOW + SKY - sky).toBeLessThanOrEqual(SKY / FRAMES_PER_BEAT + 1e-9);
    hand = motion.handLetGo(hand, 2.25);
    // The point settles on the last whole hour the ring carries; the sky catches up to it at its limit.
    const settledOn = Math.floor(LAST);
    for (let f = 1; sky < settledOn && f < 1000; f += 1) {
      const read = motion.handRead(hand, 2.25 + f * FRAME_BARS);
      expect(read.skyHour - sky).toBeLessThanOrEqual(SKY / FRAMES_PER_BEAT + 1e-9);
      sky = read.skyHour;
      frames = f;
    }
    // 6.6 hours behind at the letting go: 6.6 / 4 beats.
    expect(Math.abs(frames - ((settledOn - NOW - SKY) / SKY) * FRAMES_PER_BEAT)).toBeLessThanOrEqual(2);
  });
  it('a drag backward past the word NOW leaves the time shown at now; one beyond the last hour leaves it there', () => {
    let hand = motion.handDrag(motion.handAt(NOW, LAST, 0), NOW + 3, 0.1);
    hand = motion.handDrag(hand, NOW - 2, 0.2);
    expect(motion.handRead(hand, 0.2).shownHour).toBe(NOW);
    hand = motion.handDrag(hand, LAST + 5, 0.3);
    expect(motion.handRead(hand, 0.3).shownHour).toBe(LAST);
  });
  it('letting go: the point settles on the nearest whole hour, landing on the next beat within one frame, and on now when now is nearer', () => {
    let hand = motion.handDrag(motion.handAt(NOW, LAST, 0), 17.4, 1.07);
    hand = motion.handLetGo(hand, 1.1);
    expect(motion.handRead(hand, 1.1).settling).toBe(true);
    // The next beat after bar 1.1 is 1.25.
    expect(motion.handRead(hand, 1.25 - FRAME_BARS).settling).toBe(true);
    const landed = motion.handRead(hand, 1.25);
    expect(landed.settling).toBe(false);
    expect(landed.shownHour).toBe(17);
    let near = motion.handDrag(motion.handAt(NOW, LAST, 0), NOW + 0.2, 1.07);
    near = motion.handLetGo(near, 1.1);
    const rest = motion.handRead(near, 1.25);
    expect(rest.shownHour).toBe(NOW);
    expect(motion.handAdvance(near, 1.25).lastTouchBars).toBeNull();
  });
  it('with the hours turned and no touch, the way back starts motion.hourHoldBars bars after the last touch, is the hour-to-hour move, and ends on now', () => {
    const hold = config.motion.hourHoldBars;
    let hand = motion.handDrag(motion.handAt(NOW, LAST, 0), NOW + 6, 1);
    hand = motion.handLetGo(hand, 1.1);
    const settled = motion.handRead(hand, 1.1 + hold - FRAME_BARS);
    expect(settled.returning).toBe(false);
    expect(settled.shownHour).toBe(20);
    // Whatever frames are drawn between, the return starts on the bar it is due.
    expect(motion.handRead(hand, 1.1 + hold + FRAME_BARS).returning).toBe(true);
    expect(motion.handAdvance(hand, 1.1 + hold + 0.3).back?.startBars).toBeCloseTo(1.1 + hold, 9);
    // 5.6 hours back: 5.6 / 4 = 1.4 beats, so the 1-bar move; live, it ends on a beat.
    const move = motion.hourMove(20 - NOW);
    const end = motion.moveEndBars(move, 1.1 + hold);
    let last = 20;
    let sky = motion.handRead(hand, 1.1 + hold).skyHour;
    let state = hand;
    for (let bars = 1.1 + hold; bars <= end + FRAME_BARS; bars += FRAME_BARS) {
      state = motion.handAdvance(state, bars);
      const read = motion.handRead(state, bars);
      expect(read.shownHour).toBeLessThanOrEqual(last + 1e-9);
      expect(sky - read.skyHour).toBeLessThanOrEqual(SKY / FRAMES_PER_BEAT + 1e-9);
      last = read.shownHour;
      sky = read.skyHour;
    }
    const done = motion.handRead(state, end + 2 * FRAME_BARS);
    expect(done.shownHour).toBe(NOW);
    expect(done.returning).toBe(false);
    // The sky is behind by no more than the catch-up of its limit, and then is now.
    expect(motion.handRead(state, end + 1).atNow).toBe(true);
  });
  it('a tap on the word NOW starts the return within one frame; under reduced motion it is a 1-beat fade', () => {
    let hand = motion.handLetGo(motion.handDrag(motion.handAt(NOW, LAST, 0), NOW + 4, 1), 1);
    hand = motion.handToNow(hand, 3.3);
    expect(hand.back?.startBars).toBe(3.3);
    expect(motion.handRead(hand, 3.3 + FRAME_BARS).returning).toBe(true);
    let calm = motion.handLetGo(motion.handDrag(motion.handAt(NOW, LAST, 0, true), NOW + 4, 1), 1);
    calm = motion.handToNow(calm, 3.25);
    // It had settled on the whole hour, 18.
    expect(motion.handRead(calm, 3.25 + 0.1).shownHour).toBe(18);
    expect(motion.handRead(calm, 3.25 + 0.13).shownHour).toBe(NOW);
    expect(motion.handRead(calm, 3.5 + FRAME_BARS).returning).toBe(false);
  });
  it('the hand is a function of what it is handed: carried in one step or frame by frame, the time shown is the same', () => {
    const hand = motion.handLetGo(motion.handDrag(motion.handAt(NOW, LAST, 0), NOW + 6.4, 1), 1.02);
    let stepped = hand;
    for (let bars = 1.02; bars <= 10.3; bars += FRAME_BARS) stepped = motion.handAdvance(stepped, bars);
    expect(motion.handRead(stepped, 10.3).shownHour).toBeCloseTo(motion.handRead(hand, 10.3).shownHour, 9);
  });
});

describe('the Map\'s time bar playing (8.2)', () => {
  it('one play is 8 bars: 24 hours out at 1 hour per beat, each label on its beat, 2 beats held, back at 4 hours per beat', () => {
    expect(motion.timeBarPlayBeats()).toBe(32);
    const played = motion.timeBarPlay(5.1);
    expect(played).toBe(5.25);
    expect(motion.timeBarAt(played, 5.2).playing).toBe(false);
    for (let hour = 0; hour <= 24; hour += 1) {
      const at = motion.timeBarAt(played, played + hour / 4);
      expect(at.hoursFromNow).toBeCloseTo(hour, 9);
      expect(at.hourLit).toBe(hour);
    }
    expect(motion.timeBarAt(played, played + 25.5 / 4).hoursFromNow).toBe(24);
    expect(motion.timeBarAt(played, played + 27 / 4).hoursFromNow).toBeCloseTo(20, 9);
    expect(motion.timeBarAt(played, played + 31.5 / 4).hoursFromNow).toBeCloseTo(2, 9);
    expect(motion.timeBarAt(played, played + 8)).toEqual({ hoursFromNow: 0, hourLit: 0, playing: false });
    expect(motion.timeBarAt(null, 3)).toEqual({ hoursFromNow: 0, hourLit: 0, playing: false });
  });
  it('the knob never moves faster than 4 hours per beat, and never steps', () => {
    const played = 2;
    let before = 0;
    for (let bars = played; bars <= played + 8; bars += FRAME_BARS) {
      const hours = motion.timeBarAt(played, bars).hoursFromNow;
      expect(Math.abs(hours - before)).toBeLessThanOrEqual(SKY / FRAMES_PER_BEAT + 1e-9);
      before = hours;
    }
  });
  it('reduced motion steps one hour per beat; the fallback play is 10 bars', () => {
    expect(motion.timeBarAt(2, 2 + 3.6 / 4, { reducedMotion: true }).hoursFromNow).toBe(3);
    expect(motion.timeBarPlayBeats(true)).toBe(40);
  });
});

describe('the portfolio loop, drawn as a ring (The card)', () => {
  const loop = config.loop as { kinds: string[]; seconds: number; fps: number; barSeconds: number };
  const frames = motion.loopFrames();
  it('is the loop\'s seconds at its frame rate, inside 6 to 9 seconds, 8 bars: one schedule', () => {
    expect(frames).toBe(loop.seconds * loop.fps);
    expect(loop.seconds / loop.barSeconds).toBe(motion.scheduleBars());
    // Every 2-bar loop closes a whole number of times.
    expect((loop.seconds / loop.barSeconds) % motion.loopBars()).toBe(0);
  });
  it('frame n and frame n plus the frame count are the same call', () => {
    for (const n of [0, 1, 37, frames - 1]) {
      expect(motion.loopAt(n + frames)).toEqual(motion.loopAt(n));
      expect(motion.loopAt(n - frames)).toEqual(motion.loopAt(n));
    }
    expect(motion.loopAt(frames).frame).toBe(0);
    expect(motion.loopAt(frames - 1).motionBars).toBeLessThan(loop.seconds / loop.barSeconds);
  });
  it('each kind holds 1 bar, then changes to the next over 1 bar by the kind-to-kind move; the last lands back on the first', () => {
    const each = loop.seconds / loop.barSeconds / loop.kinds.length;
    loop.kinds.forEach((kind, i) => {
      const next = loop.kinds[(i + 1) % loop.kinds.length];
      const hold = motion.loopAt(Math.round((i * each + 0.5) * loop.fps * loop.barSeconds));
      expect(hold.holding).toBe(true);
      expect(hold.move.to).toBe(`/now?kind=${kind}&size=desktop`);
      // In the hold the change that brought the kind is past its end.
      expect(hold.move.startedAtBars + hold.move.lengthBeats / 4).toBeLessThanOrEqual(hold.motionBars);
      const change = motion.loopAt(Math.round((i * each + 1.5) * loop.fps * loop.barSeconds));
      expect(change.holding).toBe(false);
      expect(change.move).toEqual({ from: `/now?kind=${kind}&size=desktop`, to: `/now?kind=${next}&size=desktop`, startedAtBars: i * each + 1, lengthBeats: 4 });
    });
    // Frame 0 is the frame the last change of kind leaves behind: the first kind, the approved Now picture.
    expect(motion.loopAt(0).move.to).toBe(`/now?kind=${loop.kinds[0]}&size=desktop`);
    expect(loop.kinds[0]).toBe('rainbow');
    expect(motion.loopAt(0).move.from).toBe(`/now?kind=${loop.kinds[loop.kinds.length - 1]}&size=desktop`);
    expect(motion.loopAt(0).move.startedAtBars).toBe(-1);
  });
  it('the ring closes on the loops: one frame after the last, every 2-bar loop is back at its start', () => {
    const after = motion.loopAt(frames - 1).motionBars + 1 / (loop.fps * loop.barSeconds);
    expect(after).toBeCloseTo(loop.seconds / loop.barSeconds, 9);
    expect(after % motion.loopBars()).toBeCloseTo(0, 9);
    expect(motion.loopAt(frames).motionBars).toBe(0);
  });
});
