// Screen 1, Now (kit/spec/SCREENS.md 4): the place block, the hero block, the
// next hours, the four readings and the week's labels. The sculpture, the
// plates, the small icons and the ring are the world's; the labels here sit
// where SCREENS puts them. Each layout's parts are in `now/`.
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { desktopParts } from './now/desktop';

function parts(props: ScreenProps): ScreenPart[] {
  return desktopParts(props);
}

const now: ScreenDefinition = {
  route: 'now',
  title: copy.tab.now,
  standIn: false,
  parts,
};

export default now;
