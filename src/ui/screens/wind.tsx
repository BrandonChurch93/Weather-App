// Screen 4, Wind (kit/spec/SCREENS.md, section 4): the wind in full. The
// compass ring and its arrow are the world's.

import { copy } from '../copy';
import type { ScreenDefinition } from './contract';
import { figureCame, markLayoutOf, markParts } from './reading/marks';
import { readingParts } from './reading/parts';
import { WIND_MARKS } from './reading/places';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { instrumentName } from './shared/pictureNames';

const SIDES = ['north', 'east', 'south', 'west'] as const;
/** The values the ring and its arrow are the figures of (the stage's `NO_WEATHER.reads.wind`). */
export const WIND_FIGURE = ['wind.speed', 'wind.deg'] as const;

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
    // The line is the direction in words; in calm air it reads "Calm" and the reading is "0 mph" (SCREENS, section 4).
    // SEEN on a Live page, Boise, Dec 13, 2026, 11:47 PM: "Calm" as the reading over "Calm" as the line. And a speed
    // under half a mph that was not 0 had the reading "Calm" and no line. Calm is the value's own word (row 41).
    const calm = speed !== undefined && (speed.text === copy.calm || speed.raw === 0);
    const point = dir !== undefined ? (copy.compass.short as readonly string[]).indexOf(dir.text) : -1;
    const line = calm ? copy.calm : point >= 0 ? copy.windFrom.canonical(copy.compass.word[point]!) : undefined;
    const lit = calm ? [] : litSides(dir?.text);
    const layout = markLayoutOf(props.frame);
    const places = layout === undefined ? undefined : WIND_MARKS[layout];
    // The four letters stand round a ring: with no speed and no bearing the stage draws none, and the letters go with it.
    const marks = places === undefined || !figureCame(values, WIND_FIGURE) ? [] : SIDES.map((side) => ({ id: side, text: copy.windMark[side], place: places[side], lit: lit.includes(side) }));
    const parts = readingParts(props, {
      page: 'wind',
      label: copy.readingLabel.wind,
      reading: calm && speed !== undefined ? { ...speed, text: `0 ${copy.unit.speed}` } : speed,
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
