// The lead's ruling of Dec 7, 2026, 11:29 PM MT: across a change of kind no frame's share of the glitter, the pans or
// the slush steps from whole to none or back in one frame. kit/spec/MOTION.md, the row "Kind to kind": "The water
// never stops." The frames are the mover's own, at 60 a second, from the move's first frame to past the last word
// of its fall; the shares are read as src/world/pipeline.ts reads them (its lines are pinned below).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import { FALL_NONE, FALL_WHOLE, fallByCloud, type FallHeard } from '../src/scenes/map/fall';
import type { Staged } from '../src/scenes/contract';
import { FALL_HELD_BEATS, FIRST_PLACE_AT } from '../src/scenes/settings';
import * as stand from '../src/world/water/stand';
import { SUNNY_GLITTER, SUNNY_SEA } from '../src/world/water/sunny';
import { config } from './camera-shared';

const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
const FRAME_BARS = 1 / 60 / motion.liveSecondsOfBars(1);
/** The frames read after the move's end: the fall's two words stay on the frame for the motion's FALL_AFTER_BEATS. */
const AFTER_FRAMES = 300;
/** The most a share may move in one frame: the quickest is the orb's glass, whole to none in half a beat (30 frames). */
const STEP_MOST = 0.05;
const START_BARS = 2;

