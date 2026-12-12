// Screen 14, Warning (kit/spec/SCREENS.md, section 4): the warning in the
// weather service's own words on a glass sheet over the Storm page. The
// sheet is one part, a dialog, and holds its own close control; the storm
// behind it is the world's. The measuring rod keeps its marks, as on Desktop
// 14, iPad 14 and iPhone 14: they are drawn first, so the sheet stands over
// the ones it covers, as it stands over the rod.

import { copy } from '../copy';
import type { ScreenDefinition } from './contract';
import { SHEET, type Group3Layout } from './group3/places';
import { Sheet, sheetLimit } from './group3/sheet';
import { rodParts } from './group3/storm';
import { moved } from './shared/move';
import { shortPanel } from '../frame/sheet';

/** The Glance layout: the sheet fills the frame under the top row. */
const SHORT_TOP = 60;

const warning: ScreenDefinition = {
  route: 'warning',
  title: copy.screen.warning,
  standIn: false,
  parts(props) {
    const { frame, values } = props;
    const reference = frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'iphone';
    // The frame's line (Dec 12, 2026; src/ui/frame/sheet.ts): on Short "Warning uses the iPad panel" (SCREENS, the Short layout), in px of the frame.
    const panel = frame.layout === 'short' ? shortPanel(frame) : null;
    const layout: Group3Layout = reference ? (frame.layout as Group3Layout) : panel ? 'ipad' : 'iphone';
    const box = SHEET[layout].box;
    const px = reference ? (n: number) => frame.px(n) : (n: number) => n;
    const tornado = /tornado/i.test(values.get('storm.event')?.text ?? '');
    return [
      ...rodParts(props),
      {
        name: 'own:sheet',
        title: true,
        role: 'dialog',
        spoken: tornado ? copy.readAloud.warning.tornado : /hurricane/i.test(String(props.values.get('storm.event')?.raw ?? '')) ? copy.readAloud.warning.hurricane : copy.readAloud.warning.severeThunderstorm,
        // On iPhone the sheet runs from its top to the foot of the frame, at the frame's own width.
        at: panel
          ? { ...panel, space: 'frame', from: ['left', 'top'] }
          : !reference
          ? { x: 0, y: SHORT_TOP, width: frame.W, height: Math.max(0, frame.H - SHORT_TOP), space: 'frame', from: ['left', 'top'] }
          : layout === 'iphone'
            ? { x: 0, y: frame.y(box.top, 'top'), width: frame.W, height: Math.max(0, frame.H - frame.y(box.top, 'top')), space: 'frame', from: ['left', 'top'] }
            : { x: box.left, y: box.top, width: box.width, height: box.height, from: ['left', 'top'] },
        block: { limit: sheetLimit(props) },
        content: <Sheet {...props} layout={layout} px={px} />,
      },
    ];
  },
};

export default moved(warning);
