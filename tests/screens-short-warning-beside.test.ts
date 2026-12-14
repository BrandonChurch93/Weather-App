// R12 with R44 on a phone held on its side (the lead's D1353, 4, D1374 and D1426; Dec 13, 2026): under the hours row the
// warning's label line crossed the kind's sculpture (SEEN at 560 x 320 and 667 x 375 at f 1.3 under Hurricane and Tornado).
// RESTATED (D1426): the 300 px column holds and no word stands twice on one line. At a raised text size the line takes
// the first seat that holds it at the reader's text size: under the feels line where the frame has the room; else, where
// the event names the condition, alone in the condition word's place (the word unpainted); else after the word where
// that ends inside the column; else under the hours row. It is never set smaller.
import { describe, expect, it } from 'vitest';
import { labelWide, roleSize } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import { WARNING_BOX } from '../src/ui/screens/now/desktop';
import { eventNamesCondition, SHORT_HOUR, SHORT_ROWS, SHORT_WARNING_BESIDE, SHORT_WARNING_UNDER_FEELS, shortColumnDown, shortColumnGrows, shortConditionWide, shortRoomUnder, shortWarningAt } from '../src/ui/screens/now/small';
import { capitalsHigh } from '../src/ui/type/font';

const SIZES: [number, number][] = [[560, 320], [568, 320], [640, 360], [667, 375], [852, 393], [932, 430]];
/** The condition word and the event that names it. */
const NAMED: [string, string][] = [['Hurricane', 'Hurricane Warning'], ['Tornado', 'Tornado Warning'], ['Thunderstorms', 'Severe Thunderstorm Warning']];
const COLUMN = 300;
const wideOf = (event: string, f: number): number => WARNING_BOX.dot + 8 + labelWide(event, 'short') * f;
/** Has the frame the room under the readings for the lines over them at their full growth? */
const roomy = (w: number, h: number, f: number): boolean => { const grows = shortColumnGrows(f); return shortRoomUnder(frameLayout(w, h)) >= grows.date + grows.feels + 1; };
const seatOf = (w: number, h: number, event: string, f: number, condition: string) => {
  const frame = frameLayout(w, h);
  const room = shortRoomUnder(frame);
  const down = shortColumnDown(f, room);
  return { frame, room, down, at: shortWarningAt(frame, event, f, condition, down.hero, room) };
};

