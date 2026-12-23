/* Teton — shared behavior. Requires states.js first. */

const CODES = Object.keys(STATES).sort((a, b) => STATES[a].name.localeCompare(STATES[b].name));
const stateUrl = code => `state.html?code=${code}`;
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f\u02bb’']/g, '').toLowerCase();

/* ===== Place helpers: who manages it, which states share it, where to look it up ===== */
const NPS_NRAS = new Set(['Amistad', 'Bighorn Canyon', 'Boston Harbor Islands', 'Chattahoochee River', 'Chickasaw',
  'Curecanti', 'Delaware Water Gap', 'Gateway', 'Gauley River', 'Glen Canyon', 'Golden Gate', 'Lake Chelan',
  'Lake Mead', 'Lake Meredith', 'Lake Roosevelt', 'Ross Lake', 'Santa Monica Mountains',
  'Big South Fork National River and', 'Mississippi National River and']);
const USFS_MONUMENTS = new Set(['Admiralty Island', 'Misty Fjords', 'Giant Sequoia', 'San Gabriel Mountains',
  'Camp Hale – Continental Divide', 'Sáttítla Highlands', 'Chimney Rock', 'Mount St. Helens', 'Newberry',
  'Saint Francis Dam Disaster']);
const OTHER_MONUMENTS = {
  'Hanford Reach': 'U.S. Fish and Wildlife Service and Department of Energy',
  'Papahānaumokuākea Marine': 'NOAA, U.S. Fish and Wildlife Service, and the State of Hawaiʻi',
  'Military Working Dog Teams': 'U.S. Air Force',
  'Castner Range': 'U.S. Army',
  'Whiskeytown–Shasta–Trinity': 'National Park Service and U.S. Forest Service',
};
const stem = (name, suffix) => name.replace(suffix, '').trim();

function agencyFor(type, name, code) {
  switch (type) {
    case 'np': case 'seashore': return 'National Park Service';
    case 'forest': return 'U.S. Forest Service';
    case 'refuge': return 'U.S. Fish and Wildlife Service';
    case 'blm': return 'Bureau of Land Management';
    case 'monument': {
      const base = stem(stem(name, 'National Volcanic Monument'), 'National Monument');
      if (OTHER_MONUMENTS[base]) return OTHER_MONUMENTS[base];
      if (USFS_MONUMENTS.has(base)) return 'U.S. Forest Service';
      if (((LANDS.blm || {})[code] || []).includes(name)) return 'Bureau of Land Management';
      return 'National Park Service';
    }
    case 'nra': {
      const base = stem(stem(name, 'National Recreation Area'), 'Recreation Area');
      if (OTHER_MONUMENTS[base]) return OTHER_MONUMENTS[base];
      if (base === 'White Mountains') return 'Bureau of Land Management';
      return NPS_NRAS.has(base) ? 'National Park Service' : 'U.S. Forest Service';
    }
    case 'wild': return 'The agency that manages the surrounding land (NPS, Forest Service, Fish and Wildlife Service, or BLM)';
    case 'river': return 'It varies by stretch: NPS, Forest Service, BLM, Fish and Wildlife Service, or a state partner';
    case 'trail': return 'The NPS, Forest Service, or BLM, with many local partners';
    case 'sp': case 'sf': return (AGENCIES[code] || {}).parks || '';
    case 'wma': return (AGENCIES[code] || {}).wildlife || '';
    default: return '';
  }
}

// name -> sorted list of state codes it appears in (for "Also in" tags)
const PLACE_STATES = (() => {
  const idx = {};
  const add = (name, code) => (idx[name] = idx[name] || new Set()).add(code);
  for (const code of Object.keys(STATES)) {
    STATES[code].parks.forEach(p => add(`${p} National Park`, code));
    if (typeof LANDS !== 'undefined') {
      for (const type of Object.keys(LANDS)) (LANDS[type][code] || []).forEach(n => add(n, code));
    }
  }
  const out = {};
  for (const [n, set] of Object.entries(idx)) out[n] = [...set].sort();
  return out;
})();

const mapsUrl = (name, code) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${STATES[code].name}`)}`;
const webUrl = (name, code) =>
  `https://www.google.com/search?q=${encodeURIComponent(`${name} ${STATES[code].name} official site`)}`;

// Every place on the site, for "Take me somewhere"
function allPlaces(onlyCode) {
  const out = [];
  const codes = onlyCode ? [onlyCode] : Object.keys(STATES);
  for (const code of codes) {
    STATES[code].parks.forEach(p => out.push({ name: `${p} National Park`, type: 'np', code }));
    for (const type of Object.keys(LANDS)) (LANDS[type][code] || []).forEach(name => out.push({ name, type, code }));
  }
  return out;
}

