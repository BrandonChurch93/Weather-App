// The `sun` unit's staging (kit/spec/MOTION.md 6.4 and 12.6): the glass arch
// standing in the sea, the wide make on desktop and iPad and the narrow make
// on iPhone (SP29), under the camera the five instrument pages share.
// Stand-in boxes: two legs and a beam.

import { defineScene } from '../contract';
import { cameraConfig } from '../camera';
import { at, instrumentCamera, instrumentPlace } from '../instruments';
import { ARCH_DEPTH_SHARE, ARCH_LEG_SHARE } from '../instruments.settings';
import { airOf, box, kindOf, worldOf } from '../shared';

const UNIT = 'sun';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'arch'],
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
    for (const [name, side] of [['left', -1], ['right', 1]] as const) {
      objects.push(box(UNIT, `sun.arch.${name}`, 'arch', [place.x + (side * (arch.widthM - leg)) / 2, (arch.heightM - leg) / 2, place.z], [leg, arch.heightM - leg, depth], { make }));
    }
    objects.push(box(UNIT, 'sun.arch.top', 'arch', at(place, arch.heightM - leg / 2), [arch.widthM, leg, depth], { make }));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
