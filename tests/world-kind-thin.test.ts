// A body of the world's glass that is all vapour thins with its opacity (a first form). On a change of kind on Now the
// old body, all vapour, thins to a least opacity and is changed there for the new one (src/motion/stageMove.ts,
// KIND_BODIES). The gathered vapour is lit by light() and is far brighter than what stands behind it, so a share of it
// by the opacity alone still read whole and pale: MEASURED on main 91acc4e9, Now, Hurricane to Blizzard, the spiral
// stood whole at share 0.371 and was gone at 0.379. A dress that names `arrival.thin` cuts its vapour's cover by that
// power of the opacity as well. Pinned here: the text's line, where it stands, that a dress which names none is drawn
// as it was, and that the hurricane's and the streams' dresses name theirs. No pixel is read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HURRICANE } from '../src/world/glass/hurricane';
import { glassFrag } from '../src/world/glass/shaders';
import { STREAMS } from '../src/world/glass/streams';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('a body all vapour thins with its opacity', () => {
  it('cuts the gathered cover by a named power of the opacity, after the outline and before the vapour is made', () => {
    const forms = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, smallArrival: true });
    const line = '    gather *= safePow(uSmallArrival.z, uSmallThin);\n';
    expect(forms.split(line).length).toBe(2);
    expect(forms.split('uniform float uSmallThin;\n').length).toBe(2);
    const at = forms.indexOf(line);
    expect(at).toBeGreaterThan(forms.indexOf('  if(uEdgeCover > 0.0){ float aq = dot(N, V);'));
    expect(forms.indexOf('    arrMist = vec4(arrLit * gather, gather);\n')).toBe(at + line.length);
    // the glass itself is not cut by it: the line stands in the forming's own block, on the vapour's cover alone
    expect(forms.slice(at, at + line.length)).not.toContain('arrGlass');
  });

  it('is not in the text of a small body with no arrival, nor of the large cloud', () => {
    expect(glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true })).not.toContain('uSmallThin');
    expect(glassFrag(0, true)).not.toContain('uSmallThin');
  });

  it('is 0 for a dress that names none (the power 0 of any opacity is 1: as it was) and 2 on the hurricane and the streams', () => {
    const dress = read('src/world/glass/dress.ts');
    expect(dress.split('    own.uSmallThin = { value: opts.arrival?.thin ?? 0 };\n').length).toBe(2);
    expect(HURRICANE.dress.arrival).toEqual({ thin: 2 });
    expect(STREAMS.dress.arrival).toEqual({ thin: 2 });
    // at the least opacity of a change of kind (0.2) the cover is a twenty-fifth of what it was
    const thin = HURRICANE.dress.arrival?.thin ?? 0;
    expect(0.2 ** thin).toBeCloseTo(0.04, 12);
    expect(1 ** thin).toBe(1); // whole, the body is as it was
  });
});