// A detail block for one place: agency, shared states, and links out
function placeDetails(name, type, code) {
  const wrap = document.createElement('div');
  wrap.className = 'place-detail';
  const agency = agencyFor(type, name, code);
  if (agency) {
    const p = document.createElement('p');
    p.innerHTML = '<strong>Managed by</strong> ';
    p.append(agency);
    wrap.append(p);
  }
  const others = (PLACE_STATES[name] || []).filter(c => c !== code);
  if (others.length) {
    const p = document.createElement('p');
    p.className = 'also-in';
    p.innerHTML = '<strong>Also in</strong> ';
    others.forEach((c, i) => {
      const a = document.createElement('a');
      a.href = stateUrl(c) + (type ? `#${type}` : '');
      a.textContent = STATES[c].name;
      p.append(a);
      if (i < others.length - 1) p.append(', ');
    });
    wrap.append(p);
  }
  const links = document.createElement('p');
  links.className = 'place-links';
  const m = document.createElement('a');
  m.href = mapsUrl(name, code); m.target = '_blank'; m.rel = 'noopener';
  m.textContent = 'Open in Google Maps ↗';
  const w = document.createElement('a');
  w.href = webUrl(name, code); w.target = '_blank'; w.rel = 'noopener';
  w.textContent = 'Find the official page ↗';
  links.append(m, w);
  wrap.append(links);
  return wrap;
}

/* ===== Search ===== */
(function setupSearch() {
  const input = document.querySelector('.search input');
  const list = document.querySelector('.search-results');
  if (!input || !list) return;

  const entries = [];
  for (const code of CODES) {
    const s = STATES[code];
    entries.push({ label: s.name, sub: 'State', code, rank: 0 });
    s.parks.forEach(p => entries.push({ label: `${p} National Park`, sub: `National Park in ${s.name}`, code, rank: 1 }));
    const seen = new Set();
    s.places.forEach(([name, type]) => { seen.add(name); entries.push({ label: name, sub: `${TYPE_LABELS[type] || ''} in ${s.name}`, code, rank: 2 }); });
    if (typeof LANDS !== 'undefined') {
      for (const type of Object.keys(LANDS)) {
        (LANDS[type][code] || []).forEach(name => {
          if (!seen.has(name)) entries.push({ label: name, sub: `${TYPE_LABELS[type]} in ${s.name}`, code, type, rank: 3 });
        });
      }
    }
  }
  entries.forEach(e => (e.key = fold(e.label)));

  let all = [];       // every match, best first
  let matches = [];   // what's on screen (and arrow-key navigable)
  let showAll = false;
  let active = -1;
  const PREVIEW = 8;

  function option(m, i) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = stateUrl(m.code) + (m.type ? `#${m.type}` : '');
    a.id = `search-opt-${i}`;
    a.setAttribute('role', 'option');
    a.textContent = m.label;
    const span = document.createElement('span');
    span.textContent = showAll ? (m.sub.replace(/ in [^]*$/, '') || 'State') : m.sub;
    a.append(span);
    if (i === active) a.classList.add('active');
    li.append(a);
    return li;
  }

  function render() {
    list.innerHTML = '';
    if (!input.value.trim()) { list.hidden = true; return; }
    if (!all.length) {
      list.innerHTML = '<li class="search-empty">No matches. Try a state, park, or forest name.</li>';
    }
    if (showAll) {
      // Grouped by state, states in alphabetical order
      matches = [...all].sort((a, b) => STATES[a.code].name.localeCompare(STATES[b.code].name) || a.rank - b.rank || a.label.localeCompare(b.label));
      let lastCode = null;
      matches.forEach((m, i) => {
        if (m.code !== lastCode) {
          const h = document.createElement('li');
          h.className = 'search-group';
          h.setAttribute('role', 'presentation');
          h.textContent = STATES[m.code].name;
          list.append(h);
          lastCode = m.code;
        }
        list.append(option(m, i));
      });
    } else {
      matches = all.slice(0, PREVIEW);
      matches.forEach((m, i) => list.append(option(m, i)));
      if (all.length > PREVIEW) {
        const li = document.createElement('li');
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'search-more';
        more.textContent = `Show all ${all.length} results, by state`;
        more.addEventListener('click', e => { e.stopPropagation(); showAll = true; active = -1; render(); input.focus(); });
        li.append(more);
        list.append(li);
      }
    }
    list.classList.toggle('expanded', showAll);
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    input.setAttribute('aria-activedescendant', active >= 0 ? `search-opt-${active}` : '');
    if (active >= 0) { const el = document.getElementById(`search-opt-${active}`); if (el) el.scrollIntoView({ block: 'nearest' }); }
  }

  input.addEventListener('input', () => {
    const q = fold(input.value.trim());
    active = -1;
    showAll = false;
    all = q
      ? entries
          .filter(e => e.key.includes(q))
          .sort((a, b) => (b.key.startsWith(q) - a.key.startsWith(q)) || (a.rank - b.rank) || a.label.localeCompare(b.label))
      : [];
    render();
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && matches.length) { active = (active + 1) % matches.length; render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && matches.length) { active = (active - 1 + matches.length) % matches.length; render(); e.preventDefault(); }
    else if (e.key === 'Enter' && matches.length) { { const m = matches[Math.max(active, 0)]; window.location.href = stateUrl(m.code) + (m.type ? `#${m.type}` : ''); } e.preventDefault(); }
    else if (e.key === 'Escape') { input.value = ''; all = []; matches = []; render(); input.blur(); }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search')) { list.hidden = true; input.setAttribute('aria-expanded', 'false'); }
  });
  input.addEventListener('focus', () => { if (input.value.trim()) render(); });
})();

