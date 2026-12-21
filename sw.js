const KEPT = 'shell-';
const PAGE = 'index.html';
const scope = () => self.registration.scope;
const pageKey = () => scope() + PAGE;
let named = null; // the name of the store in use, once read
async function digest(text) {
const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
return Array.from(bytes.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}
async function storeName() {
if (named) return named;
const names = (await caches.keys()).filter((name) => name.startsWith(KEPT));
named = names[names.length - 1] ?? KEPT + 'first';
return named;
}
function keepable(request, response, asPage) {
if (!response || response.status !== 200 || response.type !== 'basic') return false;
const type = response.headers.get('content-type') ?? '';
return asPage || !type.startsWith('text/html') || new URL(request.url).pathname.endsWith('.html');
}
async function keep(key, response) {
try {
const store = await caches.open(await storeName());
await store.put(key, response);
} catch {
}
}
async function keepPage(response) {
try {
const name = KEPT + (await digest(await response.clone().text()));
if (name !== (await storeName())) {
named = name;
for (const old of await caches.keys()) if (old.startsWith(KEPT) && old !== name) await caches.delete(old);
}
await keep(pageKey(), response);
} catch {
}
}
async function kept(key) {
for (const name of (await caches.keys()).filter((n) => n.startsWith(KEPT)).reverse()) {
const found = await (await caches.open(name)).match(key);
if (found) return found;
}
return undefined;
}
async function page(event) {
let response;
try {
response = await fetch(event.request);
} catch (error) {
const found = await kept(pageKey());
if (found) return found;
throw error;
}
if (keepable(event.request, response, true)) await keepPage(response.clone());
return response;
}
async function hashed(event) {
const found = await kept(event.request.url);
if (found) return found;
const response = await fetch(event.request);
if (keepable(event.request, response, false)) event.waitUntil(keep(event.request.url, response.clone()));
return response;
}
async function file(event) {
try {
const response = await fetch(event.request);
if (keepable(event.request, response, false)) event.waitUntil(keep(event.request.url, response.clone()));
return response;
} catch (error) {
const found = await kept(event.request.url);
if (found) return found;
throw error;
}
}
self.addEventListener('install', () => { void self.skipWaiting(); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (event) => {
const request = event.request;
if (request.method !== 'GET' || !request.url.startsWith(scope()) || request.headers.has('range')) return;
if (request.mode === 'navigate') event.respondWith(page(event));
else if (request.url.startsWith(scope() + 'assets/')) event.respondWith(hashed(event));
else event.respondWith(file(event));
});
self.addEventListener('message', (event) => {
const data = event.data;
if (!data || data.type !== 'keep' || !Array.isArray(data.files)) return;
event.waitUntil((async () => {
const own = data.files.filter((url) => typeof url === 'string' && url.startsWith(scope()));
const urls = [...new Set([...((await kept(pageKey())) ? [] : [scope()]), ...own])];
for (const url of urls) {
const isPage = url === scope() || url === pageKey();
const key = isPage ? pageKey() : url;
if (!isPage && (await kept(key))) continue;
try {
const request = new Request(url);
const response = await fetch(request);
if (!keepable(request, response, isPage)) continue;
if (isPage) await keepPage(response); else await keep(key, response);
} catch {
}
}
})());
});
