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
import { placeSwipe } from './now/swipe';
import { moved } from './shared/move';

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
  if (props.state.bare) return all.filter((part) => part.name === 'place' || part.name === 'hero');
  // R50: the swipe from place to place, on every layout but Glance, while there is a saved place to go to.
  // Desktop has it for a finger on a touch screen.
  return props.frame.layout === 'glance' || props.values.count('place') === 0 ? all : [...all, placeSwipe(props)];
}

const now: ScreenDefinition = {
  route: 'now',
  title: copy.tab.now,
  standIn: false,
  parts,
};

export default moved(now);
