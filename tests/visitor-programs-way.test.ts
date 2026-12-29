import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ASK_AT_ONCE, askAtOnceHeld, askAtOnceWord, programsWay, triesInTurns, visitorWarmPlans, WARM_PIPELINE } from '../src/app/warm';

// How a visitor's page comes by its programs (src/app/warm.ts): by the card off the page's thread where it can,
// by the frame alone where it cannot; and what each way lists before the first frame and behind the page at rest.
describe('the way a visitor page makes its programs', () => {
  it('has each frame ask the card for its own on every card', () => {
    expect(programsWay(true, '')).toBe('ask');
    expect(programsWay(false, '')).toBe('ask');
    expect(programsWay(false, '?graphics=force')).toBe('ask');
  });
  it('takes a check word in the address, and never the card where the card cannot', () => {
    expect(programsWay(true, '?doors=walk')).toBe('doors');
    expect(programsWay(true, '?graphics=force&doors=after')).toBe('frame');
    expect(programsWay(false, '?doors=card')).toBe('ask');
    expect(programsWay(true, '?doors=card&x=1')).toBe('card');
    expect(programsWay(true, '?indoors=walk')).toBe('ask');
  });
  it('holds how many programs the card is asked for at once by a check word alone, 1 to 8', () => {
    expect(askAtOnceWord('')).toBeNull();
    expect(askAtOnceWord('?graphics=force')).toBeNull();
    expect(askAtOnceWord('?ask=4')).toBe(4);
    expect(askAtOnceWord('?graphics=force&ask=1&x=1')).toBe(1);
    expect(askAtOnceWord('?ask=8#/map')).toBe(8);
    expect(askAtOnceWord('?ask=0')).toBeNull();
    expect(askAtOnceWord('?ask=9')).toBeNull();
    expect(askAtOnceWord('?ask=12')).toBeNull();
    expect(askAtOnceWord('?task=4')).toBeNull();
  });
  it('holds the number at two with no word, at a word\'s own, and finds it by the display by `ask=find` alone', () => {
    expect(ASK_AT_ONCE).toBe(2);
    expect(askAtOnceHeld('')).toBe(2);
    expect(askAtOnceHeld('?place=here')).toBe(2);
    expect(askAtOnceHeld('?moves=film')).toBe(2);
    expect(askAtOnceHeld('?ask=1')).toBe(1);
    expect(askAtOnceHeld('?graphics=force&ask=4')).toBe(4);
    expect(askAtOnceHeld('?ask=find')).toBeNull();
    expect(askAtOnceHeld('?x=1&ask=find#/map')).toBeNull();
    expect(askAtOnceHeld('?ask=finder')).toBe(2);
    expect(askAtOnceHeld('?task=find')).toBe(2);
  });
  it('tries the changes of view in turns of the browser by a check word alone, the card never more than a step behind', () => {
    expect(triesInTurns('')).toBe(false);
    expect(triesInTurns('?place=here')).toBe(false);
    expect(triesInTurns('?tries=turns')).toBe(true);
    expect(triesInTurns('?graphics=force&tries=turns#/map')).toBe(true);
    expect(triesInTurns('?tries=turnstile')).toBe(false);
    expect(triesInTurns('?retries=turns')).toBe(false);
    const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
    // With no word the frames are tried a tick of the display at a time, as before.
    expect(main).toContain('if (!movesInTurns) while (more) { cardHanded += 1; more = tryMove() && movesDue() && wallMs() - from < MOVES_TICK_MS; }');
    expect(main).toContain('else if (!chained && moveStep()) chain(moveStep, movesTurnDue);');
    // A step in a turn is not tried while the card has more than one step's frames before it.
    expect(main).toContain('if (movesWithCard() > 1 || cardBuilds() || !readBuilt()) return false;');
  });
  it('says in a check\'s note of a held display whose programs the card was at', () => {
    const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
    expect(main).toContain("builtFor = builds && kicks ? buildingFor() : '';");
    expect(main).toContain("${builtFor === '' ? '' : `, the card was at ${builtFor}`}");
    // A door met in a turn of the browser asks between two ticks: those are named as well.
    expect(main).toContain("${askedSince.length === 0 ? '' : `, asked since the last tick: ${askedSince.join(', ')}`}");
    expect(main).toContain('askedSince.length = 0;');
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
  it('lists nothing before the frame that asks for its own, and after it only what the views one tap away wear, a slab among them for what needs no file', () => {
    const plans = visitorWarmPlans(registered, first, soon, 'ask', ['tube@week', 'map-slab@map', 'not-registered@map', 'sky@week', 'tube@week']);
    expect(plans.cover).toEqual([]);
    expect(names(plans.after)).toEqual(['tube@week:frame', 'sky@week:frame', 'map-slab@map:empty']);
  });
  it('lists nothing for a view that draws nothing', () => {
    expect(visitorWarmPlans(registered, [], soon, 'card')).toEqual({ cover: [], after: [] });
  });
});
