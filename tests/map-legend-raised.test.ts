// THE MAP ON A PHONE AT A RAISED TEXT SIZE: THE LEGEND STAYS UNDER THE HEADLINE BLOCK (kit/spec/SCREENS.md 4 and 8, R44).
// FOUND Dec 14, 2026 by the frame seat on a live window 393 x 852 at the text size 1.3, a tornado warning up: the
// legend's bar ran through the second row of the line under the headline. The legend went down by the line's further
// rows alone, counted at the text size 1. Held here: the rows are counted at the text size in hand, and the legend goes
// down by what the stamp's row, the headline's rows and the line's rows grow by. At the text size 1 nothing changes.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { frameLayout } from '../src/ui/layout/layout';
import { balancedLines, chipRoom, linesIn, mapBlockPlaces, MAP_LINE_PITCH } from '../src/ui/screens/group3/chipRoom';
import { MAP_PLACES } from '../src/ui/screens/group3/mapPlaces';
import { TYPE_ROLES } from '../src/ui/type/roles';
import { TEXT_SIZE_FACTOR, TEXT_SIZE_VARIABLE } from '../src/ui/type/settings';

const phone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
const at = MAP_PLACES.iphone;
const HEADLINE = 'Storms over Denver.';
const LINE = 'Moving east at 20 mph. Tornado until 5:45 PM MDT.';
const SIZES = [1.05, 1.1, 1.15, 1.2, 1.25, TEXT_SIZE_FACTOR.max];
const [label, line, headRow] = [TYPE_ROLES.label.size.iphone, TYPE_ROLES.line.size.iphone, TYPE_ROLES.headline.lineHeight!.iphone];
const headRows = (headline: string): number => balancedLines(headline, TYPE_ROLES.headline.size.iphone, 600, at.headline.measure!).length;
const lineRows = (words: string, f: number, measure = at.headline.width!): number => linesIn(words, line * f, 500, measure);
/** The foot of the block's last row as the page lays it at the text size f, reference px under the frame's top. */
const footOf = (headline: string, words: string, f: number): number =>
  at.headline.top + at.headline.stamp + label * f + (at.headline.headline - at.headline.stamp - label) + headRows(headline) * headRow * f + (at.headline.afterHeadline! - (line * (MAP_LINE_PITCH - 1)) / 2) + lineRows(words, f) * line * MAP_LINE_PITCH * f;

describe('the Map on a phone: the legend stays under the headline block at every text size', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('at the text size 1 the legend stands where it stood, with the headline handed or not', () => {
    expect(mapBlockPlaces(phone, { headline: HEADLINE, line: LINE }, 1).legend.y).toBe(mapBlockPlaces(phone, { line: LINE }, 1).legend.y);
    expect(mapBlockPlaces(phone, { headline: HEADLINE, line: LINE }).legend.y).toBe(at.legend.top + (lineRows(LINE, 1) - 1) * line * MAP_LINE_PITCH);
    expect(mapBlockPlaces(phone, { headline: HEADLINE }, 1).legend.y).toBe(at.legend.top);
  });

  it('where it was found: at 1.3 the line takes two rows and the legend stands under the second, as far under as at 1', () => {
    expect(headRows(HEADLINE)).toBe(2);
    expect(lineRows(LINE, 1)).toBe(1);
    expect(lineRows(LINE, TEXT_SIZE_FACTOR.max)).toBe(2);
    const under = (f: number): number => mapBlockPlaces(phone, { headline: HEADLINE, line: LINE }, f).legend.y - footOf(HEADLINE, LINE, f);
    expect(under(1)).toBeGreaterThan(0);
    expect(at.legend.top - footOf(HEADLINE, LINE, TEXT_SIZE_FACTOR.max), 'at its old place the legend stood over the line\'s foot').toBeLessThan(0);
    for (const f of SIZES) expect(under(f), String(f)).toBeCloseTo(under(1), 6);
  });

  it('on every phone width and at every text size the legend goes down by the block\'s growth, and never up as the type grows', () => {
    for (const W of [320, 360, 375, 393, 430]) {
      const frame = frameLayout(W, 780, { top: 47, right: 0, bottom: 0, left: 0 });
      const measure = Math.min(at.headline.width!, frame.area.width / frame.s - 2 * at.headline.left);
      const plain = mapBlockPlaces(frame, { headline: HEADLINE, line: LINE }, 1).legend.y;
      let before = plain;
      for (const f of SIZES) {
        const y = mapBlockPlaces(frame, { headline: HEADLINE, line: LINE }, f).legend.y;
        expect(y - plain, `${W} at ${f}`).toBeCloseTo((f - 1) * (label + headRows(HEADLINE) * headRow) + (lineRows(LINE, f, measure) * f - lineRows(LINE, 1, measure)) * line * MAP_LINE_PITCH, 6);
        expect(y, `${W} at ${f}`).toBeGreaterThanOrEqual(before);
        before = y;
      }
    }
  });

  it('with no line under the headline the legend keeps its place, and Desktop, iPad and Short never move it', () => {
    expect(mapBlockPlaces(phone, { headline: HEADLINE }, TEXT_SIZE_FACTOR.max).legend.y).toBe(at.legend.top);
    for (const [W, H] of [[1408, 792], [1194, 834], [667, 375]] as const) {
      const frame = frameLayout(W, H);
      expect(mapBlockPlaces(frame, { headline: HEADLINE, line: LINE }, TEXT_SIZE_FACTOR.max).legend.y).toBe(mapBlockPlaces(frame, { headline: HEADLINE, line: LINE }, 1).legend.y);
    }
  });

  it('the chips keep clear of the grown block down to the legend, and at 1 of the box they kept clear of before', () => {
    const words = { title: 'Mountain West', headline: HEADLINE, line: LINE };
    const plain = chipRoom(phone, words).keepOut;
    vi.stubGlobal('document', { documentElement: { style: { getPropertyValue: (name: string) => (name === TEXT_SIZE_VARIABLE ? String(TEXT_SIZE_FACTOR.max) : '') } } });
    const raised = chipRoom(phone, words).keepOut;
    vi.unstubAllGlobals();
    const [legendWas, blockWas, legend, block] = [plain[2]!, plain[3]!, raised[2]!, raised[3]!];
    expect(legend.y).toBeGreaterThan(legendWas.y);
    expect(block.y).toBe(blockWas.y);
    expect(block.y + block.height).toBeCloseTo(legend.y, 6);
    expect(block.y + block.height).toBeGreaterThan(blockWas.y + blockWas.height);
  });
});
