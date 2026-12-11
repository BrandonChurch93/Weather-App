// The `sun` unit's staging (kit/spec/MOTION.md 6.4 and 12.6): the glass arch
// standing in the sea, the wide make on desktop and iPad and the narrow make
// on iPhone (SP29), under the camera the five instrument pages share.
// The arch's pieces here give its place and size; the glass is made from them
// by src/world/glass/arch.ts. The sun on it is still a stand-in.

import { defineScene } from '../contract';
import { cameraConfig } from '../camera';
import { instrumentCamera, instrumentPlace } from '../instruments';
import { ARCH_DEPTH_SHARE, ARCH_LEG_SHARE, ARCH_PIECES, ARCH_SUN_ACROSS_SHARE, ARCH_SUN_NO_VALUE_SHARE, ARCH_SUN_SHARE, ARCH_SUN_UP_SHARE } from '../instruments.settings';
import { airOf, box, kindOf, worldOf } from '../shared';

const UNIT = 'sun';
const DEG_PER_RAD = 180 / Math.PI;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'arch', 'arch-sun'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const heroes = cameraConfig(config).heroes;
    const make = heroes.archNarrow.layouts.includes(layout) ? 'narrow' : 'wide';
    const arch = make === 'narrow' ? heroes.archNarrow : heroes.archWide;
    const place = instrumentPlace(config, layout, UNIT);
    const leg = arch.widthM * ARCH_LEG_SHARE;
    const depth = arch.widthM * ARCH_DEPTH_SHARE;
    const objects = worldOf(input);
    // The arch is a half ellipse standing on the water, as the approved pictures 07 have it, made of `ARCH_PIECES` straight pieces: its
    // centre line reaches the ruled width at the feet and the ruled height at the crown, each piece turned to lie along it.
    const acrossM = (arch.widthM - leg) / 2;
    const upM = arch.heightM - leg / 2;
    const point = (index: number): [number, number] => {
      const turnAt = (Math.PI * index) / ARCH_PIECES;
      return [place.x + acrossM * Math.cos(turnAt), upM * Math.sin(turnAt)];
    };
    for (let index = 0; index < ARCH_PIECES; index += 1) {
      const [fromX, fromY] = point(index);
      const [toX, toY] = point(index + 1);
      objects.push(box(UNIT, `sun.arch.${index}`, 'arch', [(fromX + toX) / 2, (fromY + toY) / 2, place.z], [Math.hypot(toX - fromX, toY - fromY), leg, depth], { make, index, of: ARCH_PIECES }, [0, 0, Math.atan2(toY - fromY, toX - fromX) * DEG_PER_RAD]));
    }
    // The glass sun (SCREENS section 4), a named stand-in: on a half ellipse inside the arch (`ARCH_SUN_ACROSS_SHARE`, `ARCH_SUN_UP_SHARE`; the hero's seen box stays the arch's), at the share of the
    // day that has passed (0 at sunrise on the left foot, 1 at sunset on the right); with no value, at the top with `share` null.
    const rise = input.values?.get('sun.rise')?.raw;
    const set = input.values?.get('sun.set')?.raw;
    const share = typeof rise === 'number' && typeof set === 'number' && set > rise ? Math.min(1, Math.max(0, (input.worldMs - rise) / (set - rise))) : null;
    const turn = (share ?? ARCH_SUN_NO_VALUE_SHARE) * Math.PI;
    const sun = arch.widthM * ARCH_SUN_SHARE;
    objects.push(box(UNIT, 'sun.arch.sun', 'arch-sun', [place.x - (Math.cos(turn) * arch.widthM * ARCH_SUN_ACROSS_SHARE) / 2, sun / 2 + Math.sin(turn) * arch.heightM * ARCH_SUN_UP_SHARE, place.z], [sun, sun, sun], { share, make, phase: 0 }));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
