// Screen 1, Now (kit/spec/SCREENS.md 4): the place block, the hero block, the
// next hours, the four readings and the week's labels. The sculpture, the
// plates, the small icons and the ring are the world's; the labels here sit
// where SCREENS puts them. Each layout's parts are in `now/`.
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { desktopParts } from './now/desktop';
import { ipadParts } from './now/ipad';
import { phoneParts } from './now/phone';
import { glanceParts, shortParts } from './now/small';

function laidOut(props: ScreenProps): ScreenPart[] {
  switch (props.frame.layout) {
    case 'ipad':
      return ipadParts(props);
    case 'iphone':
      return phoneParts(props);
    case 'short':
      return shortParts(props);
    case 'glance':
      return glanceParts(props);
    default:
      return desktopParts(props);
  }
}

/** A bare state (SCREENS.md 5) hides every number: the place block and the hero block stay, with the state's words. */
function parts(props: ScreenProps): ScreenPart[] {
  const all = laidOut(props);
  return props.state.bare ? all.filter((part) => part.name === 'place' || part.name === 'hero') : all;
}

const now: ScreenDefinition = {
  route: 'now',
  title: copy.tab.now,
  standIn: false,
  parts,
};

export default now;
