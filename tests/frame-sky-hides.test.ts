// What is not shown while the last frame's sky stands in the world's place (a step of layout on a live page; `skyOver`,
// src/app/main.tsx; the rule in src/ui/frame/Frame.module.css). The canvas draws nothing in that while, so the labels
// of a thing it draws have nothing to stand on. This file holds the rule to the Map's land (fault 290 (a), the lead's
// ruling of Dec 8, 2026, 8:18 PM MT): every part `standsOnLand` names is hidden, and no other part of the Map is.
// The rule on the built app, with the walk in hand: tests/layout-step.mjs.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { standsOnLand } from '../src/ui/frame/land';

const css = readFileSync(new URL('../src/ui/frame/Frame.module.css', import.meta.url), 'utf8');
const rule = /\[data-sky\] \.part:is\(([^)]*)\) \{\s*visibility: hidden;\s*\}/.exec(css);
/** The rule's list, each `[data-part^='x']` or `[data-group='x']`, as a test of a part. */
const hides = (rule?.[1] ?? '').split(', ').map((one) => {
  const found = /^\[data-(part|group)(\^?)='([^']+)'\]$/.exec(one);
  if (found === null) throw new Error(`a form this file does not read: ${one}`);
  const [, which, starts, text] = found;
  return (part: { name: string; group?: string }): boolean => {
    const value = which === 'part' ? part.name : part.group;
    return value !== undefined && (starts === '^' ? value.startsWith(text!) : value === text);
  };
});
const hidden = (part: { name: string; group?: string }): boolean => hides.some((hide) => hide(part));

describe('what is not shown while the last frame\'s sky stands in the world\'s place', () => {
  it('the rule is there, one list, and hides by visibility', () => {
    expect(rule).not.toBeNull();
    expect(hides.length).toBeGreaterThan(0);
  });

  it('every part that stands on the Map\'s land is hidden: a city pill, a pill that leaves, a storm pointer', () => {
    // The parts as the Map makes them (src/ui/screens/group3/chips.tsx `chipParts`, pointers.tsx): a pill that leaves carries no group.
    const onLand = [{ name: 'chip:denver', group: 'chips' }, { name: 'own:chip-leaving:denver' }, { name: 'own:storm-pointer:front-range', group: 'chips' }];
    for (const part of onLand) {
      expect(standsOnLand('map', part), part.name).toBe(true);
      expect(hidden(part), part.name).toBe(true);
    }
  });

  it('the labels of the things the canvas draws stay hidden: the storm\'s ladder, the hours, the days', () => {
    for (const name of ['own:rod-top', 'own:rod-40000', 'hour:0', 'hour:23', 'day:0', 'day:6']) expect(hidden({ name }), name).toBe(true);
  });

  it('the ring\'s word NOW hides with its ring and its hours (the lead\'s ruling of Dec 8, 2026, 8:44 PM MT), and no other part of that name\'s start', () => {
    expect(hidden({ name: 'own:now-mark' })).toBe(true);
    expect(hidden({ name: 'own:now-mark-of-another' })).toBe(false);
  });

  it('no other part is hidden: the title, the story, the time bar, the controls stay', () => {
    for (const part of [{ name: 'title' }, { name: 'own:story' }, { name: 'own:time-bar' }, { name: 'back-pill' }, { name: 'fact:0', group: 'facts' }, { name: 'row:1', group: 'rows' }]) {
      expect(standsOnLand('map', part), part.name).toBe(false);
      expect(hidden(part), part.name).toBe(false);
    }
  });
});