const shown = (kind: string): motion.Shown => ({ address: parseAddress(`/?kind=${kind}&mode=capture`, config), layout: 'desktop' });
const stage = (bars: number) => (state: motion.Shown, falls?: motion.FallWords): Staged => {
  const size = config.sizes.desktop;
  const frame = stageFrame({
    address: state.address, format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
    ...(falls ? { weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : {}),
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const part = (objects: readonly WorldObject[], name: string): WorldObject | undefined => objects.find((object) => object.part === name);
/** The three shares of one frame, as the pipeline's lines read them (no slab staged: afloat 1). */
const shares = (staged: Staged): { glitter: number; pans: number; slush: number } => {
  const kind = staged.air.kind, ball = part(staged.objects, SUNNY_GLITTER.ball), crystal = part(staged.objects, 'cold-crystal'), fall = part(staged.objects, 'snow');
  return {
    glitter: kind === SUNNY_SEA.kind && ball ? stand.glassHere(ball) : 0,
    pans: kind === 'cold' && crystal ? stand.glassHere(crystal) : 0,
    slush: kind === 'snow' && fall ? (fall.arrival ? fall.arrival.opacity : 1) * stand.slushLies(fall.values) : 0,
  };
};
const framesOf = (from: string, to: string): Staged[] => {
  let mover = motion.moverOfMove(shown(from), shown(to), START_BARS);
  const count = Math.ceil((motion.moveEndBars(mover.legs[0].move, START_BARS) - START_BARS) / FRAME_BARS) + AFTER_FRAMES;
  return Array.from({ length: count + 1 }, (_, f) => {
    const bars = START_BARS + f * FRAME_BARS;
    mover = motion.moverSettle(mover, bars);
    return motion.moverStages(mover, bars) ? motion.moverStaged(mover, bars, stage(bars)) : stage(bars)(mover.shown);
  });
};

describe('the sea across a change of kind', () => {
  const PAIRS: [string, string, 'glitter' | 'pans' | 'slush'][] = [
    ['sunny', 'cloudy', 'glitter'], ['sunny', 'clear_night', 'glitter'], ['sunny', 'rain', 'glitter'],
    ['cold', 'cloudy', 'pans'], ['cold', 'snow', 'pans'], ['cold', 'sunny', 'pans'],
    ['snow', 'cloudy', 'slush'], ['snow', 'rain', 'slush'], ['snow', 'blizzard', 'slush'], ['snow', 'cold', 'slush'],
  ];
  for (const [kind, other, name] of PAIRS) {
    for (const [from, to] of [[kind, other], [other, kind]]) {
      it(`${from} to ${to}: the ${name} is whole at the end that holds it, at nothing at the other, and steps on no frame`, () => {
        const read = framesOf(from, to).map((staged) => shares(staged)[name]);
        expect(read[0]).toBe(from === kind ? 1 : 0);
        expect(read[read.length - 1]).toBe(to === kind ? 1 : 0);
        let most = 0, at = 0;
        for (let f = 1; f < read.length; f += 1) if (Math.abs(read[f] - read[f - 1]) > most) { most = Math.abs(read[f] - read[f - 1]); at = f; }
        expect(most, `frame ${at}: ${read[at - 1]} to ${read[at]}`).toBeLessThanOrEqual(STEP_MOST);
      });
    }
  }

  it("the pipeline's three lines read the shares as this test does, each once", () => {
    expect(pipeline.split('ball ? glassHere(ball) : 0').length - 1).toBe(1);
    expect(pipeline.split('crystal ? afloat * glassHere(crystal) : 0').length - 1).toBe(1);
    expect(pipeline.split('fall ? afloat * (fall.arrival ? fall.arrival.opacity : 1) * slushLies(fall.values) : 0').length - 1).toBe(1);
  });

  it("the slush's beats are the stage's hold of a stopped fall: at nothing on the frame the held fall goes", () => {
    expect(stand.STAND.fallBeats).toBe(FALL_HELD_BEATS);
    expect(stand.slushLies({ born: 0, bornStoppedBeats: 0 })).toBe(1);
    expect(stand.slushLies({ born: 0, bornStoppedBeats: FALL_HELD_BEATS })).toBe(0);
    expect(stand.slushLies({ born: 0, bornStoppedBeats: 2 * FALL_HELD_BEATS })).toBe(0); // snow to blizzard: the fall is held to the hand-over
    expect(stand.slushLies({ born: 1, bornStartedBeats: 0 })).toBe(0);
    expect(stand.slushLies({ born: 1, bornStartedBeats: 6 })).toBe(1); // the word stays the motion's FALL_AFTER_BEATS past the move
  });

  // The lead's ruling of Dec 8, 2026, 12:22 AM MT: the Map's live stop and start of the fall are not gated on a change
  // of kind. The two words are written here as the Map's hearer writes them (src/scenes/map/fall.ts, `fallByCloud`).
  it("the Map's hearer stops and starts the fall with no change of kind: the slush steps on no frame", () => {
    const fall = part(stage(START_BARS)(shown('snow')).objects, 'snow')!;
    const hold = Math.ceil(FALL_HELD_BEATS / BEATS_PER_BAR / FRAME_BARS), GAP = 10; // frames: the stage's hold, and a wait past it
    const bars = (f: number): number => START_BARS + f * FRAME_BARS;
    // whole; the land's first late word at frame 1; nothing left in the air; the cloud's weather born; whole again
    const heard = (f: number): FallHeard => (f < 1 ? FALL_WHOLE : f <= hold + GAP ? { is: 'stopped', atBars: bars(1) } : f <= hold + 2 * GAP ? FALL_NONE
      : f <= 2 * (hold + GAP) + GAP ? { is: 'started', atBars: bars(hold + 2 * GAP + 1) } : FALL_WHOLE);
    const read = Array.from({ length: 2 * (hold + GAP) + 2 * GAP }, (_, f) => stand.slushLies(fallByCloud(fall, heard(f), bars(f), true).values));
    expect(read[0]).toBe(1);
    expect(read[hold + GAP]).toBe(0);
    expect(read[hold + 2 * GAP]).toBe(0);
    expect(read[read.length - 1]).toBe(1);
    let most = 0, at = 0;
    for (let f = 1; f < read.length; f += 1) if (Math.abs(read[f] - read[f - 1]) > most) { most = Math.abs(read[f] - read[f - 1]); at = f; }
    expect(most, `frame ${at}: ${read[at - 1]} to ${read[at]}`).toBeLessThanOrEqual(STEP_MOST);
    expect(most).toBeGreaterThan(0);
  });

  it('a thing at rest is whole, and a fall with neither word lies whole (no still at rest moves)', () => {
    expect(stand.glassHere({})).toBe(1);
    expect(stand.slushLies({ born: 1 })).toBe(1);
  });
});
