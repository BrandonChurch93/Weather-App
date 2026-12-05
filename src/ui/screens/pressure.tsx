// Screen 6, Pressure (kit/spec/SCREENS.md, section 4): the pressure in full,
// two facts (R19). The barometer ring and its needle are the world's.

import { copy } from '../copy';
import type { ScreenDefinition } from './contract';
import { readingParts } from './reading/parts';

const pressure: ScreenDefinition = {
  route: 'pressure',
  title: copy.page.pressure,
  standIn: false,
  parts(props) {
    const { values } = props;
    return readingParts(props, {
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
  },
};

export default pressure;
