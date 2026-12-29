// A VISITOR'S 3D PROGRAM IS MADE AFTER THE FIRST PAGE STANDS (src/app/main.tsx), so it is handed the address in view
// then, not the one the page was opened on. MEASURED by the lead on a rented Tesla T4, Dec 29, 2026 (`place=here`):
// handed the address of the load, the first 3D frames held "2 objects ... built sky water", every tab was "made"
// behind the simple picture with 25 programs, and 44 to 49 more were linked in sight on the first taps. MEASURED the
// same day on a software-drawn browser with the same launch: 25 programs when the 3D picture came in sight, 39, 40,
// 52 and 69 after the four tabs' first taps; with the address in view, 72 and not one more on any tap.
// The app's own text is read here. And the Forecast's row of days: a day with no low has no dash for one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
const forecast = readFileSync(new URL('../src/ui/forecast/index.tsx', import.meta.url), 'utf8');

describe("a visitor's program is made for the address in view", () => {
  it('is handed the store’s address where the page is a visitor’s, and the address of the load everywhere else', () => {
    const made = main.indexOf('runtime = createRuntime({');
    expect(made).toBeGreaterThan(0);
    expect(main.split('runtime = createRuntime({').length - 1).toBe(1);
    const options = main.slice(made, main.indexOf('clock: wall,', made));
    expect(options).toContain('address: visitor ? store.address() : address,');
    // Never the bare address of the load for every page.
    expect(options).not.toMatch(/\n\s+address,\n/);
  });
});

describe('the row of days of the Forecast', () => {
  it('leaves the line of a day with no low empty, and does not read a low it has not', () => {
    expect(forecast).toContain("...(day.lowF === null ? [] : ['Low ' + temperature(day.lowF)])");
    expect(forecast).toContain('{day.lowF === null ? <small aria-hidden="true">{\'\\u00a0\'}</small> : <small>{temperature(day.lowF)}</small>}');
  });
});
