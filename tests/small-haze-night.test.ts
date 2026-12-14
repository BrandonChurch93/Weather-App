// LAB ONLY (D1765): Haze by the hour's own night (src/world/small/hournight.ts; settings: HAZE_NIGHT): the hour's label
// instant, the code an hour is drawn by, and the recipe: the clear night's crescent as it stands and Haze's two bars.
import { describe, expect, it } from 'vitest';
import { isDay } from '../src/data/astro';
import { piecesOf } from '../src/world/small';
import { boxHourCode, clockPlaceOf, hourCode, hourLabelMs, hourOfId, hourSky, ringHourCode } from '../src/world/small/hournight';
import { HAZE, HAZE_NIGHT, HOUR_NIGHT, RING } from '../src/world/small/settings';
import { GLASS_VERT, glassFrag, PIECE_OWN, pieceLookOwn } from '../src/world/glass/shaders';
import { GLASS } from '../src/world/glass/settings';

const SPAN = 0.02, HOUR = 3600000;
const NAMPA = { id: 'nampa-id', latDeg: 43.5788, lonDeg: -116.5598, heightM: 760, utcOffsetMinutes: -420 };
// Dec 14, 2026: 8:50 PM MT is 03:50 UTC of Dec 15; 1 PM MT is 20:00 UTC of Dec 14.
const NIGHT = Date.UTC(2026, 11, 15, 3, 50), DAY = Date.UTC(2026, 11, 14, 20, 0);

