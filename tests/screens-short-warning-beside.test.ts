// LAB (the lead's D1353, 4; Dec 13, 2026). R12 with R44 on a phone held on its side: under the hours row the warning's
// label line crossed the kind's glass icon (SEEN at 560 x 320 and 667 x 375 at f 1.3 under Hurricane and Tornado). At a
// raised text size its first seat is beside the condition word, left of the hours' boxes, where the icon never stands.
import { describe, expect, it } from 'vitest';
import { labelWide, roleSize } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import { WARNING_BOX } from '../src/ui/screens/now/desktop';
import { SHORT_ROWS, SHORT_WARNING_BESIDE, shortConditionWide, shortWarningAt } from '../src/ui/screens/now/small';
import { capitalsHigh } from '../src/ui/type/font';

const SIZES: [number, number][] = [[560, 320], [640, 360], [667, 375], [852, 393], [932, 430]];
const PAIRS: [string, string][] = [['Hurricane', 'Hurricane Warning'], ['Tornado', 'Tornado Warning']];
/** The left edge of the hours' boxes on Short (small.tsx: the margin, the 300 px column and 20 px). */
const hoursFrom = (frame: ReturnType<typeof frameLayout>): number => frame.margin + 320 * frame.s;

describe('LAB: the warning label line on a phone on its side stands beside the condition word at a raised text size', () => {
  it('at f 1 nothing changes: the line begins under the feels line, the condition word given or not', () => {
    for (const [w, h] of SIZES) for (const [condition, event] of PAIRS) {
      const frame = frameLayout(w, h);
      expect(shortWarningAt(frame, event, 1, condition), `${w}x${h}`).toEqual(shortWarningAt(frame, event, 1));
    }
  });

  it('the condition word\'s width is the page\'s own or a little over it (MEASURED on live stills, Dec 13, 2026)', () => {
    // The measure has no kerning: "Tornado" is set 3 px tighter by its pair "To", so the measure is over the page there, the safe side.
    for (const [word, f, seen] of [['Hurricane', 1, 97.9], ['Hurricane', 1.15, 111.0], ['Hurricane', 1.3, 123.5], ['Tornado', 1.3, 103.2]] as [string, number, number][]) {
      const over = shortConditionWide(word, f) - seen;
      expect(over, `${word} f ${f}: ${shortConditionWide(word, f).toFixed(2)}`).toBeGreaterThan(-1.5);
      expect(over, `${word} f ${f}: ${shortConditionWide(word, f).toFixed(2)}`).toBeLessThan(4);
    }
  });

  it('at a raised text size it begins after the condition word and ends 8 px before the hours, so left of the room the icon stands in', () => {
    for (const [w, h] of SIZES) for (const f of [1.05, 1.15, 1.3]) for (const [condition, event] of PAIRS) {
      const frame = frameLayout(w, h);
      const s = frame.s;
      const say = `${w}x${h} f ${f} ${event}`;
      const at = shortWarningAt(frame, event, f, condition);
      expect(at.wide, say).toBeDefined();
      const held = at.held ?? f;
      expect(held, say).toBeGreaterThanOrEqual(1);
      expect(held, say).toBeLessThanOrEqual(f);
      expect(at.x, say).toBeCloseTo(frame.margin + (shortConditionWide(condition, f) + SHORT_WARNING_BESIDE.gap) * s, 6);
      expect(at.wide!, say).toBeCloseTo(WARNING_BOX.dot + 8 + labelWide(event, 'short') * held, 6);
      expect(at.x + at.wide! * s, say).toBeLessThanOrEqual(hoursFrom(frame) - 8 * s + 1e-6);
    }
  });

  it('its capitals stand on the condition word\'s baseline, over the feels line', () => {
    for (const [w, h] of SIZES) for (const f of [1.15, 1.3]) for (const [condition, event] of PAIRS) {
      const frame = frameLayout(w, h);
      const s = frame.s;
      for (const down of [0, 7, 12]) {
      const at = shortWarningAt(frame, event, f, condition, down);
      const held = at.held ?? f;
      const foot = at.y + (SHORT_WARNING_BESIDE.inkUnderTop + capitalsHigh(roleSize('label', 'short') * held)) * s;
      const baseline = frame.top + (SHORT_ROWS.hero + down + SHORT_ROWS.condition + SHORT_WARNING_BESIDE.inkUnderRow + capitalsHigh(roleSize('condition', 'short') * f)) * s;
      expect(foot, `${w}x${h} f ${f} ${event} down ${down}`).toBeCloseTo(baseline, 6);
      expect(foot, `${w}x${h} f ${f} ${event} down ${down}`).toBeLessThan(frame.top + (SHORT_ROWS.hero + down + SHORT_ROWS.feels) * s);
      }
    }
  });

  it('560 x 320 at f 1.3: HURRICANE WARNING is held under the device\'s text size and over 1.15; TORNADO WARNING stands at 1.3', () => {
    const frame = frameLayout(560, 320);
    const hurricane = shortWarningAt(frame, 'Hurricane Warning', 1.3, 'Hurricane');
    expect(hurricane.held).toBeDefined();
    expect(hurricane.held!).toBeGreaterThan(1.15);
    expect(hurricane.held!).toBeLessThan(1.3);
    expect(shortWarningAt(frame, 'Tornado Warning', 1.3, 'Tornado').held).toBeUndefined();
  });

  it('words with no room beside the condition word keep the seat under the hours row', () => {
    for (const [w, h] of SIZES) for (const f of [1.15, 1.3]) {
      const frame = frameLayout(w, h);
      expect(shortWarningAt(frame, 'Severe Thunderstorm Warning', f, 'Thunderstorm'), `${w}x${h} f ${f}`).toEqual(shortWarningAt(frame, 'Severe Thunderstorm Warning', f));
      expect(shortWarningAt(frame, 'Tornado Warning', f, ''), `${w}x${h} f ${f}`).toEqual(shortWarningAt(frame, 'Tornado Warning', f));
    }
  });
});
