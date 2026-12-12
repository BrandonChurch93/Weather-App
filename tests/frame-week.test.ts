// The week row as the layout places it (src/ui/frame/week.ts, O26): the day columns the stage is handed are the
// ones the screens lay the seven day words on, on a reference frame and on every width inside a size step, and
// the platforms' row and width are the config's own on the three reference frames.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import { plateDepths } from '../src/scenes/plates';
import { screenPropsOf } from '../src/ui/frame/face';
import { WEEK_DAYS, weekColumns, weekSeen, type PlatesOnReference } from '../src/ui/frame/week';
import { frameLayout, type FrameLayout, type Insets } from '../src/ui/layout/layout';
import type { Navigation, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = cameraConfig(config);
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const NONE: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
const values = {
  get: (key: string) => (/^day\[\d\]\.name$/.test(key) ? { text: 'Mon', spoken: 'Monday' } : undefined),
  count: (of: string) => (of === 'day' ? WEEK_DAYS : 0),
  ids: () => [],
  state: null,
  instantMs: 0,
} as unknown as Values;

/** The day words' boxes of Now as the screen lays them on a frame: each one's middle and top, CSS px of the frame. */
function dayBoxes(frame: FrameLayout): { x: number; top: number }[] {
  const props = screenPropsOf({ frame, address: parseAddress('http://app.invalid/index.html#/', config), nav: {} as Navigation, values, motionBars: 0, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: null });
  return SCREENS.now.parts(props).filter((part) => part.name.startsWith('day:')).map((part) => {
    const inFrame = part.at.space === 'frame', scale = inFrame ? 1 : frame.s;
    // The part's own `from` (the page's rule, `placeStyle`): Now's row on Desktop is laid from the centre with its plates.
    const [across, down] = part.at.from ?? ['left', 'top'];
    const left = inFrame ? part.at.x : frame.x(part.at.x, across), top = inFrame ? part.at.y : frame.y(part.at.y, down);
    return { x: left + (part.at.width ?? 0) * scale / 2, top };
  });
}

/** The platforms of a layout on its reference frame, as src/app/main.tsx reads them off the config. */
function platesOf(layout: Layout): PlatesOnReference {
  const size = config.sizes[layout], perMetre = camera.focalPx[layout] / camera.plates[layout].distanceM;
  const columns = weekColumns(frameLayout(size.width, size.height, size.insets))!;
  return { rise: columns.top - (camera.now[layout].horizonY + camera.now[layout].heightM * perMetre), width: camera.plates[layout].widthM * perMetre };
}

describe('the week row as the layout places it', () => {
  // The three reference frames, a wider and a narrower window of each layout, and the widths of the film's size
  // step from iPhone to iPad where the fault was measured (518 and 794 px wide, coming from the iPhone layout).
  const frames: [string, FrameLayout][] = [
    ['Desktop', frameLayout(1408, 792)], ['Desktop wide', frameLayout(1920, 1080)], ['Desktop 2.4 H', frameLayout(2400, 800)],
    ['iPad', frameLayout(1194, 834)], ['iPad narrow', frameLayout(1000, 700)],
    ['iPhone', frameLayout(393, 852, config.sizes.iphone.insets)], ['iPhone narrow', frameLayout(320, 700, NONE)],
    ['step 518', frameLayout(518, 849, config.sizes.iphone.insets, 'iphone')], ['step 794', frameLayout(794, 843, config.sizes.iphone.insets, 'iphone')],
    ['step 940', frameLayout(940, 838, NONE, 'iphone')], ['step 960', frameLayout(960, 838, NONE, 'iphone')],
  ];
  it.each(frames)('%s: the columns handed are the middles of the day words\' boxes the screen lays, and the top is theirs', (_name, frame) => {
    const columns = weekColumns(frame), boxes = dayBoxes(frame);
    expect(columns).not.toBeNull();
    expect(boxes).toHaveLength(WEEK_DAYS);
    boxes.forEach((box, d) => {
      expect(columns!.xs[d], `day ${d}`).toBeCloseTo(box.x, 6);
      expect(columns!.top, `day ${d}`).toBeCloseTo(box.top, 6);
    });
  });

  it('Short and Glance have no week row of platforms', () => {
    expect(weekColumns(frameLayout(704, 396))).toBeNull();
    expect(weekColumns(frameLayout(300, 300))).toBeNull();
    expect(weekSeen(frameLayout(704, 396), platesOf('desktop'))).toBeNull();
    expect(weekSeen(frameLayout(1408, 792), null)).toBeNull();
  });

  it.each(LAYOUTS)('%s reference frame: the platforms\' row and width are the config\'s, and each column stands within 4 px of the platform as it is staged with no word', (layout) => {
    const size = config.sizes[layout];
    const week = weekSeen(frameLayout(size.width, size.height, size.insets), platesOf(layout))!;
    const staged = stageFrame({ address: parseAddress('/now', config), format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: null, config });
    const view = staged.camera, plates = plateDepths(staged)!.plates;
    expect(week.xs).toHaveLength(plates.length);
    plates.forEach((plate, d) => {
      const perMetre = view.focalPx / (view.position[2] - plate.z);
      expect(Math.abs(week.xs[d]! - (view.axisX + plate.x * perMetre)), `day ${d}`).toBeLessThan(4);
      // The row is the one of the platform's top face at its middle (the rows kit/spec/MOTION.md 2.5 reads off the pictures).
      expect(Math.abs(week.y - (view.horizonY! + (view.position[1] - plate.topM) * perMetre)), `day ${d}`).toBeLessThan(0.5);
      expect(Math.abs(week.widthPx - 2 * plate.radiusM * perMetre), `day ${d}`).toBeLessThan(0.5);
    });
  });

  it('inside the step from iPhone to iPad the row follows the frame: the columns spread with the width, the platform keeps its size by the scale and never passes the step', () => {
    const plates = platesOf('iphone');
    const at = (W: number, H: number) => weekSeen(frameLayout(W, H, config.sizes.iphone.insets, 'iphone'), plates)!;
    const rest = at(393, 852), early = at(518, 849), late = at(794, 843);
    const pitch = (week: { xs: number[] }) => (week.xs[6]! - week.xs[0]!) / 6;
    expect(pitch(rest)).toBeCloseTo(53.6, 1);
    expect(pitch(early)).toBeCloseTo(74.4, 1);
    expect(pitch(late)).toBeGreaterThan(pitch(early));
    for (const week of [rest, early, late]) expect(week.widthPx).toBeLessThanOrEqual(pitch(week));
    expect(early.widthPx).toBeCloseTo(rest.widthPx, 6);
  });

  it('a short phone whose week row has lost its platform icons (R03, the third step) hands the stage a bare row, and Now is staged with no platform and no icon over one; a tall phone keeps all seven', () => {
    const plates = platesOf('iphone');
    const staged = (W: number, H: number, insets: Insets) => {
      const week = weekSeen(frameLayout(W, H, insets), plates)!;
      const frame = stageFrame({ address: parseAddress('/now', config), format: { layout: 'iphone', width: W, height: H, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, week }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: null, config });
      return { week, plates: frame.objects.filter((object) => object.id.startsWith('now.plate.')).length, ring: frame.objects.filter((object) => object.id.startsWith('now.ring')).length };
    };
    // 360 x 640 (the smallest frame with the full app) and 375 x 667 under a 20 px inset take all three steps.
    for (const [W, H, top] of [[360, 640, 0], [375, 667, 20]] as const) {
      expect(frameLayout(W, H, { ...NONE, top }).bands!.weekIcons, `${W} x ${H}`).toBe(false);
      const short = staged(W, H, { ...NONE, top });
      expect(short.week.bare, `${W} x ${H}`).toBe(true);
      expect(short.week.xs, `${W} x ${H}`).toHaveLength(WEEK_DAYS);
      expect(short.plates, `${W} x ${H}`).toBe(0);
    }
    const tall = staged(393, 852, config.sizes.iphone.insets), wide = staged(360, 800, NONE);
    for (const whole of [tall, wide]) {
      expect(whole.week.bare).toBeUndefined();
      expect(whole.plates).toBe(2 * WEEK_DAYS);
    }
    // The hour ring stays on a short phone: the row alone is lost.
    expect(staged(360, 640, NONE).ring).toBe(tall.ring);
  });
});
