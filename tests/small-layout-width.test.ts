import { expect, it } from 'vitest';
import { titleWidth, typeWidth } from '../src/ui/type/width';

const sizes = [0, 8, 13.9, 14, 14.001, 16.25, 22, 31.999, 32, 32.01, 85];
const tracking = [undefined, -0.045, 0, 0.002, 0.12];

it('keeps tabular forecast digits at both measured weights and clamps only the title axis', () => {
  for (const px of sizes) {
    const opticalSize = Math.max(14, Math.min(32, px));
    const small = 648 + (647 - 648) * 0.6;
    const advance = small + (645 - small) * ((opticalSize - 14) / 18);
    for (const digit of '0123456789') {
      expect(typeWidth(digit, px, 500)).toBe((648 * px) / 1000);
      expect(typeWidth(digit, px, 600)).toBe((647 * px) / 1000);
      for (const em of tracking) {
        expect(titleWidth(digit, px, em)).toBe((advance / 1000 + (em ?? 0)) * px);
      }
    }
  }
});

it('assigns one fallback advance and one tracking interval per unknown code point', () => {
  const controls = Array.from({ length: 32 }, (_, i) => String.fromCharCode(i));
  const unknown = [...controls, '\x7f', '\x80', '\xa0', '±', 'ç', 'è', 'ò', '中', '\u0301',
    '\ud800', '\udfff', '\u{1d11e}', '\u{10020}', '\u{1007e}', '\u{10ffff}'];
  for (const text of ['', ...unknown, unknown.join(''), '中\u0301\u{1d11e}']) {
    const count = Array.from(text).length;
    for (const px of sizes) {
      for (const weight of [500, 600] as const) {
        expect(typeWidth(text, px, weight)).toBe((580 * count * px) / 1000);
      }
      for (const em of tracking) {
        expect(titleWidth(text, px, em)).toBe((580 * count / 1000 + count * (em ?? 0)) * px);
      }
    }
  }
});

// Original font advances, in thousandths of an em: 500, 600, title at 32 px.
// Keep these independent of the packed lookup and its character order.
const forecastAdvances = [
  [' ', 267, 252, 231],
  ['~', 667, 673, 642],
  ['°', 457, 458, 430],
  ['’', 277, 294, 209],
  ['é', 587, 591, 550],
  ['ñ', 602, 612, 567],
  ...Array.from('0123456789', digit => [digit, 648, 647, 645] as const),
  ['Meridian 32°F', 6788, 6836, 6437],
  ['Feels like -8°', 6305, 6339, 5904],
  ['San José', 4388, 4417, 4134],
  ['Peña’s Peak', 5838, 5896, 5454],
  ['WIND 12 mph', 6691, 6712, 6401],
  ['Rain 70%', 4626, 4650, 4388],
] as const;

it('preserves the original glyph and forecast advances at both body weights', () => {
  for (const [text, medium, semibold] of forecastAdvances) {
    for (const px of [13, 17.5, 32]) {
      expect(typeWidth(text, px, 500)).toBeCloseTo(medium / 1000 * px, 10);
      expect(typeWidth(text, px, 600)).toBeCloseTo(semibold / 1000 * px, 10);
    }
  }
});

it('preserves optical interpolation and tracking for forecast titles', () => {
  for (const [text, medium, semibold, title32] of forecastAdvances) {
    const body = medium * 0.4 + semibold * 0.6;
    for (const px of [11, 14, 18.5, 23, 32, 48]) {
      const mix = (Math.min(32, Math.max(14, px)) - 14) / 18;
      const units = body + (title32 - body) * mix;
      for (const tracking of [-0.025, 0, 0.04]) {
        const expected = (units / 1000 + Array.from(text).length * tracking) * px;
        expect(titleWidth(text, px, tracking)).toBeCloseTo(expected, 10);
      }
    }
  }
});
