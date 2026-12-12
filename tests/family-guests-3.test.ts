// THE GUEST CODES' OWN BODIES, GROUP 3 (the lead's order of Dec 11, 2026, 4:04 PM MT, D516: the stand-in row `unbuilt-code-bead` is closed code by code). First forms:
// I30 Dust (three thick ribbons of tawny glass), I31 Hot (the sun beside a thermometer, its red liquid high), I32 Cold (one large flake beside a thermometer, its blue liquid low),
// I33 Tornado (the dark cloud over a stepped funnel). Each is the family's own on a plate; none but the sun has a light of its own (D91: a colour is light() through coloured glass).
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces, makeOf } from '../src/world/family';
import { funnelMesh, iconThermoMesh, openEdges, triangleCount, volume, type Scale } from '../src/world/family/geometry';
import { BUDGET, DUST, PLACES, PLATE_CODES, THERMO, TORNADO, type PlateCode } from '../src/world/family/settings';

const SPAN = 0.05, CODES = ['I30', 'I31', 'I32', 'I33'] as const, SCALES: Scale[] = ['medium', 'small'];
const box = (P: Float32Array) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (let n = 0; n < P.length; n += 3) { x0 = Math.min(x0, P[n]); x1 = Math.max(x1, P[n]); y0 = Math.min(y0, P[n + 1]); y1 = Math.max(y1, P[n + 1]); } return { x0: x0 / SPAN, x1: x1 / SPAN, y0: y0 / SPAN, y1: y1 / SPAN }; };

describe('family-guests-3: group 3 of the guest codes, each its own body', () => {
  it('the four are the family\'s on a plate and each piece has its place', () => {
    for (const code of CODES) {
      expect((PLATE_CODES as readonly string[]).includes(code), code).toBe(true);
      expect(makeOf(code), code).toBe('built');
      for (const scale of SCALES) for (const piece of iconPieces(code as PlateCode, SPAN, scale, 'one')) expect((PLACES[code] as Record<string, unknown>)[piece.place], `${code} ${piece.name}`).toBeDefined();
    }
  });

  it('every piece is a closed body with its faces outward, and an icon is within the table\'s triangles at each size', () => {
    for (const code of CODES) for (const scale of SCALES) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one');
      for (const piece of pieces) { expect(openEdges(piece.mesh), `${code} ${scale} ${piece.name}`).toBe(0); expect(volume(piece.mesh), `${code} ${scale} ${piece.name}`).toBeGreaterThan(0); }
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0), `${code} ${scale}`).toBeLessThanOrEqual(BUDGET[scale].triangles);
    }
  });

  it('I30: three ribbons in one draw, tinted by what they take of light() across their own thickness, with no light of their own', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I30', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['wind']);
      const dress = dressOf(pieces[0], scale);
      expect(dress.absorbPerM).toEqual(DUST.takes.map((v) => v / (SPAN * DUST.ribbons.thickShare)));
      expect(dress.fire).toBeUndefined(); /* RESTATED Dec 12, 2026 (read: expect(dress.inner).toBeUndefined()): the ribbons hold the light that runs along them (RIBBON_RUN), in light()'s colour, none of their own. */ expect(dress.inner).toEqual({});
      const b = box(pieces[0].mesh.positions); expect(Math.max(-b.x0, b.x1)).toBeLessThanOrEqual(0.56); expect(Math.max(-b.y0, b.y1)).toBeLessThanOrEqual(0.5);
    }
    expect(DUST.ribbons.ribbons).toHaveLength(3);
    // Tawny: it takes most of the blue, some of the green, least of the red.
    expect(DUST.takes[2]).toBeGreaterThan(DUST.takes[1]); expect(DUST.takes[1]).toBeGreaterThan(DUST.takes[0]);
  });

  it('I31 and I32: the liquid is drawn before its glass and stands inside it; red and high when hot, blue and low when cold; neither has a light of its own', () => {
    for (const scale of SCALES) {
      expect(iconPieces('I31', SPAN, scale, 'one').map((piece) => piece.name)).toEqual(['sun', 'liquid', 'thermo']);
      expect(iconPieces('I32', SPAN, scale, 'one').map((piece) => piece.name)).toEqual(['flakes', 'liquid', 'thermo']);
      const glass = box(iconThermoMesh(SPAN, scale, false).positions);
      for (const K of [THERMO.hot, THERMO.cold]) { const liquid = box(iconThermoMesh(SPAN, scale, true, K.level).positions); expect(liquid.x0).toBeGreaterThan(glass.x0); expect(liquid.x1).toBeLessThan(glass.x1); expect(liquid.y0).toBeGreaterThan(glass.y0); expect(liquid.y1).toBeLessThan(glass.y1); }
      expect(box(iconThermoMesh(SPAN, scale, true, THERMO.hot.level).positions).y1).toBeGreaterThan(box(iconThermoMesh(SPAN, scale, true, THERMO.cold.level).positions).y1);
      for (const code of ['I31', 'I32'] as const) for (const piece of iconPieces(code, SPAN, scale, 'one').slice(1)) { const dress = dressOf(piece, scale); expect(dress.fire).toBeUndefined(); expect(dress.inner).toBeUndefined(); }
    }
    // Red takes the green and the blue; blue takes the red.
    expect(Math.min(THERMO.hot.takes[1], THERMO.hot.takes[2])).toBeGreaterThan(THERMO.hot.takes[0]);
    expect(THERMO.cold.takes[0]).toBeGreaterThan(THERMO.cold.takes[2]);
    expect(Math.abs(PLACES.I31.thermo[0]) + THERMO.bulb).toBeLessThanOrEqual(0.5);
  });

  it('I33: the funnel drawn first, its mouth inside the dark cloud\'s foot and its point down inside the span, narrowing to the point', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I33', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['funnel', 'cloud']);
      const b = box(funnelMesh(SPAN, scale).positions);
      expect(b.y0).toBeGreaterThanOrEqual(-0.5); expect(b.y0).toBeCloseTo(TORNADO.top - TORNADO.tall, 5);
      expect(b.y1).toBeLessThan(PLACES.I33.cloud[1]);
      expect(b.x1).toBeGreaterThanOrEqual(TORNADO.mouth);
    }
  });
});