/* ===== "/" jumps to search ===== */
document.addEventListener('keydown', e => {
  const input = document.querySelector('.search input');
  const el = document.activeElement;
  if (e.key !== '/' || !input || el === input || /INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable) return;
  e.preventDefault();
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('nav-menu');
  if (toggle && menu && !menu.classList.contains('open') && getComputedStyle(toggle).display !== 'none') toggle.click();
  input.focus();
});

/* ===== Home: map + state index ===== */
(function setupMap() {
  const map = document.getElementById('us-map');
  if (!map) return;

  const wrap = map.closest('.map-wrap');
  const highlight = document.getElementById('map-highlight');
  const tip = document.querySelector('.map-tooltip');

  const parkLine = code => {
    const n = STATES[code].parks.length;
    return n === 0 ? 'No national parks' : `${n} national park${n > 1 ? 's' : ''}`;
  };

  // Hover: draw a white copy of the state in a top layer, so its outline sits above
  // its neighbors. The real path never moves, so mouse events stay steady.
  const ns = 'http://www.w3.org/2000/svg';
  const layer = document.createElementNS(ns, 'g');
  layer.setAttribute('class', 'map-hover-layer');
  layer.setAttribute('pointer-events', 'none');
  layer.setAttribute('aria-hidden', 'true');
  map.append(layer);
  let current = null;

  function show(path, e) {
    if (current !== path) {
      current = path;
      const copy = document.createElementNS(ns, 'path');
      copy.setAttribute('d', path.getAttribute('d'));
      copy.setAttribute('class', 'map-hover');
      layer.replaceChildren(copy);
      tip.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = STATES[path.id].name;
      const n = Number(path.dataset.count || 0);
      tip.append(strong, `${n.toLocaleString()} ${window.MAP_LABEL || 'federal places'}`);
      tip.hidden = false;
    }
    if (e) placeTip(e.clientX, e.clientY);
    else { const b = path.getBoundingClientRect(); placeTip(b.left + b.width / 2, b.top + b.height / 2); }
  }
  function hide() {
    current = null;
    layer.replaceChildren();
    tip.hidden = true;
  }
  // Keep the tooltip above the cursor and inside the map area
  function placeTip(x, y) {
    const r = wrap.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 16;
    let left = x - r.left - tw / 2;
    let top = y - r.top - th - gap;
    left = Math.max(4, Math.min(left, r.width - tw - 4));
    if (top < 4) top = y - r.top + gap;          // flip below the cursor near the top edge
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  // One set of listeners on the whole map
  map.addEventListener('mousemove', e => {
    const p = e.target.closest('path');
    if (p && STATES[p.id]) show(p, e); else if (current) hide();
  });
  map.addEventListener('mouseleave', hide);

  map.querySelectorAll('path').forEach(path => {
    const code = path.id;
    if (!STATES[code]) return;
    path.setAttribute('tabindex', '0');
    path.setAttribute('role', 'link');
    path.addEventListener('focus', () => show(path));
    path.addEventListener('blur', hide);
    path.addEventListener('click', () => (window.location.href = stateUrl(code)));
    path.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.location.href = stateUrl(code); }
    });
  });

  // Text list of states: easier on phones, where RI, DE, and DC are tiny tap targets.
  const index = document.getElementById('state-index-list');
  if (index) {
    CODES.forEach(code => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = stateUrl(code);
      a.textContent = STATES[code].name;
      li.append(a);
      index.append(li);
    });
  }
})();

