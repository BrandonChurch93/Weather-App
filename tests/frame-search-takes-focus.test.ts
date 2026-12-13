// Search opened by its own address takes the focus (src/ui/frame/openFocus.ts). SEEN by the Now screens' seat on a
// live page, Dec 12, 2026: at #/search the keys typed went nowhere until the field was tapped. The page's side of it
// (the field focused, the letters in the address) is MEASURED in a live window; here, what the frame decides.
import { describe, expect, it } from 'vitest';
import { MODES, ROUTES } from '../src/app/address';
import { openFocus, opensAtSearch } from '../src/ui/frame/openFocus';

describe('Search opened by its own address', () => {
  it('only a live page that opens at Search is watched: no still, no page that plays itself, no other screen', () => {
    for (const route of ROUTES) for (const mode of MODES) expect(opensAtSearch(route, mode), `${route} ${mode}`).toBe(route === 'search' && mode === 'live');
  });
  it('the field takes the focus when it stands in the page and the focus is nowhere', () => {
    expect(openFocus('search', true, 'nowhere')).toBe('take');
  });
  it('with no field in the page yet, the frame waits for it', () => {
    expect(openFocus('search', false, 'nowhere')).toBe('wait');
  });
  it('a visitor already in another control, or already in the field, is left there, and so is one who has gone to another screen', () => {
    expect(openFocus('search', true, 'elsewhere')).toBe('leave');
    expect(openFocus('search', false, 'elsewhere')).toBe('leave');
    expect(openFocus('search', true, 'field')).toBe('leave');
    for (const route of ROUTES) if (route !== 'search') expect(openFocus(route, true, 'nowhere'), route).toBe('leave');
  });
});