describe('the small things: Haze by the hour\'s own night (LAB ONLY, D1765)', () => {
  it('names the instant an hour\'s label names: NOW the instant itself, hour[1] the whole hour nearest, each hour after it one on', () => {
    expect(hourLabelMs(NIGHT, 0)).toBe(NIGHT);
    expect(hourLabelMs(NIGHT, 1)).toBe(Date.UTC(2026, 11, 15, 4, 0));
    expect(hourLabelMs(NIGHT, 4)).toBe(Date.UTC(2026, 11, 15, 4, 0) + 3 * HOUR);
    expect(hourLabelMs(DAY, 1)).toBe(DAY);
  });
  it('reads the hour of a list icon\'s id, and of no other id', () => {
    expect(hourOfId('hour:7:icon')).toBe(7);
    expect(hourOfId('reading:sun:glyph')).toBeNull();
    // A face names an icon with its own word before the id (src/ui/frame/face.ts): the hour is the same.
    expect(hourOfId('under:hour:7:icon')).toBe(7);
    expect(hourOfId('own:row:3:icon')).toBeNull();
  });
  it('draws Haze by its night code only where the hour\'s own label instant is night, and leaves every other code as given', () => {
    expect(hourCode('I28', NIGHT, NAMPA, 0)).toBe(HAZE_NIGHT.code);
    expect(hourCode('I28', DAY, NAMPA, 0)).toBe('I28');
    expect(hourCode('I28', NIGHT, NAMPA, null)).toBe('I28');
    for (const code of ['I01', 'I06', 'I27', 'I29']) expect(hourCode(code, NIGHT, NAMPA, 0), code).toBe(code);
    // An hour of the same frame is drawn by its own flag: from 1 PM the hours pass into the night.
    for (let k = 1; k <= 12; k += 1) expect(hourCode('I28', DAY, NAMPA, k) === HAZE_NIGHT.code, `hour ${k}`).toBe(!isDay(hourLabelMs(DAY, k), NAMPA));
    expect(hourCode('I28', DAY, NAMPA, 2)).toBe('I28');
    expect(hourCode('I28', DAY, NAMPA, 8)).toBe(HAZE_NIGHT.code);
  });
  it('is the clear night\'s own crescent, piece for piece, and Haze\'s two bars before it', () => {
    for (const where of ['box', 'ring'] as const) for (const scale of ['small', 'medium'] as const) {
      const px = scale === 'small' ? 30 : 64, night = piecesOf(HAZE_NIGHT.code, SPAN, scale, px, where)!, moon = piecesOf('I06', SPAN, scale, px, where)!, day = piecesOf('I28', SPAN, scale, px, where)!;
      expect(night.length, `${where} ${scale}`).toBe(moon.length + 1);
      moon.forEach((piece, n) => { expect(night[n].key).toBe(piece.key); expect([...night[n].mesh().positions]).toEqual([...piece.mesh().positions]); });
      const bars = night[night.length - 1], dayBars = day.find((piece) => piece.key === 'bars')!;
      expect(bars.key).toBe('bars');
      expect([...bars.mesh().positions]).toEqual([...dayBars.mesh().positions]);
      const moment = { loop: 0.3, px, windMph: 0, reduced: false };
      expect(bars.lanes!(moment)).toEqual(dayBars.lanes!(moment));
      expect(bars.lanes!(moment).every((lane) => lane?.z === HAZE.before)).toBe(true);
      expect(night.some((piece) => piece.key.startsWith('sun') || piece.key.startsWith('ray'))).toBe(false);
    }
  });
  it('keeps every mass of the crescent (its lit rim) in the one dress, adds the bars\' frost before it, and gives the bars no light of their own (D1784, 4 to 6; D1793, 1)', () => {
    for (const where of ['box', 'ring'] as const) for (const scale of ['small', 'medium'] as const) {
      const px = scale === 'small' ? 30 : 64, night = piecesOf(HAZE_NIGHT.code, SPAN, scale, px, where)!, moon = piecesOf('I06', SPAN, scale, px, where)!;
      const worn = night[0].join!.dress, own = moon[0].dress, count = own.milk!.lobes.length;
      // One draw: every piece wears the one dress; the crescent takes it whole, the bars as lines of pale glass.
      for (const piece of night) expect(piece.join!.dress).toBe(worn);
      expect(night[0].join!.look).toEqual([1, 1]);
      expect(night[night.length - 1].join!.look).toEqual(pieceLookOwn([HAZE_NIGHT.barsMilk, 0], HAZE_NIGHT.barsOwn)); // a line of pale glass (the cell's share of the pale mass, D1846 (4)), and none of the crescent's own lights (D1804, 2)
      expect(worn.milk!.lobes.slice(0, count)).toEqual(own.milk!.lobes);
      expect({ ...worn.milk, lobes: 0 }).toEqual({ ...own.milk, lobes: 0 });
      expect(worn.inner).toEqual(own.inner);
      const frost = worn.milk!.lobes.slice(count);
      expect(frost.length).toBeGreaterThan(HAZE.bars.length * 2);
      expect(frost.every((lobe) => Math.abs(lobe[2] - HAZE.before * SPAN) < 1e-12)).toBe(true);
      // No light of their own (D1793, 1; METHOD line 73): the bars name none; the crescent's are its own, as I06 has them.
      expect(night[night.length - 1].lights).toBeUndefined();
      expect(night.slice(0, -1).map((piece) => piece.lights !== undefined)).toEqual(moon.map((piece) => piece.lights !== undefined));
    }
  });
  it('stands on the ring where the clear night\'s crescent stands, by its own word and not by the pinned list (D1793, 2)', () => {
    expect(HAZE_NIGHT.out).toBe(true);
    expect(RING.nightOut.codes).toEqual(['I06', 'clear-night', 'I07']);
  });
  it('takes each face\'s icon by its own address\'s instant and place in a move whose sky crosses over (D1784, 2)', () => {
    // Denver at 8:50 PM MDT of June 18, 2026 is past its sunset; Nampa at the same instant is not.
    const DENVER = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, NAMPA_JUNE = { ...NAMPA, utcOffsetMinutes: -360 }, at = Date.UTC(2026, 5, 19, 2, 50);
    expect(isDay(at, DENVER)).toBe(false);
    expect(isDay(at, NAMPA_JUNE)).toBe(true);
    const air = {} as never, end = (place: typeof DENVER) => ({ place, worldMs: at, headingDeg: 0, air });
    const frame = (share: number) => ({ worldMs: at, place: NAMPA_JUNE, skyEnds: { from: end(DENVER), to: end(NAMPA_JUNE), share, startBars: 0 } });
    const rest = { worldMs: at, place: DENVER, skyEnds: null };
    // At rest: the frame's own.
    expect(hourSky(rest, 'own')).toBe(rest);
    expect(boxHourCode(rest, 'I28', 'hour:0:icon')).toBe(HAZE_NIGHT.code);
    // Before the half the interface stands on the address left: its own icons are Denver's, the other face's Nampa's; from the half the other way round.
    const early = frame(HOUR_NIGHT.half + 0.2), late = frame(HOUR_NIGHT.half - 0.2);
    expect(boxHourCode(early, 'I28', 'hour:0:icon')).toBe(HAZE_NIGHT.code);
    expect(boxHourCode(early, 'I28', 'other:hour:0:icon')).toBe('I28');
    expect(boxHourCode(late, 'I28', 'hour:0:icon')).toBe('I28');
    expect(boxHourCode(late, 'I28', 'other:hour:0:icon')).toBe(HAZE_NIGHT.code);
    // A ring's hour belongs to the end it leaves or arrives with, at every share.
    for (const one of [early, late]) {
      expect(ringHourCode(one, 'I28', 0, 'unform')).toBe(HAZE_NIGHT.code);
      expect(ringHourCode(one, 'I28', 0, 'form')).toBe('I28');
    }
    expect(ringHourCode(early, 'I01', 0, 'unform')).toBe('I01');
    // A change of kind at one place (the way is `cloud`): the hour keeps the sky of the end whose hour[k] reads its own place on the clock face, on both sides of the half.
    // Haze at 6 PM MDT of June 18, 2026 to a kind at 10 PM: hour[3] of the first is 8 PM (day, place 8 on the face), of the second 12 AM (night, place 0).
    const six = Date.UTC(2026, 5, 19, 0, 0), ten = Date.UTC(2026, 5, 19, 4, 0), kinds = (share: number) => ({ worldMs: (six + ten) / 2, place: DENVER, skyEnds: { from: { ...end(DENVER), worldMs: six }, to: { ...end(DENVER), worldMs: ten }, share, startBars: 0 } });
    expect(clockPlaceOf(hourLabelMs(six, 3), DENVER.utcOffsetMinutes)).toBe(8);
    expect(clockPlaceOf(hourLabelMs(ten, 3), DENVER.utcOffsetMinutes)).toBe(0);
    for (const share of [0.9, 0.6, 0.4, 0.1]) {
      expect(ringHourCode(kinds(share), 'I28', 3, 'cloud', 8), `share ${share}`).toBe('I28');
      expect(ringHourCode(kinds(share), 'I28', 3, 'cloud', 0), `share ${share}`).toBe(HAZE_NIGHT.code);
      expect(ringHourCode(kinds(share), 'I28', 3, undefined, 8), `share ${share}`).toBe('I28');
    }
  });
  it('carries a piece\'s share of the body\'s own lights in its look, and leaves every look of today as it is (LAB ONLY, D1804, 2)', () => {
    // What the shader reads back from a look's second number (src/world/glass/shaders.ts, GLASS_VERT: vPieceOwn, and vPieceLook handed on).
    const read = (look: readonly [number, number]) => { const off = Math.floor(look[1] * (1 / PIECE_OWN.step) + 0.25); return { hue: look[1] - PIECE_OWN.step * off, share: 1 - PIECE_OWN.grain * off }; };
    for (const look of [[1, 0], [0, 1], [1, 1], [0.4, 0], [0.25, 0.5]] as const) {
      expect(pieceLookOwn(look, 1)).toEqual(look);
      expect(read(look)).toEqual({ hue: look[1], share: 1 });
      for (const share of [0, 0.3, 0.5, 1]) { const back = read(pieceLookOwn(look, share)); expect(back.hue).toBeCloseTo(look[1], 12); expect(back.share).toBeCloseTo(share, 12); expect(pieceLookOwn(look, share)[0]).toBe(look[0]); }
    }
    expect(HAZE_NIGHT.barsOwn).toBe(0);
    // Only a dress of pieces that differ in look, with lights of its own, reads the share; every other text is as it was.
    const lit = { small: true, body: 0, gleam: GLASS.innerMost } as const;
    expect(glassFrag(1, false, 'solid', false, { ...lit, pieceLook: true })).toContain('(1.0 - min(F, 1.0)) * vPieceOwn;');
    expect(glassFrag(1, false, 'solid', false, lit)).not.toContain('vPieceOwn');
    expect(glassFrag(1, false, 'solid', false, { small: true, body: 0, pieceLook: true })).not.toContain('vPieceOwn');
    // The vertex text reads the share off and hands the look on as it came: by the same numbers as `read` above.
    expect(GLASS_VERT).toContain(`float off = floor(vPieceLook.y * ${(1 / PIECE_OWN.step).toFixed(4)} + 0.25); vPieceOwn = 1.0 - ${PIECE_OWN.grain.toFixed(4)} * off; vPieceLook.y -= ${PIECE_OWN.step.toFixed(1)} * off;`);
  });
});
