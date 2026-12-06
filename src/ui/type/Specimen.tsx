// The type specimen: every role of section 8, for the three layouts, over a
// bright flat ground and a dark one. A proof sheet for the eye, drawn at
// s = 1 unless the element above it sets `--s`. Every word on it is from the
// copy table; every number is a sample of the kit's own examples.

import type { ReactNode } from 'react';
import { copy, joined } from '../copy';
import { layoutClass, typeClass, unitClass, TYPE_LAYOUTS, TYPE_ROLES, TYPE_ROLE_NAMES, type TypeLayout, type TypeRoleName } from './index';
import styles from './Specimen.module.css';

const LAYOUT_NAME: Record<TypeLayout, string> = { desktop: 'Desktop', ipad: 'iPad', iphone: 'iPhone' };

const SAMPLE: Record<TypeRoleName, () => ReactNode> = {
  heroNumeral: () => <span className={typeClass('heroNumeral')}>64°</span>,
  reading: () => (
    <>
      <span className={styles.pair}>
        <span className={typeClass('reading')}>9</span>
        <span className={unitClass({ reading: true })}>{copy.unit.speed}</span>
      </span>
      <span className={styles.pair}>
        <span className={typeClass('reading')}>71</span>
        <span className={unitClass({ reading: true, percent: true })}>{copy.unit.percent}</span>
      </span>
      <span className={styles.pair}>
        <span className={typeClass('reading')}>29.92</span>
        <span className={unitClass({ reading: true })}>{copy.unit.inches}</span>
      </span>
    </>
  ),
  headline: () => <span className={typeClass('headline')}>{copy.state.quietEverywhere}</span>,
  condition: () => <span className={typeClass('condition')}>{copy.condition.partly_cloudy}</span>,
  title: () => <span className={typeClass('title')}>{copy.place.canonical('Denver', 'Colorado')}</span>,
  value: () => (
    <>
      <span className={styles.pair}>
        <span className={typeClass('value')}>9</span>
        <span className={unitClass()}>{copy.unit.speed}</span>
      </span>
      <span className={styles.pair}>
        <span className={typeClass('value')}>71</span>
        <span className={unitClass({ percent: true })}>{copy.unit.percent}</span>
      </span>
      <span className={typeClass('value')}>7:42 PM</span>
      <span className={typeClass('value')}>84°</span>
    </>
  ),
  sentence: () => <span className={typeClass('sentence')}>{copy.placesLimit}</span>,
  body: () => (
    <span className={typeClass('body')}>
      {joined(copy.dateLine.canonical('Thursday, June 18', '7:42 PM'), copy.feelsLike('62°'), copy.dataNote.updated('6:12 PM'))}
    </span>
  ),
  line: () => <span className={typeClass('line')}>{copy.windFrom.canonical('west')}</span>,
  rowWord: () => (
    <>
      <span className={typeClass('rowWord', { lit: true })}>{copy.tab.now}</span>
      <span className={typeClass('rowWord')}>{copy.tab.map}</span>
      <span className={typeClass('rowWord')}>{copy.tab.places}</span>
      <span className={typeClass('rowWord')}>{copy.backTo(copy.tab.now)}</span>
    </>
  ),
  tabWord: () => (
    <>
      <span className={typeClass('tabWord', { lit: true })}>{copy.tab.now}</span>
      <span className={typeClass('tabWord')}>{copy.tab.map}</span>
      <span className={typeClass('tabWord')}>{copy.tab.places}</span>
    </>
  ),
  secondLine: () => (
    <>
      <span className={typeClass('secondLine')}>57°</span>
      <span className={typeClass('secondLine')}>{copy.gusts.short('17')}</span>
      <span className={typeClass('secondLine')}>{copy.inTime(`48 ${copy.unit.min}`)}</span>
    </>
  ),
  unit: () => (
    <>
      <span className={unitClass()}>{copy.unit.speed}</span>
      <span className={unitClass()}>{copy.unit.percent}</span>
      <span className={unitClass()}>{copy.unit.inches}</span>
    </>
  ),
  label: () => (
    <>
      <span className={typeClass('label', { lit: true })}>{copy.nowLabel}</span>
      <span className={typeClass('label')}>{copy.readingLabel.humidity}</span>
      <span className={typeClass('label')}>{copy.factLabel.lowestTonight}</span>
      <span className={typeClass('label')}>{copy.weekday[4]}</span>
    </>
  ),
  chanceOfRain: () => (
    <>
      <span className={typeClass('chanceOfRain')}>40%</span>
      <span className={typeClass('chanceOfRain')}>0123456789</span>
      <span className={typeClass('chanceOfRain')}>1111111111</span>
    </>
  ),
};

export function TypeSpecimen() {
  return (
    <div className={styles.sheet} data-specimen="type">
      {(['bright', 'dark'] as const).flatMap((ground) =>
        TYPE_LAYOUTS.map((layout) => (
          <section key={`${ground}-${layout}`} className={`${styles.panel} ${styles[ground]} ${layoutClass(layout)}`}>
            <div className={styles.name}>
              {LAYOUT_NAME[layout]}, {ground} ground
            </div>
            {TYPE_ROLE_NAMES.map((name) => (
              <div key={name} className={styles.row}>
                <div className={styles.name}>
                  {TYPE_ROLES[name].role} {TYPE_ROLES[name].size[layout]}
                </div>
                <div className={styles.sample}>{SAMPLE[name]()}</div>
              </div>
            ))}
          </section>
        )),
      )}
    </div>
  );
}
