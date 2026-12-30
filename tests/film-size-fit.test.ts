// A size step of the film is handed to the app as a fitted move (D537's second form, Dec 11, 2026; the stage's seam,
// tests/stage-size-fit.test.ts). The app then makes the step in the beats the film's cues give, so the film's own
// pacing (src/film/moves.ts, `pacedStart`) has nothing to do: MEASURED before the seam, the ring's leaving was 6 beats
// for the cue's 2 and the film played it three times quick.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

const config = loadConfig();
const shown = (path: string): motion.Shown => {
  const address = parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
  return { address, layout: (address.size.name ?? 'desktop') as Layout };
};

let moves: typeof import('../src/film/moves');
let seen: import('../src/film/moves').FilmMove[];
beforeAll(async () => {
  moves = await import('../src/film/moves');
  const timeline = await import('../src/film/timeline');
  const byCue = new Map<string, import('../src/film/moves').FilmMove>();
  for (let frame = 0; frame < timeline.FILM_FRAMES; frame += 1) {
    const one = moves.moveAt(frame);
    if (one && !byCue.has(one.cue)) byCue.set(one.cue, one);
  }
  seen = [...byCue.values()];
});

describe('the size steps of the film, handed as fitted moves', () => {
  it('every size step says fit and no other move does', () => {
    const steps = seen.filter((one) => one.what === 'size');
    // The last is the film's last move (D1815): on the last kick the pane widens from iPhone size to the whole frame.
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was five, with
    // `sizes:phone` and `sizes:ipad` first. The product-first order has no widening in bar 16: Now is held at one size
    // and the drop is a cut. The three size steps that are left are each named, and the rule below is as it was.
    expect(steps.map((one) => one.cue)).toEqual(['closeups:desktop', 'closeups:ipad', 'return:hand']);
    for (const one of seen) expect(one.fit, one.cue).toBe(one.what === 'size');
  });

  it('fitted, the app makes each step in the beats the film writes, so the film paces none of them', () => {
    for (const one of seen.filter((move) => move.fit)) {
      const fitted = motion.moveBetween(shown(one.from), shown(one.to), one.lengthBeats!, false, true)!;
      expect(fitted.lengthBeats, one.cue).toBe(one.lengthBeats);
      // The start the film hands is its own cue: nothing is run faster than the app makes it.
      expect(moves.pacedStart(one.startedAtBars, one.lengthBeats!, one.startedAtBars + 0.3, fitted.lengthBeats), one.cue).toBe(one.startedAtBars);
    }
  });

  it('not fitted, the steps with the ring would run 6 beats in the cue\'s 2 (what the first form paced)', () => {
    const long = seen.filter((move) => move.fit).filter((one) => motion.moveBetween(shown(one.from), shown(one.to), one.lengthBeats!)!.lengthBeats > one.lengthBeats!);
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was three, with
    // `sizes:ipad` first; that step is not in the product-first order.
    expect(long.map((one) => one.cue)).toEqual(['closeups:desktop', 'return:hand']);
  });
});
