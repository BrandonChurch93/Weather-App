// D1184 (RAIN's seam): `WorldFormat.reflow` carries the move's own beats run and its whole length (`ran`, `whole`) beside the camera's
// place (`share`) and the ring's clock (`beat`, `beats`). The runtime fills them at every share of a size move (src/capture/drawn.ts,
// `reflowNow`), in PLAIN BEATS OF MOTION TIME of the move as it truly runs: `whole` is the leg's true length (its end less its start;
// the live road lengthens a move to end on a beat), `ran` the share of it, so `whole - ran` is the motion time left to the last instant.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { barsOfBeats, beatsOfBars, moveEndBars, moveState, sizeMove } from '../src/motion';

describe("the move's own clock on the frame's reflow (D1184)", () => {
  const runtime = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
  const frame = readFileSync(new URL('../src/core/frame.ts', import.meta.url), 'utf8');

  it('the runtime hands both, outside the ring clock\'s own gate, so share 0 has them too', () => {
    const made = runtime.slice(runtime.indexOf('const reflowNow = '));
    const handed = made.slice(0, made.indexOf('\n  };'));
    expect(handed).toMatch(/const leg = \[\.\.\.mover\.legs\]\.reverse\(\)\.find\(\(one\) => legState\(one, motionBars\)\.running\);/);
    expect(handed).toMatch(/const whole = leg \? beatsOfBars\(moving\.state\.endBars - leg\.startedAtBars\) : moving\.move\.lengthBeats;/);
    expect(handed).toMatch(/return \{ reflow: \{ from: moving\.move\.from as Layout, to: moving\.move\.to as Layout, share: [^\n]+, \.\.\.clock, ran: moving\.state\.share \* whole, whole \} \};/);
    // The gate is the clock's alone: `ran` and `whole` are not inside it.
    expect(handed).toMatch(/clock = [^\n]+ \? \{ beat: ring\.beat, beats: ring\.beats \} : \{\};/);
  });

  it('the type names both', () => {
    expect(frame).toMatch(/reflow\?: \{ from: Layout; to: Layout; share: number; [^\n]*ran\?: number; whole\?: number \} \| null;/);
  });

  for (const [name, move] of [['the two-beat re-flow', { ...sizeMove(), from: 'ipad', to: 'iphone' }], ['the move that brings the ring', { ...sizeMove(undefined, 'arrives'), from: 'desktop', to: 'iphone' }]] as const) {
    for (const film of [false, true]) {
      it(`${name}, ${film ? 'on the film road' : 'live, started off the beat'}: whole less ran is the motion time left, in plain beats`, () => {
        // Started a third of a beat past a beat: the live road lengthens the move to end on a beat.
        const started = barsOfBeats(8 + 1 / 3);
        const end = moveState(move, started, started, { film }).endBars;
        expect(end).toBe(film ? started + barsOfBeats(move.lengthBeats) : moveEndBars(move, started));
        // The runtime's two numbers, as `reflowNow` writes them.
        const whole = beatsOfBars(end - started);
        if (film) expect(whole).toBeCloseTo(move.lengthBeats, 12);
        else { expect(whole).toBeGreaterThan(move.lengthBeats); expect(whole).toBeLessThanOrEqual(move.lengthBeats + 1 + 1e-9); }
        let before = -1;
        const steps = 240;
        for (let n = 0; n <= steps + 12; n += 1) {
          const now = started + ((end - started) * n) / steps, state = moveState(move, started, now, { film });
          const ran = state.share * whole;
          expect(ran, `step ${n}`).toBeGreaterThanOrEqual(before);
          expect(ran, `step ${n}`).toBeLessThanOrEqual(whole);
          // Plain beats: what is left is the bars to the move's end, whatever the written length.
          expect(whole - ran, `step ${n}`).toBeCloseTo(Math.max(0, beatsOfBars(end - now)), 9);
          before = ran;
        }
        expect(moveState(move, started, started, { film }).share * whole).toBe(0);
        expect(moveState(move, started, end, { film }).share * whole).toBe(whole);
      });
    }
  }
});
