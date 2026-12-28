import { describe, expect, it } from 'vitest';
import { programsWay, visitorWarmPlans, WARM_PIPELINE } from '../src/app/warm';

// How a visitor's page comes by its programs (src/app/warm.ts): by the card off the page's thread where it can,
// by the frame alone where it cannot; and what each way lists before the first frame and behind the page at rest.
describe('the way a visitor page makes its programs', () => {
  it('asks of the card where the card links off the thread, else leaves them to the frame', () => {
    expect(programsWay(true, '')).toBe('card');
    expect(programsWay(false, '')).toBe('frame');
    expect(programsWay(false, '?graphics=force')).toBe('frame');
  });
  it('takes a check word in the address, and never the card where the card cannot', () => {
    expect(programsWay(true, '?doors=walk')).toBe('doors');
    expect(programsWay(true, '?graphics=force&doors=after')).toBe('frame');
    expect(programsWay(false, '?doors=card')).toBe('frame');
    expect(programsWay(true, '?doors=card&x=1')).toBe('card');
    expect(programsWay(true, '?indoors=walk')).toBe('card');
  });
});

describe('the lists of a visitor page', () => {
  const registered = ['sky', 'water', 'sunny-orb', 'icon-boxes', 'map-slab', 'tube', 'rain'];
  const first = [WARM_PIPELINE, 'sky', 'water', 'sunny-orb'];
  const soon = ['sky', 'tube', 'map-slab', 'icon-boxes', 'not-registered'];
  const names = (list: readonly { part: string; step?: string }[]): string[] => list.map((item) => (item.step ? `${item.part}:${item.step}` : item.part));

  it('walks the arriving view whole first, and the rest after, where the doors are waited for', () => {
    const plans = visitorWarmPlans(registered, first, soon, 'doors');
    expect(names(plans.cover)).toEqual([WARM_PIPELINE, 'sky', 'water', 'sunny-orb']);
    expect(names(plans.after)).toEqual(['tube', 'icon-boxes', 'map-slab']);
  });
  it('lists nothing before the frame that links its own, and every door after, slabs last', () => {
    const plans = visitorWarmPlans(registered, first, soon, 'frame');
    expect(plans.cover).toEqual([]);
    expect(names(plans.after)).toEqual([WARM_PIPELINE, 'sky', 'tube', 'icon-boxes', 'water', 'sunny-orb', 'map-slab']);
  });
  it('asks the card for what the arriving frame wears, and every door whole after', () => {
    const plans = visitorWarmPlans(registered, first, soon, 'card');
    expect(names(plans.cover)).toEqual(first.map((part) => `${part}:frame`));
    expect(names(plans.after)).toEqual([WARM_PIPELINE, 'sky', 'tube', 'icon-boxes', 'water', 'sunny-orb', 'map-slab']);
  });
  it('lists nothing for a view that draws nothing', () => {
    expect(visitorWarmPlans(registered, [], soon, 'card')).toEqual({ cover: [], after: [] });
  });
});
