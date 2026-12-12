// Fault 112's pin for the stage (the lead's order of Dec 6, 2026, 6:33 AM MT): on This Week the seven pillars stand each over its own
// day's label, on the three sizes, and no pillar and no icon stands over a label or over the summary's words. The labels and the
// summary are the screen's own parts as the page places them (`SCREENS.week.parts`, `placeStyle`); the pillars and their icons are
// the stage's own frame, seen by its own camera.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { Vec3, WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { createSource } from '../src/data/source';
import { stageFrame } from '../src/scenes';
import { seenBox } from '../src/scenes/closeup';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { screenPropsOf } from '../src/ui/frame/face';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout, type FrameLayout } from '../src/ui/layout/layout';
import type { Navigation, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { TITLE_ROWS } from '../src/ui/screens/shared/TitleBlock';
import { twoLines } from '../src/ui/screens/shared/words';
import { TYPE_ROLES } from '../src/ui/type/roles';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const places = async () => JSON.parse(readFileSync('data/places/places.json', 'utf8')) as unknown;
const DAYS = 7;
const SIZES = ['desktop', 'ipad', 'iphone'] as const;
/** How far a pillar's middle may stand from its label's middle, CSS px. MEASURED Dec 6, 2026 (printed with STAGE_OFFSETS=1): the most 1.7 on Desktop, 2.9 on iPad, 1.5 on iPhone. */
const OFF_LABEL_PX = 4;
/** The share of a label's width its own pillar is at least as wide as and at most: a bar that is a day's, neither a hair nor two days'. */
const WIDTH_SHARES = { least: 0.3, most: 1.6 } as const;
/**
 * The summary's box, for a test with no font to measure: a line is at most this many em a letter wide (a bound on Inter's mean
 * advance at weight 500, wider than any line set in it), and the block ends one line step under its second line's top.
 */
const ADVANCE_EM_MOST = 0.62;
const SUMMARY_LINES = 2;

async function propsFor(size: (typeof SIZES)[number], frame: FrameLayout): Promise<ScreenProps> {
  const address = parseAddress(`http://app.invalid/index.html?mode=capture&size=${size}#/week`, config);
  const source = createSource(config, address, { places });
  await source.load(address);
  const values = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  return screenPropsOf({ frame, address, nav: { go: () => undefined } as unknown as Navigation, values, motionBars: 0, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: null });
}
const staged = (size: (typeof SIZES)[number]): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/week?size=${size}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
const cornersOf = (object: WorldObject): Vec3[] => {
  const [x, y, z] = object.at.position, [w, h, d] = object.box;
  const out: Vec3[] = [];
  for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) out.push([x + i * w, y + j * h, z + k * d]);
  return out;
};

