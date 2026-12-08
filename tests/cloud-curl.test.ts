// cloud-curl (orders of 3:13 and 4:26 AM, Dec 6): the eye of a curl is shade, not a hole, and there are a few on the
// mass, not one in every curl. THE COUNT (ruling of 1:55 PM, Dec 6: a turn round a point draws rings and the picture
// has none; the middle eye goes out as the third went): the floor of the count is 1 where it was 2, by that ruling
// alone. THE EYE GONE (the lead's ruling of 4:41 AM MT, Dec 7: "the ring and the curl's eye gone"): the floor of the
// count is 0 where it was 1, by that ruling alone; no eye stands in the settings, so the third test names the last
// eye that stood for the length of its own run, and the law "shade, not a hole" stays asked of the model for the
// day an eye is named again. Every other line of this file stands as it was. THE DIP OUT (the lead's ruling of
// 5:37 AM MT, Dec 7: "the dip alone out in the next head ... the turn stays until the curl's look is tried"): the
// light no longer dips at an eye, so the three lines of the first test that pinned the dip's text now pin that it is
// gone, the second test asks an eye's place and reach of the settings' own numbers on the model's bounds (the model's
// curlEye was the dip's depth and went with it), and the third keeps its second half alone: the turn round an eye
// opens no hole. Asked of the model in plain numbers (the shader's lines are held to the model's
// by their text), at the look sample's moment, on rays from the eye of the look sample's desktop frame as cloud-lit
// takes them. THE EYES OUT (the lead's ruling of Dec 7, 2026, 4:28 PM MT: the eyes' lines out, 81 B back; no eye had
// stood since 4:41 AM MT, so no shader carried their text): the settings' windEyes, windEyeReach and windEyeTurns and
// the turn's lines in the text and in the model are gone. By that ruling alone: the first test's last line pins that
// no eye's turn is in the text (it ran over an empty list), the second that the settings name no such word, and the
// third, which put the last eye that stood into the list for its own run and asked the model's turn round it, waits
// as a todo with its lines kept, for the day an eye is built again.
import { describe, expect, it } from 'vitest';
import { VAPOUR as GLSL } from '../src/world/glass/vapour';
import { VAPOUR } from '../src/world/vapour/settings';


