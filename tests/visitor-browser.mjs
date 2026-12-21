// flock /tmp/heavy.lock node tests/visitor-browser.mjs http://localhost:4173/
// Simulated NWS and GPS. Real built UI, place directory, history and storage.
// No live weather calls. Offline here means a lost connection in an open tab,
// not a service-worker cold start.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { launch } from '../tools/lib/browser.mjs';
import { assertCurrentPainted, assertForecastPainted } from './visitor-paint.mjs';

const url = new URL(process.argv[2]);
const folder = new URL('../data/recorded/20261205T0639Z/', import.meta.url);
const recorded = JSON.parse(readFileSync(new URL('manifest.json', folder), 'utf8'));
const paths = new Map(recorded.files.map(file => [new URL(file.address).pathname, file.path]));
const gps = { latitude: 43.5407, longitude: -116.5635 };
const tab = (page, name) => page.locator(`[data-visitor-nav] [data-control="tab:${name}"]`);
const current = async (page, name) => {
  await page.locator(`[data-visitor-nav] [data-control="tab:${name}"][aria-current="page"]`).waitFor();
  assert.equal(await page.locator('[data-visitor-nav] [aria-current="page"]').count(), 1);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'horizontal overflow');
};

async function weather(context, errors, points) {
  await context.route('**/*', route => {
    const target = new URL(route.request().url());
    if (target.origin === url.origin) return route.continue();
    const reply = json => route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
    if (target.hostname === 'brandonchurch93.github.io') return reply({}); // map unavailable
    if (target.hostname !== 'api.weather.gov') {
      errors.push('Unexpected host: ' + target.hostname);
      return route.abort();
    }
    const path = target.pathname;
    if (path.startsWith('/alerts')) return reply({ type: 'FeatureCollection', features: [] });
    let file = paths.get(path);
    if (path.startsWith('/points/')) {
      const [lat, lon] = path.slice(8).split(',').map(Number);
      points.push([lat, lon]);
      // The Census centroid and ZIP point differ from the recorded city centre.
      if (Math.abs(lat - gps.latitude) < .1 && Math.abs(lon - gps.longitude) < .1) file = 'points/nampa-id.json';
    }
    if (!file) {
      errors.push('Missing NWS recording: ' + path);
      return route.abort();
    }
    const body = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
    if (path.startsWith('/points/')) {
      const [lat, lon] = path.slice(8).split(',').map(Number);
      body.geometry.coordinates = [lon, lat];
    }
    return reply(body);
  });
}

async function select(page, method) {
  if (method === 'gps') return; // pre-granted, first visit
  const field = page.getByRole('combobox', { name: /city or ZIP/i });
  await field.waitFor();
  const location = page.getByRole('button', { name: 'Use my location' });
  await location.click();
  await page.getByText(/Location access is off/).waitFor();
  await field.fill('00000');
  await page.getByText(/No match/).waitFor();
  await field.press('Escape');
  assert.equal(await field.inputValue(), '');
  if (method === 'zip') {
    await field.fill('83651');
    await page.getByRole('option', { name: /Nampa, ID.*83651/i }).tap();
  } else {
    await field.fill('Nampa, ID');
    const option = page.getByRole('option', { name: 'Nampa, ID' });
    await option.waitFor();
    await field.press('ArrowDown');
    assert.equal(await option.getAttribute('aria-selected'), 'true');
    await field.press('Enter');
  }
}

