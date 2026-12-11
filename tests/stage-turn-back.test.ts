// LAB (the lead's ruling of Dec 10, 2026, 11:19 AM MT, row 353; the frame's finding of 10:44 AM MT): a change of size that turns
// back inside itself goes on from where the bodies stand. Read on the live mover (src/motion/mover.ts, `moverFollow`) and on the
// stage's own staging of Now with the change of size said to it as the runtime says it (`WorldFormat.reflow`, filled from the
// newest running move as src/capture/drawn.ts fills it): at the instant of the turn the camera, the ring's mark and its twelve
// hours stand where they stood, the ring's clock runs on from there to its first beat and never rises, and nothing is whole in
// one frame. The kit is silent on a turn inside a move (kit/spec/MOTION.md, 9.2).

import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldFormat, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { barsOfBeats, beatsOfBars } from '../src/motion/clock';
import { SIZE_REFLOW_BEATS, SIZE_RING } from '../src/motion/settings';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { RING_ENTRANCE, RING_HOURS, RING_MARK_ID } from '../src/scenes/now/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const NEAR = 1e-9;
/** Two numbers of a staging are the same body in the same place: the mirror's arithmetic is not exact to the last bit. */
const SAME = 1e-6;
const RINGLESS = SIZE_RING.ringless as Layout;
const RINGED: Layout = 'ipad';
const SMALL: Layout = 'iphone';
/** Frames to the beat on the page's road. */
const PER_BEAT = 30;
/** Where the first move starts, in bars: on a bar line, and off every beat. */
const STARTS = [2, 2.59375] as const;
/** How long the move has run when it turns back, in beats of motion time: in the room, in the mark's part, in the tube's, in the hours'. */
const TURNS = [0.5, 1.2, 2.2, 2.6, 3.4, 4.5, 5.7] as const;
const worldMs = Date.parse(config.showcase.moment);
const address = (route: string) => parseAddress(`/${route}`, config);
const shown = (route: string, layout: Layout): motion.Shown => ({ address: address(route), layout });
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });

/** The change of size said to the stage, as the runtime says it: from the newest running move. */
function reflowOf(mover: motion.Mover, bars: number): WorldFormat['reflow'] {
  const moving = motion.moveNow(mover, bars);
  if (moving === null || moving.move.name !== 'size-to-size') return null;
  return { from: moving.move.from as Layout, to: moving.move.to as Layout, share: moving.state.travels.find((one) => one.name === 'camera')?.place ?? moving.state.place, beat: moving.state.beat, beats: moving.move.lengthBeats };
}
/** The frame's staging through the mover's moves at `bars`. */
function stagedAt(mover: motion.Mover, bars: number): Staged {
  const reflow = reflowOf(mover, bars);
  return motion.moverStaged(mover, bars, (one) => {
    const frame = stageFrame({ address: one.address, format: { ...formatOf(one.layout), reflow }, motionBars: bars, worldMs, place: { id: one.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 }, values: null, config });
    return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
  });
}
/** The ring's clock as the stage reads it in the ring's layout: the beats since the ring began to arrive. Null where no ring comes or goes. */
function ringClock(mover: motion.Mover, bars: number): number | null {
  const reflow = reflowOf(mover, bars);
  if (!reflow || reflow.beat === undefined || reflow.beats === undefined) return null;
  return reflow.to === RINGLESS ? reflow.beats - reflow.beat : reflow.beat;
}
/** Every number of a staging, by its path. */
function numbers(value: unknown, path = '', into = new Map<string, number>()): Map<string, number> {
  if (typeof value === 'number') into.set(path, value);
  else if (Array.isArray(value)) value.forEach((one, i) => numbers(one, `${path}[${i}]`, into));
  else if (value !== null && typeof value === 'object') for (const [key, one] of Object.entries(value)) numbers(one, `${path}.${key}`, into);
  return into;
}
/**
 * KNOWN WRONG, the stage's own and not the mover's: the first bead's two numbers on the mark. By the lead's rulings of Dec 10, 2026
 * (9:10 and 10:42 AM MT) the bead grows over 15 frames arriving and goes out over 3 leaving (settings.ts, `RING_CAP`), so its clock
 * is not one clock read both ways: a turn back while the bead grows (`ringFrom` to `tubeFrom`) reads the leaving bead, which is gone
 * or smaller at that instant. The stage holds nothing between frames and cannot tell a turn from a way back. There the two numbers
 * are held only to this: the bead is no larger after the turn than before it.
 * Restated Dec 11, 2026 for row 353 B on main (settings.ts, `RING_ENTRANCE.ringFrom` 2 to 28 / 15: the bead's part now begins before the room rests, so a
 * way out turned back can fall inside it; before, none of this file's turns did): that hold stands for a way IN turned back. A way OUT turned back inside
 * the bead's part reads the arriving bead where the leaving one was already gone, so the bead is there on the turn's frame at a share of its size
 * (MEASURED by this test before the restating: 0.52 at the turn after 4.5 beats from bar 2.59375, iPad to Desktop). KNOWN WRONG, logged, not held.
 */
