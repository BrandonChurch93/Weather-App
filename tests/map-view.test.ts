// The Map's view handed to the value source (D71): the box in degrees and the layout's name, only on the Map.
import { describe, expect, it } from 'vitest';
import { mapViewOf } from '../src/app/mapView';

const box = { layout: 'ipad', west: -125, south: 24, east: -66, north: 50 };

describe('the Map view of a request for values', () => {
  it('is the runtime box on the Map', () => {
    expect(mapViewOf('map', box)).toEqual(box);
    expect(mapViewOf('map', { ...box, extra: 1 })).toEqual(box);
  });
  it('is null off the Map, on Storm too', () => {
    for (const route of ['now', 'storm', 'search', 'places', 'warning'] as const) expect(mapViewOf(route, box)).toBeNull();
  });
  it('is null until the runtime gives a box, and for a box that is not one', () => {
    expect(mapViewOf('map', null)).toBeNull();
    expect(mapViewOf('map', undefined)).toBeNull();
    expect(mapViewOf('map', { ...box, layout: 'tv' })).toBeNull();
    expect(mapViewOf('map', { ...box, west: -60 })).toBeNull();
    expect(mapViewOf('map', { ...box, south: 51 })).toBeNull();
    expect(mapViewOf('map', { ...box, north: Number.NaN })).toBeNull();
    expect(mapViewOf('map', { ...box, east: '-66' })).toBeNull();
  });
});
