// Explicit real-network acceptance only. No fixtures, route handlers, clock
// changes, location permission, TLS exceptions or retries by the test.
// node tests/visitor-live.mjs --live [--screenshots]
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { launch } from '../tools/lib/browser.mjs';

if (!process.argv.includes('--live')) {
  console.log('SKIP: pass --live to contact NWS for Meridian, Idaho.');
  process.exit(0);
}

const site = 'http://127.0.0.1:4187/';
const nws = 'https://api.weather.gov';
const shots = '/home/user/workspace/visitor-live-check';
const save = process.argv.includes('--screenshots');
const cases = [
  ['city', 'Meridian, ID', /^Meridian, ID$/, '43.6115,-116.4007'],
  ['zip', '83642', /Meridian, ID\s*83642/, '43.5736,-116.4009'],
];
const clean = text => text.trim().replaceAll('−', '-');
const degrees = (n, unit) => {
  assert.ok(Number.isFinite(n), 'No numeric temperature in provider response');
  assert.ok(['F', 'C', 'wmoUnit:degC', 'wmoUnit:degF'].includes(unit), 'Unrecognized temperature unit');
  return Math.floor((unit.endsWith('C') ? n * 1.8 + 32 : n) + .5) + '°';
};
const temp = period => degrees(period.temperature, period.temperatureUnit);
function ageMinutes(time) {
  return (Date.now() - Date.parse(time)) / 60000;
}
function forecast(response, kind) {
  assert.ok(response?.properties?.periods?.length, 'Missing NWS ' + kind);
  const { updateTime, periods } = response.properties;
  const age = ageMinutes(updateTime);
  console.log(kind, { updateTime, ageMinutes: Math.round(age), count: periods.length });
  assert.ok(age >= -10 && age < 1440, kind + ' has an old, missing or future update time');
  return periods.filter(p => Date.parse(p.endTime) > Date.now());
}

// Reconstruct the temperature ladder from the selected grid's stations, not
// from a city forecast or an arbitrary match anywhere in the network log.
function observed(records, stations, elevation) {
  const ordered = stations.features.slice(0, 4).map(f => f.properties);
  const far = p => Math.abs(p.elevation?.value - elevation) > 457.2;
  ordered.sort((a, b) => Number(far(a)) - Number(far(b)));
  for (const { stationIdentifier: id } of ordered) {
    const reports = [];
    for (const [url, body] of records) {
      const base = nws + '/stations/' + id + '/observations';
      if (url !== base + '/latest' && !url.startsWith(base + '?limit=')) continue;
      for (const { properties: p } of body.features ?? [body]) {
        const station = p?.stationId ?? p?.station?.split('/').pop();
        if (station !== id || !Number.isFinite(p.temperature?.value)) continue;
        const age = ageMinutes(p.timestamp);
        if (age >= -10 && age < 90) reports.push(p);
      }
    }
    const newest = reports.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))[0];
    if (newest) return { station: id, timestamp: newest.timestamp, value: degrees(newest.temperature.value, newest.temperature.unitCode) };
  }
  throw Error('No verified, fresh station temperature in the first four local stations');
}

