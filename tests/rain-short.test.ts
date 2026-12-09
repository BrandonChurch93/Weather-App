// The short path (the lead's ruling of Dec 6, 2026, 9:10 AM MT): a mark with no body to show is a thread and its
// end. Its card is cut at its sides to what its line asks, and what only a body draws is not worked out for it.
// Nothing of the picture is meant to move by it: where a body shows, every line runs as it did.
import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms } from '../src/world/weather/setup';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';

/** Every uniform a shader text declares, by name, in the order written (an array's size left off). */
const uniformsOf = (text: string): string[] =>
  [...text.matchAll(/uniform\s+\w+\s+([^;]+);/g)].flatMap((m) => m[1].split(',').map((name) => name.trim().replace(/\[.*$/, '')));

describe('the short path: a mark with no body is a thread and its end', () => {
  it('declares no uniform twice in one shader (a second line of one name does not compile, and the rain is then drawn by the program before it)', () => {
    for (const text of [RAIN_VERT, RAIN_FRAG]) {
      const names = uniformsOf(text);
      expect(names.length).toBeGreaterThan(20);
      expect(names.filter((name, n) => names.indexOf(name) !== n)).toEqual([]);
    }
  });

  it('cuts the card of a full streak that has let go, where the light shows no body: by light() in the vertex, the fragment\'s own rule', () => {
    expect(RAIN_VERT).toContain('vec3 bodyBright = light(vec3(0.0), vec3(0.0, 1.0, 0.0)).horizon * uDrop.x;');
    expect(RAIN_VERT).toContain('smoothstep(uDropSeen.x, uDropSeen.y, max(max(bodyBright.r, bodyBright.g), bodyBright.b))');
    expect(RAIN_FRAG).toContain('vec3 dropBright = sunLight.horizon * uDrop.x;');
    expect(RAIN_FRAG).toContain('float dropLight = smoothstep(uDropSeen.x, uDropSeen.y, max(max(dropBright.r, dropBright.g), dropBright.b));');
    // not cut: a mark that can still show a head, and a thread that still hangs (the fragment's own two lines)
    expect(RAIN_VERT).toContain('* step(uFoot.w, lead) * step(0.35, back);');
    expect(RAIN_FRAG).toContain('float leadL = smoothstep(0.0, uFoot.w, vLead.x);');
    expect(RAIN_FRAG).toContain('float letGo = smoothstep(0.0, 0.35, vHead.w);');
    expect(RAIN_FRAG).toContain('body *= 1.0 - leadL * (1.0 - vKind.x);');
  });

  it('cuts only the card: the mark\'s measures stay in widths of the whole card', () => {
    expect(RAIN_VERT).toContain('float wdt = max(seen / uEdge, lead * uLead.w * lineW);');
    expect(RAIN_VERT).toContain('float cut = mix(1.0, min(max(seen / uEdge, max(uCardBare.x * lineW, uCardBare.y * minW)) / wdt, 1.0), bare);');
    expect(RAIN_VERT).toContain('vec2 off = side * (position.x * wdt * cut) + axis * ((position.y - 0.5) * len + 0.5 * seen);');
    expect(RAIN_VERT).toContain('vUv = vec2(position.x * cut, position.y) + 0.5; vInfo = vec4(len / wdt, D / seen, aSlot2.z, lit);');
    expect(RAIN_VERT).toContain('vHead = vec4(taper / wdt, 0.5 * lineW / wdt,');
    expect(RAIN_VERT).toMatch(/vLead = vec3\(lead, [^;]*, wdt \/ minW\);/);
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    expect([u.uCardBare.value.x, u.uCardBare.value.y]).toEqual([RAIN.lead.cardBare, RAIN.lead.cardBareFloors]);
  });

  it('loses no light by the cut, at any share of a full streak: outside the cut card the widest line of a let-go thread is under a hundred-millionth of its light', () => {
    expect(RAIN.lead.cardBare).toBeLessThan(RAIN.lead.card);
    // The vertex's own lines, in widths of the line: the whole card is lead * card of them, the cut card cardBare of
    // them and never more than the whole. The fragment's line at its widest is half a width times the widest part
    // (with no body there is no swelling, and once let go no thickness of the belly).
    const half = 0.5 * RAIN.lead.parts.wide[1];
    let cutSome = 0;
    for (let lead = RAIN.lead.lightBy; lead <= 1 + 1e-9; lead += 0.01) {
      const whole = lead * RAIN.lead.card, kept = Math.min(RAIN.lead.cardBare, whole);
      if (kept < whole) {
        cutSome++;
        const edge = 0.5 * kept; // the cut card's side from the line's middle, in widths of the line
        expect(Math.exp(-((edge / half) ** 2))).toBeLessThan(1e-8);
      }
    }
    expect(cutSome).toBeGreaterThan(0); // a full streak is cut
    // A line narrower than a pixel is drawn core.floorPx of a pixel wide: its soft edge is then the pixel's. In widths
    // of the floor, by layout: the whole card of a full streak, and the card kept. The tablet's and the phone's are
    // under the least and are not cut. The desktop's holds the pixel's line on the frame (two pixels to the floor)
    // and on the water's mirror at half the frame's size (one pixel to the floor).
    const floors = (layout: 'desktop' | 'ipad' | 'iphone') => {
      const line = RAIN.lead.wide * RAIN.lead.layoutWide[layout], whole = Math.max(RAIN.streak.wide / RAIN.edgeShare, RAIN.lead.card * line);
      return { whole, kept: Math.min(Math.max(RAIN.streak.wide / RAIN.edgeShare, RAIN.lead.cardBare * line, RAIN.lead.cardBareFloors), whole) };
    };
    for (const layout of ['ipad', 'iphone'] as const) expect(floors(layout).kept).toBe(floors(layout).whole);
    const desk = floors('desktop');
    expect(desk.kept).toBeLessThan(desk.whole);
    for (const pxInFloors of [1 / RAIN.floorDevicePx.desktop, 1]) {
      const across = (0.5 * desk.kept) / (RAIN.lead.core.floorPx * pxInFloors);
      expect(Math.exp(-(across ** 2))).toBeLessThan(1e-8);
    }
    // the first make cut by the mark's share of a full streak, and a mark of a fifth of the way lost its line's sides
    expect(RAIN_VERT).not.toContain('lead * uCardBare');
  });

  it('works out what only a body draws only where a body shows, and leaves each such term at its value with no body', () => {
    expect(RAIN_FRAG).toContain('bool seen = dropSeen > 0.0; bool fat = vKind.x > 0.0;');
    expect(RAIN_FRAG).toContain('float footOn = 0.0, footK = 1.0, swell = 0.0, swellB = 0.0;');
    expect(RAIN_FRAG).toContain('float footR = 0.0, footRim = 0.0, footIn = 0.0, footCore = 0.0, footSun = 0.0, footLow = 0.0; vec2 fo = vec2(0.0);');
    expect(RAIN_FRAG).toContain('float sunEdge = 0.0, beadLit = 0.0, beadGlint = 0.0; vec3 beadCol = vec3(0.0); vec2 gq = vec2(0.0);');
    expect(RAIN_FRAG).toContain('float fleck = 0.0, beadCore = 0.0;');
    // the fat drop's own read of the sky, its dark marks, and the one drop: each inside its own test
    expect(RAIN_FRAG).toMatch(/if \(fat\) \{\n\s+vec3 dir = [^\n]+\n[^\n]+\n\s+beadCol = \(1\.5 \* env\(dir\)/);
    expect(RAIN_FRAG).toMatch(/if \(fat\) \{\n\s+vec2 fq = /);
    expect(RAIN_FRAG).toMatch(/if \(seen\) \{\n\s+float sgn = /);
    expect(RAIN_FRAG.slice(RAIN_FRAG.indexOf('void main(){')).match(/env\(/g)).toHaveLength(2); // in the rain's own lines: the thread's sky, always; the fat drop's, in its test
    // with no swelling the body of glass over the thread has no share: its from-value is over 0
    expect(RAIN.drop.swell[0]).toBeGreaterThan(0);
  });

  it('lets no card that may be cut carry a dash (the lead\'s ruling of Dec 6, 10:45 AM MT: a card changes its size the frame its thread lets go, and a dash\'s pattern must not flip with it)', () => {
    // The card is cut by `bare` alone, and `bare` asks for no body by the light, a full streak, and a thread let go.
    expect(RAIN_VERT).toContain('float bare = noBody * step(uFoot.w, lead) * step(0.35, back);');
    const code = RAIN_VERT.split('\n').map((line) => line.replace(/\/\/.*$/, '')).join('\n');
    expect(code.match(/\bcut\b/g)).toHaveLength(3); // made once, and used on the card's side and on vUv.x: nothing else cuts a card
    // A full streak is never a bead: a drop is one or the other by one step of its seed.
    expect(RAIN_VERT).toContain('float apart = step(fract(aSlot2.y * 13.7 + aSlot2.z * 5.3), uBeadOwn);');
    // mm: the slot's own size (aSlot.w), or a miniature's one size where its stage says one (tests/rain-box.test.ts): read once, on the line between.
    expect(RAIN_VERT).toContain('float mm = aSlot.w; if (boxed');
    expect(RAIN_VERT).toContain('float bead = step(uBead.x, mm) * apart;');
    expect(RAIN_VERT).toContain('float lead = smoothstep(uLead.x, uLead.y, mm) * (1.0 - apart);');
    // The dashes: the parts' light, their widths and their shapes, each taken off by `night`.
    expect(RAIN_FRAG).toContain('float night = step(0.999, leadL) * (1.0 - vKind.x) * (1.0 - step(1e-6, dropLight)); float nightGo = night * letGo;');
    expect(RAIN_FRAG).toContain('hair *= mix(1.0, mix(uBreak.z, partLight, whole), smoothstep(0.0, 0.3, vLead.x) * (1.0 - swell) * (1.0 - night));');
    expect(RAIN_FRAG.match(/vLead\.x \* \(1\.0 - night\)/g)).toHaveLength(2);
    // The two rules, worked as the shaders work them: wherever `bare` is 1, `night` is 1.
    const step = (edge: number, x: number) => (x < edge ? 0 : 1);
    const smooth = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
    const footFull = RAIN.lead.lightBy; // uFoot.w
    let cutCards = 0;
    for (const noBody of [0, 1]) for (const apart of [0, 1]) for (let l = 0; l <= 20; l++) for (const back of [0, 0.2, 0.35, 0.7, 1]) {
      const lead = (l / 20) * (1 - apart), bead = apart;
      const bare = noBody * step(footFull, lead) * step(0.35, back);
      const night = step(0.999, smooth(0, footFull, lead)) * (1 - bead) * noBody;
      if (bare > 0) { cutCards++; expect(night).toBe(1); }
    }
    expect(cutCards).toBeGreaterThan(0);
  });
});
