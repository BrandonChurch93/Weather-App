// ONE RAIN IN A JAR (the lead's D1350, Dec 13, 2026; src/world/land/dome-inside.ts, `stageJarInside`, and the family's
// icons drawer, src/world/family/index.ts). MEASURED before it (iPhone, Places to Now, 240 frames a move): the rain
// cloud's icon in a jar let its own three drops fall over the rain's fall, and they hung on under the cloud after the
// fall had left. Now the jar that gets the rain's fall hands its icon `drops: 0` and the drawer leaves the icon's own
// drops out; a rainy code in a jar with no fall keeps them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { DOME_WEATHER, stageJarInside } from '../src/world/land/dome-inside';
import { JARS } from '../src/world/land/settings';
import { config } from './camera-shared';

/** The stage's two boxes of one jar, as the scene lays them. */
const twoBoxes = (kind: string, index = 3): WorldObject[] => {
  const at = { position: [0.5, 1, -0.25] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: [1, 1, 1] as [number, number, number] };
  return [
    { id: `places.dome.${index}.weather`, part: DOME_WEATHER, unit: 'places', at, box: [0.6, 0.4, 0.3], values: { index, kind, piece: 'body' } },
    { id: `places.dome.${index}.fall`, part: DOME_WEATHER, unit: 'places', at: { ...at, position: [0.5, 0.4, -0.25] }, box: [0.6, 0.7, 0.3], values: { index, kind, piece: 'fall', gapM: 0.7 } },
  ] as unknown as WorldObject[];
};
const iconOf = (objects: readonly WorldObject[], index: number) => objects.find((one) => one.id === `places.dome.${index}.icon`)!;

describe('family-jar-one-rain: a jar of Places holds one rain', () => {
  it('the jar that gets the rain\'s fall hands its icon `drops: 0`', () => {
    for (const kind of ['rain', 'rainbow', 'showers', 'heavy_rain']) {
      expect(config.kinds[kind]?.rateMmH, kind).toBeGreaterThan(0);
      const objects = twoBoxes(kind);
      stageJarInside(objects, 'I12', 0.84, config.kinds);
      expect(objects.map((one) => one.part), kind).toEqual([DOME_WEATHER, DOME_WEATHER, JARS.icons, 'rain']);
      expect(iconOf(objects, 3).values.drops, kind).toBe(0);
    }
  });

  it('a rainy code in a jar with no fall keeps its drops: a dry kind\'s jar, and the second wet jar of a frame (the rain draws one fall a frame)', () => {
    const dry = twoBoxes('sunny');
    stageJarInside(dry, 'I12', 0.84, config.kinds);
    expect(dry.map((one) => one.part)).toEqual([DOME_WEATHER, DOME_WEATHER, JARS.icons]);
    expect('drops' in iconOf(dry, 3).values).toBe(false);
    const two = twoBoxes('rain');
    stageJarInside(two, 'I12', 0.84, config.kinds);
    two.push(...twoBoxes('rain', 4));
    stageJarInside(two, 'I12', 0.84, config.kinds);
    expect(two.filter((one) => one.part === 'rain')).toHaveLength(1);
    expect(iconOf(two, 3).values.drops).toBe(0);
    expect('drops' in iconOf(two, 4).values).toBe(false);
  });

  it('the drawer leaves such an icon\'s drop piece out before a dress is made for it (read in the drawer\'s text: no draw here)', () => {
    const text = readFileSync(new URL('../src/world/family/index.ts', import.meta.url), 'utf8');
    const skip = text.indexOf("if (piece.place === 'drop' && icon.values.drops === 0) continue;");
    const dress = text.indexOf('const one = clothes.get(`${row && piece.fire ? key : weekKey}|${piece.name}');
    expect(skip).toBeGreaterThan(0);
    expect(dress).toBeGreaterThan(skip);
    expect(text.slice(skip, dress).includes('clothes.get(')).toBe(false);
  });
});
