// The eye near (the lead's D1926 and D1940 of Dec 14, 2026): on the close view a lighter drop's thread shows too, and
// is longer, by the px a metre fills at the drop's birth place. One law by the eye's nearness: no page, layout or kind
// is read in it; in a box it is nothing; it has no uniform of its own, no lamp, no tint, and the lean is not in it.
import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const line = (word: string) => RAIN_VERT.split('\n').filter((row) => row.includes(word) && !row.trim().startsWith('//'));

describe('the rain with the eye near', () => {
  it('names its numbers: a range of px per metre that rises, a share under 1 and a gain over 1', () => {
    const { px, lead, len } = RAIN.nigh;
    expect(px[0]).toBeGreaterThan(0);
    expect(px[1]).toBeGreaterThan(px[0]);
    expect(lead).toBeGreaterThan(0);
    expect(lead).toBeLessThan(1);
    expect(len).toBeGreaterThan(1);
  });

  it('reads the eye, the lens and the fall\'s middle alone, by a smooth step, and nothing in a box', () => {
    const rows = line('float nigh =');
    expect(rows).toHaveLength(1);
    const row = rows[0]!;
    expect(row).toContain(`smoothstep(${f(RAIN.nigh.px[0])}, ${f(RAIN.nigh.px[1])}, uFocal / `);
    expect(row).toContain('cameraPosition');
    expect(row).toContain('uAreaMid');
    expect(row).toContain('uPlace');
    expect(row.trim().endsWith('* openBy;')).toBe(true);
    // one law: no page, layout or kind and no clock in it
    for (const word of ['uLayout', 'uKind', 'uPage', 'uTime', 'uLean', 'uWind']) expect(row).not.toContain(word);
  });

  it('lowers the size a thread begins at and lengthens the thread, each by the one reading', () => {
    expect(line('float lead =')).toEqual(['  float lead = smoothstep(uLead.x, uLead.y, mm) * (1.0 - apart);']);
    const k = f(RAIN.nigh.lead);
    expect(line('lead = mix(lead, ')).toEqual([`  lead = mix(lead, smoothstep(uLead.x * ${k}, uLead.y * ${k}, mm) * (1.0 - apart), nigh);`]);
    const streak = line('float streak =');
    expect(streak).toHaveLength(1);
    expect(streak[0]).toContain(`lenBy * mix(1.0, ${f(RAIN.nigh.len)}, nigh) * `);
    // nowhere else: three readings of it after it is made, none in the fragment
    const code = (text: string) => text.split('\n').filter((row) => !row.trim().startsWith('//')).join('\n');
    // nowhere else in the vertex but the one varying that hands it on
    expect(line('vNigh =')).toEqual(['  vNigh = nigh;']);
    // the line's width by one ratio, and no drop's own size in it
    expect(RAIN.nigh.wide).toBeGreaterThan(1);
    expect(line('lineW *=')).toEqual([`  lineW *= mix(1.0, ${f(RAIN.nigh.wide)}, nigh * lead);`]);
    expect(code(RAIN_VERT).match(/\bnigh\b/g)).toHaveLength(5);
    expect(code(RAIN_FRAG).match(/\bnigh\b/g)).toBeNull();
  });

  it('takes more of the sun\'s own light on a thread and on the drop at its foot, through light() and by no tint', () => {
    expect(RAIN.nigh.sun).toBeGreaterThan(1);
    const code = RAIN_FRAG.split('\n').filter((row) => !row.trim().startsWith('//'));
    // one reading of the nearness for the sun, made once and read twice: the thread and the drop's body
    expect(code.filter((row) => row.includes('float nighSun ='))).toEqual([`  float nighSun = mix(1.0, ${f(RAIN.nigh.sun)}, vNigh);`]);
    const sun = code.filter((row) => row.includes('nighSun') && !row.includes('float nighSun ='));
    expect(sun).toHaveLength(2);
    expect(sun[0]!.trim().startsWith('col += sunLight.sun * lit * (mix(mix(uRim.y, uLeadLight.x * nighSun, vLead.x)')).toBe(true);
    expect(sun[1]).toContain('+ sunLight.sun * lit * (mix(uDropDir.w * dropLit, uDropDir.z, wedge) + uDrop.w * dropRim + uBeadGlint.w * dropGlint) * nighSun;');
    // the drop's body keeps the horizon's pale light as it stood
    expect(sun[1]).toContain('vec3 dropCol = mix(sunLight.horizon * uDrop.x * dropLit, sunLight.seaUp * uDrop.y, wedge)');
    // the near drop in the sun is glass: a thin lit rim, and away from it and the one glint the wedge's own dark
    expect(RAIN.nigh.rim[0]).toBeLessThan(RAIN.nigh.rim[1]);
    expect(RAIN.nigh.low[0]).toBeLessThan(RAIN.nigh.low[1]);
    expect(RAIN.nigh.soft).toBeGreaterThan(0);
    expect(RAIN.nigh.soft).toBeLessThan(0.5);
    expect(RAIN.nigh.tall).toBeGreaterThan(1);
    const glass = code.filter((row) => row.includes('float glassy ='));
    expect(glass).toEqual([`    float glassy = vNigh * sunLight.sunShare.x * smoothstep(${f(RAIN.nigh.low[1])}, ${f(RAIN.nigh.low[0])}, sunLight.sunDir.y); dropRim = mix(dropRim, smoothstep(${f(RAIN.nigh.rim[0])}, ${f(RAIN.nigh.rim[1])}, dropRim), glassy); wedge = max(wedge * (1.0 - glassy * (1.0 - vKind.x)), glassy * max(inBall, min(dropIn * uDropEdge.y, 1.0) * (1.0 - vKind.x) * smoothstep(${f(RAIN.nigh.tall)}, 0.0, fo.y)) * (1.0 - max(dropRim, dropGlint)) * (1.0 - ${f(RAIN.nigh.soft)} * dropLit));`]);
    // it is made before the drop's colour is, and no line darkens the colour after
    expect(code.findIndex((row) => row.includes('float glassy ='))).toBeLessThan(code.findIndex((row) => row.trim().startsWith('vec3 dropCol =')));
    expect(code.filter((row) => row.trim().startsWith('dropCol *='))).toHaveLength(0);
    // nowhere else, and no colour is named
    // a near thread's part keeps its width from end to end by a named share, inside the one shape line
    expect(RAIN.nigh.even).toBeGreaterThan(0);
    expect(RAIN.nigh.even).toBeLessThanOrEqual(1);
    const even = code.filter((row) => row.trim().startsWith('partWide *= mix(1.0, mix(uPartShape.y'));
    expect(even).toHaveLength(1);
    expect(even[0]).toContain(`(1.0 - smoothstep(0.45, 1.0, partUp)), ${f(RAIN.nigh.even)} * vNigh)), vLead.x * (1.0 - night));`);
    // near, the thread is longer and the swelling at its foot is not: the swelling's share is divided by the same lengthening
    expect(code.filter((row) => row.includes(`swell = safePow(smoothstep(1.0 - uFootSwell / mix(1.0, ${f(RAIN.nigh.len)}, vNigh), 1.0, down), uSwell.x) * footOn;`))).toHaveLength(1);
    // near, the bead's one small glint stands at a named point inside its ball, toward the sun and up, in the one glint row
    expect(RAIN.nigh.glint[0]).toBeGreaterThan(0);
    expect(RAIN.nigh.glint[1]).toBeGreaterThan(0);
    expect(Math.hypot(RAIN.nigh.glint[0], RAIN.nigh.glint[1])).toBeLessThan(0.9);
    expect(code.filter((row) => row.includes('float dropGlint ='))).toHaveLength(1);
    expect(code.filter((row) => row.includes(`length(dq - mix(uBeadGlint.xy, vec2(sgn * ${f(RAIN.nigh.glint[0])}, ${f(RAIN.nigh.glint[1])}), vNigh))) * inBall;`))).toHaveLength(1);
    // near, the gap between a thread's parts loses a named share of its light, in a row of its own under the parts row
    expect(RAIN.nigh.gap).toBeGreaterThan(0);
    expect(RAIN.nigh.gap).toBeLessThanOrEqual(1);
    expect(code.filter((row) => row.includes(`hair *= 1.0 - ${f(RAIN.nigh.gap)} * vNigh * vLead.x * (1.0 - whole) * (1.0 - max(swell, night));`))).toHaveLength(1);
    expect(code.filter((row) => row.includes('vNigh') && !row.includes('varying'))).toHaveLength(7);
    for (const row of sun) expect(row).not.toMatch(/nighSun \* vec3|vec3\(\s*[0-9][^)]*\) \* nighSun/);
  });

  it('has no uniform of its own', () => {
    expect(RAIN_VERT).not.toMatch(/uniform[^;]*\bnigh\b/i);
    expect(RAIN_VERT).not.toMatch(/\buNigh\b/);
  });
});
