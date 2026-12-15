// LAB (the lead's D1744): the air's own blue twilight kept through a kind's fall after sunset (AIR_HELD), so the
// frame goes down evenly in the dusk's blue to the settled night with no cliff, no trough and no climb back.
// A kind with no row, and every kind outside its row's two heights, has the twilight as it was.
import { afterEach, describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { AIR_HELD } from '../src/world/sky/constants';
import { airHeld, airLit, airLitGrey, airLow, exposureOf, fills, greyed, holdAir, sunDirect, twilight } from '../src/world/sky/air';
import { setSky, skyUniforms } from '../src/world/sky';

const RAD = Math.PI / 180;
const sinOf = (deg: number): number => Math.sin(deg * RAD);
/** The twilight with nothing held, at a height. */
const own = (deg: number): number => { holdAir(null); return twilight(sinOf(deg)); };

describe('the air held through the fall after sunset (AIR_HELD, lab)', () => {
  afterEach(() => holdAir(null));
  const row = AIR_HELD.byKind.snow!;
  const [from, to] = row.deg;
  const rows: [string | null, readonly number[]][] = [[null, row.keep], ['ipad', row.keepByLayout.ipad!], ['iphone', row.keepByLayout.iphone!]];

  it('names Snow only, with a share for every named height on every size', () => {
    expect(Object.keys(AIR_HELD.byKind)).toEqual(['snow']);
    expect(Object.keys(row.keepByLayout).sort()).toEqual(['ipad', 'iphone']);
    expect(from).toBeLessThan(-1.776); // under the sun of Snow's own hour: the picture is not touched
    expect(to).toBeLessThan(from);
    for (let i = 0; i < row.at.length; i++) {
      expect(row.at[i]!).toBeLessThan(i ? row.at[i - 1]! : from);
      expect(row.at[i]!).toBeGreaterThan(to);
    }
    for (const [, keep] of rows) {
      expect(keep.length).toBe(row.at.length);
      keep.forEach((v, i) => { expect(v).toBeLessThan(i ? keep[i - 1]! : 1); expect(v).toBeGreaterThan(0); });
    }
  });

  it('names a height for every minute while the night comes in, and no wider apart than 5 minutes after', () => {
    // The sun goes down 0.17 to 0.19 degrees a minute on the Snow unit (Jan 15, Denver): with a height only every 5
    // minutes the frame stood up to 0.55 of a level off the even course between them (MEASURED on e28684f5).
    const heights = [from, ...row.at, to];
    for (let i = 1; i < heights.length; i++) {
      const gap = heights[i - 1]! - heights[i]!;
      expect(gap).toBeGreaterThan(0.05);
      expect(gap).toBeLessThan(heights[i]! > -10 ? 0.2 : 0.98);
    }
    // Every minute from 5:10 to 5:55 PM, then 5:57, 5:58, 6:00, 6:05, 6:10 and 6:15 PM; the fall ends 14.65 under, at 6:20 PM.
    expect(row.at.filter((deg) => deg > -10).length).toBe(46);
    expect(row.at.length).toBe(52);
  });

  it('is 1 with no row in hand, in a kind with no row, and outside the two heights', () => {
    for (let alt = 60; alt >= -60; alt -= 0.25) expect(airHeld(alt)).toBe(1);
    for (const kind of ['rain', 'sunny', 'clear_night', 'partly_cloudy_night', 'thunderstorm', 'blizzard']) {
      holdAir(kind, 'ipad');
      for (let alt = 10; alt >= -40; alt -= 0.25) expect(airHeld(alt)).toBe(1);
    }
    for (const [layout] of rows) {
      holdAir('snow', layout);
      for (const alt of [60, 7.54, 0, -1.776, from, to, to - 0.01, -30, -56]) expect(airHeld(alt)).toBe(1);
    }
  });

  it('keeps the named share of the air\'s light the frame shows at the first height', () => {
    const first = exposureOf(from) * own(from);
    for (const [layout, keep] of rows) {
      row.at.forEach((deg, i) => {
        const bare = own(deg);
        holdAir('snow', layout);
        expect(airHeld(deg) * exposureOf(deg) * bare).toBeCloseTo(keep[i]! * first, 9);
        expect(twilight(sinOf(deg))).toBeCloseTo(bare * airHeld(deg), 12);
      });
    }
  });

  it('lets the air\'s shown light go without a step and without a climb, from all of it to none', () => {
    for (const [layout] of rows) {
      const first = exposureOf(from) * own(from);
      let before = 1;
      for (let alt = from - 0.01; alt > to; alt -= 0.01) {
        const bare = own(alt);
        holdAir('snow', layout);
        const share = (airHeld(alt) * exposureOf(alt) * bare) / first;
        expect(share).toBeLessThanOrEqual(before + 1e-12);
        expect(before - share).toBeLessThan(0.005);
        before = share;
      }
      expect(before).toBeLessThan(0.001);
    }
  });

  it('leaves Snow\'s own hour, the day and the settled night as they were, in the fills and the sun\'s light', () => {
    for (const alt of [60, 7.54, 0, -1.776, from, to, -20.28, -30]) {
      holdAir(null);
      const fill = fills(alt, 1600), sun = sunDirect(alt, 1600);
      holdAir('snow', 'iphone');
      expect(fills(alt, 1600)).toEqual(fill);
      expect(sunDirect(alt, 1600)).toEqual(sun);
    }
  });

  it('the sky writes it for the kind and the layout it draws, and the shader multiplies its twilight by it', () => {
    expect(SKY).toContain('uniform float uAirHeld;');
    const body = SKY.slice(SKY.indexOf('float skyTwilight(){'), SKY.indexOf('}', SKY.indexOf('float skyTwilight(){')) + 1);
    expect(body).toContain('* linger * uAirHeld;');
    const u = skyUniforms();
    expect(u.uAirHeld!.value).toBe(1);
    const sun = (deg: number): [number, number, number] => [0, sinOf(deg), -Math.cos(deg * RAD)];
    setSky(u, { sunDirection: sun(-8.16), sunAltitudeDeg: -8.16, loop01: 0, kind: 'snow' });
    holdAir('snow');
    expect(u.uAirHeld!.value).toBe(airHeld(-8.16));
    expect(u.uAirHeld!.value as number).toBeGreaterThan(1);
    setSky(u, { sunDirection: sun(-8.16), sunAltitudeDeg: -8.16, loop01: 0, kind: 'snow', layout: 'ipad' });
    holdAir('snow', 'ipad');
    expect(u.uAirHeld!.value).toBe(airHeld(-8.16));
    setSky(u, { sunDirection: sun(-8.16), sunAltitudeDeg: -8.16, loop01: 0, kind: 'rain' });
    expect(u.uAirHeld!.value).toBe(1);
    setSky(u, { sunDirection: sun(-1.776), sunAltitudeDeg: -1.776, loop01: 0, kind: 'snow' });
    expect(u.uAirHeld!.value).toBe(1);
  });

  it('low over the line the held air goes toward its own grey as the night comes in (the lead\'s D1839), in a kind that has a row and nowhere else', () => {
    expect(SKY).toContain('uniform float uAirLow;');
    expect(SKY).toContain(`float grey = uAirLow * exp(-max(up.y, 0.0) / ${String(AIR_HELD.greyUp)});`);
    // The grey it goes toward has a named tint since the lead's D1927 (AIR_HELD.lowHue): the three sum to 3, so the
    // mean of the three channels stands, and none is far from 1.
    const tint = AIR_HELD.lowHue, third = tint.map((v) => v / (tint[0] + tint[1] + tint[2]));
    expect(SKY).toContain(`sky = mix(sky, (sky.r + sky.g + sky.b) * vec3(${third.map((v) => (Number.isInteger(v) ? v.toFixed(1) : String(v))).join(', ')}), grey);`);
    for (const row of [AIR_HELD.lowHue, AIR_HELD.litHue]) {
      expect(row[0] + row[1] + row[2]).toBeCloseTo(3, 9);
      for (const v of row) expect(Math.abs(v - 1)).toBeLessThan(0.15);
    }
    const row = AIR_HELD.byKind.snow!.low!;
    expect(row).toHaveLength(9);
    expect(row[0]).toBe(0);
    // It rises through its first eight numbers; the last, a ninth of the fall before the night is whole, is fitted on
    // the frames (the band's saturation on an even fall) and stands within 0.1 of the one before it.
    for (let i = 1; i < row.length - 1; i++) expect(row[i]!).toBeGreaterThan(row[i - 1]!);
    expect(Math.abs(row[row.length - 1]! - row[row.length - 2]!)).toBeLessThan(0.1);
    for (const v of row) expect(v).toBeLessThanOrEqual(1);
    // Nothing at the row's first height and over it, at its last and under it, and in a kind with no row.
    for (const deg of [20, 0, -1.776, from, to, -20.28, -40]) expect(airLow('snow', deg)).toBe(0);
    for (const kind of ['rain', 'clear', null, undefined]) expect(airLow(kind, -8.16)).toBe(0);
    // Between them it rises with the sun's fall down to the row's eighth number and stands on the last to the fall's end.
    let before = 0;
    for (let deg = from - 0.2; deg > from + ((to - from) * 7) / 9; deg -= 0.5) { const now = airLow('snow', deg); expect(now).toBeGreaterThan(before); before = now; }
    expect(airLow('snow', -8.16)).toBeGreaterThan(row[4]!);
    expect(airLow('snow', -8.16)).toBeLessThan(row[5]!);
    expect(airLow('snow', to + 0.01)).toBeCloseTo(row[row.length - 1]!, 9);
    const u = skyUniforms();
    expect(u.uAirLow!.value).toBe(0);
    const sun = (deg: number): [number, number, number] => [0, sinOf(deg), -Math.cos(deg * RAD)];
    setSky(u, { sunDirection: sun(-8.16), sunAltitudeDeg: -8.16, loop01: 0, kind: 'snow' });
    expect(u.uAirLow!.value).toBe(airLow('snow', -8.16));
    setSky(u, { sunDirection: sun(-8.16), sunAltitudeDeg: -8.16, loop01: 0, kind: 'rain' });
    expect(u.uAirLow!.value).toBe(0);
    setSky(u, { sunDirection: sun(-1.776), sunAltitudeDeg: -1.776, loop01: 0, kind: 'snow' });
    expect(u.uAirLow!.value).toBe(0);
  });

  it('keeps the air\'s light on the things of the scene by the kind\'s row (the lead\'s D1839), and by nothing at its own hour and by day', () => {
    const row = AIR_HELD.byKind.snow!.lit!;
    // 18 numbers since the lead's D1927 (one every 4 minutes: nine left the hero cloud a shelf, a cliff and a shelf).
    // FITTED place by place to the hero cloud's even fall, so it may dip a little (it does, at its sixth
    // number); it never goes under 1 and never drops by 0.1.
    expect(row).toHaveLength(18);
    expect(row[0]).toBe(1);
    for (let i = 1; i < row.length; i++) { expect(row[i]!).toBeGreaterThanOrEqual(1); expect(row[i]!).toBeGreaterThan(row[i - 1]! - 0.1); expect(row[i]!).toBeLessThan(7); }
    // 1 at the row's first height and over it, at its last and under it, and in a kind with no row.
    for (const deg of [20, 0, -1.776, from, to, -20.28, -40]) expect(airLit('snow', deg)).toBe(1);
    for (const kind of ['rain', 'clear', null, undefined]) expect(airLit(kind, -8.16)).toBe(1);
    expect(airLit('snow', -8.16)).toBeGreaterThan(row[8]!);
    expect(airLit('snow', -8.16)).toBeLessThan(row[9]!);
    // It goes back to 1 at the fall's end, where the night's own light is all there is.
    expect(airLit('snow', -18)).toBe(1);
    expect(airLit('snow', -19)).toBe(1);
    // The fills at the picture's hour and by day are the same with the kind named as with none.
    holdAir('snow');
    for (const deg of [-1.776, 12]) expect(fills(deg, 1600, undefined, undefined, 0, 0, [0, 0, 0], 'snow')).toEqual(fills(deg, 1600));
  });
  it('draws that light toward its own grey by the kind\'s row, so the hero cloud loses its blue evenly, and by nothing at its own hour, by day and by night', () => {
    const row = AIR_HELD.byKind.snow!.litGrey!;
    expect(row).toHaveLength(9);
    expect(row[0]).toBe(0);
    for (const v of row) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(0.6); }
    // 0 at the row's first height and over it, at the fall's end and under it, and in a kind with no row.
    for (const deg of [20, 0, -1.776, from, to, -18, -19, -20.28, -40]) expect(airLitGrey('snow', deg)).toBe(0);
    for (const kind of ['rain', 'clear', null, undefined]) expect(airLitGrey(kind, -8.16)).toBe(0);
    expect(airLitGrey('snow', -8.16)).toBeGreaterThan(row[4]!);
    expect(airLitGrey('snow', -8.16)).toBeLessThan(row[5]!);
    // No step: a tenth of a degree moves the share by less than 0.02 down the fall's first eight ninths, and by less
    // than 0.05 in the last, where it lets go to nothing while the air's own kept share (keep) goes to nothing.
    const ninth = (to - from) / 9;
    for (let deg = from; deg > to + 0.1; deg -= 0.1) expect(Math.abs(airLitGrey('snow', deg) - airLitGrey('snow', deg - 0.1))).toBeLessThan(deg - 0.1 > from + 8 * ninth ? 0.02 : 0.05);
    // What it takes from the blue it gives to the red: the light's own luminance stands, and at 0 the light is the same array.
    const luma = (c: readonly number[]) => 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
    const light: [number, number, number] = [0.2, 0.5, 1.0], g = greyed(light, airLitGrey('snow', -8.16), AIR_HELD.litHue);
    expect(luma(greyed(light, 0.4))).toBeCloseTo(luma(light), 12);
    expect(luma(g)).toBeCloseTo(luma(light), 12);
    expect(g[2]).toBeLessThan(light[2]);
    expect(g[0]).toBeGreaterThan(light[0]);
    expect(greyed(light, 0)).toBe(light);
    // The fills at the picture's hour and by day are the same with the kind named as with none.
    holdAir('snow');
    for (const deg of [-1.776, 12]) expect(fills(deg, 1600, undefined, undefined, 0, 0, [0, 0, 0], 'snow')).toEqual(fills(deg, 1600));
  });
  it('the fills follow the row their own arguments name, never one a frame before left in hand: a page that opens at an hour reads what stepping to it reads', () => {
    const at = -6.71, h = 1600; // Snow, 5:37 PM
    const ask = (kind: string | null, layout: string | null = null) => fills(at, h, 0.5, 20, 0, 0, [0, 0, 0], kind, layout);
    holdAir(null);
    const first = ask('snow'), plainFirst = ask(null), ipadFirst = ask('snow', 'ipad');
    holdAir('snow', 'iphone');
    const held = twilight(sinOf(at));
    expect(ask('snow')).toEqual(first);
    expect(ask(null)).toEqual(plainFirst);
    expect(ask('snow', 'ipad')).toEqual(ipadFirst);
    expect(twilight(sinOf(at))).toBe(held); // the row in hand is as it was
    holdAir('thunderstorm', 'desktop');
    expect(ask('snow')).toEqual(first);
    // and the test sees: with the row the sea's light is another number than without it
    expect(first.seaUp[2]).not.toBe(plainFirst.seaUp[2]);
  });

});
