// An icon box in a move (settings: BOX_FADE; fault 440): the whole icon is mixed over what is behind it by the share the
// interface hands it, unstepped, in its dresses at rest with the glass's forming named. The glass throws where a dress
// that is not a small body is told to form (src/world/glass/dress.ts, `arrival`), so every dress a box can wear is held
// here to be a small body's: a solid that names its blur, rim, fire or milk, or a small body's floor or slab.
import { describe, expect, it } from 'vitest';
import type { GlassDressOptions } from '../src/world/glass/dress';
import { fadingDress, wearOf } from '../src/world/small';
import { WHOLE } from '../src/world/small/arrival';
import { BOX_FADE, DOOR, DRAWN_CODES } from '../src/world/small/settings';

const smallBody = (o: GlassDressOptions): boolean =>
  o.body === 'solid' && [o.blur, o.rim, o.fire, o.milk, o.floorM, o.slabM, o.slabReachM, o.reachM, o.slabMirror, o.slabDew].some((one) => one !== undefined);

describe('the small things: an icon box fades as a whole in a move', () => {
  it('every dress a box can wear, at both sizes and mirrored, is a small body and can be told its share', () => {
    let count = 0;
    for (const scale of ['small', 'medium'] as const) for (const code of DRAWN_CODES as readonly string[]) for (const mirrored of [false, true]) {
      const wears = wearOf(code, scale, mirrored && (DOOR.titleCodes as readonly string[]).includes(code) ? 'title' : 'box', mirrored, WHOLE);
      expect(wears, code).not.toBeNull();
      for (const wear of wears!) { const fading = fadingDress(wear.opts); expect(smallBody(fading), `${code} ${scale}`).toBe(true); expect(fading.arrival, `${code} ${scale}`).toBeDefined(); count += 1; }
    }
    expect(count).toBeGreaterThan((DRAWN_CODES as readonly string[]).length * 4 - 1);
  });
  it('a dress that names its own forming keeps it; one that names none is given the plain one, and nothing else of it changes', () => {
    const own = { body: 'solid', rim: 1, arrival: { cover: 0.3 } } as unknown as GlassDressOptions, none = { body: 'solid', rim: 1, edgeCoverPx: 1.5 } as unknown as GlassDressOptions;
    expect(fadingDress(own).arrival).toBe(own.arrival);
    expect(fadingDress(none)).toEqual({ ...none, arrival: {} });
  });
  it('nothing is drawn under the least share a pixel can show', () => {
    expect(BOX_FADE.least).toBeGreaterThan(0);
    expect(BOX_FADE.least).toBeLessThanOrEqual(1 / 255);
  });
});
