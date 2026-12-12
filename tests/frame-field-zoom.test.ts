// A phone's field and the page's size (src/app/fieldZoom.ts): on iOS the page's viewport line says the browser
// never draws the page larger by its own hand, so a tap on the Search field (letters under 16 px) leaves the frame
// the size of the glass; on every other device, and in capture, the line stays the page's own.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FIELD_ZOOM_STOP, holdFieldZoom, onIos, viewportLine } from '../src/app/fieldZoom';
import { TYPE_ROLES } from '../src/ui/type/roles';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const own = /<meta name="viewport" content="([^"]*)"/.exec(page)?.[1] ?? '';

const IPHONE = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', platform: 'iPhone', maxTouchPoints: 5 };
const IPHONE_CHROME = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1', platform: 'iPhone', maxTouchPoints: 5 };
const IPAD_AS_MAC = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15', platform: 'MacIntel', maxTouchPoints: 5 };
const MAC = { userAgent: IPAD_AS_MAC.userAgent, platform: 'MacIntel', maxTouchPoints: 0 };
const ANDROID = { userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', platform: 'Linux armv81', maxTouchPoints: 5 };
const WINDOWS = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', platform: 'Win32', maxTouchPoints: 0 };

function tagOf(content: string | null) {
  let now = content;
  const tag = { getAttribute: () => now, setAttribute: (_name: string, value: string) => { now = value; } };
  return { read: () => now, page: { querySelector: (what: string) => (what === 'meta[name="viewport"]' && content !== null ? tag : null) } as unknown as Pick<Document, 'querySelector'> };
}

describe("a phone's field and the page's size", () => {
  it('the reason stands: the Search field wears the body role, under 16 px on every layout', () => {
    for (const size of Object.values(TYPE_ROLES.body.size)) expect(size).toBeLessThan(16);
  });

  it("the page's own line names the device's width and no largest size", () => {
    expect(own).toContain('width=device-width');
    expect(own).not.toContain('maximum-scale');
    expect(own).not.toContain('user-scalable');
  });

  it('iOS is an iPhone, an iPod, an iPad, and an iPad that names itself a Mac; nothing else', () => {
    expect(onIos(IPHONE)).toBe(true);
    expect(onIos(IPHONE_CHROME)).toBe(true);
    expect(onIos(IPAD_AS_MAC)).toBe(true);
    expect(onIos({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' })).toBe(true);
    expect(onIos(MAC)).toBe(false);
    expect(onIos(ANDROID)).toBe(false);
    expect(onIos(WINDOWS)).toBe(false);
    expect(onIos({ userAgent: '' })).toBe(false);
  });

  it('on iOS the stop is added once, after the own line; elsewhere the line is the own line', () => {
    expect(viewportLine(own, IPHONE)).toBe(`${own}, ${FIELD_ZOOM_STOP}`);
    expect(viewportLine(viewportLine(own, IPHONE), IPHONE)).toBe(`${own}, ${FIELD_ZOOM_STOP}`);
    expect(viewportLine('', IPHONE)).toBe(FIELD_ZOOM_STOP);
    expect(viewportLine('width=device-width, maximum-scale=5', IPHONE)).toBe('width=device-width, maximum-scale=5');
    for (const device of [MAC, ANDROID, WINDOWS]) expect(viewportLine(own, device)).toBe(own);
  });

  it("the page's tag is written on iOS alone, never in capture, and a page with no tag is left alone", () => {
    const phone = tagOf(own);
    expect(holdFieldZoom(phone.page, IPHONE, false)).toBe(true);
    expect(phone.read()).toBe(`${own}, ${FIELD_ZOOM_STOP}`);
    expect(holdFieldZoom(phone.page, IPHONE, false)).toBe(false);
    const captured = tagOf(own);
    expect(holdFieldZoom(captured.page, IPHONE, true)).toBe(false);
    expect(captured.read()).toBe(own);
    const other = tagOf(own);
    expect(holdFieldZoom(other.page, ANDROID, false)).toBe(false);
    expect(other.read()).toBe(own);
    expect(holdFieldZoom(tagOf(null).page, IPHONE, false)).toBe(false);
  });
});
