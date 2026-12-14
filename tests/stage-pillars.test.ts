// This Week's pillars and their dress (the lead's rulings of Dec 7, 2026, 5:49, 6:08 and 6:29 PM MT, beside approved 03).
// Held here: a rod with a domed top is dressed in the pillar's words and no other rod is; the words are the glass's own
// dress's; and the dress moves no pillar: every pillar's width, centre, foot and top, and every icon over one, are the
// config's on every size (one real size, kit/spec/MOTION.md 12.7, SP30: iPhone's pillar is NOT drawn narrower to its
// picture's width; a share of 0.85 on iPhone alone was ruled at 5:49 PM MT and withdrawn at 7:03 PM MT against SP30).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { HEIGHT_SHARES, ICON_GAP_SHARE, ICON_SIDE_SHARES, PILLAR_TOP_ROUND_SHARE, PITCH_M } from '../src/scenes/week/settings';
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

describe('the pillars: their places', () => {
  it('each pillar\'s width, centre, foot and top, and each icon over one, are the config\'s on every size', () => {
    const set = cameraConfig(config).heroes.pillars, count = HEIGHT_SHARES.length;
    for (const layout of LAYOUTS) {
      // The icon's side over its pillar is the layout's own (src/scenes/week/settings.ts, `ICON_SIDE_SHARES`; the lead's D1318).
      const side = set.widthM * ICON_SIDE_SHARES[layout];
      const pillars = staged('/week', layout, 'pillars'), icons = staged('/week', layout, 'small-icons');
      expect(pillars.length, layout).toBe(count);
      expect(icons.length, layout).toBe(count);
      HEIGHT_SHARES.forEach((share, day) => {
        const x = (day - (count - 1) / 2) * PITCH_M[layout], height = set.tallestM * share;
        expect(pillars[day].at.position, `${layout} ${day}`).toEqual([x, height / 2, 0]);
        expect(pillars[day].box, `${layout} ${day}`).toEqual([set.widthM, height, set.widthM]);
        expect(icons[day].at.position, `${layout} ${day}`).toEqual([x, height + set.widthM * ICON_GAP_SHARE + side / 2, 0]);
        expect(icons[day].box, `${layout} ${day}`).toEqual([side, side, side]);
      });
    }
  });
});

// The icon's landing (the lead's ruling of Dec 7, 2026, 7:11 PM MT): what falls from an icon ends on the dome under its lane, so the
// icon is handed the top it stands over. The family's fall reads the two words; the stage only says where the pillar's top is.
describe('the pillars: the top each icon stands over', () => {
  it('each icon carries its own pillar\'s highest point and the dome\'s radius, in metres, beside day, phase and code', () => {
    const set = cameraConfig(config).heroes.pillars;
    for (const layout of LAYOUTS) {
      const pillars = staged('/week', layout, 'pillars'), icons = staged('/week', layout, 'small-icons');
      icons.forEach((icon, day) => {
        const pillar = pillars[day], top = pillar.at.position[1] + pillar.box[1] / 2;
        expect(Object.keys(icon.values).sort(), `${layout} ${day}`).toEqual(['code', 'day', 'overDomeM', 'overTopM', 'phase']);
        expect(icon.values.overTopM, `${layout} ${day}`).toBeCloseTo(top, 12);
        // The dome is the rod's own: its radius times the rounding the pillar hands (`values.round`), a whole dome here.
        expect(icon.values.overDomeM, `${layout} ${day}`).toBe((pillar.box[0] / 2) * Number(pillar.values[ROD.roundValue]));
        expect(icon.values.overDomeM, `${layout} ${day}`).toBe((set.widthM / 2) * PILLAR_TOP_ROUND_SHARE);
        // The icon stands over that top, on the pillar's own axis, and the dome's middle is inside the pillar.
        expect(icon.at.position[0], `${layout} ${day}`).toBe(pillar.at.position[0]);
        expect(icon.at.position[2], `${layout} ${day}`).toBe(pillar.at.position[2]);
        expect(icon.at.position[1] - icon.box[1] / 2, `${layout} ${day}`).toBeGreaterThan(top);
        expect(top - Number(icon.values.overDomeM), `${layout} ${day}`).toBeGreaterThan(0);
      });
    }
  });
});
