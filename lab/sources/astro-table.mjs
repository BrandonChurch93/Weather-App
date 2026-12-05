// DATA.md 13, row 9: the test table of 5.3 and 5.4 against the JavaScript build of Astronomy Engine.
//   node lab/sources/astro-table.mjs            (the library is read from the repo's node_modules,
//   ASTRO_FROM=/path/to/node_modules node ...    or from the folder named here)
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const req = createRequire(resolve(process.env.ASTRO_FROM || 'node_modules', 'x.js'));
const A = req('astronomy-engine');
const version = JSON.parse(readFileSync(resolve(process.env.ASTRO_FROM || 'node_modules', 'astronomy-engine/package.json'), 'utf8')).version;

const rows = [];
const add = (name, got, want, allowed, unit) => rows.push({ name, got: +got.toFixed(3), want, allowed, unit, pass: Math.abs(got - want) <= allowed });
const secs = (d, iso) => (d.getTime() - Date.parse(iso)) / 1000;
const time = (name, t, iso) => rows.push({ name, got: t.date.toISOString().slice(0, 19) + 'Z', want: iso, allowed: 2, unit: 's', pass: Math.abs(secs(t.date, iso)) <= 2 });
const sky = (body, obs, d) => { const e = A.Equator(body, d, obs, true, true); return A.Horizon(d, obs, e.ra, e.dec, 'normal'); };

// 5.3: Denver, 1,609 m, 2026-06-19T01:42:00Z (June 18, 7:42 PM MDT, UTC-6)
const den = new A.Observer(39.7392, -104.9903, 1609);
const t = new Date('2026-06-19T01:42:00Z');
const day = new Date('2026-06-18T06:00:00Z'); // local midnight
let s = sky(A.Body.Sun, den, t);
add('5.3 sun altitude', s.altitude, 7.54, 0.01, 'deg');
add('5.3 sun azimuth', s.azimuth, 294.39, 0.01, 'deg');
time('5.3 sunrise June 18', A.SearchRiseSet(A.Body.Sun, den, +1, day, 1), '2026-06-18T11:32:11Z');
const set = A.SearchRiseSet(A.Body.Sun, den, -1, day, 1);
time('5.3 sunset June 18', set, '2026-06-19T02:30:13Z');
add('5.3 time until sunset', secs(set.date, t.toISOString()), 48 * 60 + 13, 2, 's');
time('5.3 last light', A.SearchAltitude(A.Body.Sun, den, -1, t, 1, -6), '2026-06-19T03:03:26Z');
const m = sky(A.Body.Moon, den, t);
add('5.3 moon altitude', m.altitude, 44.5, 0.06, 'deg');
add('5.3 moon azimuth', m.azimuth, 248.5, 0.06, 'deg');
add('5.3 moon lit share', A.Illumination(A.Body.Moon, t).phase_fraction * 100, 21.2, 0.06, '%');
add('5.3 moon phase angle', A.MoonPhase(t), 54.7, 0.06, 'deg');
time('5.3 next moonset', A.SearchRiseSet(A.Body.Moon, den, -1, t, 2), '2026-06-19T05:45:32Z');
time('5.3 next moonrise', A.SearchRiseSet(A.Body.Moon, den, +1, t, 2), '2026-06-19T16:45:02Z');
const full = A.SearchMoonPhase(180, t, 40);
rows.push({ name: '5.3 next full moon', got: full.date.toISOString().slice(0, 16) + 'Z', want: '2026-06-29T23:57Z', allowed: 60, unit: 's', pass: Math.abs(secs(full.date, '2026-06-29T23:57:00Z')) <= 60 });
for (const [name, lat, lon, want] of [['Atlanta', 33.749, -84.388, -9.19], ['New York', 40.7128, -74.006, -10.89], ['Seattle', 47.6062, -122.3321, 21.79], ['Nampa', 43.5407, -116.5635, 16.9]]) {
  add(`5.3 sun at ${name} (coordinates and 0 m are this script's, not the plan's)`, sky(A.Body.Sun, new A.Observer(lat, lon, 0), t).altitude, want, 0.3, 'deg');
}
// 5.4: Denver, 2026-12-04T23:21:00Z (4:21 PM MST, UTC-7)
const t2 = new Date('2026-12-04T23:21:00Z');
const day2 = new Date('2026-12-04T07:00:00Z');
s = sky(A.Body.Sun, den, t2);
add('5.4 sun altitude', s.altitude, 1.88, 0.01, 'deg');
add('5.4 sun azimuth', s.azimuth, 238.86, 0.01, 'deg');
time('5.4 sunrise Dec 4', A.SearchRiseSet(A.Body.Sun, den, +1, day2, 1), '2026-12-04T14:05:22Z');
time('5.4 sunset Dec 4', A.SearchRiseSet(A.Body.Sun, den, -1, day2, 1), '2026-12-04T23:34:55Z');
add('5.4 moon lit share', A.Illumination(A.Body.Moon, t2).phase_fraction * 100, 15.2, 0.06, '%');
add('5.4 moon altitude', sky(A.Body.Moon, den, t2).altitude, -29.1, 0.06, 'deg');

// 5.4: Seattle, 50 m, 2026-12-21T20:00:00Z (12:00 PM PST, UTC-8)
const sea = new A.Observer(47.6062, -122.3321, 50);
const t3 = new Date('2026-12-21T20:00:00Z');
const day3 = new Date('2026-12-21T08:00:00Z');
s = sky(A.Body.Sun, sea, t3);
add('5.4 Seattle sun altitude', s.altitude, 18.98, 0.01, 'deg');
add('5.4 Seattle sun azimuth', s.azimuth, 178.17, 0.01, 'deg');
time('5.4 Seattle sunrise', A.SearchRiseSet(A.Body.Sun, sea, +1, day3, 1), '2026-12-21T15:54:48Z');
time('5.4 Seattle sunset', A.SearchRiseSet(A.Body.Sun, sea, -1, day3, 1), '2026-12-22T00:20:19Z');
add('5.4 Seattle moon lit share', A.Illumination(A.Body.Moon, t3).phase_fraction * 100, 92.5, 0.06, '%');
time('5.4 Seattle next moonrise', A.SearchRiseSet(A.Body.Moon, sea, +1, t3, 2), '2026-12-21T21:50:41Z');
const full3 = A.SearchMoonPhase(180, t3, 40);
rows.push({ name: '5.4 Seattle next full moon', got: full3.date.toISOString().slice(0, 16) + 'Z', want: '2026-12-24T01:29Z', allowed: 60, unit: 's', pass: Math.abs(secs(full3.date, '2026-12-24T01:29:00Z')) <= 60 });

for (const r of rows) console.log(`${r.pass ? 'pass' : 'FAIL'}  ${r.name}: ${r.got} (table ${r.want}, allowed ${r.allowed} ${r.unit})`);
const failed = rows.filter((r) => !r.pass).length;
console.log(`astronomy-engine ${version}, node ${process.version}: ${rows.length - failed} of ${rows.length} pass`);
process.exit(failed ? 1 : 0);