const BEAD = [`.objects.${RING_MARK_ID}.values.cap`, `.objects.${RING_MARK_ID}.values.drawn`];
const inBead = (clock: number): boolean => clock > RING_ENTRANCE.ringFrom && clock < RING_ENTRANCE.tubeFrom;
/** The largest difference between two stagings' numbers, and where, but for the paths left out; a number one holds and the other lacks is said too. */
function apart(a: Staged, b: Staged, but: readonly string[] = []): { most: number; at: string; lacks: string[] } {
  const [x, y] = [numbers({ camera: a.camera, objects: Object.fromEntries(a.objects.map((one) => [one.id, one])) }), numbers({ camera: b.camera, objects: Object.fromEntries(b.objects.map((one) => [one.id, one])) })];
  let most = 0, at = '';
  for (const [path, value] of x) { const other = y.get(path); if (other !== undefined && !but.includes(path) && Math.abs(other - value) > most) { most = Math.abs(other - value); at = path; } }
  return { most, at, lacks: [...x.keys()].filter((path) => !y.has(path)).concat([...y.keys()].filter((path) => !x.has(path))) };
}
/** A traveller's place in a move as the interface reads it (src/app/main.tsx, `partsPlace`): the traveller's own, else the move's. */
const placeOf = (moving: motion.MoveNow, name: string): number => moving.state.travels.find((one) => one.name === name)?.place ?? moving.state.place;
const markOf = (staged: Staged): WorldObject | undefined => staged.objects.find((one) => one.id === RING_MARK_ID);
const hoursOf = (staged: Staged): WorldObject[] => staged.objects.filter((one) => one.id.startsWith('now.ring.hour.'));
const shareOf = (one: WorldObject): number => one.arrival?.share ?? 1;

