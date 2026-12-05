// STAND-IN (`screen-humidity` in parts/PARTS.json): a plain block naming the screen.
// The screen's owner replaces this file; README.md beside it says how.
import { copy } from '../copy';
import { standInScreen } from './standIn';

export const STAND_IN = true;

export default standInScreen('humidity', copy.page.humidity);
