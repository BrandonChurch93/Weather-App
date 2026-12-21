import { launch } from '../tools/lib/browser.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { setTimeout as hold } from 'node:timers/promises';
import assert from 'node:assert/strict';

const url = new URL(process.argv[2] || 'http://127.0.0.1:4187/');
const dir = process.argv[3] || '/home/user/workspace/visitor-review';
mkdirSync(dir, { recursive: true });
const folder = new URL('../data/recorded/20261205T0639Z/', import.meta.url);
const recorded = JSON.parse(readFileSync(new URL('manifest.json', folder), 'utf8'));
const paths = new Map(recorded.files.map(f => [new URL(f.address).pathname, f.path]));
const points = [], errors = [], events = [];
const { browser } = await launch();
const viewport = { width: 1280, height: 800 };
const context = await browser.newContext({
  viewport, recordVideo: {dir, size: { width: 960, height: 600 }},
  serviceWorkers: 'block', timezoneId: 'America/Denver'
});
const page = await context.newPage();
page.setDefaultTimeout(14500);
const video = page.video();
const start = Date.now();
const mark = (label) => { events.push([label, (Date.now()-start)/1000]); console.log(...events.at(-1)) };
const shot = async (name) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(dir, name+'.png'), caret:'hide' });
  mark(name);
};
page.on('pageerror', e => errors.push(e.message));
await context.route('**/*', async route => {
  const q = new URL(route.request().url());
  if (q.origin === url.origin) return route.continue();
  const reply = body => route.fulfill({status:200, headers:{'access-control-allow-origin':'*'}, contentType:'application/geo+json',body: JSON.stringify(body)});
  if (q.hostname !== 'api.weather.gov') return reply({});
  if (q.pathname.startsWith('/alerts')) return reply({type:'FeatureCollection', features:[]});
  if (q.pathname.startsWith('/points/')) {
    const [lat,lon] = decodeURIComponent(q.pathname.slice(8)).split(',').map(Number);
    points.push([lat,lon]);
    if (Math.abs(lat-43.61) > .13 || Math.abs(lon+116.39) > .13) {
      errors.push('Unexpected location request '+q.pathname);
      return route.fulfill({ status:404, body:'' });
    }
    const data = JSON.parse(readFileSync(new URL('points/nampa-id.json',folder), 'utf8'));
    data.geometry.coordinates = [lon,lat];
    return reply(data);
  }
  const path = paths.get(q.pathname);
  if (path) return reply(JSON.parse(readFileSync(new URL(path,folder),'utf8')));
  console.log('Unrecorded', q.pathname);
  return route.fulfill({status:404, headers:{'access-control-allow-origin':'*'}, body:''});
});
let ok = false;
try {
  await page.clock.install({time:new Date(recorded.instant)});
  await page.goto(url.href, { waitUntil:'domcontentloaded' });
  const search = page.getByRole('combobox',{name:/city or ZIP/i});
  await search.waitFor();
  mark('picker');
  await hold(850);
  await search.click();
  await search.pressSequentially('Meridian',{delay:125});
  const result = page.getByRole('option',{name:/Meridian, ID/i}).first();
  await result.waitFor();
  await hold(480);
  await shot('01 - Meridian search');
  await hold(680);
  await result.click();
  await page.locator('.location-picker').waitFor({state:'hidden'});
  const forecast = page.locator('[data-visitor-nav] [data-control="tab:forecast"]');
  await forecast.waitFor();
  await page.waitForFunction(() => document.body.innerText.includes('37°'));
  await hold(1050);
  await shot('02 - Current conditions');
  await hold(850);
  await forecast.click();
  await page.locator('[data-visitor-nav] [data-control="tab:forecast"][aria-current="page"]').waitFor();
  await page.locator('[data-forecast="hourly"]').waitFor();
  const hours = page.locator('[aria-label="Forecast hours"] button');
  await hours.nth(47).waitFor({state:'attached'});
  assert.equal(await hours.count(),48);
  await hold(1200);
  await page.getByRole('button',{name:/next hour/i}).first().click();
  await hold(900);
  await shot('03 - Hourly forecast');
  await hold(950);
  await hours.nth(4).click();
  await hold(1050);
  await page.getByText('Daily',{exact:true}).first().click();
  await page.locator('[data-forecast="daily"]').waitFor();
  const days = page.locator('[aria-label="Forecast days"] button');
  await days.nth(6).waitFor({state:'attached'});
  assert.equal(await days.count(), 7);
  await hold(1050);
  await days.nth(1).click();
  await hold(900);
  const details = page.locator('[data-forecast="daily"] summary:visible').first();
  if (await details.count() && !(await details.evaluate(el=>el.parentElement.open))) await details.click();
  await hold(640);
  await shot('04 - Daily details');
  await hold(1650);
  assert(points.length && !errors.length,JSON.stringify({points,errors}));
  ok = true;
} catch (error) {
  console.error(error.message, (await page.locator('body').innerText().catch(()=>'' )).slice(0,1400));
  await shot('Diagnosis').catch(()=>{});
  process.exitCode = 1;
} finally {
  await context.close();
  console.log(JSON.stringify({points, errors, events, recording:await video.path()}));
  await browser.close();
}
if (ok) {
  const caption = 'UI REVIEW     /     Simulated weather from a Nampa recording     /     Not live Meridian data';
  const strip = (h, size) => 'pad=iw:ih+'+h+':0:0:color=0x081323,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='+caption+':fontcolor=0xc6d6ec:fontsize='+size+':x=(w-text_w)/2:y=h-'+(h/2)+'-text_h/2';
  const run = args => execFileSync('/usr/bin/ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});
  for (const [label] of events.filter(([label])=>/^\d/.test(label))) {
    run(['-i',join(dir,label+'.png'),'-vf',strip(44,16),'-frames:v','1',join(dir,'Weather App - '+label+' - Simulated.png')]);
  }
  run(['-ss',String(Math.max(.12,events[0][1]+.10)),'-i',await video.path(),'-vf',strip(36,14),'-an','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',join(dir,'Weather App - Meridian visitor flow - Simulated.mp4')]);
}