/* ===== Mobile menu ===== */
(function setupMenu() {
  const btn = document.querySelector('.menu-toggle');
  const menu = document.getElementById('nav-menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  });
})();

/* ===== State page ===== */
const CATEGORIES = [
  { key: 'start', group: 'start', title: 'Places to start',
    desc: 'A short, hand-picked list to get you started, across every kind of public land here.' },
  { key: 'np', group: 'federal', title: 'National parks', complete: true,
    desc: 'Managed by the National Park Service and protected for their scenery, history, and recreation.' },
  { key: 'forest', group: 'federal', title: 'National forests', complete: true,
    desc: 'Managed by the U.S. Forest Service for recreation, timber, grazing, and conservation. Camping is often free and dispersed.' },
  { key: 'refuge', group: 'federal', title: 'National wildlife refuges', complete: true,
    desc: 'Managed by the U.S. Fish and Wildlife Service for wildlife habitat. Many have trails and auto tours; some are closed to the public.' },
  { key: 'monument', group: 'federal', title: 'National monuments', complete: true,
    desc: 'Protected for natural, cultural, or historic significance and managed by the NPS, BLM, Forest Service, and others.' },
  { key: 'wild', group: 'federal', title: 'Wilderness areas', complete: true,
    desc: 'Designated under the Wilderness Act. No roads, no motorized travel, no bikes. Usually inside a park, forest, refuge, or BLM land.' },
  { key: 'nra', group: 'federal', title: 'National recreation areas', complete: true,
    desc: 'Managed by the NPS, Forest Service, or BLM, often around reservoirs and rivers, with recreation as the main purpose.' },
  { key: 'seashore', group: 'federal', title: 'Seashores and lakeshores', complete: true,
    desc: 'National seashores and lakeshores managed by the NPS along the oceans and the Great Lakes.' },
  { key: 'river', group: 'federal', title: 'Wild and scenic rivers', complete: true,
    desc: 'Rivers protected to stay free-flowing, plus NPS national rivers and riverways.' },
  { key: 'trail', group: 'federal', title: 'National scenic and historic trails', complete: true,
    desc: 'Long-distance routes designated by Congress that pass through this state.' },
  { key: 'blm', group: 'federal', title: 'BLM conservation lands', complete: true,
    desc: 'Bureau of Land Management national conservation areas and national monuments. Most BLM land is undesignated open range, mainly in the West.' },
  { key: 'sp', group: 'state', title: 'State parks', agency: 'parks',
    desc: 'Run by the state for recreation and conservation.' },
  { key: 'sf', group: 'state', title: 'State forests', agency: 'parks',
    desc: 'Managed like national forests, but by the state.' },
  { key: 'wma', group: 'state', title: 'State wildlife areas', agency: 'wildlife',
    desc: 'Managed for wildlife habitat, and often open to hunting, fishing, and birding.' },
];

(function setupStatePage() {
  const nameEl = document.getElementById('state-name');
  if (!nameEl) return;

  const code = (new URLSearchParams(location.search).get('code') || '').toUpperCase();
  const state = STATES[code];
  const infoEl = document.getElementById('state-info');
  const content = document.getElementById('state-content');

  if (!state) {
    document.title = 'State not found | Teton';
    nameEl.textContent = 'State not found';
    infoEl.innerHTML = 'That link doesn’t match a state. <a href="index.html">Pick one from the map</a> instead.';
    content.hidden = true;
    return;
  }

  document.title = `${state.name} public lands | Teton`;

  // State photo (optional; see photos.js): fills the whole banner, with the state name over it
  const photo = (typeof PHOTOS !== 'undefined' && PHOTOS[code]) || null;
  if (photo) {
    const img = new Image();
    img.onload = () => {
      const el = document.getElementById('hero-photo');
      el.style.backgroundImage = `url("${photo.file}")`;
      if (photo.focus) el.style.backgroundPosition = photo.focus;
      document.getElementById('state-hero').classList.add('has-photo');
      const credit = document.getElementById('hero-credit');
      if (photo.credit) {
        const link = (text, href) => { const l = document.createElement('a'); l.textContent = text; l.href = href; l.target = '_blank'; l.rel = 'noopener'; return l; };
        credit.textContent = photo.credit;
        if (photo.by) {
          const by = document.createElement('span');
          by.append('Photo: ', photo.source ? link(photo.by, photo.source) : photo.by);
          if (photo.license) by.append(', ', photo.licenseUrl ? link(photo.license, photo.licenseUrl) : photo.license.toLowerCase());
          credit.append(by);
        }
        credit.hidden = false;
      }
    };
    img.src = photo.file;
  }
  nameEl.textContent = state.name;
  infoEl.textContent = state.info;

  const i = CODES.indexOf(code);
  const prev = CODES[(i - 1 + CODES.length) % CODES.length];
  const next = CODES[(i + 1) % CODES.length];
  Object.assign(document.getElementById('prev-state'), { href: stateUrl(prev), textContent: `← ${STATES[prev].name}` });
  Object.assign(document.getElementById('next-state'), { href: stateUrl(next), textContent: `${STATES[next].name} →` });

  const agencies = AGENCIES[code] || {};

  function itemsFor(cat) {
    const notes = (typeof NOTES !== 'undefined' && NOTES[code]) || {};
    if (cat.key === 'start') return state.places.map(([n, t]) => ({ name: n, type: t, kind: TYPE_LABELS[t] || '', note: notes[n] }));
    if (cat.key === 'np') return state.parks.map(p => ({ name: `${p} National Park`, type: 'np', note: notes[`${p} National Park`] }));
    const list = new Set((LANDS[cat.key] || {})[code] || []);
    if (!cat.complete) state.places.forEach(([n, t]) => { if (t === cat.key) list.add(n); });
    return [...list].sort((a, b) => a.localeCompare(b)).map(name => ({ name, type: cat.key, note: notes[name] }));
  }

  const counts = {};
  CATEGORIES.forEach(c => (counts[c.key] = itemsFor(c).length));
  const federalTotal = CATEGORIES.filter(c => c.group === 'federal').reduce((n, c) => n + counts[c.key], 0);
  document.getElementById('state-total').textContent =
    `${federalTotal.toLocaleString()} federal places listed, plus highlights from the state’s parks, forests, and wildlife areas.`;

  // Tiles: one per kind of public land, grouped Federal / State.
  const listEl = document.getElementById('category-list');
  const groups = [['start', null], ['federal', 'Federal land'], ['state', 'State land']];
  const buttons = {};
  const tileDesc = {
    start: 'A hand-picked mix to begin with.',
    np: 'Run by the National Park Service.',
    forest: 'U.S. Forest Service land for camping, hiking, and more.',
    refuge: 'Wildlife habitat run by the Fish and Wildlife Service.',
    monument: 'Natural, cultural, and historic landmarks.',
    wild: 'Roadless, undeveloped, foot and horse only.',
    nra: 'Lakes, rivers, and reservoirs built for play.',
    seashore: 'Protected coastline on the oceans and Great Lakes.',
    river: 'Rivers kept free-flowing.',
    trail: 'Long-distance routes designated by Congress.',
    blm: 'Bureau of Land Management conservation lands.',
    sp: 'Run by the state for recreation.',
    sf: 'Working forests managed by the state.',
    wma: 'Habitat for hunting, fishing, and birding.',
  };
  groups.forEach(([g, label]) => {
    const section = document.createElement('div');
    section.className = `tile-group tile-group-${g}`;
    if (label) {
      const h = document.createElement('h2');
      h.className = 'tile-group-title';
      h.textContent = label;
      section.append(h);
    }
    const grid = document.createElement('ul');
    grid.className = 'tile-grid';
    const missing = [];
    CATEGORIES.filter(c => c.group === g).forEach(c => {
      if (!counts[c.key]) { missing.push(c.title.toLowerCase()); return; }
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'land-tile';
      b.dataset.key = c.key;
      b.setAttribute('aria-controls', 'category-panel');
      const top = document.createElement('span');
      top.className = 'tile-top';
      const t = document.createElement('span');
      t.className = 'tile-title';
      t.textContent = c.title;
      const n = document.createElement('span');
      n.className = 'tile-count';
      n.textContent = counts[c.key] ? counts[c.key].toLocaleString() : 'None';
      top.append(t, n);
      const d = document.createElement('span');
      d.className = 'tile-desc';
      d.textContent = tileDesc[c.key];
      b.append(top, d);
      b.addEventListener('click', () => select(c.key, true));
      li.append(b);
      grid.append(li);
      buttons[c.key] = b;
    });
    section.append(grid);
    if (missing.length) {
      const p = document.createElement('p');
      p.className = 'tile-none';
      const list = missing.length > 1
        ? `${missing.slice(0, -1).join(', ')} or ${missing[missing.length - 1]}`
        : missing[0];
      p.textContent = g === 'state'
        ? `We haven’t listed ${list} for ${state.name} yet.`
        : `${state.name} has no ${list}.`;
      section.append(p);
    }
    listEl.append(section);
  });

  // Sticky bar: once the tiles scroll away, keep the current type and a switcher in view
  let barSelect = null;
  (function buildBar() {
    const bar = document.createElement('div');
    bar.className = 'cat-bar';
    bar.setAttribute('aria-label', 'Current type of public land');
    const inner = document.createElement('div');
    inner.className = 'cat-bar-inner';
    const label = document.createElement('span');
    label.className = 'cat-bar-label';
    label.id = 'cat-bar-label';
    label.textContent = `${state.name}:`;

    // Custom dropdown (the native one renders as a grey system menu on Mac)
    const dd = document.createElement('div');
    dd.className = 'dd';
    const ddBtn = document.createElement('button');
    ddBtn.type = 'button';
    ddBtn.className = 'dd-btn';
    ddBtn.setAttribute('aria-haspopup', 'listbox');
    ddBtn.setAttribute('aria-expanded', 'false');
    ddBtn.setAttribute('aria-labelledby', 'cat-bar-label cat-bar-current');
    const ddText = document.createElement('span');
    ddText.id = 'cat-bar-current';
    const ddCaret = document.createElement('span');
    ddCaret.className = 'dd-caret';
    ddCaret.setAttribute('aria-hidden', 'true');
    ddBtn.append(ddText, ddCaret);
    const ddList = document.createElement('ul');
    ddList.className = 'dd-list';
    ddList.setAttribute('role', 'listbox');
    ddList.hidden = true;
    const opts = [];
    [['start', null], ['federal', 'Federal land'], ['state', 'State land']].forEach(([g, glabel]) => {
      const items = CATEGORIES.filter(c => c.group === g && counts[c.key]);
      if (!items.length) return;
      if (glabel) {
        const h = document.createElement('li');
        h.className = 'dd-group';
        h.setAttribute('role', 'presentation');
        h.textContent = glabel;
        ddList.append(h);
      }
      items.forEach(c => {
        const li = document.createElement('li');
        li.className = 'dd-opt';
        li.setAttribute('role', 'option');
        li.dataset.key = c.key;
        li.tabIndex = -1;
        const t = document.createElement('span');
        t.textContent = c.title;
        const n = document.createElement('span');
        n.className = 'dd-count';
        n.textContent = counts[c.key];
        li.append(t, n);
        li.addEventListener('click', () => { close(); select(c.key, true); ddBtn.focus(); });
        ddList.append(li);
        opts.push(li);
      });
    });
    dd.append(ddBtn, ddList);

    function open() {
      ddList.hidden = false;
      ddBtn.setAttribute('aria-expanded', 'true');
      (opts.find(o => o.getAttribute('aria-selected') === 'true') || opts[0]).focus();
    }
    function close() {
      ddList.hidden = true;
      ddBtn.setAttribute('aria-expanded', 'false');
    }
    ddBtn.addEventListener('click', () => (ddList.hidden ? open() : close()));
    ddList.addEventListener('keydown', e => {
      const i = opts.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); opts[Math.min(opts.length - 1, i + 1)].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); opts[Math.max(0, i - 1)].focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) opts[i].click(); }
      else if (e.key === 'Escape' || e.key === 'Tab') { close(); ddBtn.focus(); }
    });
    ddBtn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(); } });
    document.addEventListener('click', e => { if (!dd.contains(e.target)) close(); });

    // Same interface the rest of the page uses: setting .value updates the button
    barSelect = {
      set value(key) {
        const c = CATEGORIES.find(x => x.key === key);
        ddText.textContent = c ? `${c.title} (${counts[key] || 0})` : '';
        opts.forEach(o => o.setAttribute('aria-selected', String(o.dataset.key === key)));
      },
    };

    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'cat-bar-up';
    up.textContent = 'All types ↑';
    up.addEventListener('click', () => listEl.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    inner.append(label, dd, up);
    bar.append(inner);
    document.body.append(bar);

    const topNav = document.querySelector('body > nav');
    const place = () => { bar.style.top = `${topNav ? topNav.offsetHeight : 0}px`; };
    place();
    window.addEventListener('resize', place);
    new IntersectionObserver(([e]) => {
      bar.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(listEl);
  })();

  // Panel
  const title = document.getElementById('panel-title');
  const count = document.getElementById('panel-count');
  const desc = document.getElementById('panel-desc');
  const note = document.getElementById('panel-note');
  const filterWrap = document.getElementById('panel-filter');
  const filterInput = document.getElementById('panel-filter-input');
  const placeList = document.getElementById('place-list');
  const empty = document.getElementById('panel-empty');
  const link = document.getElementById('panel-link');
  let currentItems = [];

  function renderList(q = '') {
    const fq = fold(q.trim());
    const shown = fq ? currentItems.filter(it => fold(it.name).includes(fq)) : currentItems;
    placeList.innerHTML = '';
    placeList.classList.toggle('two-col', shown.length > 12);
    shown.forEach((it, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'place-row';
      btn.setAttribute('aria-expanded', 'false');
      // Left: name with its land type underneath. Right: shared-state tag and chevron.
      const text = document.createElement('span');
      text.className = 'place-text';
      const n = document.createElement('span');
      n.className = 'place-name';
      n.textContent = it.name;
      text.append(n);
      if (it.note) {
        const nt = document.createElement('span');
        nt.className = 'place-note';
        nt.textContent = it.note;
        text.append(nt);
      }
      if (it.kind) {
        const k = document.createElement('span');
        k.className = 'kind';
        k.textContent = it.kind;
        text.append(k);
      }
      btn.append(text);
      const meta = document.createElement('span');
      meta.className = 'place-meta';
      const shared = (PLACE_STATES[it.name] || []).filter(c => c !== code);
      if (shared.length) {
        const tag = document.createElement('span');
        tag.className = 'shared-tag';
        tag.textContent = `+${shared.length} state${shared.length > 1 ? 's' : ''}`;
        tag.title = `Also in ${shared.map(c => STATES[c].name).join(', ')}`;
        meta.append(tag);
      }
      const chev = document.createElement('span');
      chev.className = 'chev';
      chev.setAttribute('aria-hidden', 'true');
      meta.append(chev);
      btn.append(meta);
      li.append(btn);
      let detail = null;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        li.classList.toggle('open', open);
        if (open && !detail) { detail = placeDetails(it.name, it.type, code); li.append(detail); }
        if (detail) detail.hidden = !open;
      });
      placeList.append(li);
    });
    if (fq && !shown.length) {
      empty.hidden = false;
      empty.textContent = `Nothing matches “${q.trim()}”.`;
    }
  }

  function select(key, fromUser) {
    const cat = CATEGORIES.find(c => c.key === key) || CATEGORIES[0];
    Object.values(buttons).forEach(b => b.removeAttribute('aria-current'));
    if (buttons[cat.key]) buttons[cat.key].setAttribute('aria-current', 'true');
    if (barSelect) barSelect.value = cat.key;
    Object.entries(buttons).forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === cat.key)));

    currentItems = itemsFor(cat);
    title.textContent = cat.title;
    count.textContent = currentItems.length ? currentItems.length : '';
    desc.textContent = cat.desc;

    const agency = cat.agency ? agencies[cat.agency] : '';
    note.textContent = cat.complete
      ? `Complete list for ${state.name}, including places shared with neighboring states.`
      : cat.agency
        ? `Highlights, not a full list.${agency ? ` The full system is run by ${agency}.` : ''}`
        : '';
    note.hidden = !note.textContent;

    empty.hidden = currentItems.length > 0;
    empty.textContent = currentItems.length ? '' :
      cat.complete ? `${state.name} has no ${cat.title.toLowerCase()}.`
                   : `We haven’t listed these yet.${agency ? ` See ${agency} for the full list.` : ''}`;

    filterInput.value = '';
    filterWrap.hidden = currentItems.length <= 12;
    renderList();

    link.hidden = cat.key !== 'np';
    if (cat.key === 'np') {
      link.href = `https://www.nps.gov/state/${code.toLowerCase()}/index.htm`;
      link.textContent = `Every National Park Service site in ${state.name}`;
    }

    if (fromUser) {
      history.replaceState(null, '', cat.key === 'start' ? location.pathname + location.search : `#${cat.key}`);
      document.getElementById('category-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  filterInput.addEventListener('input', () => { empty.hidden = true; renderList(filterInput.value); });
  window.addEventListener('hashchange', () => select(location.hash.slice(1) || 'start'));
  select(location.hash.slice(1) || 'start');
})();

