// The gust's spray on the hurricane's sea (kit/spec/MOTION.md 3.20, Events: "`gust`, bands x 1.3 and a sheet of spray
// crosses the water, 3 beats, 4 per schedule"; Reduced motion: "no `gust`"; the film's `closeups:tear`). A first form
// (order 278, Dec 12, 2026): on main nothing drew it and no row held it. The sheet's place is the event's share alone,
// so a frame drawn alone is the frame the page shows: nothing is kept between frames.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldEvent } from '../src/core/frame';
import { KIND_EVENT_LINES } from '../src/motion/eventLines';
import { registerVapourParts } from '../src/world/vapour/parts';
import { TYPE_PX_AT, VAPOUR_FRAG } from '../src/world/glass/vapour';
import { BANDS, GUST, SPRAY, sprayAt, sprayFar } from '../src/world/vapour/sheet';

const NAME = 'hurricane-spray', text = readFileSync('src/world/vapour/sheet.ts', 'utf8');
const event = (share: number, more: Partial<WorldEvent> = {}): WorldEvent => ({ name: 'gust', share, startBars: 4.5, strength: 1, by: 'schedule', fade: false, ...more } as WorldEvent);
const at = (share: number, more: Partial<WorldEvent> = {}) => sprayAt({ reducedMotion: false, events: [event(share, more)] }, 1, SPRAY.long);