describe('This Week: seven pillars, each over its own day (fault 112)', () => {
  it.each(SIZES)('%s: seven pillars and seven icons, each on its label\'s column, none over a label or the summary', async (size) => {
    const at = config.sizes[size];
    const layout = frameLayout(at.width, at.height, at.insets);
    const parts = SCREENS.week.parts(await propsFor(size, layout));
    const boxOf = (name: string) => {
      const part = parts.find((one) => one.name === name)!;
      const placed = placeStyle(part.at, layout);
      return { x0: placed.left as number, y0: placed.top as number, x1: (placed.left as number) + (placed.width as number), y1: (placed.top as number) + (placed.height as number) };
    };
    const labels = Array.from({ length: DAYS }, (_, day) => boxOf(`day:${day}`));
    expect(parts.filter((one) => one.group === 'days').length).toBe(DAYS);
    const frame = staged(size);
    const pillars = frame.objects.filter((one) => one.part === 'pillars');
    const icons = frame.objects.filter((one) => one.part === 'small-icons');
    expect(pillars.map((one) => one.id)).toEqual(Array.from({ length: DAYS }, (_, day) => `week.pillar.${day}`));
    expect(icons.map((one) => one.id)).toEqual(Array.from({ length: DAYS }, (_, day) => `week.pillar.${day}.icon`));
    const others = parts.filter((one) => one.group !== 'days');
    const told: string[] = [];
    labels.forEach((label, day) => {
      const pillar = seenBox(frame.camera, frame.format, cornersOf(pillars[day]!));
      const icon = seenBox(frame.camera, frame.format, cornersOf(icons[day]!));
      const middle = (label.x0 + label.x1) / 2;
      const off = (pillar.x0 + pillar.x1) / 2 - middle;
      told.push(`${day}: label ${middle.toFixed(1)}, pillar ${((pillar.x0 + pillar.x1) / 2).toFixed(1)} (${off >= 0 ? '+' : ''}${off.toFixed(1)}), ${pillar.x0.toFixed(0)} to ${pillar.x1.toFixed(0)} by ${pillar.y0.toFixed(0)} to ${pillar.y1.toFixed(0)}, icon rows ${icon.y0.toFixed(0)} to ${icon.y1.toFixed(0)}`);
      // Over its own label: the middles agree, and the icon stands on the pillar's column.
      expect(Math.abs(off), `${size} pillar ${day}`).toBeLessThanOrEqual(OFF_LABEL_PX);
      expect(Math.abs((icon.x0 + icon.x1) / 2 - middle), `${size} icon ${day}`).toBeLessThanOrEqual(OFF_LABEL_PX);
      // A day's bar: nearer its own label than either neighbour's, and of a day's width.
      for (const other of [day - 1, day + 1]) if (labels[other]) expect(Math.abs((pillar.x0 + pillar.x1) / 2 - (labels[other]!.x0 + labels[other]!.x1) / 2)).toBeGreaterThan(Math.abs(off));
      const share = (pillar.x1 - pillar.x0) / (label.x1 - label.x0);
      expect(share, `${size} pillar ${day} width`).toBeGreaterThanOrEqual(WIDTH_SHARES.least);
      expect(share, `${size} pillar ${day} width`).toBeLessThanOrEqual(WIDTH_SHARES.most);
      // Inside the frame, and over no label: the pillar and its icon end above the labels' top row.
      for (const [name, seen] of [['pillar', pillar], ['icon', icon]] as const) {
        expect(seen.x0, `${size} ${name} ${day}`).toBeGreaterThanOrEqual(0);
        expect(seen.x1, `${size} ${name} ${day}`).toBeLessThanOrEqual(at.width);
        expect(seen.y0, `${size} ${name} ${day}`).toBeGreaterThanOrEqual(0);
        expect(seen.y1, `${size} ${name} ${day} over the labels`).toBeLessThanOrEqual(label.y0);
      }
    });
    // The summary's words (the title, the place line and the written sentence's two lines), as a box: from the title's top to the
    // foot of the sentence's second line, as wide as its longest line can be. No pillar and no icon stands in it.
    const props = await propsFor(size, layout);
    const title = placeStyle(parts.find((one) => one.name === 'title')!.at, layout);
    const headline = placeStyle(parts.find((one) => one.name === 'headline')!.at, layout);
    const lines = twoLines(props.values.get('week.summary')!.text);
    expect(lines.length).toBeLessThanOrEqual(SUMMARY_LINES);
    const wide = Math.max(...lines.map((line) => line.length)) * TYPE_ROLES.sentence.size[size] * ADVANCE_EM_MOST * layout.s;
    const summary = { x0: title.left as number, y0: title.top as number, x1: (headline.left as number) + wide, y1: (headline.top as number) + SUMMARY_LINES * TITLE_ROWS[size].step * layout.s };
    for (const object of [...pillars, ...icons]) {
      const seen = seenBox(frame.camera, frame.format, cornersOf(object));
      const over = seen.x0 < summary.x1 && seen.x1 > summary.x0 && seen.y0 < summary.y1 && seen.y1 > summary.y0;
      expect(over, `${size} ${object.id} over the summary`).toBe(false);
    }
    // Restated (the screens' line, Dec 12, 2026): and the days as a list read aloud, which is not seen and has no box (tests/lists-named.test.ts).
    expect(others.map((one) => one.name).sort()).toEqual(['headline', 'own:said-days', 'title']);
    if (process.env.STAGE_OFFSETS) console.log(`${size}\n  ${told.join('\n  ')}\n  summary: ${summary.x0.toFixed(0)} to ${summary.x1.toFixed(0)} by ${summary.y0.toFixed(0)} to ${summary.y1.toFixed(0)} (${lines.map((line) => line.length).join(' and ')} letters)`);
  });
});
