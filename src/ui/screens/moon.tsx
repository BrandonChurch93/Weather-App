// Screen 8, Moon (kit/spec/SCREENS.md, section 4): how much of the moon is
// lit. No hour chart. The glass moon and its stars are the world's.

import { copy } from '../copy';
import type { ScreenDefinition } from './contract';
import { readingParts } from './reading/parts';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { instrumentName } from './shared/pictureNames';

/** The crescent is drawn narrower than the glyph's box by this share of its side (3 px of 20); the word closes up to it as the approved pictures set it. */
const GLYPH_TRIM = 0.15;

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
      facts: [
        { label: copy.factLabel.moonset, values: [values.get('moon.set')] },
        { label: copy.factLabel.moonrise, values: [values.get('moon.rise')] },
        { label: copy.factLabel.fullMoon, values: [values.get('moon.next_full')] },
      ],
    });
    return [...parts, ...pictureParts(props.frame, 'moon', props.state.bare ? undefined : instrumentName('moon', values), true)];
  },
};

export default moved(moon);
