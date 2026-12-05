// Screen 4, Wind (kit/spec/SCREENS.md, section 4): the wind in full. The
// compass ring and its arrow are the world's.

import { copy } from '../copy';
import type { ScreenDefinition } from './contract';
import { readingParts } from './reading/parts';

const wind: ScreenDefinition = {
  route: 'wind',
  title: copy.page.wind,
  standIn: false,
  parts(props) {
    const { values } = props;
    const speed = values.get('wind.speed');
    const dir = values.get('wind.dir');
    // The line is the direction in words; in calm air it reads "Calm".
    const point = dir !== undefined ? (copy.compass.short as readonly string[]).indexOf(dir.text) : -1;
    const line = speed !== undefined && speed.raw === 0 ? copy.calm : point >= 0 ? copy.windFrom.canonical(copy.compass.word[point]!) : undefined;
    return readingParts(props, {
      page: 'wind',
      label: copy.readingLabel.wind,
      reading: speed,
      line,
      sentence: values.get('wind.outlook'),
      facts: [
        { label: copy.factLabel.gusts, values: [values.get('wind.gust')] },
        { label: copy.factLabel.direction, values: [dir, values.get('wind.deg')] },
        { label: copy.factLabel.scale, values: [values.get('wind.scale')] },
      ],
      chart: 'wind',
    });
  },
};

export default wind;