async function forecast(page) {
  await assertCurrentPainted(page);
  await current(page, 'forecast');
  const hourly = page.locator('[data-forecast="hourly"]');
  await hourly.locator('strong').filter({ hasText: /^37°$/ }).waitFor();
  await assertForecastPainted(page, 'hourly');
  const hours = hourly.locator('[aria-label="Forecast hours"] button');
  assert.equal(await hours.count(), 48);
  const slider = hourly.getByRole('slider');
  assert.match(await slider.getAttribute('aria-valuetext'), /12 AM MST/);
  await hourly.getByRole('button', { name: 'Next hour' }).click();
  assert.equal(await slider.inputValue(), '1');
  assert.match(await slider.getAttribute('aria-valuetext'), /1 AM MST/);
  assert.equal(await hours.nth(1).getAttribute('aria-pressed'), 'true');
  await hours.nth(1).press('End');
  assert.equal(await slider.inputValue(), '47');
  await hourly.getByRole('button', { name: 'Daily' }).click();
  const daily = page.locator('[data-forecast="daily"]');
  const days = daily.locator('[aria-label="Forecast days"] button');
  await days.nth(1).click();
  assert.equal(await days.count(), 7);
  await daily.locator('strong').filter({ hasText: '46°' }).waitFor();
  await daily.locator('summary').click();
  await daily.getByText(/high near 46/i).waitFor();
  await assertForecastPainted(page, 'daily');
  const periods = daily.locator('[aria-label="Time of day"] button');
  await periods.nth(1).click();
  assert.equal(await periods.nth(1).getAttribute('aria-pressed'), 'true');
  await daily.getByRole('button', { name: /Now$/ }).click();
  await current(page, 'now');
}

async function visit(browser, width, height, method) {
  const context = await browser.newContext({
    viewport: { width, height }, hasTouch: method !== 'keyboard', reducedMotion: 'reduce',
    serviceWorkers: 'block', timezoneId: 'America/New_York', geolocation: gps,
    permissions: method === 'gps' ? ['geolocation'] : [],
  });
  const page = await context.newPage();
  const errors = [], points = [];
  page.setDefaultTimeout(30000);
  page.on('pageerror', error => errors.push(error.stack ?? String(error)));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText;
    if (new URL(request.url()).origin === url.origin && reason !== 'net::ERR_ABORTED') errors.push(request.url() + ': ' + reason);
  });
  page.on('response', response => {
    if (response.status() >= 400 && new URL(response.url()).origin === url.origin) errors.push(response.url());
  });
  try {
    await weather(context, errors, points);
    await page.clock.install({ time: new Date(recorded.instant) });
    await page.goto(url.href);
    await select(page, method);
    await current(page, 'now');
    await page.locator('.location-picker').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => /Nampa/i.test(document.body.innerText));
    if (method === 'keyboard') {
      await tab(page, 'now').focus();
      await page.keyboard.press('ArrowRight');
      assert.ok(await tab(page, 'forecast').evaluate(el => el === document.activeElement));
      await page.keyboard.press('Enter');
    } else await tab(page, 'forecast').tap();
    await forecast(page);
    assert.ok(points.length > 0);
    const [lat, lon] = points[0];
    const expected = method === 'zip' ? [43.586, -116.6273] : [gps.latitude, gps.longitude];
    const tolerance = method === 'keyboard' ? .08 : .001;
    assert.ok(Math.abs(lat - expected[0]) < tolerance && Math.abs(lon - expected[1]) < tolerance, JSON.stringify(points));
    if (method === 'keyboard') {
      await tab(page, 'map').click();
      await current(page, 'map');
      await tab(page, 'places').click();
      await current(page, 'places');
      await page.goBack();
      await current(page, 'map');
      await page.goForward();
      await current(page, 'places');
      await tab(page, 'now').click();
      await current(page, 'now');
      await page.reload();
      await current(page, 'now');
      await page.waitForFunction(() => /Nampa/i.test(document.body.innerText));
      await context.setOffline(true);
      await page.waitForFunction(() => /no connection|offline/i.test(document.body.innerText));
      assert.match(await page.locator('body').innerText(), /Nampa/i);
      await context.setOffline(false);
      await page.waitForFunction(() => !/no connection|offline/i.test(document.body.innerText));
    }
    assert.deepEqual(errors, []);
    console.log('PASS simulated NWS', width, height, method, points);
  } catch (error) {
    process.exitCode = 1;
    console.error('FAIL simulated NWS', width, height, method, error, points, errors,
      await page.locator('body').innerText({ timeout: 1500 }).catch(() => 'page unavailable'));
  } finally {
    await context.close();
  }
}

const { browser } = await launch();
try {
  await visit(browser, 1440, 900, 'keyboard');
  await visit(browser, 393, 852, 'zip');
  await visit(browser, 820, 1180, 'gps');
  await visit(browser, 852, 393, 'zip');
} finally {
  await browser.close();
}
