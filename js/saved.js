/* Teton — saved hikes. They're kept in this browser only; nothing is sent anywhere.
   trail.html saves them, hikes.html lists them, and trail lists mark them. Each one keeps its own name and facts,
   so My hikes opens without loading any state's trails. Load before trails.js. */
const SavedHikes = (() => {
  const KEY = 'teton-hikes';
  function read() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      return d && typeof d.hikes === 'object' && d.hikes ? d.hikes : {};
    } catch (e) { return {}; }
  }
  // False when the browser won't store anything, as in some private windows
  function write(hikes) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, hikes })); } catch (e) { return false; }
    // Ask the browser not to clear them when it tidies up
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    return true;
  }
  return {
    KEY,
    key: (state, slug) => `${state}/${slug}`,
    all: () => Object.entries(read()).filter(([, h]) => h && h.name).map(([key, h]) => ({ ...h, key })),
    get(key) { const all = read(); return Object.hasOwn(all, key) ? all[key] : null; },
    set(key, hike) {
      const was = this.get(key), ok = write({ ...read(), [key]: hike });
      if (ok && hike.done && !(was && was.done)) ClimbedPeaks.again(key);
      return ok;
    },
    remove(key) { const all = read(); delete all[key]; return write(all); },
    // Another tab changed them, or Back brought up an older copy of this page
    onChange(run) {
      addEventListener('storage', e => { if (e.key === KEY || e.key === ClimbedPeaks.KEY || e.key === null) run(); });
      addEventListener('pageshow', e => { if (e.persisted) run(); });
    },
  };
})();
/* The 14ers someone has climbed: the ones on hikes they've done, plus the ones they check off on 14ers.html.
   Kept apart from the hikes, by peak name: { on: 1, date: '2026-07-04' }, or { off: [hikes] } for a peak unchecked by hand though those hikes climb it. */
const ClimbedPeaks = (() => {
  const KEY = 'teton-14ers';
  function read() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      return d && typeof d.peaks === 'object' && d.peaks ? d.peaks : {};
    } catch (e) { return {}; }
  }
  function write(peaks) { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, peaks })); return true; } catch (e) { return false; } }
  // Done hikes that reach each top, earliest first. Trails that stop short don't count
  function hiked() {
    const by = {};
    SavedHikes.all().filter(h => h.done).sort((a, b) => a.done.localeCompare(b.done))
      .forEach(h => fourteenersOn(...h.key.split('/')).forEach(([peak, , left]) => { if (!left) (by[peak] ||= []).push(h); }));
    return by;
  }
  return {
    KEY,
    // Peak name → { date, hike }. The date is '' when they haven't said
    all() {
      const mine = read(), by = hiked(), out = new Map();
      for (const peak of new Set([...Object.keys(mine), ...Object.keys(by)])) {
        const m = mine[peak] || {}, hike = (by[peak] || []).find(h => !(m.off || []).includes(h.key));
        if (m.on || hike) out.set(peak, { date: m.date || (hike ? hike.done : ''), hike: m.date ? null : hike || null });
      }
      return out;
    },
    get: peak => read()[peak] || null,
    put(peak, entry) { const all = read(); if (entry) all[peak] = entry; else delete all[peak]; return write(all); },
    check(peak, date = '') { return this.put(peak, { on: 1, date }); },
    uncheck(peak) { const hikes = (hiked()[peak] || []).map(h => h.key); return this.put(peak, hikes.length ? { off: hikes } : null); },
    // Marking a hike done again counts its peaks again
    again(key) {
      const all = read();
      let changed = false;
      fourteenersOn(...key.split('/')).forEach(([peak]) => { if (all[peak] && all[peak].off) { delete all[peak]; changed = true; } });
      if (changed) write(all);
    },
  };
})();
const todayIs = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };

