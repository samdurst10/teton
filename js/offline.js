/* Teton — saves a hike's page and map in this browser, to open without signal. sw.js serves the saved copies.
   Each hike is kept in its own cache, hike/XX/slug. Load before saved.js. */
const Offline = (() => {
  const KEY = 'teton-offline', PREFIX = 'hike/';
  const works = 'serviceWorker' in navigator && 'caches' in window && window.isSecureContext;
  const notes = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const note = (key, value) => {
    const all = notes();
    if (value) all[key] = value; else delete all[key];
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* only the size is lost */ }
  };
  const sizeText = bytes => (bytes ? `${Math.max(0.1, bytes / 1048576).toFixed(bytes < 10485760 ? 1 : 0)} MB` : '');

  /* Map squares for a route: the wide views, plus the close ones along the trail itself.
     Very long trails leave out the closest views, which keeps them under LIMIT squares. */
  const LIMIT = 1000;
  const tile = ([lat, lon], z) => {
    const n = 2 ** z, r = lat * Math.PI / 180;
    return [(lon + 180) / 360 * n, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n];
  };
  function tilesFor(lines, url) {
    const out = [];
    for (let z = 10; z <= 16; z++) {
      const found = new Set();
      const around = (x, y, by) => {
        for (let i = Math.floor(x - by); i <= Math.floor(x + by); i++) for (let j = Math.floor(y - by); j <= Math.floor(y + by); j++) found.add(`${i}/${j}`);
      };
      const by = z <= 15 ? 2 : 1.5; // enough on each side to fill a phone's screen anywhere along the trail
      lines.forEach(line => line.forEach((p, k) => {
        const [x, y] = tile(p, z);
        around(x, y, by);
        // Long straight stretches need the squares between their ends too
        if (k) {
          const [x0, y0] = tile(line[k - 1], z), steps = Math.ceil(Math.hypot(x - x0, y - y0) * 2);
          for (let s = 1; s < steps; s++) around(x0 + (x - x0) * s / steps, y0 + (y - y0) * s / steps, by);
        }
      }));
      if (z > 12 && out.length + found.size > LIMIT) break;
      found.forEach(t => { const [x, y] = t.split('/'); out.push(url(z, x, y)); });
    }
    return out;
  }

  // Saves one file, and gives back its size. Sizes come from the saved copy, since not every server states them.
  async function put(cache, url, as = url) {
    const r = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    const body = await r.blob();
    // A fresh Response, because a page that was reached through a redirect can't be used as a saved page
    await cache.put(as, new Response(body, { headers: { 'Content-Type': r.headers.get('Content-Type') || body.type, 'Access-Control-Allow-Origin': '*' } }));
    return body.size;
  }
  async function many(cache, urls, done, spare = 0) {
    const queue = [...urls];
    let bytes = 0, missed = 0;
    const next = async () => {
      while (queue.length) {
        const url = queue.shift();
        let got = 0;
        try { got = await put(cache, url); } catch (e) {
          if (e.name === 'QuotaExceededError') throw e;
          try { await new Promise(r => setTimeout(r, 800)); got = await put(cache, url); } catch (again) { if (++missed > spare) throw again; }
        }
        bytes += got; // added after the wait, since six run at once
        done();
      }
    };
    await Promise.all([next(), next(), next(), next(), next(), next()]);
    return bytes;
  }

  // What this page has loaded so far: its styles, scripts, trail data, photo, and fonts
  const loaded = () => [...new Set(performance.getEntriesByType('resource').map(r => r.name.split('#')[0]))].filter(u => {
    const { origin, pathname } = new URL(u);
    return origin === location.origin ? !pathname.startsWith('/api/') && !pathname.endsWith('/names.js') && !/\.html$|\/$/.test(pathname) && pathname !== location.pathname : /^https:\/\/fonts\.g(oogleapis|static)\.com$/.test(origin);
  });

  // The browser doesn't list the font files themselves, so they're read from the font stylesheet
  async function fonts() {
    const sheets = loaded().filter(u => u.startsWith('https://fonts.googleapis.com/'));
    const css = (await Promise.all(sheets.map(u => fetch(u).then(r => r.text())))).join('\n');
    return [...new Set([...css.matchAll(/\/\* latin \*\/[^}]*?url\((https:[^)]+)\)/g)].map(m => m[1]))];
  }

  async function saveMyHikes(letters) {
    const url = new URL('hikes.html', location.href).href;
    const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html');
    const files = [...doc.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"], img[src]')].map(e => new URL(e.getAttribute('src') || e.getAttribute('href'), url).href);
    await caches.delete('my-hikes');
    const cache = await caches.open('my-hikes');
    await many(cache, new Set([...files, ...loaded().filter(u => !u.startsWith(location.origin) || /\.svg/.test(u)), ...letters]), () => {});
    await put(cache, url, 'page');
  }

  return {
    works, sizeText,
    has: async key => works && !!notes()[key] && caches.has(PREFIX + key),
    size: key => (notes()[key] || {}).bytes || 0,
    async save(key, { lines, tileUrl, onProgress }) {
      const name = PREFIX + key;
      try { await navigator.serviceWorker.register('sw.js'); } catch (e) { throw Object.assign(new Error('blocked'), { name: 'BlockedError' }); }
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      await caches.delete(name);
      try {
        const cache = await caches.open(name);
        const letters = await fonts(), files = [...loaded(), ...letters], tiles = tilesFor(lines, tileUrl);
        let n = 0;
        const step = () => onProgress(Math.min(99, Math.round(++n / (files.length + tiles.length + 1) * 100)));
        let bytes = await many(cache, files, step);
        bytes += await many(cache, tiles, step, Math.floor(tiles.length * 0.02)); // a few missing squares are fine
        await saveMyHikes(letters);
        bytes += await put(cache, location.pathname + location.search, 'page'); // last, so a half-saved hike never opens
        note(key, { at: Date.now(), bytes });
        return { bytes, close: tiles.some(u => u.includes('/tile/16/')) }; // close: whether the closest views fit
      } catch (e) { await caches.delete(name); note(key, null); throw e; }
    },
    async remove(key) {
      note(key, null);
      if (!works) return;
      await caches.delete(PREFIX + key);
      // With no hikes left to open, take the rest away too
      if (!(await caches.keys()).some(k => k.startsWith(PREFIX))) {
        await caches.delete('my-hikes');
        const sw = await navigator.serviceWorker.getRegistration();
        if (sw) await sw.unregister();
      }
    },
  };
})();
