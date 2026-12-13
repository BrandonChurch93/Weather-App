// D1184 (RAIN's seam): `WorldFormat.reflow` carries the move's own beats run and its whole length (`ran`, `whole`), as the mover
// has them, beside the camera's place (`share`) and the ring's clock (`beat`, `beats`). The runtime fills them at every share of a
// size move (src/capture/drawn.ts, `reflowNow`). What the two numbers are is the mover's own rule, pinned here: `ran` is the share
// of the move's true time by its written length, so it never passes `whole`, in a live move lengthened to a beat too.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { barsOfBeats, moveEndBars, moveState, sizeMove } from '../src/motion';

describe("the move's own clock on the frame's reflow (D1184)", () => {
  const runtime = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
  const frame = readFileSync(new URL('../src/core/frame.ts', import.meta.url), 'utf8');

  it('the runtime hands both, outside the ring clock\'s own gate, so share 0 has them too', () => {
    const made = runtime.slice(runtime.indexOf('const reflowNow = '));
    const handed = made.slice(0, made.indexOf('\n  };'));
    expect(handed).toMatch(/return \{ reflow: \{ from: moving\.move\.from as Layout, to: moving\.move\.to as Layout, share: [^\n]+, \.\.\.clock, ran: moving\.state\.beat, whole: moving\.move\.lengthBeats \} \};/);
    // The gate is the clock's alone: `ran` and `whole` are not inside it.
    expect(handed).toMatch(/clock = [^\n]+ \? \{ beat: ring\.beat, beats: ring\.beats \} : \{\};/);
  });

  it('the type names both', () => {
    expect(frame).toMatch(/reflow\?: \{ from: Layout; to: Layout; share: number; [^\n]*ran\?: number; whole\?: number \} \| null;/);
  });

  for (const [name, move] of [['the two-beat re-flow', { ...sizeMove(), from: 'ipad', to: 'iphone' }], ['the move that brings the ring', { ...sizeMove(undefined, 'arrives'), from: 'desktop', to: 'iphone' }]] as const) {
    for (const film of [false, true]) {
      it(`${name}, ${film ? 'on the film road' : 'live, started off the beat'}: ran runs from 0 to the whole and never past it`, () => {
        // Started a third of a beat past a beat: the live road lengthens the move to end on a beat.
        const started = barsOfBeats(8 + 1 / 3);
        const end = film ? started + barsOfBeats(move.lengthBeats) : moveEndBars(move, started);
        if (!film) expect(end).toBeGreaterThan(started + barsOfBeats(move.lengthBeats));
        let before = -1;
        const steps = 240;
        for (let n = 0; n <= steps + 12; n += 1) {
          const state = moveState(move, started, started + ((end - started) * n) / steps, { film });
          expect(state.beat, `step ${n}`).toBeGreaterThanOrEqual(before);
          expect(state.beat, `step ${n}`).toBeLessThanOrEqual(move.lengthBeats);
          expect(state.beat, `step ${n}`).toBeCloseTo(state.share * move.lengthBeats, 12);
          before = state.beat;
        }
        expect(moveState(move, started, started, { film }).beat).toBe(0);
        expect(moveState(move, started, end, { film }).beat).toBe(move.lengthBeats);
      });
    }
  }
});
