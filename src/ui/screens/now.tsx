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
import { announceParts } from './shared/announce';
import { hourItem, listParts, shownOf } from './shared/list';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { showcaseName } from './shared/pictureNames';

/** The name of the part that reads the hours aloud as a list. */
export const HOURS_LIST = 'own:said-hours';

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
  // The showcase's name read aloud, over the box it is staged to (SCREENS 9). In an opening it comes with the condition.
  const pictured = [...all, ...pictureParts(props.frame, 'now', showcaseName(props.values), false, 'condition')];
  if (props.frame.layout === 'glance') return pictured;
  // "Next hours" as a list read aloud: the hours this layout shows after now, at the place of the first (SCREENS 9).
  const hours = shownOf(all, 'hour').filter((k) => k >= 1);
  const first = all.find((part) => part.name === `hour:${hours[0]}`);
  // And what is said once when the place in view changes or a warning for it is new (SCREENS 9).
  const named = [...pictured, ...listParts(HOURS_LIST, copy.readAloud.hours, hours.map((k) => hourItem(props.values, k)), first?.at, 'hours'), ...announceParts(props.values)];
  // R50: the swipe from place to place, on every layout but Glance, while there is a saved place to go to.
  // Desktop has it for a finger on a touch screen.
  return props.values.count('place') === 0 ? named : [...named, placeSwipe(props)];
}

const now: ScreenDefinition = {
  route: 'now',
  title: copy.tab.now,
  standIn: false,
  parts,
};

export default moved(now);
