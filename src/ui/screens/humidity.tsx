// Screen 5, Humidity (kit/spec/SCREENS.md, section 4): the humidity in full.
// The glass drop is the world's.

import { copy } from '../copy';
import type { ScreenDefinition, Values } from './contract';
import { readingParts } from './reading/parts';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { instrumentName } from './shared/pictureNames';

/**
 * The drop is drawn narrower than the glyph's box by this share of its side; the word closes up to it as the
 * approved pictures set it: "HUMIDITY" starts 19.4 px from the margin on Desktop 5 and iPad 5 and 18.2 px on iPhone 5.
 */
const GLYPH_TRIM = 0.233;

/**
 * R18: the third fact reads LOWEST TONIGHT when the nearest whole hour is
 * from 4 PM to 3 AM and LOWEST TODAY otherwise. The hour is read from its
 * written label (`hour[1]` is that hour), so no clock is asked.
 */
function lowestLabel(values: Values): string {
  const written = new RegExp(`^(\\d{1,2}) (${copy.unit.am}|${copy.unit.pm})$`).exec(values.get('hour[1].label')?.text ?? '');
  if (written === null) return copy.factLabel.lowestTonight;
  const hour = (Number(written[1]) % 12) + (written[2] === copy.unit.pm ? 12 : 0);
  return hour >= 16 || hour <= 3 ? copy.factLabel.lowestTonight : copy.factLabel.lowestToday;
}

const humidity: ScreenDefinition = {
  route: 'humidity',
  title: copy.page.humidity,
  standIn: false,
  parts(props) {
    const { values } = props;
    const dew = values.get('hum.dew');
    const parts = readingParts(props, {
      page: 'humidity',
      label: copy.readingLabel.humidity,
      glyphTrim: GLYPH_TRIM,
      reading: values.get('hum.value'),
      line: dew !== undefined ? copy.dewPoint(dew.text) : undefined,
      sentence: values.get('hum.outlook'),
      facts: [
        { label: copy.factLabel.comfort, values: [values.get('hum.comfort')] },
        { label: copy.factLabel.visibility, values: [values.get('hum.visibility')] },
        { label: lowestLabel(values), values: [values.get('hum.low_tonight')] },
      ],
      chart: 'hum',
    });
    return [...parts, ...pictureParts(props.frame, 'humidity', props.state.bare ? undefined : instrumentName('humidity', values), true)];
  },
};

export default moved(humidity);
