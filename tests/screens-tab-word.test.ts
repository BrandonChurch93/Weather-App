// The tab pill's words: a role of their own, set by the pictures (Desktop 01, 09 and iPad 01, 09), beside the row word.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROW_WORD_WHITE, TAB_WORD, TAB_WORD_MEASURES, TYPE_ROLES, typeClass } from '../src/ui/type';

const css = readFileSync(join(__dirname, '..', 'src', 'ui', 'type', 'type.module.css'), 'utf8');
const block = (name: string): string => css.match(new RegExp(`\\.${name.replace('.', '\\.')} \\{([^}]*)\\}`))?.[1] ?? '';

describe('the tab pill\'s words', () => {
  it('is a role beside the row word: the row word\'s sizes on Desktop and iPad, the picture\'s on iPhone, full white lit and not lit, the weights the pictures set', () => {
    const role = TYPE_ROLES.tabWord;
    // iPhone 01's words stand 4.5% higher than the row word's 13 px (MEASURED, src/ui/type/tabWord.ts): 13.5 px.
    expect(role.size).toEqual({ ...TYPE_ROLES.rowWord.size, iphone: 13.5 });
    expect(css.match(/--type-tab-word: [\d.]+;/g)).toEqual(['--type-tab-word: 15;', '--type-tab-word: 15;', '--type-tab-word: 13.5;']);
    expect([role.weight, role.litWeight, role.white, role.litWhite]).toEqual([TAB_WORD.weight, TAB_WORD.litWeight, 1, 1]);
    expect(block('tabWord')).toContain(`font-weight: ${TAB_WORD.weight};`);
    expect(block('tabWord')).toContain('--type-white: 1;');
    expect(block('tabWord.lit')).toContain(`font-weight: ${TAB_WORD.litWeight};`);
    expect(block('tabWord.lit')).toContain('--type-white: 1;');
    expect(typeClass('tabWord', { lit: true })).not.toBe(typeClass('tabWord'));
  });

  it('leaves the row word as it was, for the layer row and the bottom row', () => {
    expect([TYPE_ROLES.rowWord.weight, TYPE_ROLES.rowWord.litWeight]).toEqual([500, 600]);
    expect(block('rowWord')).toContain(`--type-white: ${ROW_WORD_WHITE};`);
  });

  it('every word of the four pictures has the picture\'s ink within 5%, lit and not lit', () => {
    expect(TAB_WORD_MEASURES.map((one) => one.picture)).toEqual(['Desktop 01', 'Desktop 09', 'iPad 01', 'iPad 09']);
    for (const one of TAB_WORD_MEASURES) {
      for (const [word, [picture, build]] of Object.entries(one.words)) {
        expect(Math.abs(build - picture) / picture, `${one.picture} ${word}`).toBeLessThan(0.05);
      }
    }
  });
});