/* ===== Shaded map ===== */
const MAP_METRICS = {
  all:    { label: 'federal places', count: c => STATES[c].parks.length +
            ['forest', 'refuge', 'seashore', 'monument', 'nra', 'trail', 'river', 'wild', 'blm']
              .reduce((n, t) => n + ((LANDS[t] || {})[c] || []).length, 0) },
  np:     { label: 'national parks', count: c => STATES[c].parks.length },
  wild:   { label: 'wilderness areas', count: c => ((LANDS.wild || {})[c] || []).length },
  forest: { label: 'national forests', count: c => ((LANDS.forest || {})[c] || []).length },
  refuge: { label: 'wildlife refuges', count: c => ((LANDS.refuge || {})[c] || []).length },
};
const SHADES = ['#e6dcc6', '#a9cbe0', '#3f84ae', '#4a6f93', '#1b2f5e'];

(function setupShading() {
  const map = document.getElementById('us-map');
  if (!map) return;
  const legend = document.getElementById('map-legend');
  const tip = document.querySelector('.map-tooltip');
  const KEY = 'teton-map-metric';
  let metric = 'all';
  try { const saved = localStorage.getItem(KEY); if (saved && MAP_METRICS[saved]) metric = saved; } catch (e) { /* storage unavailable */ }

  // Five shades split at quantiles, so every map uses the whole range
  function breaks(values) {
    const nz = values.filter(v => v > 0).sort((a, b) => a - b);
    if (!nz.length) return [1, 1, 1, 1];
    const q = p => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))];
    return [q(0.25), q(0.5), q(0.75), q(0.9)];
  }
  const shadeFor = (v, b) => (v === 0 ? 0 : v < b[0] ? 1 : v < b[1] ? 2 : v < b[2] ? 3 : 4);

  function apply() {
    const m = MAP_METRICS[metric];
    window.MAP_LABEL = m.label;
    const codes = Object.keys(STATES);
    const vals = Object.fromEntries(codes.map(c => [c, m.count(c)]));
    const b = breaks(Object.values(vals));
    map.querySelectorAll('path').forEach(p => {
      if (!STATES[p.id]) return;
      const v = vals[p.id];
      p.style.setProperty('--choro', SHADES[shadeFor(v, b)]);
      p.dataset.count = v;
      p.setAttribute('aria-label', `${STATES[p.id].name}, ${v} ${m.label}`);
    });
    // Legend: swatches with ranges
    const bins = [[1, b[0] - 1], [b[0], b[1] - 1], [b[1], b[2] - 1], [b[2], Infinity]];
    const ranges = [['None', 0]];
    bins.forEach(([lo, hi], i) => {
      if (hi < lo) return;
      ranges.push([hi === Infinity ? `${lo}+` : lo === hi ? `${lo}` : `${lo}–${hi}`, i + 1]);
    });
    legend.innerHTML = '';
    const title = document.createElement('span');
    title.className = 'legend-title';
    title.textContent = `Number of ${m.label}`;
    legend.append(title);
    ranges.forEach(([label, i]) => {
      const item = document.createElement('span');
      item.className = 'legend-item';
      const sw = document.createElement('span');
      sw.className = 'swatch';
      sw.style.background = SHADES[i];
      item.append(sw, label);
      legend.append(item);
    });
    document.querySelectorAll('.map-metric .chip').forEach(ch =>
      ch.setAttribute('aria-pressed', String(ch.dataset.metric === metric)));
  }

  document.querySelectorAll('.map-metric .chip').forEach(ch =>
    ch.addEventListener('click', () => {
      metric = ch.dataset.metric;
      try { localStorage.setItem(KEY, metric); } catch (e) { /* storage unavailable */ }
      apply();
    }));

  apply();
})();

