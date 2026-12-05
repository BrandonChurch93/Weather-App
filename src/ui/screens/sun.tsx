// Screen 7, Sun (kit/spec/SCREENS.md, section 4): the next sunset or sunrise
// (R21). No hour chart. The arch and its sun are the world's.

import { copy } from '../copy';
import type { ScreenDefinition } from './contract';
import { readingParts } from './reading/parts';

const sun: ScreenDefinition = {
  route: 'sun',
  title: copy.page.sun,
  standIn: false,
  parts(props) {
    const { values } = props;
    // From sunset to sunrise the page turns to the sunrise (R21).
    const toSunrise = values.get('sun.next')?.raw === 'sunrise';
    const time = values.get('sun.next_time');
    const until = values.get('sun.until');
    // No such event in the next 24 hours: the reading is hidden and the line says so.
    const line = time !== undefined ? until?.text : values.get('sun.next') !== undefined ? (toSunrise ? copy.noSunrise : copy.noSunset) : undefined;
    return readingParts(props, {
      page: 'sun',
      label: toSunrise ? copy.readingLabel.sunrise : copy.readingLabel.sunset,
      reading: time,
      line,
      sentence: values.get('sun.outlook'),
      facts: toSunrise
        ? [
            { label: copy.factLabel.sunset, values: [values.get('sun.set')] },
            { label: copy.factLabel.daylight, values: [values.get('sun.daylight')] },
            { label: copy.factLabel.firstLight, values: [values.get('sun.first_light')] },
          ]
        : [
            { label: copy.factLabel.sunrise, values: [values.get('sun.rise')] },
            { label: copy.factLabel.daylight, values: [values.get('sun.daylight')] },
            { label: copy.factLabel.lastLight, values: [values.get('sun.last_light')] },
          ],
    });
  },
};

export default sun;