describe('the warning label line on a phone on its side at a raised text size: under the feels line, in the condition word\'s place, after the word, or under the hours row', () => {
  it('at f 1 nothing changes: the line begins under the feels line, the condition word given or not', () => {
    for (const [w, h] of SIZES) for (const [condition, event] of NAMED) {
      const frame = frameLayout(w, h);
      expect(shortWarningAt(frame, event, 1, condition, 0, shortRoomUnder(frame)), `${w}x${h}`).toEqual(shortWarningAt(frame, event, 1));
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

  it('an event names the condition without case and without a plural s, as whole words', () => {
    for (const [condition, event] of NAMED) expect(eventNamesCondition(event, condition), event).toBe(true);
    expect(eventNamesCondition('HURRICANE WARNING', 'hurricane')).toBe(true);
    expect(eventNamesCondition('Severe Thunderstorms Warning', 'Thunderstorm')).toBe(true);
    expect(eventNamesCondition('Red Flag Warning', 'Sunny')).toBe(false);
    expect(eventNamesCondition('Severe Thunderstorm Warning', 'Rainbow')).toBe(false);
    // A whole word: "Rain" is not named by "Rainbow", nor "Ice" by "Notice".
    expect(eventNamesCondition('Rainbow Watch', 'Rain')).toBe(false);
    expect(eventNamesCondition('Public Notice', 'Ice')).toBe(false);
    expect(eventNamesCondition(undefined, 'Tornado')).toBe(false);
    expect(eventNamesCondition('Tornado Warning', '')).toBe(false);
  });

  it('the px free under the readings at text size 1: 10 at 560 x 320, 50 at 640 x 360, 9 at 667 x 375, 27 at 852 x 393', () => {
    for (const [w, h, room] of [[560, 320, 10], [640, 360, 50], [667, 375, 9], [852, 393, 27]] as [number, number, number][]) expect(Math.floor(shortRoomUnder(frameLayout(w, h)) + 1e-6), `${w}x${h}`).toBe(room);
  });

  it('first under the feels line, R12\'s own seat, wherever the frame has the room for every grown line', () => {
    let met = 0;
    for (const [w, h] of SIZES) for (const f of [1.05, 1.15, 1.3]) for (const [condition, event] of NAMED) {
      if (!roomy(w, h, f)) continue;
      met += 1;
      const { frame, room, down, at } = seatOf(w, h, event, f, condition);
      const s = frame.s;
      const say = `${w}x${h} f ${f} ${event}`;
      const grows = shortColumnGrows(f);
      expect(at.beside, say).toBeUndefined();
      expect(at.alone, say).toBeUndefined();
      expect(at.x, say).toBe(frame.margin);
      expect(at.under, say).toBeGreaterThanOrEqual(0);
      expect(room, say).toBeGreaterThanOrEqual(down.readings + at.under!);
      // The readings go down by the feels line's way and the capitals' growth, in whole px.
      const capitals = capitalsHigh(roleSize('label', 'short') * f) - capitalsHigh(roleSize('label', 'short'));
      expect(down.readings + at.under!, say).toBeGreaterThanOrEqual(down.hero + grows.feels + capitals - 1e-6);
      expect(down.readings + at.under!, say).toBeLessThan(down.hero + grows.feels + capitals + 1);
      // The seat of text size 1, down by the hero's way and the feels line's growth.
      expect(at.y, say).toBeCloseTo(frame.top + (SHORT_ROWS.hero + down.hero + SHORT_ROWS.feels + grows.feels + SHORT_WARNING_UNDER_FEELS) * s, 6);
      // Its words end inside the 300 px column.
      expect(wideOf(event, f), say).toBeLessThanOrEqual(COLUMN);
    }
    // 640 x 360, 852 x 393 and 932 x 430 at every text size; the lower frames at 1.05.
    expect(met).toBeGreaterThanOrEqual(27);
    for (const f of [1.15, 1.3]) for (const [w, h] of [[640, 360], [852, 393]] as [number, number][]) expect(roomy(w, h, f), `${w}x${h} f ${f}`).toBe(true);
  });

  it('no room there and the event names the condition: the line alone in the word\'s place, at the reader\'s text size, inside the column', () => {
    let met = 0;
    for (const [w, h] of [[560, 320], [568, 320], [667, 375]] as [number, number][]) for (const f of [1.15, 1.3]) for (const [condition, event] of NAMED) {
      expect(roomy(w, h, f), `${w}x${h} f ${f}`).toBe(false);
      met += 1;
      const { frame, at } = seatOf(w, h, event, f, condition);
      const say = `${w}x${h} f ${f} ${event}`;
      expect(at.alone, say).toBe(true);
      expect(at.x, say).toBe(frame.margin);
      // Never set smaller: the capitals grow by f itself, the dot and its gap keep their size.
      expect(at.beside!.wide, say).toBeCloseTo(wideOf(event, f), 6);
      expect(at.beside!.lead, say).toBe(SHORT_WARNING_BESIDE.lead);
      expect(at.beside!.wide, say).toBeLessThanOrEqual(COLUMN);
    }
    expect(met).toBe(18);
  });

  it('on the condition\'s line its capitals stand on the word\'s baseline, over the feels line, its target 8 px from the hours and the readings', () => {
    for (const [w, h] of [[560, 320], [568, 320], [667, 375]] as [number, number][]) for (const f of [1.15, 1.3]) for (const [condition, event] of [...NAMED, ['Sunny', 'Red Flag Warning']] as [string, string][]) {
      const { frame, down, at } = seatOf(w, h, event, f, condition);
      const s = frame.s;
      const say = `${w}x${h} f ${f} ${event}`;
      expect(at.beside, say).toBeDefined();
      const foot = at.y + (SHORT_WARNING_BESIDE.inkUnderTop + capitalsHigh(roleSize('label', 'short') * f)) * s;
      const baseline = frame.top + (SHORT_ROWS.hero + down.hero + SHORT_ROWS.condition + SHORT_WARNING_BESIDE.inkUnderRow + capitalsHigh(roleSize('condition', 'short') * f)) * s;
      expect(foot, say).toBeCloseTo(baseline, 6);
      expect(foot, say).toBeLessThan(frame.top + (SHORT_ROWS.hero + down.hero + SHORT_ROWS.feels) * s);
      // Its 44 px target keeps 8 px from the hours' boxes over it and from the readings' boxes under it.
      const targetTop = at.y - at.beside!.lead * s;
      expect(targetTop, say).toBeGreaterThanOrEqual((SHORT_HOUR.y + SHORT_HOUR.height + 8) * s - 1e-6);
      expect(targetTop + WARNING_BOX.height * s, say).toBeLessThanOrEqual(frame.top + (SHORT_ROWS.readings + down.readings - 8) * s + 1e-6);
    }
  });

  it('an event that does not name the condition stands after the word only where it ends inside the column, else under the hours row', () => {
    for (const [w, h] of [[560, 320], [568, 320], [667, 375]] as [number, number][]) for (const f of [1.15, 1.3]) {
      const say = `${w}x${h} f ${f}`;
      // A short word and a short event: word, gap, dot and capitals inside 300 px.
      const short = seatOf(w, h, 'Red Flag Warning', f, 'Sunny');
      expect(shortConditionWide('Sunny', f) + SHORT_WARNING_BESIDE.gap + wideOf('Red Flag Warning', f), say).toBeLessThanOrEqual(COLUMN);
      expect(short.at.alone, say).toBeUndefined();
      expect(short.at.beside!.wide, say).toBeCloseTo(wideOf('Red Flag Warning', f), 6);
      expect(short.at.x, say).toBeCloseTo(short.frame.margin + (shortConditionWide('Sunny', f) + SHORT_WARNING_BESIDE.gap) * short.frame.s, 6);
      expect(short.at.x + short.at.beside!.wide * short.frame.s, say).toBeLessThanOrEqual(short.frame.margin + COLUMN * short.frame.s + 1e-6);
      // A long event after a word it does not name: past the column, so the old seat under the hours row.
      const long = seatOf(w, h, 'Severe Thunderstorm Warning', f, 'Rainbow');
      expect(long.at, say).toEqual(shortWarningAt(long.frame, 'Severe Thunderstorm Warning', f));
    }
  });

  it('never one word twice on a line, never past the column: over every pair, size and text size', () => {
    const pairs: [string, string][] = [...NAMED, ['Sunny', 'Red Flag Warning'], ['Rainbow', 'Severe Thunderstorm Warning'], ['Rain', 'Flash Flood Warning'], ['Snow', 'Winter Storm Warning'], ['Tornado', 'Particularly Dangerous Situation Tornado Warning']];
    for (const [w, h] of SIZES) for (const f of [1.05, 1.15, 1.3]) for (const [condition, event] of pairs) {
      const { frame, at } = seatOf(w, h, event, f, condition);
      const say = `${w}x${h} f ${f} ${condition} / ${event}`;
      if (at.beside && !at.alone) expect(eventNamesCondition(event, condition), say).toBe(false);
      if (at.beside || at.under !== undefined) expect(at.x + wideOf(event, f) * frame.s, say).toBeLessThanOrEqual(frame.margin + COLUMN * frame.s + 1e-6);
      // A line wider than the column keeps the old seat, room or not.
      if (wideOf(event, f) > COLUMN) expect(at, say).toEqual(shortWarningAt(frame, event, f));
    }
  });

  it('a place with no condition word and no room under the feels line: the line on the condition\'s line from the margin; no word given: under the hours row, as it was', () => {
    for (const [w, h] of SIZES) for (const f of [1.15, 1.3]) {
      const frame = frameLayout(w, h);
      const say = `${w}x${h} f ${f}`;
      const at = shortWarningAt(frame, 'Tornado Warning', f, '');
      expect(at.x, say).toBe(frame.margin);
      expect(at.alone, say).toBeUndefined();
      expect(at.beside!.wide, say).toBeCloseTo(wideOf('Tornado Warning', f), 6);
      expect(shortWarningAt(frame, 'Tornado Warning', f).beside, say).toBeUndefined();
      expect(shortWarningAt(frame, 'Tornado Warning', f).under, say).toBeUndefined();
    }
  });
});