/* ===== hikes.html ===== */
(function setupMyHikes() {
  const list = document.getElementById('hike-list');
  if (!list) return;
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const tabs = [...document.querySelectorAll('[data-hikes]')];
  let showing = location.hash === '#done' ? 'done' : 'todo', ready = new Set();
  const long = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };

  function say(text, action) {
    $('hike-status').replaceChildren(text, ...(action ? [' ', el('button', { type: 'button', className: 'text-btn', textContent: 'Undo', onclick: action })] : []));
    $('hike-status').hidden = !text;
  }
  const change = (ok, text, action) => { if (ok) say(text, action); else say('This browser isn’t letting us save that. Private windows often block it.'); draw(); };

  // Feet climbed. Hikes saved before this was kept have it in their facts ("6.2 miles · 1,450 ft up · Hard"). Null when it isn't known.
  const climb = h => {
    if (h.up >= 0) return h.up;
    const m = /([\d,]+) ft up/.exec(h.facts || '');
    return m ? +m[1].replace(/,/g, '') : /(^| · )flat( · |$)/.test(h.facts || '') ? 0 : null;
  };
  const elevation = h => {
    const up = climb(h);
    if (up === null) return '';
    return `Elevation: ${up < 20 ? 'flat' : `${up.toLocaleString()} ft up`}${h.high > 0 ? `, high point ${h.high.toLocaleString()} ft` : ''}`;
  };

  function draw() {
    const all = SavedHikes.all();
    const done = all.filter(h => h.done).sort((a, b) => b.done.localeCompare(a.done) || b.at - a.at);
    const todo = all.filter(h => !h.done).sort((a, b) => b.at - a.at);
    const shown = showing === 'done' ? done : todo;
    tabs.forEach(t => {
      const n = t.dataset.hikes === 'done' ? done.length : todo.length;
      t.textContent = `${t.dataset.hikes === 'done' ? 'Done' : 'Want to hike'}${n ? ` (${n})` : ''}`;
      t.setAttribute('aria-pressed', String(t.dataset.hikes === showing));
    });
    const miles = done.reduce((sum, h) => sum + (+(/^([\d.]+) miles? round trip/.exec(h.facts || '') || [])[1] || +h.miles || 0), 0); // full hikes count there and back
    const climbs = done.map(climb), known = climbs.filter(n => n !== null), feet = known.reduce((sum, n) => sum + n, 0);
    const climbed = feet >= 20 ? `, with ${known.length < done.length ? 'at least ' : ''}${feet.toLocaleString()} feet of climbing` : '';
    const peaks = ClimbedPeaks.all().size;
    $('hike-total').textContent = done.length ? `${done.length} ${done.length === 1 ? 'hike' : 'hikes'} done, on ${miles < 10 ? +miles.toFixed(1) : Math.round(miles).toLocaleString()} miles of trail${climbed}.` : '';
    $('peaks-link').textContent = peaks ? `14er checklist (${peaks} climbed)` : '14er checklist';
    list.replaceChildren(...shown.map(h => {
      const { key, ...hike } = h;
      const [state, slug] = key.split('/');
      const chev = el('span', { className: 'chev' });
      chev.setAttribute('aria-hidden', 'true');
      const row = el('a', { className: 'place-row', href: `trail.html?state=${encodeURIComponent(state)}&trail=${encodeURIComponent(slug)}` },
        el('span', { className: 'place-text' },
          el('span', { className: 'place-name' }, h.name, ...(fourteenersOn(state, slug).length ? [' ', el('span', { className: 'peak-tag', textContent: '14er' })] : [])),
          el('span', { className: 'place-facts-line', textContent: (h.facts || '').split(' · ').filter(f => f !== 'flat' && !/ ft up$/.test(f)).join(' · ') }),
          ...(elevation(h) ? [el('span', { className: 'place-facts-line', textContent: elevation(h) })] : []),
          el('span', { className: 'place-facts-line', textContent: [h.place, STATES[state] && STATES[state].name].filter(Boolean).join(', ') }),
          ...(ready.has(key) ? [el('span', { className: 'place-facts-line hike-mark', textContent: ['Works offline', Offline.sizeText(Offline.size(key))].filter(Boolean).join(' · ') })] : []),
          ...(h.done ? [el('span', { className: 'place-facts-line hike-date', textContent: `Hiked ${long(h.done)}` })] : [])), chev);
      const button = (text, label, run) => { const b = el('button', { type: 'button', className: 'text-btn', textContent: text, onclick: run }); b.setAttribute('aria-label', `${text}: ${label}`); return b; };
      const back = () => change(SavedHikes.set(key, hike), '');
      return el('li', {}, row, el('div', { className: 'hike-actions' },
        h.done
          ? button('Hike it again', h.name, () => change(SavedHikes.set(key, { ...hike, done: null, at: Date.now() }), `${h.name} is back on your list.`, back))
          : button('I hiked this', h.name, () => change(SavedHikes.set(key, { ...hike, done: todayIs() }), `${h.name} is done. Nice.`, back)),
        button('Remove', h.name, () => { Offline.remove(key); ready.delete(key); change(SavedHikes.remove(key), `Removed ${h.name}.`, back); })));
    }));
    $('hike-empty').hidden = shown.length > 0;
    $('hike-empty-text').textContent = showing === 'done' ? 'Nothing here yet. After a hike, tap “I hiked this” on its page.' : 'No hikes saved yet. Find a trail you like and tap “Save hike.”';
  }
  tabs.forEach(t => t.addEventListener('click', () => {
    showing = t.dataset.hikes;
    history.replaceState(history.state, '', showing === 'done' ? '#done' : location.pathname + location.search);
    say('');
    draw();
  }));
  // Which ones open without signal
  const check = async () => {
    const all = SavedHikes.all();
    const has = await Promise.all(all.map(h => Offline.has(h.key)));
    ready = new Set(all.filter((h, i) => has[i]).map(h => h.key));
    draw();
  };
  SavedHikes.onChange(check);
  draw();
  check();
  if (new URLSearchParams(location.search).has('offline')) {
    history.replaceState(history.state, '', location.pathname + location.hash);
    say('You’re offline. Hikes marked “Works offline” will still open.');
  }
})();
