// This Week's pillars, their dress and iPhone's width (the lead's rulings of Dec 7, 2026, 5:49 and 6:08 PM MT, beside
// approved 03). Held here: a rod with a domed top is dressed in the pillar's words and no other rod is; the words are the
// glass's own dress's; on iPhone a pillar is narrower by one named share, the width alone: every pillar's centre and top,
// and every icon over one, stand where they stood.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { HEIGHT_SHARES, ICON_GAP_SHARE, ICON_SIDE_SHARE, IPHONE_PILLAR_WIDTH_SHARE, PITCH_M } from '../src/scenes/week/settings';
import { rodDress } from '../src/world/stage';
import { ROD } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function staged(route: string, layout: (typeof LAYOUTS)[number], part: string): WorldObject[] {
  const address = parseAddress(`${route}?mode=capture`, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }).objects.filter((object) => object.part === part);
}

describe('the pillars: their dress', () => {
  it('the rod\'s own dress stands as it stood, and the pillar\'s words take none of its words', () => {
    const radius = 0.03, plain = rodDress(radius);
    expect(plain).toEqual({ body: 'solid', grade: 'full', floorM: radius, arrival: { radiusM: radius } });
    for (const word of Object.keys(ROD.domed)) expect(Object.keys(plain), word).not.toContain(word);
    expect({ ...plain, ...ROD.domed }).toMatchObject(plain);
  });

  it('the words are these: the ray landed 0.3 m behind, the lit rim three times at a power of three, one warm colour on both sides', () => {
    expect(ROD.domed).toEqual({ reachM: 0.3, rim: 3, rimThin: 3, rimTint: [1.6, 1.15, 0.8], rimFar: { rgb: [1.6, 1.15, 0.8], share: 1 } });
    // The warm is written twice in the settings (the packer's cheaper form, the lead's ruling of 6:29 PM MT): one may not drift from the other.
    expect(ROD.domed.rimFar.rgb).toEqual(ROD.domed.rimTint);
  });

  it('only the pillars hand a domed top: the needle, the arrow and the Storm page\'s rod keep the rod\'s dress', () => {
    for (const layout of LAYOUTS) {
      for (const pillar of staged('/week', layout, 'pillars')) expect(typeof pillar.values[ROD.roundValue], layout).toBe('number');
      for (const [route, part] of [['/pressure', 'pressure-needle'], ['/wind', 'wind-arrow'], ['/storm', 'rod']] as const) {
        const rods = staged(route, layout, part);
        expect(rods.length, `${route} ${layout}`).toBeGreaterThan(0);
        for (const rod of rods) expect(rod.values[ROD.roundValue], `${rod.id} ${layout}`).toBeUndefined();
      }
    }
  });
});

describe('the pillars: iPhone\'s width', () => {
  it('a pillar is the config\'s width on Desktop and iPad and 0.85 of it on iPhone, round in plan', () => {
    expect(IPHONE_PILLAR_WIDTH_SHARE).toBe(0.85);
    const widthM = cameraConfig(config).heroes.pillars.widthM;
    for (const layout of LAYOUTS) {
      for (const pillar of staged('/week', layout, 'pillars')) {
        expect(pillar.box[0], layout).toBeCloseTo(widthM * (layout === 'iphone' ? IPHONE_PILLAR_WIDTH_SHARE : 1), 12);
        expect(pillar.box[2], layout).toBe(pillar.box[0]);
      }
    }
  });

  it('the width alone: each pillar\'s centre, foot and top, and each icon over one, are the config\'s on every size', () => {
    const set = cameraConfig(config).heroes.pillars, count = HEIGHT_SHARES.length, side = set.widthM * ICON_SIDE_SHARE;
    for (const layout of LAYOUTS) {
      const pillars = staged('/week', layout, 'pillars'), icons = staged('/week', layout, 'small-icons');
      expect(pillars.length, layout).toBe(count);
      expect(icons.length, layout).toBe(count);
      HEIGHT_SHARES.forEach((share, day) => {
        const x = (day - (count - 1) / 2) * PITCH_M[layout], height = set.tallestM * share;
        expect(pillars[day].at.position, `${layout} ${day}`).toEqual([x, height / 2, 0]);
        expect(pillars[day].box[1], `${layout} ${day}`).toBe(height);
        expect(icons[day].at.position, `${layout} ${day}`).toEqual([x, height + set.widthM * ICON_GAP_SHARE + side / 2, 0]);
        expect(icons[day].box, `${layout} ${day}`).toEqual([side, side, side]);
      });
    }
  });
});
