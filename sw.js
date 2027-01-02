/* Teton — works without signal for hikes saved with "Save for offline" (js/offline.js).
   It's only installed once someone saves one. Each saved hike is its own cache, hike/XX/slug, holding its page and everything on it
   just as it was, so a later update to the site can't break it. The cache named "my-hikes" holds the My hikes page. */
const TILES = 'https://basemap.nationalmap.gov/';
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const fileOf = url => url.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
async function copyOf(url) {
  const file = fileOf(url);
  if (file === 'hikes') return (await caches.has('my-hikes')) ? (await caches.open('my-hikes')).match('page') : undefined;
  if (file !== 'trail') return undefined;
  const name = `hike/${(url.searchParams.get('state') || '').toUpperCase()}/${url.searchParams.get('trail')}`;
  return (await caches.has(name)) ? (await caches.open(name)).match('page') : undefined;
}

async function page(request) {
  const url = new URL(request.url);
  const copy = await copyOf(url);
  const online = fetch(request);
  if (copy) {
    online.catch(() => {});
    // One bar of signal can hang for a minute, so give it four seconds
    const fresh = await Promise.race([online.catch(() => null), new Promise(done => setTimeout(done, 4000))]);
    return fresh && fresh.status < 500 ? fresh : copy;
  }
  try { return await online; } catch (e) {
    // Any other page without signal leads to the hikes that do work
    if (fileOf(url) !== 'hikes' && await caches.has('my-hikes')) return Response.redirect(new URL('hikes.html?offline', self.registration.scope), 302);
    return Response.error();
  }
}

async function file(request, url) {
  // Names with a version, map tiles, and fonts never change, so a saved copy is as good as new
  const fixed = url.origin !== location.origin || (url.searchParams.has('v') && !LOCAL);
  if (fixed) return (await caches.match(request.url, { ignoreVary: true })) || fetch(request);
  try { return await fetch(request); } catch (e) {
    const copy = await caches.match(request.url, { ignoreVary: true });
    if (copy) return copy;
    throw e;
  }
}

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') { e.respondWith(page(request)); return; }
  const url = new URL(request.url);
  if (url.origin === location.origin ? url.pathname.startsWith('/api/') : !(request.url.startsWith(TILES) || FONTS.includes(url.origin))) return;
  e.respondWith(file(request, url));
});
