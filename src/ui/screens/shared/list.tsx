// The lists read aloud (kit/spec/SCREENS.md 9, Names read aloud): "Next hours" with items like "8 PM, rain,
// 40 percent, 62 degrees" and "This week" with items like "Friday, sunny, high 86, low 58". The hours and the days
// a screen shows are type beside objects of the scene, each its own part, so no element of the page held them as a
// list. Here is that element: a list of whole words, not seen and taking no pointer, at the place of the thing it
// names. FOUND Dec 12, 2026: the sentences were in the copy and no screen spoke them.
import { copy } from '../../copy';
import type { ScreenPart, Values } from '../contract';

/** In the page for a screen reader, not on the screen: one px, cut away. */
const UNSEEN = { position: 'absolute', left: 0, top: 0, width: 1, height: 1, margin: 0, padding: 0, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', listStyle: 'none', pointerEvents: 'none' } as const;

const digits = (text: string): string => text.replace(copy.unit.degree, '').trim();

/** An hour as an item: "8 PM, rain, 40 percent, 62 degrees"; with no chance of rain written, "9 PM, cloudy, 61 degrees". */
export function hourItem(values: Values, k: number): string | undefined {
  const label = values.get(`hour[${k}].label`);
  const temp = values.get(`hour[${k}].temp`);
  if (!label || !temp) return undefined;
  const icon = values.get(`hour[${k}].icon`);
  const pop = values.get(`hour[${k}].pop`);
  if (icon && pop) return copy.readAloud.hour(label.spoken, icon.spoken, digits(pop.text.replace(copy.unit.percent, '')), digits(temp.text));
  return [label.spoken, icon?.spoken.toLowerCase(), pop?.spoken, temp.spoken].filter((said) => said !== undefined).join(', ');
}

/** A day as an item: "Friday, sunny, high 86, low 58"; with a value absent, the day's name alone. */
export function dayItem(values: Values, d: number): string | undefined {
  const name = values.get(`day[${d}].name`);
  if (!name) return undefined;
  const high = values.get(`day[${d}].high`);
  const low = values.get(`day[${d}].low`);
  const icon = values.get(`day[${d}].icon`);
  return high && low && icon ? copy.readAloud.day(name.spoken, icon.spoken, digits(high.text), digits(low.text)) : name.spoken;
}

/** The numbers of the hours (or the days) the parts show, in order: from the names `hour:3`, `day:0`. */
export function shownOf(parts: readonly ScreenPart[], kind: 'hour' | 'day'): number[] {
  const found = new Set<number>();
  for (const part of parts) if (part.name.startsWith(`${kind}:`)) found.add(Number(part.name.slice(kind.length + 1)));
  return [...found].filter((n) => Number.isInteger(n)).sort((a, b) => a - b);
}

/**
 * The list as a part, or none with nothing to say. `name`: the part's name; `at`: the place of the thing it names
 * (the first of its parts), so a reader's mark stands there; `arrives`: the arrival of an opening it follows.
 */
export function listParts(name: `own:${string}`, label: string, items: readonly (string | undefined)[], at: ScreenPart['at'] | undefined, arrives?: ScreenPart['arrives']): ScreenPart[] {
  const said = items.filter((item): item is string => item !== undefined && item !== '');
  if (said.length === 0) return [];
  return [
    {
      name,
      ...(arrives ? { arrives } : {}),
      // The place alone: a box of no size, so it lies over nothing a pointer could want.
      at: at ? { ...at, width: undefined, height: undefined } : { x: 0, y: 0, space: 'frame' },
      block: false,
      content: (
        <ul role="list" aria-label={label} data-list={name} style={UNSEEN}>
          {said.map((item) => <li role="listitem" key={item}>{item}</li>)}
        </ul>
      ),
    },
  ];
}
