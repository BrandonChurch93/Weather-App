// The width of a word in the row word type or the tab pill's own, from the font itself (its advance widths, through a 2D
// canvas): what `interfacePanels` asks of its caller. The page is the one place that can measure;
// the runtime and the film read the result. With the font not loaded the widths are a fallback's,
// so the page calls this only once its fonts are ready (as capture waits for them).

import { TYPE_ROLES } from '../type/roles';
import type { LayoutName } from '../layout/layout';
import type { WordWidth } from './panels';
import { textSizeNow } from '../screens/shared/textSize';

let pen: CanvasRenderingContext2D | null = null;

/**
 * Word widths at scale 1 for a layout, CSS px; null where there is no canvas to measure with. AT THE PAGE'S TEXT SIZE (R44, the
 * root's `--f`, 1.0 to 1.3; 1 in capture): the words stand that much wider on the page, and the glass the canvas forms from these
 * widths (panels.ts, `tabPillBoxes`, the Back pill) is as wide as they are. MEASURED on a visitor's own window at 320x640 at text
 * size 1.3 on main 304ddf4d (Dec 14, 2026): the pill's glass kept 1.0's width, about 232 px, under words 261.5 px wide, so the
 * word Now began about 9 px inside the rim where 1.0 has 24.
 */
export function fontWordWidth(layout: LayoutName): WordWidth | null {
  if (typeof document === 'undefined') return null;
  pen ??= document.createElement('canvas').getContext('2d');
  if (pen === null) return null;
  const to = pen;
  return (word, lit, which = 'rowWord') => {
    // The tab pill's words are set in their own type (src/ui/type/tabWord.ts), so their pill is as wide as they are drawn.
    const role = TYPE_ROLES[which];
    const size = role.size[layout === 'desktop' || layout === 'ipad' ? layout : 'iphone'];
    to.font = `${lit ? (role.litWeight ?? role.weight) : role.weight} ${size}px Inter`;
    return to.measureText(word).width * textSizeNow();
  };
}
