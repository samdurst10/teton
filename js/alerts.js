/* Teton — current alerts from the National Park Service, on park pages and the trails inside parks.
   They come through our own /api/alerts (netlify/functions/alerts.mjs). Where that isn't running, as on a local preview,
   the page asks the park service itself. The last answer is kept in this browser, so it still shows without signal.
   Needs js/data/park-codes.js. Load before app.js and trails.js. */
const ParkAlerts = (() => {
  const KEY = 'teton-alerts', HOUR = 3600000;
  const DIRECT = 'https://developer.nps.gov/api/v1/alerts?limit=2000&api_key=DEMO_KEY';
  const RANK = { 'Danger': 0, 'Park Closure': 1, 'Caution': 2 };
  const LABEL = { 'Danger': 'Danger', 'Park Closure': 'Closure', 'Caution': 'Caution' };
  const codeOf = (state, slug) => (Object.hasOwn(PARK_CODES, state) && Object.hasOwn(PARK_CODES[state], slug) ? PARK_CODES[state][slug] : null);
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  const kept = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.at && d.parks ? d : null; } catch (e) { return null; } };
  const ask = async (url, ms) => {
    const r = await fetch(url, { signal: AbortSignal.timeout(ms) });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };
  async function load() {
    const old = kept();
    const age = old ? Date.now() - old.at : Infinity;
    if (age >= 0 && age < HOUR) return { ...old, live: true };
    let now = null;
    if (navigator.onLine !== false) {
      try { now = await ask('/api/alerts', 9000); } catch (e) { /* not running here */ }
      if (!now || !now.parks) {
        try {
          const { data } = await ask(DIRECT, 15000);
          if (data && data.length) {
            now = { at: Date.now(), parks: {} };
            data.forEach(({ parkCode, title, description, category, url, lastIndexedDate }) => (now.parks[parkCode] ||= []).push({ title, description, category, url, lastIndexedDate }));
          }
        } catch (e) { /* no signal, or too many requests */ }
      }
    }
    if (!now || !now.parks) return old && { ...old, live: false };
    try { localStorage.setItem(KEY, JSON.stringify({ at: now.at, parks: now.parks })); } catch (e) { /* full, or storage is off */ }
    return { ...now, live: true };
  }

  const plain = s => new DOMParser().parseFromString(String(s || '').replace(/<[^>]*>/g, ' '), 'text/html').documentElement.textContent.replace(/\s+/g, ' ').trim();
  const simple = s => s.normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const dayOf = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''; };

  function row(a, open) {
    const date = dayOf(a.lastIndexedDate);
    const more = el('div', { className: 'alert-more' });
    if (a.description) more.append(el('p', { textContent: a.description }));
    const foot = el('p', { className: 'alert-foot' }, date ? `Updated ${date}` : '');
    if (/^https?:\/\//.test(a.url)) foot.append(date ? ' · ' : '', el('a', { href: a.url, target: '_blank', rel: 'noopener', textContent: 'More from the park' }));
    if (foot.textContent) more.append(foot);
    const box = el('details', { open }, el('summary', {}, el('span', { className: 'alert-kind', textContent: a.about ? `${LABEL[a.category] || 'Notice'} · names this trail` : LABEL[a.category] || 'Notice' }), el('span', { className: 'alert-title', textContent: a.title })), more);
    return el('li', {}, box);
  }

  /* Fills in `box` with the alerts for these places. `trail` moves the ones that name it to the top and opens them.
     Resolves to { live, named }: whether the alerts are current, and whether any names the trail. */
  async function show(box, { state, slugs, trail }) {
    const codes = [...new Set(slugs.map(s => codeOf(state, s)).filter(Boolean))];
    if (!codes.length) return { live: false, named: false };
    const got = await load();
    const title = el('h2', { id: 'alerts-title', textContent: 'Park alerts' });
    box.setAttribute('aria-labelledby', 'alerts-title');
    if (!got) {
      box.replaceChildren(title, el('p', { className: 'panel-note' }, 'We couldn’t load current alerts. ', el('a', { href: `https://www.nps.gov/${codes[0]}/planyourvisit/conditions.htm`, target: '_blank', rel: 'noopener', textContent: 'See the park’s page' }), '.'));
      box.hidden = false;
      return { live: false, named: false };
    }
    // "Billy Goat Trail, Section A" is looked for as "billy goat", but one plain word, like Canyon Trail, needs its whole name
    const full = trail ? simple(trail).replace(/ (by|section|via|to) .*$/, '').trim() : '', short = full.replace(/ (trail|loop)$/, '');
    const name = short.includes(' ') ? short : full;
    const alerts = codes.flatMap(c => got.parks[c] || []).map(a => {
      const clean = { ...a, title: plain(a.title), description: plain(a.description) };
      return { ...clean, about: !!name && name.length > 5 && ` ${simple(`${clean.title} ${clean.description}`)} `.includes(` ${name} `) };
    }).sort((a, b) => b.about - a.about || (RANK[a.category] ?? 3) - (RANK[b.category] ?? 3) || String(b.lastIndexedDate).localeCompare(String(a.lastIndexedDate)));
    const when = new Date(got.at).toLocaleString('en-US', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const note = el('p', { className: 'panel-note', textContent: `From the National Park Service, checked ${when}.${got.live ? '' : ' That may be out of date. Connect to get the latest.'}` });
    if (!alerts.length) note.prepend('No alerts right now. ');
    // The serious ones show first; plain notices wait behind a button
    const first = Math.max(alerts.filter(a => a.about).length, Math.min(3, alerts.filter(a => a.category in RANK).length || 1));
    const list = el('ul', { className: 'alert-list' }, ...alerts.slice(0, first).map(a => row(a, a.about)));
    const rest = alerts.slice(first);
    const more = el('button', { type: 'button', className: 'text-btn', textContent: `Show ${rest.length} more` });
    more.addEventListener('click', () => {
      const added = rest.map(a => row(a, false));
      list.append(...added);
      more.remove();
      added[0].querySelector('summary').focus();
    });
    box.replaceChildren(title, ...(alerts.length ? [list] : []), ...(rest.length ? [more] : []), note);
    box.hidden = false;
    return { live: got.live, named: alerts.some(a => a.about) };
  }
  return { show, codeOf };
})();
