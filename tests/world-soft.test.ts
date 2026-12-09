import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { POST_FRAG, POST_SOFT_FRAG, SOFT } from '../src/world/light/post';

// The small bodies' outline (./src/world/light/post.ts, SOFT): their boxes drawn once more after the last pass, a tap
// along the line. The pixels are measured on the page (0 px moved outside the boxes); here is what holds without one.
describe("the small bodies' boxes drawn again, softened", () => {
  const post = readFileSync('src/world/light/post.ts', 'utf8');
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const head = (text: string) => text.slice(0, text.indexOf('void main'));
  const count = (text: string, word: string) => text.split(word).length - 1;

  it("shares the last pass's text and copies none of it", () => {
    // What the soft pass has before its main is the last pass's own head and then the kernel alone.
    expect(head(POST_SOFT_FRAG).startsWith(head(POST_FRAG))).toBe(true);
    // The look's curve, the mark of a not-a-number and the grain are written once in the source.
    for (const line of ['c = AgXToneMapping(c);', 'c = vec3(1.0, 0.0, 1.0); // a not-a-number shows magenta', 'vec3 grained(vec3 c){', 'vec3 seen(vec2 vUv){']) {
      expect(count(post.slice(0, post.indexOf('export const RAW_VIEW')), line), line).toBe(1);
    }
    expect(POST_FRAG).toContain('gl_FragColor = vec4(grained(seen(vUv)), 1.0);');
    expect(POST_SOFT_FRAG).toContain('gl_FragColor = vec4(grained(soft(vUv)), 1.0);');
    expect(POST_FRAG).not.toContain('soft(');
  });

  it('the kernel is one function: five taps along the line by 1-3-4-3-1, the direction from the stored values', () => {
    const kernel = POST_SOFT_FRAG.slice(head(POST_FRAG).length, POST_SOFT_FRAG.indexOf('void main'));
    expect(count(kernel, 'vec3 soft(vec2 at){')).toBe(1);
    const taps = kernel.slice(kernel.indexOf('return (4.0 * seen(at)'));
    expect(taps).toContain('return (4.0 * seen(at) + 3.0 * (seen(at + t) + seen(at - t)) + seen(at + 2.0 * t) + seen(at - 2.0 * t)) / 12.0;');
    expect(4 + 3 + 3 + 1 + 1).toBe(12);
    // The curve runs on the five taps and nowhere in the direction's reads.
    expect(count(kernel, 'seen(')).toBe(5);
    expect(count(kernel.slice(kernel.indexOf('for(int j'), kernel.indexOf('float th')), 'stored(')).toBe(4);
    expect(kernel).toContain('float th = 0.5 * safeAtan(2.0 * ab, a - b);');
  });

  it('is drawn once, after the last pass, where the frame has a box and the level draws it', () => {
    const last = pipeline.indexOf('r.render(plain ? sRaw : sPost, cam);');
    const draw = pipeline.indexOf('if (!plain && SOFT.levels[level] && softLay(frame)) r.render(sSoft, cam);');
    expect(last).toBeGreaterThan(0);
    expect(draw).toBeGreaterThan(last);
    expect(count(pipeline, 'r.render(sSoft, cam)')).toBe(1);
    // Drawn at every level (the lead's ruling of Dec 9, 12:26 AM MT); the level's own word is the switch.
    expect(SOFT.levels).toEqual({ high: true, medium: true, low: true });
    // The boxes: the interface's icons that are here at all, and the hour ring's bodies.
    expect(pipeline).toContain('for (const { phase, rect } of frame.icons) if (phase > 0) add(');
    expect(pipeline).toContain("if (body.part !== 'hour-ring' || typeof body.values.code !== 'string') continue;");
    // It reads the last pass's own uniforms, so the two cannot drift apart.
    expect(pipeline).toContain('uniforms: { ...postMat.uniforms, uRT: { value: rtSize } }');
  });

  it("no lab's hook stands in the source", () => {
    const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => { const at = join(dir, name); return statSync(at).isDirectory() ? files(at) : [at]; });
    for (const file of files('src')) expect(readFileSync(file, 'utf8'), file).not.toMatch(/__soft(Boxes|More)/);
  });
});
