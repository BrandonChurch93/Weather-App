// Screen 8, Moon (kit/spec/SCREENS.md, section 4): how much of the moon is
// lit. No hour chart. The glass moon and its stars are the world's.

import { copy } from '../copy';
import type { ScreenDefinition, Value } from './contract';
import { readingParts } from './reading/parts';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { instrumentName } from './shared/pictureNames';

/** The crescent is drawn narrower than the glyph's box by this share of its side (3 px of 20); the word closes up to it as the approved pictures set it. */
const GLYPH_TRIM = 0.15;

/**
 * The moon's two times in the order they come: the set first as the pictures have it (the made day: it sets at
 * 11:46 PM and rises at 10:45 AM the day after), the rise first when it comes sooner. SEEN on a live page of
 * Utqiagvik, Dec 13, 2026, 8:21 AM its time: "MOONSET 7:29 PM" stood before "MOONRISE 3:19 PM" of the same day.
 */
export function riseAndSet(set: Value | undefined, rise: Value | undefined): { label: string; values: (Value | undefined)[] }[] {
  const pair = [{ label: copy.factLabel.moonset, values: [set] }, { label: copy.factLabel.moonrise, values: [rise] }];
  return typeof set?.raw === 'number' && typeof rise?.raw === 'number' && rise.raw < set.raw ? pair.reverse() : pair;
}

const moon: ScreenDefinition = {
  route: 'moon',
  title: copy.page.moon,
  standIn: false,
  parts(props) {
    const { values } = props;
    const parts = readingParts(props, {
      page: 'moon',
      label: copy.readingLabel.moon,
      glyphTrim: GLYPH_TRIM,
      reading: values.get('moon.lit'),
      line: values.get('moon.phase')?.text,
      sentence: values.get('moon.outlook'),
      facts: [...riseAndSet(values.get('moon.set'), values.get('moon.rise')), { label: copy.factLabel.fullMoon, values: [values.get('moon.next_full')] }],
    });
    return [...parts, ...pictureParts(props.frame, 'moon', props.state.bare ? undefined : instrumentName('moon', values), true)];
  },
};

export default moved(moon);