/* ===== Take me somewhere ===== */
(function setupSurprise() {
  const btn = document.getElementById('surprise');
  const dlg = document.getElementById('trip-card');
  if (!btn || !dlg) return;
  const onlyCode = document.getElementById('state-name')
    ? (new URLSearchParams(location.search).get('code') || '').toUpperCase() : null;
  if (onlyCode && !STATES[onlyCode]) { btn.hidden = true; return; }
  const pool = allPlaces(onlyCode);
  let last = null;

  function roll() {
    let pick;
    do { pick = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && pick === last);
    last = pick;
    document.getElementById('trip-kicker').textContent = TYPE_LABELS[pick.type] || '';
    document.getElementById('trip-name').textContent = pick.name;
    document.getElementById('trip-state').textContent = STATES[pick.code].name;
    const d = document.getElementById('trip-detail');
    d.innerHTML = '';
    d.append(placeDetails(pick.name, pick.type, pick.code));
    const go = document.getElementById('trip-go');
    go.href = stateUrl(pick.code) + `#${pick.type}`;
    go.textContent = `More in ${STATES[pick.code].name}`;
    go.hidden = !!onlyCode;
  }

  btn.addEventListener('click', () => { roll(); dlg.showModal(); });
  document.getElementById('trip-again').addEventListener('click', roll);
  document.getElementById('trip-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();

/* ===== Near me ===== */
(function setupNearMe() {
  const btn = document.getElementById('near-me');
  if (!btn || typeof STATE_SHAPES === 'undefined') return;
  const status = document.getElementById('map-status');
  const say = msg => { status.textContent = msg; status.hidden = !msg; };

  // Ray casting on [lon, lat] rings; holes count as outside
  function inRing(x, y, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function stateAt(lon, lat) {
    for (const [code, polys] of Object.entries(STATE_SHAPES)) {
      for (const poly of polys) {
        if (inRing(lon, lat, poly[0]) && !poly.slice(1).some(h => inRing(lon, lat, h))) return code;
      }
    }
    return null;
  }

  btn.addEventListener('click', () => {
    if (!('geolocation' in navigator)) { say('Your browser can’t share its location. Pick a state from the map instead.'); return; }
    btn.disabled = true;
    say('Finding your state…');
    navigator.geolocation.getCurrentPosition(pos => {
      const code = stateAt(pos.coords.longitude, pos.coords.latitude);
      btn.disabled = false;
      if (code) { say(`You’re in ${STATES[code].name}. Taking you there…`); location.href = stateUrl(code); }
      else say('Looks like you’re outside the U.S. Pick a state from the map instead.');
    }, err => {
      btn.disabled = false;
      say(err.code === 1
        ? 'Location access was blocked. You can allow it in your browser’s site settings, or pick a state from the map.'
        : 'Couldn’t get your location. Pick a state from the map instead.');
    }, { timeout: 10000, maximumAge: 600000 });
  });
})();

/* ===== Phones: state picker above the map ===== */
(function setupStatePicker() {
  const sel = document.getElementById('state-picker');
  if (!sel) return;
  CODES.forEach(code => {
    const o = document.createElement('option');
    o.value = code;
    o.textContent = STATES[code].name;
    sel.append(o);
  });
  sel.addEventListener('change', () => { if (sel.value) location.href = stateUrl(sel.value); });
})();

/* ===== Merch signup: confirmation after the form posts back ===== */
(function setupSignup() {
  const done = document.getElementById('signup-done');
  if (done && new URLSearchParams(location.search).has('subscribed')) done.hidden = false;
})();

/* Logo hover: place the SVG in the page so CSS can move its sun (see "Logo hover"
   in styles.css). If the file can't load, the plain image simply stays put. */
document.querySelectorAll('.logo-img, .footer-brand img').forEach(async img => {
  try {
    const res = await fetch(img.getAttribute('src'));
    if (!res.ok) return;
    const svg = new DOMParser().parseFromString(await res.text(), 'image/svg+xml').documentElement;
    if (svg.nodeName !== 'svg') return;
    svg.querySelector('title')?.remove(); // avoids a browser tooltip on hover
    svg.classList.add('logo-svg');
    if (img.alt) svg.setAttribute('aria-label', img.alt);
    else { svg.removeAttribute('role'); svg.removeAttribute('aria-label'); svg.setAttribute('aria-hidden', 'true'); }
    img.replaceWith(document.importNode(svg, true));
  } catch { /* keep the image */ }
});
