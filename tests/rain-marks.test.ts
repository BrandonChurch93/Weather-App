import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';
import { relevelRain, rainUniforms, updateRainUniforms, veilByLevel, veilPerM } from '../src/world/weather/setup';
import { VEIL_FRAG, VEIL_VERT } from '../src/world/weather/shaders';
import { CROWN } from '../src/world/water/settings';
import { CROWN_FRAG } from '../src/world/water/shaders';

// The rain is two kinds of mark, streaks and beads. A long streak is a string of parts (the lead's ruling D107): at
// the app's size, 1408 wide, it reads as one line.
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

  it('draws a long streak as a string of parts that reads as one line at the app\'s size, and has no fitted lean', () => {
    // The parts stand in cells of the string, two to four a streak. A gap is the rest of a part's cell: at 1408 wide
    // a floor is one px of the frame, so the longest gap is a few px there, and it keeps a share of its light. The
    // line does not break.
    const { cellFloors, most, share, wide, gapLight } = RAIN.lead.parts;
    // The lead's rulings of the first look (Dec 5, 8:48 and 9:38 PM MT) over D117: a streak is one thread, whole from
    // top to foot, with at most one drop part way down it.
    // The lead's ruling of Dec 6, 12:09 AM MT over those: a bare thread is lit in runs along its length (the picture's
    // threads of 40 px and over show four runs at the median), and is never dashed: a gap keeps a share of the light.
    expect(most).toBeLessThanOrEqual(4); expect(gapLight).toBeLessThan(1); expect(gapLight).toBeGreaterThanOrEqual(0.3); expect(RAIN.lead.parts.shape.light).toBeGreaterThanOrEqual(0.5);
    expect(RAIN.lead.core.floorPx).toBeGreaterThanOrEqual(0.5); // a line is never drawn narrower than the pixels can hold: no dashes from the grid
    expect(RAIN_FRAG).toContain('fwidth(px)');
    expect((1 - share[0]) * cellFloors * RAIN.floorDevicePx.desktop / 2).toBeLessThan(3); // px of the 1408 frame, the longest gap
    expect(share[0]).toBeGreaterThan(0.5); // more of the string stands whole than has parted
    expect(wide[0]).toBeLessThan(1); expect(wide[1]).toBeGreaterThan(1); // parts of uneven width
    expect(gapLight).toBeGreaterThan(0); // a gap is dimmed, never cut
    expect(RAIN.bead.round).toBeLessThan(2); // a bead is a teardrop (the lead, 9:38 PM MT), never a long cone
    expect(RAIN_FRAG).toContain('body *= 1.0 - leadL * (1.0 - vKind.x)'); // no streak carries a ball (D155)
    expect(RAIN_FRAG).toContain('uBreak');
    expect(RAIN_VERT + RAIN_FRAG).not.toMatch(/uDash/); // no dash of the clock: the string rides with its drop
    expect(RAIN).not.toHaveProperty('dash');
    expect(RAIN).not.toHaveProperty('leanDegTimesMm');
  });

  it('makes the streak the main mark: every drop draws one, longer for a heavier drop, and few draw a hair', () => {
    expect(RAIN.streak.shutterShare).toBeGreaterThan(0);
    expect(RAIN.streak.grow).toBeGreaterThan(0);
    expect(RAIN.streak.most).toBeGreaterThan(1);
    expect(RAIN.hair.share).toBeGreaterThan(0);
    expect(RAIN.hair.share).toBeLessThanOrEqual(1); // the lead, Dec 5, 11:31 PM MT: the curtain under the belly, most drops draw a thread from the glass
    expect(RAIN.hair.share).toBeGreaterThan(0.5); // the curtain: most drops hang a thread from the belly
    expect(RAIN.hair.lenShare[1]).toBeLessThan(0.3); // a thread of the picture's length, not the whole fall
    expect(RAIN.lead.foot.lens.sun).toBeGreaterThan(RAIN.lead.sun); // the foot's lower half is warm with the sun
    expect(RAIN_VERT).toContain('uStreak');
  });

  it('keeps a mark\'s light at the floor: widened to the floor, it is dimmed by the same ratio (D107)', () => {
    expect(RAIN.streak.light).toBe(1); // a speck's cover is its own width over its drawn width, no more
    expect(RAIN_VERT).toMatch(/keep = min\(mm \* 0\.001 \/ lineW, 1\.0\)/); // the streak's line the same (mm: the slot's size, or a miniature's one size by its stage's word, tests/rain-box.test.ts)
    expect(RAIN_FRAG).toMatch(/uBead\.w \* min\(vInfo\.y, 1\.0\)/); // and a bead narrower than the floor
  });

  it('leads with the long bright streak: a heavy drop draws one of its own length, and the specks sit dimmer', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    for (const name of ['uLead', 'uLeadLight', 'uLeadSky', 'uBreak', 'uSeen']) { expect(u).toHaveProperty(name); expect(RAIN_VERT + RAIN_FRAG).toContain(name); }
    expect(RAIN.lead.fromMm).toBeLessThan(RAIN.lead.fullMm);
    // The first look's rulings (Dec 5, 8:48 PM to 10:52 PM MT) over piece 8 and D155: a drop is the swollen lower end
    // of a tapered thread (a tadpole), so most threads end in one, and few drops stand alone (27 % of the picture's
    // drops by the count). The drop stays inside the streak's card: 1.4 of its half width under 0.4 of the card.
    expect(RAIN.lead.foot.share).toBeGreaterThan(0.1); // Dec 6, 12:09 AM MT: of the picture's threads 32 % end in a drop, the rest are bare
    expect(RAIN.lead.foot.share).toBeLessThanOrEqual(1);
    for (const k of ['core', 'coreAt', 'glint', 'sun'] as const) expect(RAIN.lead.foot.lens[k]).toBeGreaterThan(0);
    expect(RAIN.lead.foot.lens.core).toBeLessThan(1); // a dark core, never a hole
    expect(RAIN.lead.foot.lens.brown).toBeGreaterThan(0); expect(RAIN.lead.foot.lens.brown).toBeLessThan(0.2); // the dark half is brown, not black, and never bright
    expect(RAIN.lead.foot.lens.sky).toBeLessThan(1); // the bright half is amber: less of the sky's fill
    expect(RAIN.bead.lens).toBeGreaterThan(0); expect(RAIN.bead.fleck.hide).toBe(0); // a drop alone is the same lens, with no black dot
    // Dec 6, 1:31 AM MT: a lone drop is a cream teardrop with one dark mark, never a ball with a dark cap; a thread
    // is warm at its edges; iPad's marks take their own share of the one sun.
    expect(Math.max(...RAIN.bead.mark.size)).toBeLessThan(0.5); expect(RAIN.bead.round).toBeGreaterThan(1);
    expect(RAIN.lead.edge.sky).toBeLessThan(1); expect(RAIN.lead.edge.to).toBeGreaterThan(RAIN.lead.edge.from);
    expect(RAIN.layoutSun.desktop).toBe(1); expect(RAIN.layoutSun.ipad).toBeGreaterThan(1);
    expect(RAIN.layoutSun.ipad).toBeGreaterThan(1.3); expect(RAIN.layoutSun.ipad).toBeLessThan(2.6); // D935, MEASURED: 1.3 read cool on iPad's ground, 2.6 overshot the picture's red over blue
    expect(RAIN_FRAG).toContain('uLeadEdge'); expect(RAIN_FRAG).toContain('uBeadMark');
    // The lead's order of Dec 6, 2:25 AM MT: a thread swells into the drop it ends in and is never paler there; the
    // edge takes more of the sun than the core; a drop alone is glass with one small bright point.
    expect(RAIN.lead.foot.swell).toBeGreaterThan(0.3); expect(RAIN.lead.foot.swellPow).toBeGreaterThanOrEqual(1);
    expect(RAIN.lead.foot.swellLight).toBeLessThan(1); expect(RAIN.hair.swell.wide).toBeLessThan(1);
    expect(RAIN.lead.edge.sun).toBeGreaterThan(1); expect(RAIN.bead.glass).toBeLessThan(1);
    expect(RAIN.bead.glint.size).toBeLessThan(0.5); expect(RAIN.lead.foot.lens.brown).toBeGreaterThan(0);
    expect(RAIN_FRAG).toContain('uSwell'); expect(RAIN_FRAG).toContain('uBeadGlint'); expect(RAIN_FRAG).toContain('uBeadGlass');
    // The lead's order of Dec 6, 3:37 AM MT: the foot is glass, not a lamp. Seen through inside, one rim on the
    // sun's side, the sky's fill whole in the swelling, and no layout number hides the warmth on iPhone.
    expect(RAIN.lead.foot.swellLight).toBeLessThan(0.3); expect(RAIN_FRAG).toContain('swellRim'); expect(RAIN_FRAG).toContain('footLit');
    expect(RAIN_FRAG).toContain('edgeK *= 1.0 - max(swell, swellB)'); expect(RAIN.layoutSun.iphone).toBe(1);
    expect(RAIN.lead.sun).toBeLessThan(0.6); expect(RAIN.lead.edge.sun).toBeLessThan(1.4);
    expect(RAIN.lead.foot.share).toBeLessThan(0.5); // most threads are bare (the picture: 32 % end in a drop)
    // The lead's order of Dec 6, 4:20 AM MT: one drop, a small body of glass. Its inside is dark (what is behind it,
    // turned over), its rim is lit on the sun's side only, and the lone drop and the foot are of one make.
    expect(RAIN.drop.on).toBe(1); expect(RAIN.drop.hide).toBeGreaterThan(0.5); expect(RAIN.drop.brown).toBeLessThan(0.1);
    expect(RAIN.drop.rim.side[1]).toBeGreaterThan(RAIN.drop.rim.side[0]); expect(RAIN.drop.rim.dir[0]).toBeGreaterThan(0);
    expect(RAIN.drop.wedge.wide).toBeLessThan(0.5); expect(RAIN.drop.far).toBeLessThan(1); expect(RAIN.drop.wedge.soft).toBeGreaterThan(0.2); expect(RAIN.lead.top[1]).toBeLessThan(RAIN.lead.top[0]);
    expect(RAIN_FRAG).toContain('dropRim'); expect(RAIN_FRAG).toContain('uDropWedge');
    // The lead's order of Dec 6, 5:14 and 5:32 AM MT: the outline soft and lost on the far side, the body narrower
    // for its height, the wedge most of the body's height, and the draw growing with the drop's size (fine sparks
    // with a few larger drops), the size law untouched.
    expect(RAIN.drop.edge.far).toBeLessThan(1); expect(RAIN.drop.edge.far).toBeGreaterThan(0); expect(RAIN.drop.edge.slim).toBeLessThan(1);
    expect(RAIN.drop.wedge.ends).toBeLessThan(RAIN.drop.wedge.soft); expect(RAIN.drop.wedge.tall).toBeGreaterThan(2);
    expect(RAIN.bead.drawSmall).toBeLessThan(RAIN.bead.draw); expect(RAIN.bead.drawSmall).toBeGreaterThanOrEqual(1);
    expect(RAIN.bead.drawMm[1]).toBeGreaterThan(RAIN.bead.drawMm[0]); expect(RAIN.bead.drawMm[0]).toBeGreaterThanOrEqual(RAIN.bead.fromMm);
    expect(RAIN_VERT).toContain('uBeadDraw'); expect(RAIN_FRAG).toContain('uDropEdge'); expect(RAIN_FRAG).toContain('footLow');
    // The spread, thunderstorm (the lead's order of Dec 6, 5:59 AM MT): a drop's body is seen by the light it carries,
    // so by night no dark body stands; the rule reads light() only, nothing of the kind or the layout.
    expect(RAIN.drop.seen[1]).toBeGreaterThan(RAIN.drop.seen[0]); expect(RAIN.drop.seen[0]).toBeGreaterThan(0);
    expect(RAIN_FRAG).toContain('uDropSeen'); expect(RAIN_FRAG).toMatch(/dropBright = sunLight\.horizon \* uDrop\.x;/);
    // A body shows by its size on the screen (the lead's order of Dec 6, 5:59 AM MT): one rule, read from the drop,
    // the eye and the lens in the vertex stage, with no word of the layout or the kind in it.
    expect(RAIN.drop.bodyPx[1]).toBeGreaterThan(RAIN.drop.bodyPx[0]); expect(RAIN.drop.bodyPx[0]).toBeGreaterThan(0);
    expect(RAIN_VERT).toMatch(/vBody = smoothstep\(uDropPx\.x, uDropPx\.y, mm \* 0\.001 \* uFocal \/ max\(length\(c - eye\), 1e-4\)\);/); // mm: the slot's size, or a miniature's one size (tests/rain-box.test.ts)
    expect(RAIN_FRAG).toMatch(/float dropSeen = dropLight \* vBody;/); expect(RAIN_FRAG).toMatch(/\(1\.0 - vKind\.x\) \* dropSeen;/);
    expect(RAIN_FRAG).toMatch(/float pointK = mix\(1\.0, mix\(clamp\(1\.0 \/ max\(vLead\.z \* uEdge, 1\.0\), 0\.0, 1\.0\), 1\.0, dropLight\), vKind\.x\);/);
    expect(RAIN_FRAG).toContain('uFootLens');
    expect(1.4 * 0.5 * RAIN.lead.foot.wide[1] / RAIN.lead.card).toBeLessThanOrEqual(0.4);
    expect(RAIN.bead.apart).toBeGreaterThan(0);
    expect(RAIN.bead.apart).toBeLessThan(0.5); // few drops stand alone (Dec 6, 12:09 AM MT: no longer fewer than the feet, most threads are bare)
    expect(RAIN.streak.lenM * RAIN.streak.most).toBeGreaterThan(0.03); // 45 px of 2816 and over at the longest
    // A speck is a round bright dot (piece 8), and still the quieter voice: a long streak gathers more of the sky
    // (its lens and its cover) than a speck is given.
    expect(RAIN.streak.speck).toBeLessThan(RAIN.lead.sky * RAIN.lead.cover);
    expect(RAIN.lead.sun).toBeGreaterThan(RAIN.sunRim[1]); // the long streak takes more of the sun than a speck
    expect(RAIN.hangSeen).toBeGreaterThan(0); expect(RAIN.hangSeen).toBeLessThan(1);
  });

  it('sets the phone\'s count by the picture, never over the slots that are drawn (piece 7)', () => {
    const phone = Math.round(RAIN.bornPerShownSecond * 8 * RAIN.layoutCount.iphone);
    expect(phone).toBeGreaterThanOrEqual(3920); // MOTION 2.1's start, half of the gain of 10
    expect(RAIN.layoutCount.iphone).toBeLessThanOrEqual(2); // its cost is measured by lab/glass/pass-times.mjs
    expect(RAIN.layoutCount.desktop).toBe(1); // Desktop's is the table's
    expect(RAIN.layoutCount.ipad).toBeLessThanOrEqual(2);
  });

  it('is handed the level by the stage, in the one call that makes its uniforms, so the veil follows the level as the count does (seam (world), the lead\'s ruling of Dec 6, 7:56 PM MT)', () => {
    const stage = readFileSync('src/world/pipeline.ts', 'utf8');
    const calls = stage.match(/rainUniforms\(\{[^\n]*\}\)/g) ?? [];
    expect(calls).toHaveLength(2); // the call that hands the rain's drawer its context, and the dress of a layout left in a turn of size (tests/rain-turn.test.ts)
    expect(calls[0]).toContain('pixelRatio: pr, layout, level, lean: slotU.uLeanK'); // the one word
    expect(calls[1]).toContain('pixelRatio: pr, layout: of, level, lean: slotU.uLeanK'); // and the dress left is handed the same word: its veil follows the level too
    expect(stage).toContain('const countK = RAIN.layoutCount[layout] * RAIN.levelCount[level];'); // the count's own line reads the same word
    const air = { visibilityM: 4000, windFromDeg: 270, windMph: 8, headingDeg: 0 };
    const veil = (level: 'high' | 'medium' | 'low') => { const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout: 'iphone', level }); updateRainUniforms(u, air); return u.uVeil.value.x; };
    for (const level of ['high', 'medium', 'low'] as const) expect(veil(level) / veil('high')).toBeCloseTo(1 + RAIN.veil.lost * (1 / RAIN.levelCount[level] - 1), 12); // the share of the drops a level keeps, and the veil by it
  });

  // The world's ask of Dec 7, 2026, 12:43 AM MT: one pipeline through a step of level, nothing made anew.
  it('takes a step of level on the same uniforms: the floor of a mark and the veil\'s multiple as if made at that level, and nothing else moved', () => {
    const air = { visibilityM: 4000, windFromDeg: 270, windMph: 8, headingDeg: 0 };
    const base = { shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout: 'iphone' as const };
    for (const [from, to, ratioFrom, ratioTo] of [['high', 'low', 3, 2], ['low', 'high', 2, 3], ['medium', 'low', 3, 1.5]] as const) {
      const stepped = rainUniforms({ ...base, level: from, pixelRatio: ratioFrom }), made = rainUniforms({ ...base, level: to, pixelRatio: ratioTo });
      const same = stepped.uVeil;
      relevelRain(stepped, { minDrawPx: base.minDrawPx, pixelRatio: ratioTo, layout: base.layout, level: to });
      updateRainUniforms(stepped, air); updateRainUniforms(made, air);
      expect(stepped.uVeil).toBe(same); // the same object: nothing made anew
      expect(JSON.stringify(stepped), `${from} to ${to}`).toBe(JSON.stringify(made));
      expect(stepped.uMinPx.value).toBe(Math.min(base.minDrawPx, RAIN.floorDevicePx.iphone / ratioTo));
    }
  });

  it('thickens the veil where a level keeps a share of the drops, by the one rule, and leaves every other number alone (fault 144 b; MOTION 2.1)', () => {
    expect(veilByLevel()).toBe(1);
    expect(veilByLevel('high')).toBe(1);
    expect(veilByLevel('medium')).toBe(1);
    expect(veilByLevel('low')).toBeCloseTo(1 + RAIN.veil.lost * (1 / RAIN.levelCount.low - 1), 12);
    expect(veilByLevel('low')).toBeGreaterThan(1);
    expect(RAIN.veil.lost).toBeGreaterThan(0);
    const air = { visibilityM: 4000, windFromDeg: 270, windMph: 8, headingDeg: 0 };
    const read = (level?: 'high' | 'medium' | 'low') => {
      const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout: 'iphone', level });
      const made = JSON.stringify(u); updateRainUniforms(u, air);
      return { made, drawn: JSON.stringify(u), veil: u.uVeil.value.toArray() };
    };
    const none = read(), low = read('low');
    expect(read('high')).toEqual(none); // with every drop kept: today's uniforms to the byte
    expect(read('medium')).toEqual(none);
    expect(low.veil[0]).toBeCloseTo(veilPerM(4000) * veilByLevel('low'), 9);
    expect(low.veil.slice(1)).toEqual(none.veil.slice(1)); // its top, its light and its most are not moved
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout: 'iphone', level: 'low' });
    for (const [name, holder] of Object.entries(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout: 'iphone' }))) {
      if (name !== 'uVeil') expect(JSON.stringify((u as Record<string, unknown>)[name])).toBe(JSON.stringify(holder));
    }
  });

  it('dims what stands behind the rain by the frame\'s visibility (D78): the veil, by Koschmieder\'s law', () => {
    expect(veilPerM(10000)).toBeCloseTo((3.912 * RAIN.veil.scale) / 10000, 9);
    expect(veilPerM(5000)).toBeGreaterThan(veilPerM(10000)); // thicker air, a deeper veil
    expect(veilPerM(null)).toBeCloseTo(veilPerM(RAIN.veil.clearM), 9);
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    updateRainUniforms(u, { visibilityM: 4000, windFromDeg: 270, windMph: 8, headingDeg: 0 });
    expect(u.uVeil.value.x).toBeCloseTo(veilPerM(4000), 9);
    expect(VEIL_VERT).toContain('uBehindAll'); // never over the front of glass, as the marks
    expect(VEIL_FRAG).toContain('light('); // no lamp of its own
  });

  it('draws thin broken threads with a bright core and uneven specks (D193, D198)', () => {
    expect(RAIN.streak.speckSize[0]).toBeLessThan(RAIN.streak.speckSize[1]); // uneven in size by seed
    expect(RAIN.streak.speckSize[1]).toBeLessThanOrEqual(1); // never over the floor's width
    expect(RAIN.streak.speckLight[1]).toBeGreaterThan(2 * RAIN.streak.speckLight[0]); // a few bright, most faint
    expect(RAIN.streak.speckSkew).toBeGreaterThan(1);
    expect(RAIN.streak.speckDark.share).toBeLessThan(0.5); // some with a dark side, not all
    expect(RAIN.lead.core.soft).toBeLessThan(0.5); // most of the light at the axis is the core's
    expect(RAIN.lead.core.narrow).toBeGreaterThan(1);
    expect(RAIN.lead.parts.shape.tip).toBeLessThan(1); // a part swells at its low end: a drop part way down the thread
    expect(RAIN.lead.parts.gapLight).toBeLessThan(1); // the thread is lit in runs (the lead, Dec 6, 12:09 AM MT) and never breaks
    expect(RAIN.lead.parts.shape.light).toBeLessThanOrEqual(1);
    expect(RAIN.lead.parts.gapLight).toBeGreaterThan(0); // the thread runs on between its parts
    expect(RAIN.lead.foot.rim).toBeGreaterThan(0); // the bead at the foot has a dark rim
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    expect(u.uCore.value.z).toBe(RAIN.lead.foot.rim);
    expect(u.uSpeck.value.w).toBe(RAIN.streak.speckLight[1]);
    expect(RAIN_FRAG).toContain('uPartShape');
    expect(RAIN_FRAG).not.toContain('Math.random');
  });

  it('gives the veil no edge (D193): it thins to nothing at the rim, toward the sea and toward the belly', () => {
    expect(RAIN.veil.soft.side).toBeGreaterThanOrEqual(1); // no step at the oval's rim
    expect(RAIN.veil.soft.foot).toBeGreaterThan(0.2); // a long fade toward the sea
    expect(RAIN.veil.soft.top).toBeLessThan(0.8); // and toward the belly
    expect(RAIN.veil.soft.foot).toBeGreaterThan(RAIN.veil.soft.top - 0.3); // widest and brightest in the middle
    expect(RAIN.veil.hide).toBe(0); // it adds light only: no step of its own along the horizon
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    expect(u.uVeilSoft.value.w).toBe(RAIN.veil.hide);
    expect(VEIL_FRAG).toContain('path, -log(1.0 - uVeil.w)) * thin');
  });

  it('throws a crown as a burst of beads from the drop\'s own seed (D107)', () => {
    expect(CROWN.burst.parts).toBeGreaterThanOrEqual(8);
    expect(CROWN.burst.outMS[0]).toBeLessThan(CROWN.burst.outMS[1]);
    expect(CROWN.burst.highShare).toBeGreaterThan(0);
    expect(CROWN.burst.highShare).toBeLessThan(0.5); // a few high beads
    expect(CROWN_FRAG).toContain('vSeed'); // each bead's way from the drop's seed
  });
});
