// THE SPECKS' OWN LIGHT BY NIGHT (settings: NIGHT_SPECKS). The fine bubbles in Tonight's tube (./tube.ts) and in Wind's streams (./windbubbles.ts) are drawn by the
// pillars' bubbles' speck program (src/world/weather/shaders.ts), which lights a speck by the frame's sun and sky alone: by night that is next to nothing, and the
// bubbles a visitor saw at dusk were gone. Here the program's vertex text is taken BY IMPORT and given one more light, a small pale light of the speck's own
// (`uOwn`), added to what the frame's light gives; the fragment text is the pillars' own, unchanged. No new shader text is written: the pillars' is read and one
// line of it is added to, and the making fails loudly if that line is no longer there.
import { BUBBLE_VERT } from '../weather/shaders';
import { byNight, ownShareOf } from './ownlight';
import { NIGHT_SPECKS } from './settings';

const DECLARED = 'uniform vec2 uRT;', LIT = '* aBub.w * min(px * px, 1.0);';

/** A speck program's vertex text with the light of the speck's own added (`uOwn`, linear, for a speck of light 1). Throws if the text is not the pillars' speck text. */
export function ownSpeckVert(text: string): string {
  if (text.split(DECLARED).length !== 2 || text.split(LIT).length !== 2) throw new Error("specks: the pillars' speck text has changed; its own light cannot be added");
  return text.replace(DECLARED, `${DECLARED} uniform vec3 uOwn;`).replace(LIT, `${LIT.slice(0, -1)} + uOwn * aBub.w * min(px * px, 1.0);`);
}

/** The pillars' bubbles' vertex text with the speck's own light. */
export const OWN_SPECK_VERT = ownSpeckVert(BUBBLE_VERT);

/** The speck's own light at a height of the sun (degrees): none from the horizon up, whole from the night's full depth down, held against the hour as the small things' own lights are; none where no height is told. */
export function nightSpeckLight(sunDeg: unknown): [number, number, number] {
  const share = NIGHT_SPECKS.amount * byNight(sunDeg) * ownShareOf(sunDeg);
  return [NIGHT_SPECKS.rgb[0] * share, NIGHT_SPECKS.rgb[1] * share, NIGHT_SPECKS.rgb[2] * share];
}
