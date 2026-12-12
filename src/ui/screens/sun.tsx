// Screen 7, Sun (kit/spec/SCREENS.md, section 4): the next sunset or sunrise
// (R21). No hour chart. The arch and its sun are the world's.

import { copy } from '../copy';
import type { ScreenDefinition } from './contract';
import { markLayoutOf, markParts, type Mark } from './reading/marks';
import { readingParts } from './reading/parts';
import { SUN_MARKS } from './reading/places';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { instrumentName } from './shared/pictureNames';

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
    // The two times at the feet of the arch: the sunrise at the left, the sunset at the right. An absent time leaves its foot bare.
    const layout = markLayoutOf(props.frame);
    const places = layout === undefined ? undefined : SUN_MARKS[layout];
    const rise = values.get('sun.rise');
    const set = values.get('sun.set');
    const marks: Mark[] = [];
    if (places !== undefined && !props.state.bare) {
      if (rise !== undefined) marks.push({ id: 'rise', text: rise.text, place: places.rise });
      if (set !== undefined) marks.push({ id: 'set', text: set.text, place: places.set });
    }
    const parts = readingParts(props, {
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
    return [...parts, ...markParts(props, 'sun', marks), ...pictureParts(props.frame, 'sun', props.state.bare ? undefined : instrumentName('sun', values), true)];
  },
};

export default moved(sun);