describe('cloud-curl', () => {
  it('the shader: the turn round an eye does not thin the body, and no light dips at it', () => {
    expect(VAPOUR.windTurns).toBeGreaterThan(0);
    expect(GLSL).not.toMatch(/eyeS|vEyeAt|vWEye/); // the dip is out: nothing of it is left in the text
    expect(GLSL).toMatch(/float dn = vapourDensityL\(pl\);[^\n]*bump = vBump, slope = vSlope; float here = len;/); // the mounds' read (wisp = vWisp) went out with the mounds: the lead's ruling of 9:14 AM MT, Dec 7; the one read after the bump is the slope toward the light (the lead's ruling of 12:45 PM MT, Dec 8)
    expect(GLSL).toContain('vec3 pw = vWind(pl);\n');
    expect(GLSL).toContain('return vWall(dWall) * dn;'); // the density is not asked for the eye
    expect(GLSL).not.toContain(' * uVMassR.xy) / cm;'); // the eyes out: no turn round a named place is in the text
  });

  it('the settings: no eye is named, and no word of an eye stands (rulings of 4:41 AM and 4:28 PM MT, Dec 7)', () => {
    for (const word of ['windEyes', 'windEyeReach', 'windEyeTurns']) expect(word in VAPOUR, word).toBe(false);
  });

  // TODO, by the lead's word of 7:26 AM MT, Dec 7: with no eye named the lines of this case asked nothing (each
  // loop ran over no eye, and "no eye on most of the mass" was all of the mass), so they proved nothing. They wait
  // here as they stood, for the day an eye is named:
  //   const m = model();
  //   expect(VAPOUR.windEyes.length).toBeGreaterThanOrEqual(0);
  //   expect(VAPOUR.windEyes.length).toBeLessThanOrEqual(3);
  //   for (const e of VAPOUR.windEyes) {
  //   expect(Math.abs(e[0])).toBeLessThan(1); expect(Math.abs(e[1])).toBeLessThan(1); // on the mass
  //   expect(e[4]).toBeGreaterThan(0); expect(e[4]).toBeLessThanOrEqual(1); // its size: a share of windEyeReach
  //   }
  //   const nx = 120, ny = 80, cm = VAPOUR.windM * m.half[0]; let none = 0;
  //   for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  //   const x = (((i + 0.5) / nx) * 2 - 1) * m.half[0], y = (((j + 0.5) / ny) * 2 - 1) * m.half[1]; // from the mass's middle
  //   if (VAPOUR.windEyes.every((e) => Math.hypot(x - e[0] * m.half[0], y - e[1] * m.half[1]) / cm >= VAPOUR.windEyeReach * e[4])) none++; // outside every eye's turn
  //   }
  //   console.log(`cloud-curl: ${VAPOUR.windEyes.length} eyes; no eye on ${((100 * none) / (nx * ny)).toFixed(1)} % of the mass's box`);
  //   expect(none / (nx * ny)).toBeGreaterThan(0.8);
  it.todo('the model: each eye at its own place on the mass, and no eye on most of the mass (no eye is named yet)');

  // TODO, by the lead's ruling of 4:28 PM MT, Dec 7 (the eyes' lines out): the model no longer turns the read round
  // an eye, so this case cannot run. Its lines wait here as they stood, for the day an eye is built again (it took
  // box, eye, lightOfTheMoment and model from ./cloud-shared, and luma = 0.2126 r + 0.7152 g + 0.0722 b):
  // it('the model: the turn round the deepest eye opens no hole', () => {
  //   const m = model(), L = lightOfTheMoment(), cm = VAPOUR.windM * m.half[0];
  //   const ray = (x: number, y: number) => {
  //     const d = [x - eye[0], y - eye[1], m.middle[2] - eye[2]], len = Math.hypot(d[0], d[1], d[2]);
  //     const t = (box.z1 - eye[2]) / d[2]; // from the plane of the cloud's front, toward the place on the mass's middle plane
  //     return m.march([eye[0] + d[0] * t, eye[1] + d[1] * t, box.z1], [d[0] / len, d[1] / len, d[2] / len], 48, 0.5, 0, L);
  //   };
  //   const eyes = VAPOUR.windEyes as (readonly number[])[], own = eyes.length === 0;
  //   if (own) eyes.push([-0.18, -0.48, 1.0, 1, 1.3]); // no eye stands: the last that stood, for this test alone
  //   try {
  //   const e = [...VAPOUR.windEyes].sort((a, b) => b[2] - a[2])[0];
  //   const ex = m.middle[0] + e[0] * m.half[0], ey = m.middle[1] + e[1] * m.half[1];
  //   const at = ray(ex, ey);
  //   expect(at[3]).toBeGreaterThan(0.5); // the eye stands on vapour
  //   expect(0.25).toBeLessThan(VAPOUR.windEyeReach); // the ring asked below stands inside the turn's reach
  //   const r = 0.25 * cm; let round = 0, cover = 0, n = 0; // a quarter of a cell, as it was (2.5 times the dip's reach 0.1, which is gone)
  //   for (let k = 0; k < 8; k++) { const c = ray(ex + r * Math.cos((k * Math.PI) / 4), ey + r * Math.sin((k * Math.PI) / 4)); if (c[3] > 0.5) { round += luma(c); cover += c[3]; n++; } }
  //   expect(n).toBeGreaterThanOrEqual(4);
  //   const dip = luma(at) / (round / n);
  //   console.log(`cloud-curl: the deepest eye's light ${luma(at).toFixed(3)} against ${(round / n).toFixed(3)} round it (${dip.toFixed(2)} of it), cover ${at[3].toFixed(2)} against ${(cover / n).toFixed(2)}`);
  //   expect(at[3]).toBeGreaterThan(0.9 * (cover / n)); // shade, not a hole: the body is as closed at the eye as round it
  //   } finally { if (own) eyes.pop(); }
  // });
  it.todo('the model: the turn round the deepest eye opens no hole (no eye is built: the eyes\' lines went out)');
});
