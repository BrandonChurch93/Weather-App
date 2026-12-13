// R12 with R44 on a phone held on its side (the lead's D1353, 4 and D1374; Dec 13, 2026): under the hours row the warning's
// label line crossed the kind's sculpture (SEEN at 560 x 320 and 667 x 375 at f 1.3 under Hurricane and Tornado). At a
// raised text size it takes the first seat that holds it at the reader's text size: beside the condition word, clear of
// the sculpture's box; under the feels line where the frame has the room; else under the hours row. It is never set smaller.
import { describe, expect, it } from 'vitest';
import { labelWide, roleSize } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import { WARNING_BOX } from '../src/ui/screens/now/desktop';
import { SHORT_HOUR, SHORT_ROWS, SHORT_WARNING_BESIDE, SHORT_WARNING_UNDER_FEELS, shortColumnDown, shortColumnGrows, shortConditionWide, shortWarningAt } from '../src/ui/screens/now/small';
import { nowShowcaseOn } from '../src/ui/screens/shared/staged';
import { capitalsHigh } from '../src/ui/type/font';

const SIZES: [number, number][] = [[560, 320], [568, 320], [640, 360], [667, 375], [852, 393], [932, 430]];
const PAIRS: [string, string][] = [['Hurricane', 'Hurricane Warning'], ['Tornado', 'Tornado Warning']];
/** The left edge of the hours' boxes on Short (small.tsx: the margin, the 300 px column and 20 px). */
const hoursFrom = (frame: ReturnType<typeof frameLayout>): number => frame.margin + 320 * frame.s;