async function visit(browser, [kind, query, option, point]) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: [] });
  const page = await context.newPage();
  page.setDefaultTimeout(16000);
  const records = new Map();
  const errors = [];
  const reads = [];
  const pointUrl = nws + '/points/' + point;
  const screenshot = async name => {
    if (!save) return;
    const path = shots + '/meridian-' + kind + '-' + name + '.png';
    await page.screenshot({ path, timeout: 12000 });
    console.log('Evidence:', path);
  };
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => {
    const url = new URL(request.url());
    if (url.origin === nws) console.warn(kind, url.pathname, request.failure()?.errorText);
  });
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.origin !== nws) return;
    console.log(kind, url.pathname, response.status());
    if (response.ok() && !response.fromServiceWorker()) {
      reads.push(response.json().then(body => {
        if (!body.authored) {
          records.set(url.href, body);
          const time = body.properties?.timestamp ?? body.properties?.updateTime;
          if (time) console.log(kind, url.pathname, time, Math.round(ageMinutes(time)), 'minutes old');
        }
      }).catch(error => console.warn(url.pathname, 'Unreadable JSON:', error.message)));
    }
  });
  try {
    const entry = await page.goto(site, { waitUntil: 'domcontentloaded' });
    assert.ok(entry?.ok(), 'Local production site unavailable');
    const field = page.getByRole('combobox', { name: /city or ZIP/i });
    await field.fill(query);
    const match = page.getByRole('option', { name: option });
    await match.waitFor();
    if (kind === 'zip') await screenshot('83642-selection');
    const pointRequested = page.waitForRequest(r => r.url().startsWith(nws + '/points/'));
    const [request] = await Promise.all([pointRequested, match.click()]);
    assert.equal(request.url(), pointUrl, 'Wrong point requested for ' + query);
    const pointResponse = await request.response();
    if (!pointResponse?.ok()) {
      console.warn(kind, 'POINT failed:', pointResponse?.status() ?? request.failure()?.errorText);
      // Let the app, not this test, complete its own retry/backoff cycle.
      await page.getByText(/no connection|unavailable|could not|try again|no weather|outside the/i)
        .first().waitFor({ timeout: 45000 }).catch(() => {});
    }
    await Promise.all(reads);
    const p = records.get(pointUrl)?.properties;
    assert.ok(p, 'No successful NWS POINT JSON response for ' + query);
    assert.equal(p.relativeLocation?.properties?.state, 'ID');
    assert.ok(['America/Boise', 'America/Denver'].includes(p.timeZone), 'Incorrect local zone');
    const grid = nws + '/gridpoints/' + p.gridId + '/' + p.gridX + ',' + p.gridY;
    assert.equal(p.forecastHourly, grid + '/forecast/hourly');
    assert.equal(p.forecast, grid + '/forecast');
    assert.equal(p.observationStations, grid + '/stations');
    console.log(kind, 'grid', grid, p.timeZone);

    // A positioned screen part can have zero area while its text paints.
    const hero = page.locator('[data-part="hero"]').getByText(/^[−-]?\d{1,3}°$/).filter({ visible: true }).first();
    await hero.waitFor({ timeout: 30000 });
    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    await Promise.all(reads);
    const hourlyFeed = records.get(p.forecastHourly);
    const hourly = forecast(hourlyFeed, 'hourly');
    const daily = forecast(records.get(p.forecast), 'daily');
    const stations = records.get(p.observationStations);
    assert.ok(stations?.features?.length, 'No NWS stations for the requested grid');
    const now = observed(records, stations, hourlyFeed.properties.elevation?.value);
    const shown = clean(await hero.innerText());
    console.log(kind, 'Now', now, 'visible', shown);
    assert.equal(shown, now.value);
    await page.getByText(/Meridian/i).filter({ visible: true }).first().waitFor();
    if (kind === 'city') await screenshot('now');

    await page.locator('[data-visitor-nav] [data-control="tab:forecast"]').click();
    const hours = page.locator('[data-forecast="hourly"]');
    const first = hourly.find(h => Date.parse(h.startTime) >= Date.now());
    assert.ok(first, 'No upcoming hourly period');
    const local = (time, fields) => new Intl.DateTimeFormat('en-US', { timeZone: p.timeZone, ...fields }).format(new Date(time));
    const hour = local(first.startTime, { hour: 'numeric', hour12: true });
    const hourButton = hours.locator('[aria-label="Forecast hours"] button').first();
    assert.equal(clean(await hourButton.locator('span').innerText()), hour);
    assert.equal(clean(await hours.locator('strong').first().innerText()), temp(first));
    assert.equal(clean(await hourButton.locator('b').innerText()), temp(first));
    const pop = first.probabilityOfPrecipitation?.value;
    assert.equal(clean(await hourButton.locator('small').innerText()), pop == null ? '–' : Math.round(pop) + '%');
    console.log(kind, 'Hourly matched', first.startTime, temp(first), 'PoP', pop);
    if (kind === 'city') await screenshot('hourly');

    await hours.getByRole('button', { name: 'Daily' }).click();
    const days = page.locator('[data-forecast="daily"]');
    const date = t => local(t, { month: 'short', day: 'numeric' });
    const day = daily.find(d => d.isDaytime && date(d.startTime) !== date(Date.now()));
    assert.ok(day, 'No upcoming daytime forecast');
    const night = daily.find(d => !d.isDaytime && d.startTime > day.startTime && date(d.startTime) === date(day.startTime));
    const dateLabel = local(day.startTime, { weekday: 'short', month: 'short', day: 'numeric' });
    const dayButton = days.locator('[aria-label="Forecast days"] button[aria-label^="' + dateLabel + '"]');
    await dayButton.click();
    assert.equal(clean(await dayButton.locator('b').innerText()), temp(day));
    assert.equal(clean(await dayButton.locator('small').innerText()), night ? temp(night) : '–');
    assert.equal(clean(await days.locator('strong').first().innerText()), temp(day));
    console.log(kind, 'Daily matched', dateLabel, temp(day), night && temp(night));
    assert.deepEqual(errors, []);
    console.log('PASS live Meridian', kind);
  } catch (error) {
    const notices = await page.locator('[role="status"]:visible, [data-part="hero"]').allInnerTexts();
    console.error('FAIL live Meridian', kind, error.message, { notices, errors });
    await screenshot('actual-failure');
    process.exitCode = 1;
  } finally {
    await context.close();
  }
}

if (save) await mkdir(shots, { recursive: true });
const { browser, version } = await launch();
try {
  console.log('Chromium', version, new Date().toISOString(), site);
  for (const scenario of cases) {
    if (!process.argv.includes('--city-only') || scenario[0] === 'city') await visit(browser, scenario);
  }
} finally {
  await browser.close();
}
