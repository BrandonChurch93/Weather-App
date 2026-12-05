// The drops in flight: a draw takes only the runs of the slot list that hold a drop the frame can show, and never
// leaves out a run that holds one.
import { describe, expect, it } from 'vitest';
import { flightParts, partInFlight } from '../src/world/weather/flight';
import { stream } from '../src/world/shared/seed';

const count = 4096, parts = 64;
const rnd = stream(7, 'rain.flight.test');
const births = Array.from({ length: count }, (_, i) => Math.fround((i + rnd()) / count));
const runs = flightParts(births, parts);
const age = (loop: number, birth: number) => (((loop - birth) % 1) + 1) % 1;

describe('the drops in flight', () => {
  it('cuts the list into runs that hold every slot once, each with its least and greatest birth', () => {
    expect(runs).toHaveLength(parts);
    expect(runs[0].from).toBe(0);
    expect(runs[runs.length - 1].to).toBe(count);
    for (let n = 1; n < runs.length; n++) expect(runs[n].from).toBe(runs[n - 1].to);
    let outside = 0;
    for (const run of runs) for (let i = run.from; i < run.to; i++) if (births[i] < run.first || births[i] > run.last) outside++;
    expect(outside).toBe(0);
    expect(flightParts(births.slice(0, 3), parts)).toHaveLength(3); // no empty runs
  });

  it('never leaves out a run that holds a drop of the asked age, at any phase of the loop and round its end', () => {
    let lost = 0;
    for (const [from, to] of [[0, 0.13], [0.11, 0.16], [0.9, 0.99]] as const) {
      for (let step = 0; step < 480; step++) {
        const loop = step / 480;
        for (const run of runs) {
          if (partInFlight(run, loop, from, to)) continue;
          for (let i = run.from; i < run.to; i++) { const a = age(loop, births[i]); if (a >= from && a <= to) lost++; }
        }
      }
    }
    expect(lost).toBe(0);
  });

  it('takes about the asked share of the list and no more than a run at each end', () => {
    for (let step = 0; step < 480; step++) {
      const shown = runs.filter((run) => partInFlight(run, step / 480, 0, 0.13)).length;
      expect(shown).toBeGreaterThanOrEqual(Math.floor(0.13 * parts));
      expect(shown).toBeLessThanOrEqual(Math.ceil(0.13 * parts) + 2);
    }
  });

  it('takes every run when the asked ages span the loop', () => {
    expect(runs.every((run) => partInFlight(run, 0.37, 0, 1))).toBe(true);
  });
});
