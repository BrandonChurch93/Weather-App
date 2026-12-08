// The week row's cloud, its glass wall (the lead's ruling of Dec 8, 2026, 2:58 PM MT, on sheet 73's cell U4): a wall as wide as the
// picture's on both sides, drawn in the picture's cream by the three settings the glass already has (`rimTint`, `rimFar`,
// `rimFacing`), handed over by the family's own dress. No shader text and no line of the glass's files: the big cloud and every
// other body keep the glass's own.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces } from '../src/world/family';
import { GLASS } from '../src/world/glass/settings';
import { CLOUD, NIGHT_CLOUD } from '../src/world/family/settings';

const SPAN = 0.08;
const cloudOf = (code: Parameters<typeof iconPieces>[0], scale: 'medium' | 'small') => iconPieces(code, SPAN, scale).find((piece) => piece.name === 'cloud')!;

describe('family-wall: the cloud\'s wall in the picture\'s cream', () => {
  it('the three settings are the cloud\'s own, handed to the one glass by its dress at both scales', () => {
    expect(CLOUD.wall).toEqual({ rimTint: [1, 0.86, 0.7], rimFacing: { share: 0.4, floor: 0.6 }, rimFar: { rgb: [1, 0.86, 0.7], share: 1 } });
    for (const scale of ['medium', 'small'] as const) for (const code of ['I12', 'I03', 'I17'] as const) {
      const dress = dressOf(cloudOf(code, scale), scale);
      expect([dress.rimTint, dress.rimFacing, dress.rimFar], `${code} ${scale}`).toEqual([CLOUD.wall.rimTint, CLOUD.wall.rimFacing, CLOUD.wall.rimFar]);
    }
  });
  it('no other body takes them: the sun, the drops and the bolt keep the glass\'s own, and the glass\'s own are not moved', () => {
    for (const code of ['I01', 'I12', 'I17'] as const) for (const piece of iconPieces(code, SPAN, 'medium')) {
      if (piece.name === 'cloud') continue;
      const dress = dressOf(piece, 'medium');
      expect([dress.rimTint, dress.rimFacing, dress.rimFar], `${code} ${piece.name}`).toEqual([undefined, undefined, undefined]);
    }
    expect(GLASS.rimTint).toEqual([1, 1, 1]);
  });
  it('the wall\'s numbers are sheet 73\'s U4: both sides alike, the foot thin, one bright line with its band', () => {
    expect([CLOUD.rim, CLOUD.rimThin, CLOUD.glint]).toEqual([50, 4, { gain: 10, tight: 8 }]);
    expect(CLOUD.tube).toMatchObject({ widthShare: 0.045, sideLean: 0, footShare: 0.1, amount: 1.5, wideShare: 0.04, bandShare: 0.1 });
    const cloud = cloudOf('I12', 'medium');
    expect(cloud.tube!.widthM).toBeCloseTo(SPAN * CLOUD.tube.widthShare, 12);
    expect([cloud.rim, cloud.rimThin, cloud.glint]).toEqual([CLOUD.rim, CLOUD.rimThin, CLOUD.glint]);
    expect(cloudOf('I12', 'small').glint).toEqual(CLOUD.glint);
  });
  it('the storm\'s dark cloud keeps the width its wall had (the ruling\'s term 1: the picture\'s is 5 | 6 px, thinner than the white cloud\'s); the cream and the rest of the wall are the white cloud\'s', () => {
    expect(CLOUD.tube.smokeWidthShare).toBe(0.032);
    const storm = cloudOf('I17', 'medium'), white = cloudOf('I12', 'medium');
    expect(storm.tube!.widthM! / white.tube!.widthM!).toBeCloseTo(CLOUD.tube.smokeWidthShare / CLOUD.tube.widthShare, 12);
    expect({ ...storm.tube, widthM: 0, lobes: 0 }).toEqual({ ...white.tube, widthM: 0, lobes: 0 });
    expect(cloudOf('I17', 'small').tube!.widthM).toBeCloseTo(cloudOf('I12', 'small').tube!.widthM!, 12);
  });
  it('I09\'s clear cloud keeps the wall it was fitted with (not drawn with the new one): its numbers are held whole', () => {
    for (const scale of ['medium', 'small'] as const) {
      const cloud = iconPieces('I09', SPAN, scale, 'one').find((piece) => piece.name === 'cloud')!, dress = dressOf(cloud, scale), W = NIGHT_CLOUD.wall, C = NIGHT_CLOUD.clear;
      expect([cloud.rim, cloud.rimThin], scale).toEqual([90, 10]);
      expect(W.tube).toEqual({ inShare: 0.3, amount: 0.6, smallAmount: 0.9, wideShare: 0.02, bandShare: 0.45, widthShare: 0.032, smallWidthShare: 0.04, footShare: 0.6, sideLean: 0.3, joinShare: 0.045 });
      expect(cloud.tube).toMatchObject({ amount: (scale === 'small' ? 0.9 : 0.6) * C.tube.amountTimes, wideShare: 0.02, bandShare: C.tube.bandShare, footShare: 0.6, sideLean: 0.3 });
      expect(cloud.tube!.widthM).toBeCloseTo(SPAN * NIGHT_CLOUD.cloudShare * (scale === 'small' ? 0.04 * C.tube.smallWidthTimes : 0.032 * C.tube.widthTimes), 12);
      expect(dress.glint, scale).toEqual(scale === 'small' ? dressOf(iconPieces('I01', SPAN, 'small')[0], 'small').glint : { gain: 120, tight: 60 });
      expect([dress.rimTint, dress.rimFacing, dress.rimFar], scale).toEqual([undefined, undefined, undefined]);
    }
  });
});
