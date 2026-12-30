// A FITTED size move (FILM's seam, D537, Dec 11, 2026): the film's page alone hands `fit`, and then a move in which a ring arrives
// or leaves lasts the beats between its cues even under the ring's written length. The room is half of it (first where the ring
// arrives, last where it leaves) and the ring's clock is laid on the written one, so the mark, the glass and the hours keep their
// lengths one to another (0.5 : 1.5 : 2, the 1 : 3 : 4 of the other half). Without `fit` every number is as it was.
//
// RESTATED by the film seat, D3477, Dec 18, 2026, by the lead's word of 12:12 PM MT (the lab; look only, not passed). This is the
// stage's file. One sum is restated, the travellers' windows: the camera and the parts of a fitted move now travel over
// `SIZE_FIT.travelShare` of it (1: the whole move), not in the room alone, because on the film's drawn frames the picture stood for
// the other half of the move (MEASURED: film frames 5932 to 5966 and 6171 to 6205). The room is as it was and is now written on the
// move (`MoveSpec.room`); every sum of the ring's clock below is as it was, to the number.

import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { SIZE_FIT, SIZE_REFLOW_BEATS, SIZE_RING } from '../src/motion/settings';
import { RING_ENTRANCE } from '../src/scenes/now/settings';

const config = loadConfig();
const address = (route: string): Address => parseAddress(`/${route}?mode=capture`, config);
const shown = (route: string, layout: Layout): motion.Shown => ({ address: address(route), layout });
const windows = (move: motion.MoveSpec): string => move.travels.map((one) => `${one.name} ${one.word} ${one.fromBeat} ${one.toBeat}`).join('; ');
const HANDED = 2;
const at = (move: motion.MoveSpec, beat: number) => motion.ringClock(move, { beat, share: beat / move.lengthBeats });

describe('a fitted size move', () => {
  const leaves = motion.moveBetween(shown(SIZE_RING.route, 'ipad'), shown(SIZE_RING.route, SIZE_RING.ringless), HANDED, false, true)!;
  const arrives = motion.moveBetween(shown(SIZE_RING.route, SIZE_RING.ringless), shown(SIZE_RING.route, 'ipad'), HANDED, false, true)!;

  it('lasts the handed beats, the room half of it: last where the ring leaves, first where it arrives', () => {
    expect(leaves.lengthBeats).toBe(HANDED);
    expect(arrives.lengthBeats).toBe(HANDED);
    const room = HANDED * SIZE_FIT.roomShare;
    // RESTATED (D3477). Was: `camera swell ${HANDED - room} ${HANDED}; ...` leaving and `camera swell 0 ${room}; ...` arriving.
    const travel = Math.max(room, HANDED * SIZE_FIT.travelShare);
    expect(SIZE_FIT.travelShare).toBe(1);
    expect(windows(leaves)).toBe(`camera swell ${HANDED - travel} ${HANDED}; parts swell ${HANDED - travel} ${HANDED}`);
    expect(windows(arrives)).toBe(`camera swell 0 ${travel}; parts swell 0 ${travel}`);
    expect(leaves.fitted).toBe(true);
    // The room itself is where it was, and the move carries it for the ring's clock.
    expect(leaves.room).toEqual({ fromBeat: HANDED - room, toBeat: HANDED });
    expect(arrives.room).toEqual({ fromBeat: 0, toBeat: room });
  });

  it('the ring clock is the written one: the room on the room, the mark, the glass and the hours sharing the other half 1 : 3 : 4', () => {
    const room = HANDED * SIZE_FIT.roomShare, rest = HANDED - room;
    expect(at(arrives, 0).beat).toBe(0);
    expect(at(arrives, room / 2).beat).toBeCloseTo(SIZE_RING.room / 2, 12);
    expect(at(arrives, room).beat).toBeCloseTo(SIZE_RING.room, 12);
    // The mark's half beat, then the glass, end where the first hour's seat begins: 1 and 3 of 8 parts of the other half.
    expect(at(arrives, room + rest * (1 / 8)).beat).toBeCloseTo(RING_ENTRANCE.tubeFrom + RING_ENTRANCE.markBeats, 12);
    expect(at(arrives, room + rest * (4 / 8)).beat).toBeCloseTo(RING_ENTRANCE.seatsFrom, 12);
    expect(at(arrives, HANDED)).toEqual({ beat: SIZE_RING.beats, beats: SIZE_RING.beats, share: 1 });
  });

  it('leaving reads the same clock backward, and the share is the written share', () => {
    for (const beat of [0, 0.25, 0.5, 1, 1.5, 2]) {
      const a = at(arrives, beat), l = at(leaves, HANDED - beat);
      expect(l.beat).toBeCloseTo(SIZE_RING.beats - a.beat, 12);
      expect(l.share).toBeCloseTo(1 - a.share, 12);
      expect(a.beats).toBe(SIZE_RING.beats);
    }
    // The stage's clock on the way out is the whole less the beat (src/scenes/now/stage.ts): nothing of the ring is left where the room begins.
    expect(SIZE_RING.beats - at(leaves, HANDED - HANDED * SIZE_FIT.roomShare).beat).toBeCloseTo(SIZE_RING.room, 12);
  });

  it('capture hands it on: the mover of a fitted move ends on the handed beat', () => {
    const mover = motion.moverOfMove(shown(SIZE_RING.route, 'ipad'), shown(SIZE_RING.route, SIZE_RING.ringless), 4, { lengthBeats: HANDED, fit: true });
    expect(mover.legs[0].move.lengthBeats).toBe(HANDED);
    expect(mover.legs[0].move.fitted).toBe(true);
  });
});

describe('without fit nothing differs', () => {
  it('a handed length under the ring stays the ring long move, unfitted, and its clock is its own', () => {
    const move = motion.moveBetween(shown(SIZE_RING.route, 'ipad'), shown(SIZE_RING.route, SIZE_RING.ringless), HANDED)!;
    expect(move.lengthBeats).toBe(SIZE_RING.beats);
    expect(move.fitted).toBeUndefined();
    expect(move.room).toBeUndefined(); // D3477: an unfitted move carries no room of its own; its travellers stand in the written room, below.
    expect(windows(move)).toBe(`camera swell ${SIZE_RING.beats - SIZE_RING.room} ${SIZE_RING.beats}; parts swell ${SIZE_RING.beats - SIZE_RING.room} ${SIZE_RING.beats}`);
    expect(motion.ringClock(move, { beat: 1.7, share: 0.2833 })).toEqual({ beat: 1.7, beats: SIZE_RING.beats, share: 0.2833 });
    expect(motion.moverOfMove(shown(SIZE_RING.route, 'ipad'), shown(SIZE_RING.route, SIZE_RING.ringless), 4, { lengthBeats: HANDED }).legs[0].move).toEqual(move);
  });

  it('fit on a move with no ring in it changes nothing: the re-flow over its whole length', () => {
    const plain = motion.moveBetween(shown('week', 'ipad'), shown('week', 'desktop'), HANDED)!;
    const fit = motion.moveBetween(shown('week', 'ipad'), shown('week', 'desktop'), HANDED, false, true)!;
    expect(fit).toEqual(plain);
    expect(fit.lengthBeats).toBe(Math.max(SIZE_REFLOW_BEATS, HANDED));
    const both = motion.moveBetween(shown(SIZE_RING.route, 'ipad'), shown(SIZE_RING.route, 'iphone'), HANDED, false, true)!;
    expect(both.fitted).toBeUndefined();
  });
});