describe('the gust\'s spray on the hurricane\'s sea', () => {
  it('is asked for by the gust the page of Hurricane schedules, under the spirals the bands lie on', () => {
    expect(KIND_EVENT_LINES.hurricane!.some((line) => line.name === GUST.name)).toBe(true);
    expect(SPRAY.of).toBe(BANDS.of);
  });

  it('draws nothing with no gust, with one that waits, with another event, and under reduced motion', () => {
    expect(sprayAt({ reducedMotion: false }, 1, SPRAY.long)).toEqual([]);
    expect(at(0.5, { waiting: true })).toEqual([]);
    expect(at(0.5, { name: 'lull' })).toEqual([]);
    expect(sprayAt({ reducedMotion: true, events: [event(0.5)] }, 1, SPRAY.long)).toEqual([]);
  });

  it('draws no sheet for a gust that began before the motion did, so none stands whole on the first frame, and draws one that began at it', () => {
    // Capture's first frame of Hurricane (MEASURED Dec 12, 2026): the schedule's gust that began at bar -0.5 is two thirds through.
    expect(at(0.667, { startBars: -0.5 })).toEqual([]);
    expect(at(0.999, { startBars: -0.001 })).toEqual([]);
    expect(at(0.2, { startBars: SPRAY.fromBars }).length).toBe(1);
    expect(at(0.2, { startBars: 1.5 }).length).toBe(1);
    expect(SPRAY.fromBars).toBe(0);
  });

  it('is wholly past the frame\'s left edge at a gust\'s start and past its right at its end, with no cover at either', () => {
    const [[first, begins]] = at(0) as [[number, number, number]], [[last, ends]] = at(1) as [[number, number, number]];
    expect(first + SPRAY.long / 2).toBeCloseTo(-0.5, 9); expect(last - SPRAY.long / 2).toBeCloseTo(0.5, 9);
    expect(begins).toBe(0); expect(ends).toBe(0);
    const [[middle, whole]] = at(0.5) as [[number, number, number]];
    expect(middle).toBeCloseTo(0, 9); expect(whole).toBe(1);
  });

  it('holds every rag inside the sheet\'s length, so none is in the frame at a gust\'s two ends', () => {
    for (const [along, under, long, tall, , share] of SPRAY.rags) {
      expect(Math.abs(along) + long / 2).toBeLessThanOrEqual(SPRAY.long / 2 + 1e-9);
      expect(under).toBeGreaterThan(0); expect(tall).toBeGreaterThan(0); expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1);
    }
  });

  it('crosses with no step: two shares a hundredth apart are a hundredth of its whole way apart, always to the right', () => {
    let last = at(0)[0]![0];
    for (let i = 1; i <= 100; i++) {
      const now = at(i / 100)[0]![0];
      expect(now - last).toBeCloseTo((1 + SPRAY.long) / 100, 9);
      last = now;
    }
  });

  it('gives a gust one seed for its whole length, and two gusts that run together a sheet each with seeds of their own', () => {
    expect(at(0.2)[0]![2]).toBe(at(0.9)[0]![2]);
    const both = sprayAt({ reducedMotion: false, events: [event(0.3), event(0.8, { startBars: 5.75 })] }, 1, SPRAY.long);
    expect(both).toHaveLength(2); expect(both[0]![2]).not.toBe(both[1]![2]);
  });

  it('draws a rag at least at every level and no more than it has, fewer at the lower levels', () => {
    const { final, high, medium, low } = SPRAY.per;
    expect(low).toBeGreaterThanOrEqual(1); expect(medium).toBeGreaterThanOrEqual(low); expect(high).toBeGreaterThanOrEqual(medium); expect(final).toBe(high);
    expect(final).toBeLessThanOrEqual(SPRAY.rags.length);
  });

  it('is a part of the vapour\'s by its own name, drawn by the sheet\'s one text, with a row that says so', () => {
    const said: { name: string; without: unknown }[] = [];
    registerVapourParts((name, _factory, without) => { said.push({ name, without }); });
    expect(said.filter((one) => one.name === NAME)).toHaveLength(1);
    expect(typeof said.find((one) => one.name === NAME)!.without).toBe('function');
    const drawer = text.slice(text.indexOf('export const createSpraySheetDrawer'));
    // Restated Dec 12, 2026 (order 278, row 487). Old: the drawer's text ended '}, true);'. New: it names the most rags of its one draw.
    expect(drawer.slice(0, drawer.indexOf('\n}, true, Y.rags.length);'))).toContain('sheetDrawer(context, Y.passes');
    expect(text.split('new ShaderMaterial(').length - 1).toBe(1); // one material's text for every sheet: no new shader text
    const row = (JSON.parse(readFileSync('parts/PARTS.json', 'utf8')) as { parts: { name: string; state: string; file: string }[] }).parts.find((one) => one.name === NAME);
    expect(row).toMatchObject({ state: 'built', file: 'src/world/vapour/sheet.ts' });
  });

  it('gives up its cover where type stands, by the blocks the shade is handed and with no depth in it, and no other sheet does', () => {
    // MEASURED Dec 12, 2026 on the head before this one, Desktop Now with a gust's band on the readings: "Falling" 1.61 to 1.
    expect(SPRAY.under).toBe(1);
    expect(text).toContain('if(uUnder > 0.0) gl_FragColor.a *= 1.0 - uUnder * softShadeStands(${TYPE_PX_AT});');
    expect(text).toContain('${SHADE_GLSL}');
    const drawer = text.slice(text.indexOf('export const createSpraySheetDrawer'));
    const own = drawer.slice(0, drawer.indexOf('\n}, true, Y.rags.length);') + 10); // restated Dec 12, 2026 (row 487; old: '}, true);')
    expect(own).toContain('u.uUnder!.value = Y.under;'); expect(own).toContain('u.uUnder!.value = 0;');
    expect(text.split('uUnder!.value').length - 1).toBe(2); // the spray's two lines alone: every other row draws with 0
    expect(text).toContain('uUnder: { value: 0 }');
    expect(text).toContain("if (name.startsWith('uSoftShade')) u[name] = frame[name]!;"); // the frame's own holders, read and never written
  });

  // ROW 487 (order 278, Dec 12, 2026, the lead's D785 and D816): the band stood cut short in mid-sea, a flat bar, nearly
  // absent on iPhone. A step, the look not passed: short rags at their own rows and lifts, one draw, lower on iPhone.
  it('is torn: eight short rags, no two at one row, length or lift, each lifted at its lee end, the sheet longer than the frame is wide', () => {
    expect(SPRAY.rags.length).toBe(8); expect(SPRAY.long).toBeGreaterThan(1);
    expect(SPRAY.per).toEqual({ final: 8, high: 8, medium: 5, low: 3 }); // old: 3, 3, 2, 1 long rags, a draw each
    // Restated Dec 13, 2026, 12:50 AM MT (row 487, the lead's D852: the rags were pale lozenges). Old: a rag at most 0.3 of the frame long, lifted under 12 degrees.
    // New: at most 0.2 long, lifted 5 to under 20 degrees (shorter and more lifted: the long low ones were thin level streaks, SEEN).
    for (const rag of SPRAY.rags) { expect(rag[2]).toBeLessThanOrEqual(0.2); expect(rag[6]).toBeGreaterThanOrEqual(5); expect(rag[6]).toBeLessThan(20); }
    expect(new Set(SPRAY.rags.map((rag) => rag[1])).size).toBe(8); expect(new Set(SPRAY.rags.map((rag) => rag[6])).size).toBe(8); expect(new Set(SPRAY.rags.map((rag) => rag[4])).size).toBe(8);
    const drawer = text.slice(text.indexOf('export const createSpraySheetDrawer'));
    expect(drawer.slice(0, drawer.indexOf('\n}, true, Y.rags.length);'))).toContain('card.makeRotationZ((lift - 90) * RAD)');
  });

  // TORN SPRAY, NOT A PALE LOZENGE (Dec 13, 2026, 12:50 AM MT, row 487, D852): the text's two strands are thin and their cover over whole, so
  // the strands' own grain is what is seen; they do not sway; a rag thins to its lee end.
  it('is grain and not a soft patch: thin strands in a wide veil at a cover over whole, no sway, thinning to the lee end', () => {
    expect(SPRAY.strand).toBeLessThanOrEqual(0.2); expect(SPRAY.card[3]).toBeGreaterThan(4 * SPRAY.strand); // old: strands 0.5 in a veil 0.7 ran together
    expect(SPRAY.cover).toBeGreaterThan(1); // old: 0.5, a soft even patch
    expect(SPRAY.card[2]).toBe(0); // no turns: the pair of strands was a ruled braid at 2 (SEEN)
    expect(Number.isInteger(SPRAY.card[1])).toBe(true); // whole tiles a rag
    expect(SPRAY.thin).toBeGreaterThan(0);
    const drawer = text.slice(text.indexOf('export const createSpraySheetDrawer'));
    expect(drawer.slice(0, drawer.indexOf('\n}, true, Y.rags.length);'))).toContain('u.uThin!.value = Y.thin');
  });

  // THE FILM'S SHOT 19 (Dec 13, 2026, 2:10 AM MT, the lead's D973; SEEN at film frames 5700 and 5740: a rag's lee end stood white
  // against the sky, and nothing faded the far rags). A wide frame's rows, 16 to 9: a rag's lifted end stays under the horizon's row.
  it('has no rag across the horizon in a wide frame, and fades with distance', () => {
    for (const [, under, long, tall, , , lift] of SPRAY.rags) expect(tall + 16 / 9 / 2 * long * Math.sin(lift * Math.PI / 180)).toBeLessThanOrEqual(under);
    const [from, to, least] = SPRAY.far;
    expect(sprayFar(from)).toBeCloseTo(least, 9); expect(sprayFar(0)).toBeCloseTo(least, 9); expect(sprayFar(to)).toBe(1); expect(sprayFar(1)).toBe(1);
    expect(least).toBeGreaterThan(0); expect(least).toBeLessThan(0.5); expect(sprayFar((from + to) / 2)).toBeCloseTo((1 + least) / 2, 9);
    const rows = SPRAY.rags.map((rag) => rag[1]); expect(sprayFar(Math.min(...rows))).toBeLessThan(sprayFar(Math.max(...rows)));
    const drawer = text.slice(text.indexOf('export const createSpraySheetDrawer'));
    expect(drawer.slice(0, drawer.indexOf('\n}, true, Y.rags.length);'))).toContain('k * stands * share * sprayFar(high)');
  });

  it('is one draw, made before the sheet\'s share under type is put back, and falls round type over more than the shade\'s own fall by a holder of its own', () => {
    const drawer = text.slice(text.indexOf('export const createSpraySheetDrawer')), own = drawer.slice(0, drawer.indexOf('\n}, true, Y.rags.length);'));
    expect(own.indexOf('flush();')).toBeGreaterThan(0); expect(own.indexOf('flush();')).toBeLessThan(own.indexOf('u.uUnder!.value = 0;'));
    expect(SPRAY.fall).toBeGreaterThan(1); expect(SPRAY.fall).toBeLessThanOrEqual(2); // three times the fall wiped the sheet off Desktop (SEEN, try 1)
    expect(own).toContain('sprayFall.value = (u.uSoftShadeFallPx.value as number) * Y.fall; u.uSoftShadeFallPx = sprayFall;');
    expect(text.split('uSoftShadeFallPx.value').length - 1).toBe(1); // read once; the frame's holder is never written
  });

  it('on iPhone stands lower on the sea, under the dial, and less tall; on the other sizes where it stood', () => {
    const [lower, taller] = SPRAY.phone;
    expect(lower).toBeGreaterThan(0.1); expect(taller).toBeLessThan(1); expect(taller).toBeGreaterThan(0.5);
    expect(text).toContain("const [lower, taller] = format.layout === 'iphone' ? Y.phone : [0, 1];");
  });

  it('reads a pixel\'s place among the type by the one line the free body reads it by', () => {
    expect(VAPOUR_FRAG).toContain('vec2 at = ' + TYPE_PX_AT + ';');
    const body = readFileSync('src/world/glass/vapour.ts', 'utf8');
    expect(body.split('uSoftShadeFrame.x - gl_FragCoord.y').length - 1).toBe(1); // once, in the one constant
    expect(text).not.toContain('uSoftShadeFrame.x - gl_FragCoord.y');
  });
});
