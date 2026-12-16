// A day sheet's relief and its pale band over the line (src/world/sky/constants.ts DECK_RELIEF; the lead's ruling of
// 7:00 PM MT, Dec 6, 2026): the storm's heap called for the sheet as it is seen, with two thick sides and an open
// middle. Authored shares of the sheet's seen light; the fills do not take them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DECK_RELIEF, DECK_SHEET, DECK_SHUT, DECK_WALL, SUN_BALL } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const sky = (kind: string, deg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind });
  return u;
};

describe('a day sheet\'s relief', () => {
  it('stands in the kinds named and in no other: 0, 0, 0 elsewhere, so their sky is as it was', () => {
    for (const kind of Object.keys(showcase.kinds)) {
      // A kind fitted at a low sun (DECK_SHEET.highByKind) has the relief of the kind its row names over the row's second height.
      const u = sky(kind, 40), row = DECK_RELIEF.byKind[DECK_SHEET.highByKind[kind]?.as ?? kind];
      // Such a row may name its sheet's own band, the band's fall and its lean (the made day's cool band, Dec 13, 2026).
      const high = DECK_SHEET.highByKind[kind];
      expect(u.uDeckRelief.value, kind).toEqual(row ? [row.dark, row.light, high?.bandUp ?? row.up] : [0, 0, 0]);
      // A kind with a twilight row (DECK_SHEET.duskByKind: ice) has its band at its picture's hour alone: none by day (fault 349).
      expect(u.uDeckBand.value, kind).toEqual(row && !(kind in DECK_SHEET.duskByKind) ? [...(high?.band ?? row.band)] : [0, 0, 0]);
      // The share of the band kept at the frame's right is the row's own where it names one (blizzard, whose white
      // low haze stands right across its picture), else the rows' shared lean.
      expect(u.uDeckLean.value, kind).toBe(high?.lean ?? row?.lean ?? DECK_RELIEF.lean);
    }
    expect(DECK_RELIEF.byKind.blizzard!.lean).toBeGreaterThan(DECK_RELIEF.lean);
    expect(DECK_RELIEF.byKind.blizzard!.lean).toBeLessThanOrEqual(1);
    expect(SKY).toContain('* mix(1.0, uDeckLean, smoothstep(');
    // (and once more in the sharp sky, where a heavy deck's slot is measured against the band as the sheet has it)
    expect(SKY.split('uDeckLean').length - 1).toBe(3);
    // A heavy deck over its slot is a row's own too (hurricane): its under edge's height, its chart's count and the
    // share of the noise in the edge, and the deck's share by channel over the edge; 0, 0, 0 and 1, 1, 1 elsewhere,
    // where the sky is as it was.
    for (const kind of Object.keys(showcase.kinds)) {
      const u = sky(kind, 40), heavy = DECK_RELIEF.byKind[kind]?.heavy;
      expect(u.uDeckHeavy.value, kind).toEqual(heavy ? [heavy.edge, heavy.finer, heavy.slot] : [0, 0, 0]);
      expect(u.uDeckTint.value, kind).toEqual(heavy ? [...heavy.tint] : [1, 1, 1]);
    }
    expect(Object.entries(DECK_RELIEF.byKind).filter(([, row]) => row.heavy).map(([kind]) => kind)).toEqual(['hurricane']);
    const heavy = DECK_RELIEF.byKind.hurricane!.heavy!;
    expect(Number.isInteger(heavy.finer) && heavy.finer >= 1).toBe(true);
    expect(heavy.edge).toBeGreaterThan(0);
    expect(heavy.tint.every((v) => v > 0 && v < 1)).toBe(true);
    // The deck is navy: it keeps most of the blue and least of the red.
    expect(heavy.tint[2]).toBeGreaterThan(heavy.tint[1]);
    expect(heavy.tint[1]).toBeGreaterThan(heavy.tint[0]);
    expect(DECK_RELIEF.heavyEdge[0]).toBeLessThan(DECK_RELIEF.heavyEdge[1]);
    expect(DECK_RELIEF.heavyRag.turns.every((n) => Number.isInteger(n))).toBe(true);
    expect(SKY).toContain('if(uDeckHeavy.x > 0.0){');
    expect(SKY).toContain('if(form > 0.5 && uDeckHeavy.y > 0.0) finer = uDeckHeavy.y;');
    expect(SKY).toContain(`skyDeckOver = smoothstep(${DECK_RELIEF.heavyEdge[0].toFixed(1)}, ${DECK_RELIEF.heavyEdge[1].toFixed(2)}, up.y / uDeckHeavy.x + ${DECK_RELIEF.heavyRag.hang} * rag);\n    sky *= mix(vec3(1.0), uDeckTint * mix(vec3(1.0), vec3(`);
    // Over the edge the share kept grows with the height by channel (DECK_RELIEF.heavyTop), from none to whole between two heights: no channel falls by it.
    expect(DECK_RELIEF.heavyTop.gain.every((v) => v >= 1)).toBe(true);
    expect(DECK_RELIEF.heavyTop.up[0]).toBeGreaterThan(0);
    expect(DECK_RELIEF.heavyTop.up[0]).toBeLessThan(DECK_RELIEF.heavyTop.up[1]);
    expect(SKY).toContain(`smoothstep(${DECK_RELIEF.heavyTop.up[0]}, ${DECK_RELIEF.heavyTop.up[1]}, up.y)), skyDeckOver);`);
    // Where type stands the sharp sky shuts the slot with the deck's own share (the type's judge read eight words
    // under 3 to 1 on the open slot); the panorama and the sea's mirror keep the slot whole.
    expect(SKY).toContain('vec3 band = 1.0 + fall * mix(1.0, uDeckLean, across);');
    expect(SKY).toContain('vec3 shut = mix(uDeckTint, vec3(1.0), skyDeckOver) / band;');
    // Where none stands the slot's light is right across the line in the sharp sky alone: the row's slot share in
    // place of the band's lean, which the one sky of the sea, the glass and the panorama keeps.
    expect(SKY).toContain('vec3 wide = (1.0 + fall * mix(1.0, uDeckHeavy.z, across)) / band;');
    expect(SKY).toContain(`col *= mix(wide, shut, smoothstep(0.0, ${DECK_RELIEF.heavyHold}, stands));`);
    expect(DECK_RELIEF.heavyHold).toBeGreaterThan(0);
    expect(DECK_RELIEF.heavyHold).toBeLessThanOrEqual(1);
    expect(heavy.slot).toBeGreaterThan(DECK_RELIEF.lean);
    expect(DECK_RELIEF.byKind.hurricane!.lean).toBeUndefined();
    expect(SKY).toContain('float skyDeckOver = 1.0;');
    expect(SKY.split('uDeckTint').length - 1).toBe(3);
    for (const kind of Object.keys(DECK_RELIEF.byKind)) expect(showcase.kinds, kind).toHaveProperty(kind);
  });

  it('a kind with a twilight row keeps its band whole with the sun on or under the horizon and loses it by the day\'s turn (fault 349)', () => {
    const rows = Object.entries(DECK_RELIEF.byKind).filter(([kind]) => kind in DECK_SHEET.duskByKind);
    expect(rows.map(([kind]) => kind)).toContain('ice');
    for (const [kind, row] of rows) {
      // The kind's own hour (07:10 of its day: the sun 1.8 degrees under) and the horizon: the row's band to the bit.
      for (const deg of [-12, -1.8, 0]) expect(sky(kind, deg).uDeckBand.value, `${kind} at ${deg}`).toEqual([...row.band]);
      const half = sky(kind, DECK_SHEET.dayByDeg / 2).uDeckBand.value as number[];
      half.forEach((v, i) => expect(v, kind).toBeCloseTo(row.band[i]! / 2, 9));
      for (const deg of [DECK_SHEET.dayByDeg, 30, 60]) expect(sky(kind, deg).uDeckBand.value, `${kind} at ${deg}`).toEqual([0, 0, 0]);
    }
    // A kind with no twilight row keeps its band at every height.
    for (const deg of [-12, 0, 4, 60]) expect(sky('cloudy', deg).uDeckBand.value, `cloudy at ${deg}`).toEqual([...DECK_RELIEF.byKind.cloudy!.band]);
  });

  it('a hollow keeps a share under 1, a lit mass keeps its level or gains, the band only adds and has a height', () => {
    for (const [kind, row] of Object.entries(DECK_RELIEF.byKind)) {
      // Both 0: no relief of this kind, the far wall stands in its place (DECK_WALL), and only the band stands.
      if (row.dark === 0 && row.light === 0) expect(Object.keys(DECK_WALL.byKind), kind).toContain(kind);
      else {
        // Restated Dec 11, 2026 (order 278, the sky's first form of ice): of the kinds whose sheet is shut (DECK_SHUT)
        // ice alone has the day sheets' relief too; at its hour the storm's own, by night, is all but gone. It was
        // "no shut kind has a day relief", when ice's row was 0 and 0.
        // Restated Dec 12, 2026 (the sky's first form of Thunderstorm by day): Thunderstorm has it too, between its
        // row's own sun heights (day), which end over its own hour, so its night is the storm's own alone.
        if (DECK_SHUT.kinds.includes(kind)) expect(['ice', 'thunderstorm']).toContain(kind);
        if (row.day) { expect(row.day[0], kind).toBeLessThan(row.day[1]); expect(row.day[0], kind).toBeGreaterThan(-13.6); }
        expect(row.dark, kind).toBeGreaterThan(0);
        expect(row.dark, kind).toBeLessThan(1);
        // A lit mass keeps the sheet's own level or gains: never under the hollow's share.
        expect(row.light, kind).toBeGreaterThanOrEqual(1);
      }
      for (const v of row.band) expect(v, kind).toBeGreaterThanOrEqual(0);
      // Restated Dec 12, 2026: a band that adds has a height (it was every row's; Thunderstorm's row has no band and no height).
      if (row.band.some((v) => v > 0)) expect(row.up, kind).toBeGreaterThan(0);
      else expect(row.up, kind).toBeGreaterThanOrEqual(0);
    }
    // The band stands at the frame's left: a share from 0 to 1 is left of it at the right.
    expect(DECK_RELIEF.lean).toBeGreaterThanOrEqual(0);
    expect(DECK_RELIEF.lean).toBeLessThanOrEqual(1);
    expect(DECK_RELIEF.leanAcross[0]).toBeLessThan(DECK_RELIEF.leanAcross[1]);
    // The chart is read a whole number of times finer, so the bearing closes on itself behind the eye.
    expect(Number.isInteger(DECK_RELIEF.form.finer) && DECK_RELIEF.form.finer >= 1).toBe(true);
    // The middle is open and the sides thick: the heap gains in the middle and loses at the sides.
    expect(DECK_RELIEF.form.across[0]).toBeLessThan(DECK_RELIEF.form.across[1]);
    expect(DECK_RELIEF.form.across[0]).toBeGreaterThanOrEqual(0);
    expect(DECK_RELIEF.form.heap[0]).toBeGreaterThan(DECK_RELIEF.form.heap[1]);
  });

  it('the program calls the storm\'s heap and does not write it again, and takes it once where the sheet is seen', () => {
    // One heap, one billow: the storm's relief and the day sheet's both call it.
    expect(SKY.split('float skyDeckHeap(').length - 1).toBe(1);
    expect(SKY.split('float skyDeckBillow(').length - 1).toBe(1);
    expect(SKY).toContain('float billow = skyDeckBillow(up, soft, 0.0, thick);');
    // The masses' gain is the row's, less toward the frame's right where a row names it (massLean: ice, tests/sky-line-share.test.ts).
    expect(SKY).toContain('skyDeckSeen = skyDeckBillow(up, soft, 1.0, thick);\n    float gain = uDeckRelief.y;');
    expect(SKY).toContain('    sky *= mix(uDeckRelief.x, gain, skyDeckSeen);');
    expect(SKY.split('skyDeckBillow(up, soft,').length - 1).toBe(2);
    // The heap is worked once a pixel (the lead's order of 10:57 PM MT, Dec 6, 2026): two calls stand in the whole
    // text, the storm's and the sheet's, and the sharp sky reads what the sheet read.
    expect(SKY.split('skyDeckBillow(').length - 1).toBe(3);
    // The storm's form at 0, to the bit: the mix's first value is the storm's own.
    expect(SKY).toContain(`thick = smoothstep(mix(${DECK_SHUT.side.across[0]}, ${DECK_RELIEF.form.across[0]}, form), mix(${DECK_SHUT.side.across[1]}, ${DECK_RELIEF.form.across[1]}, form), toCore);`);
    // Nothing of it is worked in a kind with none.
    expect(SKY).toContain('if(uDeckRelief.y > 0.0){');
    // The band is a gain on 1: with 0, 0, 0 the sky is multiplied by 1 and is as it was to the bit.
    expect(SKY).toContain('sky *= 1.0 + uDeckBand * exp(-max(up.y, 0.0) / max(uDeckRelief.z, 0.001))');
    // The storm's own lift of its lowest masses is not taken by the day form, and is whole in the storm's (form 0).
    expect(SKY).toContain(`${DECK_SHUT.veil.most} * (1.0 - form) * (1.0 - smoothstep(0.0,`);
    expect(SKY).toContain(`float finer = mix(1.0, ${DECK_RELIEF.form.finer.toFixed(1)}, form);`);
    // Five in the sheet as it stands, two in the sharp sky's own lift and one where the blocks of type are asked only
    // inside the band's height (both in the test under this one).
    // (one more of each in the sharp sky under a heavy deck: the band's fall there, for its slot)
    expect(SKY.split('uDeckRelief').length - 1).toBe(9);
    expect(SKY.split('uDeckBand').length - 1).toBe(3);
    const body = SKY.slice(SKY.indexOf('float skyDeckBillow('), SKY.indexOf('vec3 skyDeckRelief('));
    expect(body).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(|uSunDir|uSunCol/);
  });

  it('the lit masses stand where no type stands: one gain by kind, in the sharp sky alone, read from the shade\'s blocks', () => {
    for (const kind of Object.keys(showcase.kinds)) {
      const u = sky(kind, 40), row = DECK_RELIEF.byKind[kind];
      expect(u.uDeckLit.value, kind).toBe(row ? row.lit : 1);
    }
    for (const [kind, row] of Object.entries(DECK_RELIEF.byKind)) {
      // 1: none. A gain is on a lit mass, so a kind with one has the relief.
      expect(row.lit, kind).toBeGreaterThanOrEqual(1);
      if (row.lit > 1) expect(row.dark, kind).toBeGreaterThan(0);
    }
    // The pictures' level: the trial the lead ruled on (8:55 PM MT, Dec 6, 2026).
    expect(DECK_RELIEF.byKind.cloudy!.lit).toBe(1.8);
    expect(DECK_RELIEF.byKind.rain!.lit).toBe(2.4);
    // The sharp sky alone: the sheet the panorama, the sea's mirror and the need's pass read knows none of it.
    const sheet = SKY.slice(SKY.indexOf('vec3 skyBlendWith('), SKY.indexOf('vec3 skySharp('));
    expect(sheet).not.toMatch(/uDeckLit|softShadeField|softShadeStands/);
    const sharp = SKY.slice(SKY.indexOf('vec3 skySharp('));
    expect(SKY.split('uDeckLit').length - 1).toBe(4);
    // Where the type stands: the shade's own blocks over the frame's depth, 0 with no blocks and 1 on a block.
    expect(sharp).toContain('vec2 p = vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, 1e-4);');
    expect(sharp).toContain('float stands = 0.0;');
    // The blocks are asked only where their answer can reach the pixel (the lead's order of 11:55 PM MT, Dec 6,
    // 2026): in a frame with a shade, under a lit mass or inside the band's height, and the walk itself only with
    // a block to walk. Elsewhere the two terms below are the same with any answer.
    expect(sharp).toContain('if(uSoftShadeDepth > 0.0 && ((uDeckLit > 1.0 && skyDeckSeen > 0.0) || d.y < uDeckRelief.z || skyDeckOver < 1.0)){');
    expect(sharp).toContain('if(uSoftShadeBlockCount > 0) stands = softShadeStands(p);');
    expect(sharp.split('softShadeStands(').length - 1).toBe(2); // and the windy day's high cloud's (tests/sky-cirrus.test.ts)
    expect(sharp).not.toContain('softShadeField(');
    // The switch's words are no shade block (MEASURED: "Now" read 2.68 on cloudy and 2.88 on rain on Desktop with a
    // lit mass behind it). A stand-in for its block, named as one: in a frame with a shade the column from the
    // showcase's box up to the frame's top counts as standing type, by the chunk's own nearness over the frame's fall.
    expect(sharp).toContain('if(uSoftShadeDepth > 0.0 && uSoftShadePool.z > 0.0) stands = max(stands, (1.0 - uSoftShadeGone) * softShadeNear(softShadeOff(p, vec4(uSoftShadePool.x - uSoftShadePool.z, 0.0, 2.0 * uSoftShadePool.z, uSoftShadePool.y - uSoftShadePool.w)), uSoftShadeFallPx));');
    // The gain falls to 1 on a block. The billow is the one the sheet read on this sight line (the same direction,
    // no softness, the day sheets' form), so the sharp sky calls no heap of its own; a kind with a lit side has a
    // relief, or the value would stand at 0.
    expect(sharp).toContain('if(uDeckLit > 1.0) col *= 1.0 + (uDeckLit - 1.0) * skyDeckSeen * (1.0 - stands);');
    expect(sharp).not.toContain('skyDeckBillow(');
    for (const [kind, row] of Object.entries(DECK_RELIEF.byKind)) if (row.lit > 1) expect(row.light, kind).toBeGreaterThan(0);
    // The field ends over the band's height where no type stands, and a kind with no band works none of it: open
    // stays 0 and the last mix hands back the field's colour whole.
    expect(sharp).toContain('float open = 0.0;');
    expect(sharp).toContain('if(uDeckRelief.z > 0.0){');
    expect(sharp).toContain('open = (1.0 - smoothstep(0.0, uDeckRelief.z, d.y)) * (1.0 - stands);');
    // Restated on D2088 part 2 (old: 'return mix(col, bare, open);'): the sun's ball the row takes (SUN_BALL) is laid
    // on after the field, nothing of it with nothing taken.
    // Restated on D2100 (old: 'return mix(col, bare, open) + skySunOff;'): the ball's own glow beside it.
    // Restated on D2138 (old: 'skySunAura * (1.0 - by);'): a share of the ball's glow stays where type stands.
    expect(sharp).toContain('return mix(col, bare, open) + skySunOff + skySunAura * (1.0 - ' + String(1 - SUN_BALL.glowKeep) + ' * by);');
    expect(sharp).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(/);
  });

  it('the fills do not take it: the light on the bodies and the sea is the sheet\'s own', () => {
    // The fills are worked in air.ts, which does not know the relief, and no fill uniform is set from it.
    expect(readFileSync('src/world/sky/air.ts', 'utf8')).not.toContain('DECK_RELIEF');
    const index = readFileSync('src/world/sky/index.ts', 'utf8');
    // (Two more since the band's lean is a row's own: the holder's first value and the write, no fill among them;
    // one more since a heavy deck is a row's own, in the comment over its write.)
    expect(index.split('DECK_RELIEF').length - 1).toBe(6);
    expect(index).toContain('const relief = clear ? undefined : DECK_RELIEF.byKind[upShare > 0 ? DECK_SHEET.highByKind[kind]!.as : kind];');
    // A kind with its high sun's sheet (DECK_SHEET.highByKind) has no lit masses: its frames have no shade to say where type stands.
    expect(index).toContain('u.uDeckLit.value = relief && !(upShare > 0) ? relief.lit : 1;');
  });
});
