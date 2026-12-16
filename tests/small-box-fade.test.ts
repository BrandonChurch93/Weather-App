// An icon box in a move (settings: BOX_FADE; fault 440): the icon clouds over and thins (MOTION 9.1) by the share the
// interface hands it, unstepped, in its dresses at rest with the glass's forming named. The glass throws where a dress
// that is not a small body is told to form (src/world/glass/dress.ts, `arrival`), so every dress a box can wear is held
// here to be a small body's: a solid that names its blur, rim, fire or milk, or a small body's floor or slab.
import { describe, expect, it } from 'vitest';
import type { GlassDressOptions } from '../src/world/glass/dress';
import { boxForm, everyBoxWear, fadingDress, wearOf } from '../src/world/small';
import { WHOLE } from '../src/world/small/arrival';
import { BOX_FADE, CLOUD_BASE, DOOR, DRAWN_CODES, GLYPH_NAMES } from '../src/world/small/settings';

const smallBody = (o: GlassDressOptions): boolean =>
  o.body === 'solid' && [o.blur, o.rim, o.fire, o.milk, o.floorM, o.slabM, o.slabReachM, o.reachM, o.slabMirror, o.slabDew].some((one) => one !== undefined);

describe('the small things: an icon box fades as a whole in a move', () => {
  it('LAB, look-only (D2027 (1)): asked, a cloud at rest names the glass\'s lineDown by the one setting and a code with no cloud names none; none of the 22 glyphs names it even asked; unasked (the door, the boxes, the ring) no dress names it', () => {
    // By the scale, each pair: a face that looks down, and no other; a flat base keeps under a quarter of its lines.
    for (const [none, whole] of Object.values(CLOUD_BASE.lineDown)) { const t = (-1 - none) / (whole - none); expect(none).toBeLessThan(whole); expect(whole).toBeLessThanOrEqual(0); expect(Math.max(0, t) ** 2 * (3 - 2 * Math.max(0, t))).toBeLessThan(0.25); }
    const named = new Set<string>();
    for (const scale of ['small', 'medium'] as const) for (const where of ['box', 'ring'] as const) for (const code of DRAWN_CODES as readonly string[]) {
      for (const wear of wearOf(code, scale, where, false, WHOLE, false, true) ?? []) if (wear.opts.lineDown) { expect(wear.opts.lineDown, code).toEqual(CLOUD_BASE.lineDown[scale]); named.add(code); }
      for (const wear of wearOf(code, scale, where, false, WHOLE) ?? []) expect(wear.opts.lineDown, code).toBeUndefined(); // unasked: as before
    }
    for (const code of ['I14', 'I09', 'I05']) expect(named.has(code), code).toBe(true); // rain, the moon and cloud, the cloud alone
    for (const code of ['I01', 'I32']) expect(named.has(code), code).toBe(false); // a sun, a moon: no cloud
    let glyphs = 0;
    for (const scale of ['small', 'medium'] as const) for (const name of GLYPH_NAMES) for (const wear of wearOf(name, scale, 'box', false, WHOLE, false, true) ?? []) { expect(wear.opts.lineDown, name).toBeUndefined(); glyphs += 1; }
    expect(glyphs).toBeGreaterThanOrEqual(GLYPH_NAMES.length);
  });
  it('every dress a box can wear, at both sizes and mirrored, is a small body and can be told its share', () => {
    let count = 0;
    for (const scale of ['small', 'medium'] as const) for (const code of DRAWN_CODES as readonly string[]) for (const mirrored of [false, true]) {
      const wears = wearOf(code, scale, mirrored && (DOOR.titleCodes as readonly string[]).includes(code) ? 'title' : 'box', mirrored, WHOLE);
      expect(wears, code).not.toBeNull();
      for (const wear of wears!) { const fading = fadingDress(wear.opts); expect(smallBody(fading), `${code} ${scale}`).toBe(true); expect(fading.arrival, `${code} ${scale}`).toBeDefined(); count += 1; }
    }
    expect(count).toBeGreaterThan((DRAWN_CODES as readonly string[]).length * 4 - 1);
  });
  it('every box wears the boxes\' own forming, a dress that names one of its own too, and nothing else of it changes', () => {
    const own = { body: 'solid', rim: 1, arrival: { cover: 0.3 } } as unknown as GlassDressOptions, none = { body: 'solid', rim: 1, edgeCoverPx: 1.5 } as unknown as GlassDressOptions;
    expect(fadingDress(own)).toEqual({ ...own, arrival: BOX_FADE.cloud.vapour });
    expect(fadingDress(none)).toEqual({ ...none, arrival: BOX_FADE.cloud.vapour });
  });
  it('the box clouds over as it thins: whole at rest, nothing at none, its opacity the share itself (the words\' own), glass gone at the split with the vapour whole in its outline, nothing rising as the box goes, no step over a twentieth between two frames of a two-beat leave', () => {
    expect(boxForm(1)).toEqual([1, 1, 1]); expect(boxForm(1.2)).toEqual([1, 1, 1]); expect(boxForm(0)).toEqual([0, 1, 0]); expect(boxForm(-1)).toEqual([0, 1, 0]);
    expect(boxForm(BOX_FADE.cloud.split)).toEqual([0, 1, BOX_FADE.cloud.split]);
    for (const share of [0.9, 0.6, 0.3, 0.05]) expect(boxForm(share)[2]).toBe(share);
    let before = boxForm(1), most = 0;
    for (let k = 1; k <= 60; k++) { const now = boxForm(1 - k / 60); for (const n of [0, 1, 2]) { expect(now[n]!).toBeLessThanOrEqual(before[n]!); most = Math.max(most, before[n]! - now[n]!); } before = now; }
    expect(most).toBeLessThan(0.05);
  });
  it('ONE dress at rest and in a move: every dress the door makes for a box names the forming, one a code, size and side (no dress at rest without it, none clouded over)', () => {
    const makers = everyBoxWear();
    expect(makers.length).toBe((DRAWN_CODES as readonly string[]).length * 2 * 2);
    let count = 0;
    for (const make of makers) for (const wear of make() ?? []) { expect(wear.opts.arrival).toBeDefined(); expect(smallBody(wear.opts)).toBe(true); count += 1; }
    expect(count).toBeGreaterThan(makers.length - 1);
  });
  it('nothing is drawn under the least share a pixel can show', () => {
    expect(BOX_FADE.least).toBeGreaterThan(0);
    expect(BOX_FADE.least).toBeLessThanOrEqual(1 / 255);
  });
});