describe('the warning label line on a phone on its side at a raised text size: beside the condition word, under the feels line, or under the hours row', () => {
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

  it('the sculpture\'s box on a phone on its side is the stage\'s own, right of the column (560 x 320: x 382.6 to 477.4)', () => {
    const box = nowShowcaseOn(frameLayout(560, 320))!;
    expect(box.x0).toBeCloseTo(382.6, 0);
    expect(box.x1).toBeCloseTo(477.4, 0);
    for (const [w, h] of SIZES) expect(nowShowcaseOn(frameLayout(w, h))!.x0, `${w}x${h}`).toBeGreaterThan(hoursFrom(frameLayout(w, h)));
    expect(nowShowcaseOn(frameLayout(393, 852))).toBeNull();
  });

  it('at a raised text size it begins after the condition word at the reader\'s text size and ends clear of the sculpture\'s box', () => {
    for (const [w, h] of SIZES) for (const f of [1.05, 1.15, 1.3]) for (const [condition, event] of PAIRS) {
      const frame = frameLayout(w, h);
      const s = frame.s;
      const say = `${w}x${h} f ${f} ${event}`;
      const at = shortWarningAt(frame, event, f, condition);
      expect(at.beside, say).toBeDefined();
      expect(at.x, say).toBeCloseTo(frame.margin + (shortConditionWide(condition, f) + SHORT_WARNING_BESIDE.gap) * s, 6);
      // Never set smaller: the capitals grow by f itself, the dot and its gap keep their size.
      expect(at.beside!.wide, say).toBeCloseTo(WARNING_BOX.dot + 8 + labelWide(event, 'short') * f, 6);
      expect(at.beside!.lead, say).toBe(SHORT_WARNING_BESIDE.lead);
      expect(at.x + at.beside!.wide * s, say).toBeLessThanOrEqual(nowShowcaseOn(frame)!.x0 - SHORT_WARNING_BESIDE.clear * s + 1e-6);
    }
  });

  it('its capitals stand on the condition word\'s baseline, over the feels line', () => {
    for (const [w, h] of SIZES) for (const f of [1.05, 1.15, 1.3]) for (const [condition, event] of PAIRS) {
      const frame = frameLayout(w, h);
      const s = frame.s;
      for (const down of [0, 7, 12]) {
        const at = shortWarningAt(frame, event, f, condition, down);
        const foot = at.y + (SHORT_WARNING_BESIDE.inkUnderTop + capitalsHigh(roleSize('label', 'short') * f)) * s;
        const baseline = frame.top + (SHORT_ROWS.hero + down + SHORT_ROWS.condition + SHORT_WARNING_BESIDE.inkUnderRow + capitalsHigh(roleSize('condition', 'short') * f)) * s;
        expect(foot, `${w}x${h} f ${f} ${event} down ${down}`).toBeCloseTo(baseline, 6);
        expect(foot, `${w}x${h} f ${f} ${event} down ${down}`).toBeLessThan(frame.top + (SHORT_ROWS.hero + down + SHORT_ROWS.feels) * s);
        // Its 44 px target keeps 8 px from the hours' boxes over it and from the readings' boxes under it (they go down at least as far as the hero).
        const targetTop = at.y - at.beside!.lead * s;
        expect(targetTop, `${w}x${h} f ${f} ${event} down ${down}`).toBeGreaterThanOrEqual((SHORT_HOUR.y + SHORT_HOUR.height + 8) * s - 1e-6);
        expect(targetTop + WARNING_BOX.height * s, `${w}x${h} f ${f} ${event} down ${down}`).toBeLessThanOrEqual(frame.top + (SHORT_ROWS.readings + down - 8) * s + 1e-6);
      }
    }
  });

  it('words with no room beside the condition word stand under the feels line where the frame has the room for every grown line, else under the hours row', () => {
    const event = 'Severe Thunderstorm Warning';
    // The px free under the readings at text size 1 (small.tsx, `shortParts`): 10 at 560 x 320, 50 at 640 x 360, 9 at 667 x 375, 27 at 852 x 393.
    for (const [w, h, room, seat] of [[560, 320, 10, 'hours'], [640, 360, 50, 'feels'], [667, 375, 9, 'hours'], [852, 393, 27, 'feels']] as [number, number, number, string][]) {
      const frame = frameLayout(w, h);
      const s = frame.s;
      const f = 1.3;
      const down = shortColumnDown(f, room);
      const at = shortWarningAt(frame, event, f, 'Thunderstorm', down.hero, room);
      expect(at.beside, `${w}x${h}`).toBeUndefined();
      if (seat === 'hours') {
        expect(at, `${w}x${h}`).toEqual(shortWarningAt(frame, event, f));
        continue;
      }
      const grows = shortColumnGrows(f);
      expect(at.x, `${w}x${h}`).toBe(frame.margin);
      expect(at.under, `${w}x${h}`).toBeGreaterThan(0);
      expect(room, `${w}x${h}`).toBeGreaterThanOrEqual(down.readings + at.under!);
      // The readings go down by the feels line's way and the capitals' growth, in whole px.
      const capitals = capitalsHigh(roleSize('label', 'short') * f) - capitalsHigh(roleSize('label', 'short'));
      expect(down.readings + at.under!, `${w}x${h}`).toBeGreaterThanOrEqual(down.hero + grows.feels + capitals - 1e-6);
      expect(down.readings + at.under!, `${w}x${h}`).toBeLessThan(down.hero + grows.feels + capitals + 1);
      // The seat of text size 1, down by the hero's way and the feels line's growth.
      expect(at.y, `${w}x${h}`).toBeCloseTo(frame.top + (SHORT_ROWS.hero + down.hero + SHORT_ROWS.feels + grows.feels + SHORT_WARNING_UNDER_FEELS) * s, 6);
      // Its words end 8 px before the hours' boxes.
      expect(at.x + (WARNING_BOX.dot + 8 + labelWide(event, 'short') * f) * s, `${w}x${h}`).toBeLessThanOrEqual(hoursFrom(frame) - 8 * s + 1e-6);
    }
    // No condition word and no room: the seat under the hours row, as it was.
    for (const [w, h] of SIZES) for (const f of [1.15, 1.3]) {
      const frame = frameLayout(w, h);
      expect(shortWarningAt(frame, 'Tornado Warning', f, ''), `${w}x${h} f ${f}`).toEqual(shortWarningAt(frame, 'Tornado Warning', f));
    }
  });
});
