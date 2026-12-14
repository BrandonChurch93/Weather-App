// LAB CELL, THE HOURS COME WITH THE GLASS (the lead's D1439 of Dec 13, 2026, term 3; lab only): each hour's body begins when the head
// of the ring's glass passes its seat, so no whole empty ring ever stands; its words begin after its body and are whole with it.
// The numbers of the cell are printed, in beats of the move and in shares of it.
import { describe, expect, it } from 'vitest';
import { seatSeen } from '../src/ui/frame/clocks';
import { SIZE_RING, sizeRoomBeats } from '../src/motion/settings';
import { RING_CLOSE, RING_ENTRANCE, RING_RUN, RING_WITH_GLASS, ringDrawnAt, ringForwardBeats, seatFromBeats } from '../src/scenes/now/settings';

const SEATS = 12;
const begins = (seat: number, gone = 0): number => seatFromBeats((seat + 1 - gone) * 30);

describe('the hours come with the glass (lab)', () => {
  it('the cell is on', () => {
    expect(RING_WITH_GLASS.on).toBe(true);
  });

  it('each seat begins on the beat the head stands on it, in order, and the last as the glass closes', () => {
    const lines: string[] = [];
    for (let seat = 0; seat < SEATS; seat += 1) {
      const from = begins(seat);
      const head = RING_CLOSE.headTurnDeg * ringDrawnAt(from - RING_ENTRANCE.tubeFrom);
      expect(Math.abs(head - (seat + 1) * 30)).toBeLessThan(0.01);
      if (seat > 0) expect(from).toBeGreaterThan(begins(seat - 1));
      lines.push(`seat ${seat + 1}: body from beat ${from.toFixed(3)} (${(from / SIZE_RING.beats).toFixed(3)} of the move) to ${(from + RING_ENTRANCE.seatBeats).toFixed(3)} (${((from + RING_ENTRANCE.seatBeats) / SIZE_RING.beats).toFixed(3)})`);
    }
    console.log(lines.join('\n'));
    const join = RING_ENTRANCE.tubeFrom + RING_RUN.joinBeats;
    console.log(`the glass joins on beat ${join.toFixed(3)} (${(join / SIZE_RING.beats).toFixed(3)}); the cascade before began its first seat on beat ${RING_ENTRANCE.seatsFrom} (${(RING_ENTRANCE.seatsFrom / SIZE_RING.beats).toFixed(3)}) and ended its last on ${(RING_ENTRANCE.seatsFrom + 11 * RING_ENTRANCE.seatApart + RING_ENTRANCE.seatBeats).toFixed(3)}`);
    expect(begins(SEATS - 1)).toBeLessThanOrEqual(join + 1e-6);
    expect(begins(0)).toBeGreaterThan(RING_ENTRANCE.tubeFrom);
  });

  it('no whole empty ring: when the glass joins every seat but the last has begun, and the first six are whole', () => {
    const join = RING_ENTRANCE.tubeFrom + RING_RUN.joinBeats;
    const begun = Array.from({ length: SEATS }, (_, seat) => begins(seat)).filter((from) => from < join).length;
    const whole = Array.from({ length: SEATS }, (_, seat) => begins(seat) + RING_ENTRANCE.seatBeats).filter((to) => to <= join).length;
    console.log(`at the join ${begun} of ${SEATS} seats have begun and ${whole} are whole`);
    expect(begun).toBeGreaterThanOrEqual(SEATS - 1);
    expect(whole).toBeGreaterThanOrEqual(6);
  });

  it('how many seats form at one instant (the cascade held 3)', () => {
    let most = 0, at = 0;
    for (let beat = RING_ENTRANCE.tubeFrom; beat <= SIZE_RING.beats; beat += 1 / 240) {
      const forming = Array.from({ length: SEATS }, (_, seat) => begins(seat)).filter((from) => beat >= from && beat < from + RING_ENTRANCE.seatBeats).length;
      if (forming > most) { most = forming; at = beat; }
    }
    console.log(`the most seats forming at one instant: ${most}, first on beat ${at.toFixed(3)}; the last seat is whole on beat ${(begins(SEATS - 1) + RING_ENTRANCE.seatBeats).toFixed(3)} of ${SIZE_RING.beats}`);
    expect(most).toBeGreaterThan(0);
  });

  it('a seat\'s words never stand before its body has begun, and are whole with it, both ways and with the hour part gone, on each ring', () => {
    for (const ring of ['iphone', 'ipad'] as const) {
      const forward = ringForwardBeats(ring);
      console.log(`${ring}: the entrance runs ${forward} beats sooner: the first bead from beat ${(RING_ENTRANCE.ringFrom - forward).toFixed(3)} of the move (${((RING_ENTRANCE.ringFrom - forward) / SIZE_RING.beats).toFixed(3)}), the glass from ${(RING_ENTRANCE.tubeFrom - forward).toFixed(3)} (${((RING_ENTRANCE.tubeFrom - forward) / SIZE_RING.beats).toFixed(3)}), the first seat from ${(begins(0) - forward).toFixed(3)}, the last seat whole on ${(begins(SEATS - 1) + RING_ENTRANCE.seatBeats - forward).toFixed(3)} of ${SIZE_RING.beats}`);
      expect(RING_ENTRANCE.ringFrom - forward).toBeGreaterThanOrEqual(0);
      for (const gone of [0, 0.3, 0.7]) for (let seat = 0; seat < SEATS; seat += 1) {
        // The move's own beat: the entrance's clock runs `forward` sooner (D1589 item 4), by the ring's own layout.
        const from = begins(seat, gone) - forward, to = from + RING_ENTRANCE.seatBeats;
        for (let beat = 0; beat <= SIZE_RING.beats; beat += 1 / 120) {
          const share = beat / SIZE_RING.beats, seen = seatSeen(false, seat, share, gone, ring);
          if (beat <= from) expect(seen).toBe(0);
          if (beat >= to) expect(seen).toBe(1);
          expect(seatSeen(true, seat, 1 - share, gone, ring)).toBeCloseTo(seen, 9);
        }
      }
    }
  });

  it('iPad\'s ring keeps clear of the tab pill: nothing of it while the room is in its first 1.5 beats (the way out the mirror)', () => {
    // MEASURED on a visitor's own window (walks jk19 and jk90 on the lab of 7fdc145c): with the clock 1.5 forward at iPad the tube's first
    // piece stood above the tab pill at beat 0.89 of the way in and the first hour's words lay against it at 1.24; clear at 1.6.
    const first = RING_ENTRANCE.ringFrom - ringForwardBeats('ipad');
    console.log(`ipad: the first bead on beat ${first.toFixed(3)} of the way in (${(first / SIZE_RING.beats).toFixed(3)} of the move)`);
    // LAB CELL (D1752): iPad's room is made by beat 1.0, and nothing of the ring begins before the room is whole.
    expect(sizeRoomBeats('ipad')).toBe(1);
    expect(first).toBeGreaterThanOrEqual(sizeRoomBeats('ipad'));
    expect(first * 1.125).toBeLessThanOrEqual(1.25);
    expect(ringForwardBeats('iphone')).toBe(1.5);
    for (let seat = 0; seat < SEATS; seat += 1) expect(seatSeen(false, seat, sizeRoomBeats('ipad') / SIZE_RING.beats, 0, 'ipad')).toBe(0);
  });
});
