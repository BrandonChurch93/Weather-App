// Screen 4, Wind (kit/spec/SCREENS.md, section 4): the wind in full. The
// compass ring and its arrow are the world's.

import { copy } from '../copy';
import type { ScreenDefinition, ValueName } from './contract';
import { bodyLeftOut, markLayoutOf, markParts } from './reading/marks';
import { readingParts } from './reading/parts';
import { WIND_MARKS } from './reading/places';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { instrumentName } from './shared/pictureNames';

const SIDES = ['north', 'east', 'south', 'west'] as const;
/** The values Wind's ring and arrow are the figures of (the stage's `NO_WEATHER.reads.wind`). */
export const WIND_RING_READS: readonly ValueName[] = ['wind.speed', 'wind.deg'];

/**
 * The sides of the ring the wind comes from: "W" lights west, "NW" north and
 * west, and a three-letter point ("WNW") the side it leans to, its first letter.
 */
export function litSides(short: string | undefined): readonly (typeof SIDES)[number][] {
  if (short === undefined) return [];
  const letters = short.length === 3 ? short.slice(0, 1) : short;
  return SIDES.filter((side) => letters.includes(copy.windMark[side]));
}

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
    const lit = speed !== undefined && speed.raw === 0 ? [] : litSides(dir?.text);
    const layout = markLayoutOf(props.frame);
    const places = layout === undefined ? undefined : WIND_MARKS[layout];
    // The letters stand on the ring: none where the ring has no figure to show (the values the stage's ring reads).
    const marks = places === undefined || bodyLeftOut(props, WIND_RING_READS) ? [] : SIDES.map((side) => ({ id: side, text: copy.windMark[side], place: places[side], lit: lit.includes(side) }));
    const parts = readingParts(props, {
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
    return [...parts, ...markParts(props, 'wind', marks), ...pictureParts(props.frame, 'wind', props.state.bare ? undefined : instrumentName('wind', values), true)];
  },
};

export default moved(wind);