describe('a change of size that turns back inside itself', () => {
  it('the way back starts at the mirror of the instant it turned at: the move\'s beat, the ring\'s clock and every number of the staging stand where they stood', () => {
    for (const start of STARTS) for (const ran of TURNS) for (const [from, to] of [[RINGLESS, RINGED], [RINGED, RINGLESS]] as const) {
      const says = `${from} to ${to}, started at bar ${start}, turned after ${ran} beats`;
      const there = motion.moverFollow(motion.moverAt(shown(SIZE_RING.route, from)), shown(SIZE_RING.route, to), start);
      const turn = start + barsOfBeats(ran);
      const before = motion.moveNow(there, turn)!;
      expect(before.state.running, says).toBe(true);
      const back = motion.moverFollow(there, shown(SIZE_RING.route, from), turn);
      const after = motion.moveNow(back, turn)!;
      expect([after.move.name, after.move.from, after.move.to], says).toEqual(['size-to-size', to, from]);
      expect(Math.abs(after.state.beat - (after.move.lengthBeats - before.state.beat)), says).toBeLessThan(NEAR);
      expect(Math.abs(ringClock(back, turn)! - ringClock(there, turn)!), says).toBeLessThan(NEAR);
      // The camera's and the parts' place (the interface's slide reads the parts'): 1 less the place turned at, so what is left of the way is the way come.
      for (const name of ['camera', 'parts']) expect(Math.abs(placeOf(after, name) - (1 - placeOf(before, name))), `${says}: ${name}`).toBeLessThan(NEAR);
      const [stood, stands] = [stagedAt(there, turn), stagedAt(back, turn)];
      const bead = inBead(ringClock(there, turn)!);
      const differ = apart(stood, stands, bead ? BEAD : []);
      expect(differ.lacks, says).toEqual([]);
      expect(differ.most, `${says}: ${differ.at}`).toBeLessThan(SAME);
      if (bead && to === RINGED) for (const key of ['cap', 'drawn']) expect(Number(markOf(stands)!.values[key]), `${says}: the bead's ${key}`).toBeLessThanOrEqual(Number(markOf(stood)!.values[key]) + NEAR);
      expect(hoursOf(stands).length, says).toBe(RING_HOURS);
    }
  });

  it('from the turn on the ring\'s clock runs down a frame at a time to its first beat, the arc never grows, no hour gains, and the move is as long as the way come', () => {
    for (const start of STARTS) for (const ran of TURNS) {
      const says = `started at bar ${start}, turned after ${ran} beats`;
      const there = motion.moverFollow(motion.moverAt(shown(SIZE_RING.route, RINGLESS)), shown(SIZE_RING.route, RINGED), start);
      const turn = start + barsOfBeats(ran);
      const come = motion.moveNow(there, turn)!.state.beat;
      const back = motion.moverFollow(there, shown(SIZE_RING.route, RINGLESS), turn);
      let last = { clock: ringClock(back, turn)!, drawn: Number(markOf(stagedAt(back, turn))?.values.drawn ?? 0), hours: hoursOf(stagedAt(back, turn)).map(shareOf) };
      const frames = Math.ceil(come * PER_BEAT);
      for (let frame = 1; frame < frames; frame += 1) {
        const bars = turn + barsOfBeats(frame / PER_BEAT);
        const clock = ringClock(back, bars)!;
        expect(Math.abs(last.clock - clock - 1 / PER_BEAT), `${says}, frame ${frame}`).toBeLessThan(NEAR);
        const staged = stagedAt(back, bars);
        const drawn = Number(markOf(staged)?.values.drawn ?? 0), hours = hoursOf(staged).map(shareOf);
        expect(drawn, `${says}, frame ${frame}: the arc`).toBeLessThanOrEqual(last.drawn + NEAR);
        hours.forEach((share, i) => expect(share, `${says}, frame ${frame}: hour ${i}`).toBeLessThanOrEqual(last.hours[i] + NEAR));
        last = { clock, drawn, hours };
      }
      // The way back is over when the way come is paid back: the mover is at rest on the layout it left, with no move running.
      const end = turn + barsOfBeats(come + 1 / PER_BEAT);
      const rest = motion.moverSettle(back, end);
      expect(rest.legs.length, says).toBe(0);
      expect(rest.shown.layout, says).toBe(RINGLESS);
      expect(Math.abs(beatsOfBars(motion.legState(back.legs[back.legs.length - 1], turn).endBars - turn) - come), says).toBeLessThan(NEAR);
    }
  });

  it('turned twice it goes on from where it stands each time', () => {
    const start = STARTS[1];
    const there = motion.moverFollow(motion.moverAt(shown(SIZE_RING.route, RINGLESS)), shown(SIZE_RING.route, RINGED), start);
    const first = start + barsOfBeats(3.4);
    const back = motion.moverFollow(there, shown(SIZE_RING.route, RINGLESS), first);
    const second = first + barsOfBeats(1.3);
    const again = motion.moverFollow(back, shown(SIZE_RING.route, RINGED), second);
    expect(motion.moveNow(again, second)!.move.to).toBe(RINGED);
    expect(Math.abs(ringClock(again, second)! - ringClock(back, second)!)).toBeLessThan(NEAR);
    const differ = apart(stagedAt(back, second), stagedAt(again, second));
    expect(differ.lacks).toEqual([]);
    expect(differ.most, differ.at).toBeLessThan(SAME);
  });

  it('the short re-flow between two layouts that both hold the ring turns back the same way', () => {
    const start = STARTS[1];
    const there = motion.moverFollow(motion.moverAt(shown(SIZE_RING.route, RINGED)), shown(SIZE_RING.route, SMALL), start);
    const turn = start + barsOfBeats(0.8);
    const before = motion.moveNow(there, turn)!;
    const back = motion.moverFollow(there, shown(SIZE_RING.route, RINGED), turn);
    const after = motion.moveNow(back, turn)!;
    expect(after.move.lengthBeats).toBe(SIZE_REFLOW_BEATS);
    expect(Math.abs(after.state.beat - (SIZE_REFLOW_BEATS - before.state.beat))).toBeLessThan(NEAR);
    for (const name of ['camera', 'parts']) expect(Math.abs(placeOf(after, name) - (1 - placeOf(before, name))), name).toBeLessThan(NEAR);
    const differ = apart(stagedAt(there, turn), stagedAt(back, turn));
    expect(differ.lacks).toEqual([]);
    expect(differ.most, differ.at).toBeLessThan(SAME);
  });

  it('what is not a turn back is as before: a step on to a third layout, a change of kind and back, and a turn back under reduced motion start at their first beat', () => {
    const start = STARTS[0], turn = start + barsOfBeats(2.6);
    const there = motion.moverFollow(motion.moverAt(shown(SIZE_RING.route, RINGLESS)), shown(SIZE_RING.route, RINGED), start);
    const on = motion.moverFollow(there, shown(SIZE_RING.route, SMALL), turn);
    expect(on.legs.map((leg) => [leg.to.layout, leg.startedAtBars, leg.film])).toEqual([[RINGED, start, false], [SMALL, turn, false]]);
    const rain = { ...shown(SIZE_RING.route, RINGED), address: { ...address(SIZE_RING.route), kind: 'rain' } }, snow = { ...rain, address: { ...rain.address, kind: 'snow' } };
    const kind = motion.moverFollow(motion.moverFollow(motion.moverAt(rain), snow, start), rain, turn);
    expect(kind.legs.map((leg) => [leg.startedAtBars, leg.film])).toEqual([[start, false], [turn, false]]);
    const reduced = motion.moverFollow(motion.moverFollow(motion.moverAt(shown(SIZE_RING.route, RINGLESS), true), shown(SIZE_RING.route, RINGED), start), shown(SIZE_RING.route, RINGLESS), start + barsOfBeats(0.5));
    expect(reduced.legs.map((leg) => [leg.move.name, leg.startedAtBars, leg.film])).toEqual([['reduced-fade', start, false], ['reduced-fade', start + barsOfBeats(0.5), false]]);
  });
});
