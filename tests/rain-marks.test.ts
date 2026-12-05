import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';
import { rainUniforms } from '../src/world/weather/setup';

// The rain is two kinds of mark, hairs and beads, and never a broken dash.
describe('the rain\'s marks', () => {
  it('draws hairs and beads, each from its named settings', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    for (const name of ['uHair', 'uHairLen', 'uBead', 'uTail', 'uStreak', 'uFine']) {
      expect(u).toHaveProperty(name);
      expect(RAIN_VERT + RAIN_FRAG).toContain(name);
    }
    expect(RAIN.bead.fromMm).toBeGreaterThan(0);
    expect(RAIN.bead.draw).toBeGreaterThan(1);
    expect(RAIN.hair.widthShare).toBeLessThanOrEqual(1);
  });

  it('has no broken dash and no fitted lean', () => {
    expect(RAIN_VERT + RAIN_FRAG).not.toMatch(/uDash|dash/i);
    expect(RAIN).not.toHaveProperty('dash');
    expect(RAIN).not.toHaveProperty('leanDegTimesMm');
  });

  it('makes the streak the main mark: every drop draws one, longer for a heavier drop, and few draw a hair', () => {
    expect(RAIN.streak.shutterShare).toBeGreaterThan(0);
    expect(RAIN.streak.grow).toBeGreaterThan(0);
    expect(RAIN.streak.most).toBeGreaterThan(1);
    expect(RAIN.hair.share).toBeGreaterThan(0);
    expect(RAIN.hair.share).toBeLessThan(0.25);
    expect(RAIN_VERT).toContain('uStreak');
  });

  it('leads with the long bright streak: a heavy drop draws one of its own length, and the specks sit dimmer', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    for (const name of ['uLead', 'uLeadLight', 'uLeadSky', 'uBreak', 'uSeen']) { expect(u).toHaveProperty(name); expect(RAIN_VERT + RAIN_FRAG).toContain(name); }
    expect(RAIN.lead.fromMm).toBeLessThan(RAIN.lead.fullMm);
    expect(RAIN.bead.fromMm).toBeLessThanOrEqual(RAIN.lead.fromMm); // every long streak ends in a bead
    expect(RAIN.streak.lenM * RAIN.streak.most).toBeGreaterThan(0.04); // 60 px of 2816 and over at the longest
    expect(RAIN.streak.speck).toBeLessThan(1);
    expect(RAIN.lead.sun).toBeGreaterThan(RAIN.sunRim[1]); // the long streak takes more of the sun than a speck
    expect(RAIN.hangSeen).toBeGreaterThan(0); expect(RAIN.hangSeen).toBeLessThan(1);
  });

  it('keeps the phone at the 3,920 marks its frame was measured at', () => {
    expect(Math.round(RAIN.bornPerShownSecond * 8 * RAIN.iphoneCount)).toBe(3920);
  });
});
