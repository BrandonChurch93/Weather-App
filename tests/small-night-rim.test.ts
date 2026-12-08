// THE CRESCENT BEHIND A CLOUD AND THE CLOUD'S SLIDING LIGHT BY NIGHT (the lead's rulings of Dec 8, 2026, 1:11 PM MT on
// the lab sheets of 12:55 PM MT). Held here, on numbers:
// 1 the showers' crescent (I15's moon and I19's, at either place) wears the list's lit rim with a wider, warm line of its
//   own row (settings: RIM_LIGHT.behind) at every hour; the night moon alone (I06) keeps the list's line and no tint;
// 2 the light that slides across a cloud once a loop (MOTION 4.4) stands by night at the share NIGHT_CLOUD.night names,
//   by NIGHT_LINE's ramp: exactly whole from the horizon up and where no height of the sun is handed, never nought.
import { describe, expect, it } from 'vitest';
import { piecesOf, type Moment } from '../src/world/small';
import { NIGHT_CLOUD, NIGHT_LINE, RIM_LIGHT } from '../src/world/small/settings';

const SPAN = 0.02;
const moonOf = (code: string, where: 'box' | 'ring') => piecesOf(code, SPAN, where === 'ring' ? 'medium' : 'small', where === 'ring' ? 96 : 30, where)!.find((piece) => piece.key.startsWith('moon'))!; // the night moon's key carries its size

describe('the small things: the crescent behind a cloud and the cloud\'s light by night', () => {
  it('gives the showers\' crescent a wider, warm line of its own row, and leaves the night moon the list\'s', () => {
    const { rimThin, tint } = RIM_LIGHT.behind;
    expect(rimThin).toBeLessThan(RIM_LIGHT.list.rimThin);
    expect([tint[0] > tint[1], tint[1] > tint[2], tint[2] > 0]).toEqual([true, true, true]);
    for (const code of ['I15', 'I19']) for (const where of ['box', 'ring'] as const) {
      const dress = moonOf(code, where).dress;
      expect([dress.rimThin, dress.rimTint, dress.rim], `${code} ${where}`).toEqual([rimThin, tint, RIM_LIGHT.list.rim]);
    }
    const alone = moonOf('I06', 'box').dress;
    expect([alone.rimThin, alone.rimTint]).toEqual([RIM_LIGHT.list.rimThin, undefined]);
  });
  it('holds the cloud\'s sliding light at its named share by night, by the night\'s ramp, and whole by day', () => {
    expect(NIGHT_CLOUD.night).toBeGreaterThan(0); // nought is refused: the light of MOTION 4.4 still slides
    expect(NIGHT_CLOUD.night).toBeLessThan(1);
    const amount = (sunDeg?: number): number => piecesOf('I09', SPAN, 'medium', 96, 'ring')!.find((piece) => piece.key === 'cloud')!.lights!({ loop: 0.3, px: 96, windMph: 0, sunDeg } as Moment)[0].amount;
    const whole = amount();
    expect(whole).toBeGreaterThan(0);
    expect([0, 0.01, 30].map(amount)).toEqual([whole, whole, whole]);
    for (const sunDeg of [NIGHT_LINE.fullDeg, -20, -90]) expect(amount(sunDeg), `${sunDeg}`).toBeCloseTo(whole * NIGHT_CLOUD.night, 12);
    expect(amount(NIGHT_LINE.fullDeg / 2)).toBeCloseTo(whole * (1 + (NIGHT_CLOUD.night - 1) / 2), 12);
  });
});
