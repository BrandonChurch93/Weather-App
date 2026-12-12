// Screen 6, Pressure (kit/spec/SCREENS.md, section 4): the pressure in full,
// two facts (R19). The barometer ring and its needle are the world's.

import { copy } from '../copy';
import type { ScreenDefinition } from './contract';
import { markLayoutOf, markParts } from './reading/marks';
import { readingParts } from './reading/parts';
import { PRESSURE_MARKS } from './reading/places';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { instrumentName } from './shared/pictureNames';

const pressure: ScreenDefinition = {
  route: 'pressure',
  title: copy.page.pressure,
  standIn: false,
  parts(props) {
    const { values } = props;
    const layout = markLayoutOf(props.frame);
    const places = layout === undefined ? undefined : PRESSURE_MARKS[layout];
    const marks = places === undefined ? [] : (['low', 'high'] as const).map((end) => ({ id: end, text: copy.pressureMark[end], place: places[end] }));
    const parts = readingParts(props, {
      page: 'pressure',
      label: copy.readingLabel.pressure,
      reading: values.get('pres.value'),
      line: values.get('pres.trend')?.text,
      sentence: values.get('pres.outlook'),
      facts: [
        { label: copy.factLabel.next6Hours, values: [values.get('pres.next6')] },
        { label: copy.factLabel.past3Hours, values: [values.get('pres.past3')] },
      ],
      chart: 'pres',
    });
    return [...parts, ...markParts(props, 'pressure', marks), ...pictureParts(props.frame, 'pressure', props.state.bare ? undefined : instrumentName('pressure', values), true)];
  },
};

export default moved(pressure);
