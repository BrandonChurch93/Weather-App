// The light on the wall behind the desk's devices (`src/film/wash.ts`).
import { describe, expect, it } from 'vitest';
import { carriedPoint, wallWash } from '../src/film/wash';
import { DESK_ROOM } from '../src/film/settings';

describe('the desk room: the wash of light low on the wall', () => {
  const { wash, glow, surface } = DESK_ROOM;
  const heart = glow.core.centre.x;
  const high = wash.rise[wash.rise.length - 1][0];
  const wide = wash.across[wash.across.length - 1][0];

  it('at rest it stands on the desk\'s far edge, about the glow\'s heart', () => {
    const { rect, css } = wallWash(surface, 1, 1);
    expect(rect.y + rect.height).toBe(surface.y);
    expect(rect.x + rect.width / 2).toBe(heart);
    expect(rect.width).toBe(2 * wide);
    expect(rect.height).toBe(high);
    // Strongest on the edge, gone at the top.
    expect(css).toContain(`linear-gradient(to top,rgba(${wash.colour},${wash.strength.toFixed(4)}) 0px`);
    expect(css).toContain(`rgba(${wash.colour},0.0000) ${high}px`);
    // Whole across the middle, gone at both sides.
    expect(css).toContain(`rgba(0,0,0,0.0000) 0px`);
    expect(css).toContain(`rgba(0,0,0,1.0000) ${wide - wash.across[0][0]}px,rgba(0,0,0,1.0000) ${wide + wash.across[0][0]}px`);
    expect(css).toContain(`rgba(0,0,0,0.0000) ${2 * wide}px`);
    expect(css).toContain('-webkit-mask-image:');
  });

  it('it falls away up the wall and to the sides, never rising again', () => {
    for (const list of [wash.rise, wash.across]) {
      list.forEach(([at, share], i) => {
        expect(share).toBeGreaterThanOrEqual(0);
        expect(share).toBeLessThanOrEqual(1);
        if (i > 0) {
          expect(at).toBeGreaterThan(list[i - 1][0]);
          expect(share).toBeLessThanOrEqual(list[i - 1][1]);
        }
      });
      expect(list[0][1]).toBe(1);
      expect(list[list.length - 1][1]).toBe(0);
    }
  });

  it('it is the room\'s strongest light and never more than whole, at the glow\'s highest too', () => {
    expect(wash.strength).toBeGreaterThan(glow.core.strength);
    const { css } = wallWash(surface, 1, 1 + glow.swing + 0.5);
    const shares = [...css.matchAll(new RegExp(`rgba\\(${wash.colour},([0-9.]+)\\)`, 'g'))].map((found) => Number(found[1]));
    expect(shares.length).toBe(wash.rise.length);
    expect(Math.max(...shares)).toBeLessThanOrEqual(1);
  });

  it('the camera carries it with the desk: pushed by 1.5 it is 1.5 times as large and still on the edge', () => {
    const pushed = { x: surface.x * 1.5 - 300, y: 930, width: surface.width * 1.5, height: surface.height * 1.5 };
    const { rect } = wallWash(pushed, 1.5, 1);
    expect(rect.y + rect.height).toBeCloseTo(930, 6);
    expect(rect.width).toBeCloseTo(3 * wide, 6);
    expect(rect.x + rect.width / 2).toBeCloseTo(pushed.x + (heart - surface.x) * 1.5, 6);
    // And the round glow's heart goes with it.
    const at = carriedPoint(glow.core.centre, pushed, 1.5);
    expect(at.x).toBeCloseTo(pushed.x + (heart - surface.x) * 1.5, 6);
    expect(at.y).toBeCloseTo(930 + (glow.core.centre.y - surface.y) * 1.5, 6);
    expect(carriedPoint(glow.core.centre, surface, 1)).toEqual(glow.core.centre);
  });
});

describe('lightning lights the room about the devices, not the whole picture', () => {
  it('the light is round, strongest behind the devices, and gone before the upper corners of the picture at rest', async () => {
    const { roomFlash } = await import('../src/film/wash');
    const { DESK_ROOM } = await import('../src/film/settings');
    const { colour, strength, centre, radius } = DESK_ROOM.flash;
    const css = roomFlash(null, 1, 1);
    expect(css).toContain(`radial-gradient(ellipse ${radius.x}px ${radius.y}px at ${centre.x}px ${centre.y}px,rgba(${colour},${strength.toFixed(4)}) 0%`);
    expect(css).toContain(`rgba(${colour},0) 100%`);
    // Each corner of 1920x1080 lies outside the light (MEASURED Dec 12, 2026: the old veil left the corner 38,41,48).
    for (const [x, y] of [[0, 0], [1920, 0]]) {
      expect(((x - centre.x) / radius.x) ** 2 + ((y - centre.y) / radius.y) ** 2).toBeGreaterThan(1);
    }
    // The two lower corners lie below the desk's front edge, which is drawn over this light and is dark.
    expect(DESK_ROOM.surface.y + DESK_ROOM.front.depth).toBeLessThan(1080);
    // And the middle of the wall above the monitor lies inside it.
    expect(((960 - centre.x) / radius.x) ** 2 + ((120 - centre.y) / radius.y) ** 2).toBeLessThan(1);
  });

  it('it is carried by the camera with the desk and weaker on a glow than on the strike', async () => {
    const { roomFlash } = await import('../src/film/wash');
    const { DESK_ROOM } = await import('../src/film/settings');
    const { colour, strength, centre, radius, glow } = DESK_ROOM.flash;
    const surface = { ...DESK_ROOM.surface, x: DESK_ROOM.surface.x * 2 - 100, y: DESK_ROOM.surface.y * 2 - 300 };
    const css = roomFlash(surface, 2, glow);
    expect(css).toContain(`ellipse ${radius.x * 2}px ${radius.y * 2}px at ${centre.x * 2 - 100}px ${centre.y * 2 - 300}px`);
    expect(css).toContain(`rgba(${colour},${(strength * glow).toFixed(4)}) 0%`);
    expect(roomFlash(null, 1, 0)).toContain(`rgba(${colour},0.0000) 0%`);
  });
});
