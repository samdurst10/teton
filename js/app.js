/* Teton — shared behavior. Requires states.js first. */

const CODES = Object.keys(STATES).sort((a, b) => STATES[a].name.localeCompare(STATES[b].name));
const stateUrl = code => `state.html?code=${code}`;
const stateThumb = file => file.replace('images/states/', 'images/states/thumbs/').replace('.webp', '.jpg');
const photoFor = name => (typeof PLACE_PHOTOS !== 'undefined' && PLACE_PHOTOS[name]) || null;
const placeThumb = file => file.replace('images/places/', 'images/places/thumbs/').replace(/\.\w+$/, '.webp');
// Kinds of state land. Unlike federal land, two states can use the same name for different places.
const STATE_TYPES = new Set(['sp', 'sf', 'snp', 'wma', 'hunt', 'fish']);
const SHARED_STATE_PLACES = new Set(['Breaks Interstate Park', 'Interstate State Park']); // these really do cross a state line
const slugOf = name => fold(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const placeUrl = (name, code) => `place.html?state=${code}&place=${slugOf(name)}`;

// Each state's records (js/data/places/XX.js) are stored as compact rows; these turn them into objects
const ACCESS = ['', 'OPEN', 'LIMITS'];
// Off until the records cover every place. true brings back the list buttons and "What's there" on place pages
// (and uncomment the Activities paragraph in about.html)
const SHOW_ACTIVITIES = false;
// Activities are stored as one letter each
const ACTIVITIES = {
  a: 'camp', b: 'cabin', c: 'ramp', d: 'boat', e: 'paddle', f: 'marina', g: 'beach', h: 'swimming', i: 'fish', j: 'trail', k: 'bike', l: 'mtb', m: 'horse', n: 'ohv',
  o: 'climb', p: 'ski', q: 'dhski', r: 'snowmo', s: 'picnic', t: 'play', u: 'disc', v: 'nature', w: 'view', x: 'birds', y: 'stars', z: 'archery', A: 'dog', B: 'wc', C: 'shower', D: 'water',
};
const unpack = d => d.rows.map(([name, t, lat, lon, size, by, county, access, does]) => ({
  name, t, at: lat || lon ? [lat, lon] : null, about: size, by: d.by[by] || '', county: d.counties[county] || '', access: ACCESS[access],
  has: does ? [...does].map(k => ACTIVITIES[k]) : null,
}));
const placesOf = (() => {
  const made = {};
  return code => {
    if (made[code]) return made[code];
    const d = window.DETAILS && DETAILS[code];
    if (!d) return {};
    const out = made[code] = {};
    unpack(d).forEach(p => (out[p.name] = p));
    Object.entries(d.places || {}).forEach(([name, p]) => (out[name] = { name, ...p })); // fuller records, where a state publishes them
    return out;
  };
})();
// City and county parks: many share a name, so their links include the county
const localsOf = (() => {
  const made = {};
  return code => {
    if (made[code]) return made[code];
    const d = window.LOCAL && LOCAL[code];
    if (!d) return [];
    return (made[code] = unpack(d).map(p => ({ ...p, slug: slugOf(`${p.name} ${p.county}`) })));
  };
})();
const recordUrl = (p, code) => (p.slug ? `place.html?state=${code}&place=${p.slug}&in=local` : placeUrl(p.name, code));
const detailOf = (name, code) => placesOf(code)[name] || null;
const acres = n => (n < 1 ? 'Less than 1 acre' : `${Math.round(n).toLocaleString()} ${Math.round(n) === 1 ? 'acre' : 'acres'}`);
const totalAcres = d => (d.land || 0) + (d.water || 0) || d.about || 0;
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f\u02bb’']/g, '').toLowerCase();

/* How well a name fits what someone typed: 0 is no match, 4 is best.
   Spaces and dashes don't matter ("camel back" finds Camelback), words can be in any order,
   and a state can go before or after the name ("camelback arizona", "camelback az"). */
const inOrder = new Intl.Collator();
const tightNames = new Map();
const tighten = key => {
  let t = tightNames.get(key);
  if (t === undefined) tightNames.set(key, t = key.replace(/[^a-z0-9]+/g, ''));
  return t;
};
function finder(typed) {
  const test = q => {
    const tight = q.replace(/[^a-z0-9]+/g, ''), words = q.split(/[^a-z0-9]+/).filter(Boolean);
    return key => {
      if (key.startsWith(q)) return 4;
      const t = tight.length > 3 ? tighten(key) : '';
      if (t && t.startsWith(tight)) return 4;
      if (key.includes(q)) return 3;
      if (t && t.includes(tight)) return 2;
      return words.length > 1 && words.every(w => key.includes(w)) && words.every(w => ` ${key.replace(/[^a-z0-9]+/g, ' ')}`.includes(` ${w}`)) ? 1 : 0;
    };
  };
  const q = fold(typed.trim()).replace(/\s+/g, ' ');
  if (!q) return () => 0;
  const whole = test(q), inState = {};
  if (CODES.some(code => fold(STATES[code].name) === q)) return whole;
  for (const code of CODES) {
    for (const name of [fold(STATES[code].name), code.toLowerCase()]) {
      const rest = q.endsWith(` ${name}`) ? q.slice(0, -name.length) : q.startsWith(`${name} `) && name.length > 2 ? q.slice(name.length) : '';
      const left = rest.trim().replace(/[\s,]+(in)?$/, '');
      if (left.length > 1) inState[code] = test(left);
    }
  }
  // Names that hold every word typed come before ones that only match once the state is set aside
  return (key, code) => whole(key) || (inState[code] ? inState[code](key) / 10 : 0);
}

/* ===== Gentle movement: things below the screen fade up as you scroll to them =====
   Anything already on screen is left alone, and nothing moves if the visitor has asked for less motion. */
const fadeUp = (() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const seen = new IntersectionObserver(entries => {
    let step = 0;
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      seen.unobserve(target);
      const wait = Math.min(step++, 5) * 90;
      target.style.transitionDelay = `${wait}ms`;
      target.classList.add('is-in');
      // Clean up afterwards so hover effects work as usual
      setTimeout(() => { target.classList.remove('fade-up', 'is-in'); target.style.transitionDelay = ''; }, wait + 900);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  return els => [...els].forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('fade-up');
    seen.observe(el);
  });
})();

/* ===== Load ahead: pointing at a state gets its page ready before the click =====
   Fetches the banner photo, and in browsers that support it (Chrome, Edge) builds the whole page
   in the background. Skipped when the visitor has asked their browser to save data. */
const loadAhead = (() => {
  const saving = navigator.connection && navigator.connection.saveData;
  const done = new Set();
  let rules = null, timer = null;
  function now(code) {
    clearTimeout(timer);
    if (saving || !STATES[code]) return;
    if (rules && rules.dataset.code === code) return;
    if (!done.has(code)) {
      done.add(code);
      const photo = typeof PHOTOS !== 'undefined' && PHOTOS[code];
      if (photo) [stateThumb(photo.file), photo.file].forEach(src => { new Image().src = src; });
    }
    if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
      if (rules) rules.remove();
      rules = document.createElement('script');
      rules.type = 'speculationrules';
      rules.dataset.code = code;
      rules.textContent = JSON.stringify({ prerender: [{ urls: [stateUrl(code)], eagerness: 'immediate' }] });
      document.head.append(rules);
    }
  }
  // A short pause first, so sweeping across the map doesn't load every state on the way
  const soon = code => { clearTimeout(timer); timer = setTimeout(now, 120, code); };
  const codeOf = e => {
    const a = e.target.closest && e.target.closest('a[href*="state.html?code="]');
    return a && new URL(a.href).searchParams.get('code');
  };
  document.addEventListener('mouseover', e => { const c = codeOf(e); if (c) soon(c); });
  document.addEventListener('pointerdown', e => { const c = codeOf(e); if (c) now(c); });
  return { now, soon };
})();

/* ===== Home: the menu is clear over the opening photo and solid after scrolling ===== */
(function setupHero() {
  const nav = document.querySelector('.has-hero > nav');
  if (!nav) return;
  const update = () => nav.classList.toggle('is-solid', window.scrollY > 40);
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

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
  const known = detailOf(name, code);
  if (known && known.by) return known.by;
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
    case 'sp': case 'sf': case 'snp': return (AGENCIES[code] || {}).parks || '';
    case 'wma': case 'hunt': case 'fish': return (AGENCIES[code] || {}).wildlife || '';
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
      for (const type of Object.keys(LANDS)) {
        (LANDS[type][code] || []).forEach(n => { if (!STATE_TYPES.has(type) || SHARED_STATE_PLACES.has(n)) add(n, code); });
      }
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
    for (const type of Object.keys(LANDS)) {
      if (type === 'fish' || type === 'hunt') continue; // useful to look up, dull as a surprise
      (LANDS[type][code] || []).forEach(name => out.push({ name, type, code }));
    }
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
  {
    const more = document.createElement('a');
    more.href = placeUrl(name, code);
    more.textContent = 'See everything about this place';
    links.append(more);
  }
  links.append(m, w);
  wrap.append(links);
  return wrap;
}

// Larger photo with its credit, shown in the popup when a "Places to start" card is clicked
function placePhoto(name, photo) {
  const fig = document.createElement('figure');
  fig.className = 'place-photo';
  const img = document.createElement('img');
  img.src = photo.file;
  img.alt = photo.shows || name;
  const cap = document.createElement('figcaption');
  const link = (href, text) => {
    const a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = text;
    return a;
  };
  if (photo.shows) cap.append(`${photo.shows}. `);
  cap.append('Photo: ', link(photo.source, photo.by), ', ',
    photo.licenseUrl ? link(photo.licenseUrl, photo.license) : photo.license,
    photo.cropped ? ', cropped' : '');
  fig.append(img, cap);
  return fig;
}

/* ===== Search ===== */
(function setupSearch() {
  const input = document.querySelector('.search input');
  const list = document.querySelector('.search-results');
  if (!input || !list) return;

  // States straight away; the names of every place load the first time someone uses the box
  const entries = CODES.map(code => ({ label: STATES[code].name, sub: 'State', code, rank: 0, key: fold(STATES[code].name) }));
  entries.push({ label: '14er checklist', sub: 'Colorado, California, Washington, and Alaska', code: 'CO', rank: 0, key: '14ers 14er checklist fourteeners', url: '14ers.html' });
  const RANKS = { np: 1, monument: 2, nps: 2, sp: 2, forest: 2, refuge: 2, nra: 2, seashore: 2, acec: 5, fish: 5, wsa: 4, fedother: 4, sother: 4 };
  let loading = false, trailsIn = false; // trailsIn: the trail names have arrived, or can't
  // A file that doesn't arrive is asked for once more before giving up
  function fetchNames(path, then, failed = then, again = true) {
    const s = document.createElement('script');
    s.src = `js/data/${path}${new URL(document.querySelector('script[src*="js/app.js"]').src).search}`;
    s.onload = then;
    s.onerror = () => { s.remove(); if (again) setTimeout(() => fetchNames(path, then, failed, false), 400); else failed(); };
    document.head.append(s);
  }
  function loadNames() {
    if (loading) return;
    loading = true;
    fetchNames('search.js', () => {
      for (const [code, types] of Object.entries(SEARCH_NAMES)) {
        for (const [type, names] of Object.entries(types)) {
          names.forEach(label => entries.push({ label, sub: `${TYPE_LABELS[type]} in ${STATES[code].name}`, code, type, rank: RANKS[type] || 3, key: fold(label) }));
        }
      }
      loading = 'done';
      if (input.value.trim()) search();
    }, () => { loading = false; });
    if (trailsIn) return;
    // Trails, for the states that have them. Full hikes come first, and stand in for the trail pages they replaced
    const addTrails = () => {
      if (trailsIn) return;
      trailsIn = true;
      const replaced = new Set();
      for (const [code, hikes] of Object.entries(window.FULL_HIKE_NAMES || {})) {
        hikes.forEach(([label, slug, county, same]) => {
          same.forEach(s => replaced.add(`trail.html?state=${code}&trail=${s}`));
          entries.push({ label, code, rank: 3, key: fold(label), sub: `Full hike in ${county}, ${STATES[code].name}`, url: `trail.html?state=${code}&trail=${slug}` });
        });
      }
      for (const [code, d] of [...Object.entries(window.TRAIL_NAMES || {}), ...Object.entries(window.OSM_TRAIL_NAMES || {})]) {
        d.rows.forEach(([label, c, nth]) => {
          const url = `trail.html?state=${code}&trail=${slugOf(`${label} ${d.counties[c] || ''}`)}${nth > 1 ? `-${nth}` : ''}`;
          if (!replaced.has(url)) entries.push({ label, code, rank: 4, key: fold(label), sub: `Trail in ${d.counties[c] ? `${d.counties[c]}, ` : ''}${STATES[code].name}`, url });
        });
      }
      if (input.value.trim()) search();
    };
    fetchNames('trails/osm/names.js', () => fetchNames('full-hikes/names.js', () => fetchNames('trails/names.js', addTrails)));
  }
  input.addEventListener('focus', loadNames);

  const resultUrl = m => (m.url ? m.url : m.type ? placeUrl(m.label, m.code) : stateUrl(m.code));
  let all = [];       // every match, best first
  let matches = [];   // what's on screen (and arrow-key navigable)
  let showAll = false;
  let active = -1;
  const PREVIEW = 8;
  const MOST = 300; // more than anyone will read, and keeps the list quick

  function option(m, i) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = resultUrl(m);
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
      list.innerHTML = `<li class="search-empty">${loading === 'done' && trailsIn ? 'No matches. City and county parks are in each state’s list.' : 'Searching…'}</li>`;
    }
    if (showAll) {
      // Grouped by state, states in alphabetical order
      matches = all.slice(0, MOST).sort((a, b) => STATES[a.code].name.localeCompare(STATES[b.code].name) || a.rank - b.rank || a.label.localeCompare(b.label));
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
        more.textContent = all.length > MOST ? `Show the first ${MOST} of ${all.length.toLocaleString()} results, by state` : `Show all ${all.length} results, by state`;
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

  function search() {
    const q = input.value.trim(), fit = finder(q);
    active = -1;
    showAll = false;
    all = q
      ? entries
          .map(e => [e, fit(e.key, e.code)])
          .filter(([, n]) => n)
          .sort(([a, m], [b, n]) => (n - m) || (a.rank - b.rank) || inOrder.compare(a.label, b.label))
          .map(([e]) => e)
      : [];
    render();
  }
  input.addEventListener('input', () => { loadNames(); search(); });

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && matches.length) { active = (active + 1) % matches.length; render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && matches.length) { active = (active - 1 + matches.length) % matches.length; render(); e.preventDefault(); }
    else if (e.key === 'Enter' && matches.length) { { const m = matches[Math.max(active, 0)]; window.location.href = resultUrl(m); } e.preventDefault(); }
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
  if (toggle && menu && !menu.classList.contains('searching') && getComputedStyle(toggle).display !== 'none') { document.querySelector('.tab-bar button').click(); return; }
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

  function show(path) {
    if (current !== path) {
      current = path;
      const copy = document.createElementNS(ns, 'path');
      copy.setAttribute('d', path.getAttribute('d'));
      copy.setAttribute('class', 'map-hover');
      layer.replaceChildren(copy);
      tip.innerHTML = '';
      const shot = typeof PHOTOS !== 'undefined' && PHOTOS[path.id];
      if (shot) {
        const img = document.createElement('img');
        img.src = stateThumb(shot.file);
        img.alt = '';
        if (shot.focus) img.style.objectPosition = shot.focus;
        tip.append(img);
      }
      const strong = document.createElement('strong');
      strong.textContent = STATES[path.id].name;
      const n = Number(path.dataset.count || 0);
      const count = document.createElement('span');
      count.textContent = `${n.toLocaleString()} ${window.MAP_LABEL || 'federal places'}`;
      tip.append(strong, count);
      tip.hidden = false;
      placeTip(path);
      loadAhead.soon(path.id);
    }
  }
  function hide() {
    current = null;
    layer.replaceChildren();
    tip.hidden = true;
  }
  // The card sits beside the state so it never covers it: on the right, or on the left near the edge
  function placeTip(path) {
    const r = wrap.getBoundingClientRect(), b = path.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 14;
    let left = b.right - r.left + gap;
    if (left + tw > r.width) left = b.left - r.left - tw - gap;
    const top = b.top - r.top + b.height / 2 - th / 2;
    tip.style.left = `${Math.max(0, Math.min(left, r.width - tw))}px`;
    tip.style.top = `${Math.max(0, Math.min(top, r.height - th))}px`;
  }

  // Clicking a state zooms the map into it, then opens its page
  const fullView = map.getAttribute('viewBox');
  let leaving = false;
  function openState(path) {
    const go = () => (window.location.href = stateUrl(path.id));
    loadAhead.now(path.id);
    if (leaving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { go(); return; }
    leaving = true;
    const from = fullView.split(' ').map(Number);
    const b = path.getBBox();
    const w = Math.max(b.width * 1.5, (b.height * 1.5 * from[2]) / from[3], 60);
    const h = (w * from[3]) / from[2];
    const to = [b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h];
    hide();
    path.classList.add('is-chosen');
    wrap.classList.add('is-zooming');
    const ms = 450, start = performance.now();
    const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    (function frame(now) {
      if (!leaving) return;
      const k = ease(Math.min(1, Math.max(0, (now - start) / ms)));
      map.setAttribute('viewBox', from.map((v, i) => v + (to[i] - v) * k).join(' '));
      if (k < 1) requestAnimationFrame(frame);
    })(start);
    setTimeout(go, ms);
  }
  // Coming back with the Back button: show the whole map again
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    leaving = false;
    map.setAttribute('viewBox', fullView);
    wrap.classList.remove('is-zooming');
    map.querySelectorAll('.is-chosen').forEach(p => p.classList.remove('is-chosen'));
  });

  // One set of listeners on the whole map
  map.addEventListener('mousemove', e => {
    if (leaving) return;
    const p = e.target.closest('path');
    if (p && STATES[p.id]) show(p); else if (current) hide();
  });
  map.addEventListener('mouseleave', hide);

  map.querySelectorAll('path').forEach(path => {
    const code = path.id;
    if (!STATES[code]) return;
    path.setAttribute('tabindex', '0');
    path.setAttribute('role', 'link');
    path.addEventListener('focus', () => show(path));
    path.addEventListener('blur', hide);
    path.addEventListener('pointerdown', () => loadAhead.now(code));
    path.addEventListener('click', () => openState(path));
    path.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openState(path); }
    });
  });

  // Photo grid of states: easier on phones, where RI, DE, and DC are tiny tap targets.
  const index = document.getElementById('state-index-list');
  if (index) {
    CODES.forEach(code => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = stateUrl(code);
      const name = document.createElement('span');
      name.textContent = STATES[code].name;
      const photo = typeof PHOTOS !== 'undefined' && PHOTOS[code];
      if (photo) {
        const img = document.createElement('img');
        Object.assign(img, { loading: 'lazy', decoding: 'async', alt: '', width: 480, height: 360, src: stateThumb(photo.file) });
        if (photo.focus) img.style.objectPosition = photo.focus;
        a.append(img);
      }
      a.append(name);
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

/* ===== Phones: the tab bar along the bottom ===== */
(function setupTabBar() {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('nav-menu');
  const input = document.querySelector('.search input');
  const places = document.querySelector('.nav-links a[href$="index.html"]');
  const trails = document.querySelector('.nav-links a[href$="trails.html"]');
  const hikes = document.querySelector('.nav-links a[href$="hikes.html"]');
  if (!toggle || !menu || !input || !places || !trails || !hikes) return;
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const tab = (tag, label, d, props) => {
    const t = Object.assign(document.createElement(tag), { className: 'tab', innerHTML: icon(d) }, props);
    t.append(Object.assign(document.createElement('span'), { textContent: label }));
    return t;
  };
  const near = tab('a', 'Near me', '<path d="M20.5 3.5 13.6 20.5l-2.9-7.2-7.2-2.9z"/>', { href: `${trails.getAttribute('href')}?near=me` });
  const search = tab('button', 'Search', '<circle cx="10.5" cy="10.5" r="6.3"/><path d="m15.2 15.2 5.3 5.3"/>', { type: 'button' });
  const tabs = [
    tab('a', 'Places', '<path d="M12 21s-6.8-6.1-6.8-11.2a6.8 6.8 0 0 1 13.6 0C18.8 14.9 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>', { href: places.getAttribute('href') }),
    tab('a', 'Trails', '<path d="M2.5 19.5 9 7.5l4 7 2.3-3.6 6.2 8.6z"/>', { href: trails.getAttribute('href') }),
    near,
    tab('a', 'My hikes', '<path d="M6.5 3.5h11v17L12 16.2l-5.5 4.3z"/>', { href: hikes.getAttribute('href') }),
    search,
  ];
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const at = /^trails?$/.test(page) ? 1 : /^(hikes|14ers)$/.test(page) ? 3 : /^(index|state|place)?$/.test(page) ? 0 : -1;
  if (at >= 0) tabs[at].setAttribute('aria-current', document.querySelector('.nav-links [aria-current]') ? 'page' : 'true');
  const bar = Object.assign(document.createElement('div'), { className: 'tab-bar' });
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Quick links');
  bar.append(...tabs);
  document.body.append(bar);

  // On the trail pages Near me works right where you are
  near.addEventListener('click', e => {
    const button = document.querySelector('#trail-map-page:not([hidden]) #near-me, #trail-home:not([hidden]) #home-near');
    if (!button) return;
    e.preventDefault();
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    button.click();
  });
  // Search opens under the top bar with only the search box showing
  const searching = on => { menu.classList.toggle('searching', on); search.setAttribute('aria-expanded', String(on)); };
  searching(false);
  search.addEventListener('click', () => {
    if (menu.classList.contains('searching')) { toggle.click(); return; }
    if (!menu.classList.contains('open')) toggle.click();
    searching(true);
    input.focus();
  });
  toggle.addEventListener('click', () => { if (!menu.classList.contains('open')) searching(false); });
})();

/* ===== Kinds of public land, in the order the state page lists them ===== */
const CATEGORIES = [
  { key: 'start', group: 'start', title: 'Places to start',
    desc: 'A short list to get you started, across every kind of public land here.' },
  { key: 'np', group: 'federal', title: 'National parks', complete: true,
    desc: 'Managed by the National Park Service and protected for their scenery, history, and recreation.' },
  { key: 'forest', group: 'federal', title: 'National forests', complete: true,
    desc: 'Managed by the U.S. Forest Service for recreation, timber, grazing, and conservation. Camping is often free and dispersed.' },
  { key: 'grass', group: 'federal', title: 'National grasslands', optional: true,
    desc: 'Prairie managed by the U.S. Forest Service, open for hiking, hunting, and camping much like a national forest.' },
  { key: 'refuge', group: 'federal', title: 'National wildlife refuges', complete: true,
    desc: 'Managed by the U.S. Fish and Wildlife Service for wildlife habitat. Many have trails and auto tours; some are closed to the public.' },
  { key: 'monument', group: 'federal', title: 'National monuments', complete: true,
    desc: 'Protected for natural, cultural, or historic significance and managed by the NPS, BLM, Forest Service, and others.' },
  { key: 'nps', group: 'federal', title: 'More National Park Service sites', optional: true,
    desc: 'Historic sites, battlefields, preserves, parkways, and memorials looked after by the National Park Service.' },
  { key: 'wild', group: 'federal', title: 'Wilderness areas', complete: true,
    desc: 'Designated under the Wilderness Act. No roads, no motorized travel, no bikes. Usually inside a park, forest, refuge, or BLM land.' },
  { key: 'wsa', group: 'federal', title: 'Wilderness study areas', optional: true,
    desc: 'Wild land kept in its natural state while Congress decides whether to make it wilderness.' },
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
  { key: 'blmland', group: 'federal', title: 'Open BLM land', optional: true,
    desc: 'Everyday Bureau of Land Management land, listed by the field office that runs it. Mostly open for hiking, camping, and hunting.' },
  { key: 'acec', group: 'federal', title: 'BLM areas of critical concern', optional: true,
    desc: 'Places where the BLM gives extra protection to wildlife, plants, scenery, or history. Listed as ACEC, for Area of Critical Environmental Concern.' },
  { key: 'corps', group: 'federal', title: 'Army Corps lakes and land', optional: true,
    desc: 'Lakes, dams, and recreation areas run by the U.S. Army Corps of Engineers, often with campgrounds and boat ramps.' },
  { key: 'fedother', group: 'federal', title: 'Other federal land', optional: true,
    desc: 'Scenic and botanical areas, waterfowl production areas, reservoirs, and other land run by federal agencies.' },
  { key: 'sp', group: 'state', title: 'State parks', agency: 'parks',
    desc: 'Run by the state for recreation and conservation.' },
  { key: 'srec', group: 'state', title: 'State recreation and historic areas', agency: 'parks', optional: true,
    desc: 'State recreation areas, beaches, trails, boat launches, and historic sites.' },
  { key: 'snp', group: 'state', title: 'State nature preserves', agency: 'parks', optional: true,
    desc: 'Set aside to protect rare plants, animals, and landforms. Stay on the trails; some need a permit or are closed to visitors.' },
  { key: 'sf', group: 'state', title: 'State forests', agency: 'parks',
    desc: 'Managed like national forests, but by the state.' },
  { key: 'wma', group: 'state', title: 'State wildlife areas', agency: 'wildlife',
    desc: 'Managed for wildlife habitat, and often open to hunting, fishing, and birding.' },
  { key: 'hunt', group: 'state', title: 'Public hunting areas', agency: 'wildlife', optional: true,
    desc: 'Land open to the public for hunting. Check the current season and rules, and carry your license.' },
  { key: 'fish', group: 'state', title: 'Public fishing areas', agency: 'wildlife', optional: true,
    desc: 'Lakes, streams, and landings kept open for public fishing. Some are run by a city or a park district with its own rules.' },
  { key: 'swild', group: 'state', title: 'State wilderness', agency: 'parks', optional: true,
    desc: 'Land a state protects as wilderness, separate from the federal system.' },
  { key: 'sother', group: 'state', title: 'Other state land', optional: true,
    desc: 'State-run places that don’t fit the lists above. Check what’s allowed before you go.' },
  { key: 'trust', group: 'state', title: 'State trust land', optional: true,
    desc: 'Scattered land a state holds to earn money for schools. Many states ask for a permit before you hike, camp, or hunt on it.' },
  { key: 'local', group: 'local', title: 'City and county parks', optional: true,
    desc: 'Parks and open space run by cities, counties, and park districts, an acre or larger.' },
];

/* ===== Place records: rows, distances, and the place page ===== */
function milesBetween([a, b], [c, d]) {
  const r = Math.PI / 180;
  const h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 7918 * Math.asin(Math.sqrt(h));
}
const milesText = m => (m < 1 ? 'Under 1 mile' : `${Math.round(m).toLocaleString()} ${Math.round(m) === 1 ? 'mile' : 'miles'}`);

// One line in a list, linking to the place's own page
function placeRow(p, code, { away, showType, note, thumb } = {}) {
  const a = document.createElement('a');
  a.className = 'place-row';
  a.href = recordUrl(p, code);
  if (thumb) {
    a.append(Object.assign(document.createElement('img'), { className: 'place-thumb', alt: '', loading: 'lazy', width: 96, height: 64, src: thumb }));
  }
  const text = document.createElement('span');
  text.className = 'place-text';
  const size = totalAcres(p);
  const facts = [showType && TYPE_LABELS[p.t], countyOf(p), size && acres(size), away != null && `${milesText(away)} away`];
  [['place-name', p.name], ['place-note', note], ['place-facts-line', facts.filter(Boolean).join(' · ')]].forEach(([cls, value]) => {
    if (!value) return;
    const el = document.createElement('span');
    el.className = cls;
    el.textContent = value;
    text.append(el);
  });
  const chev = document.createElement('span');
  chev.className = 'chev';
  chev.setAttribute('aria-hidden', 'true');
  a.append(text, chev);
  return a;
}
// Big places cross several counties, so only smaller ones name theirs
const countyOf = p => (p.county && totalAcres(p) < 15000 ? p.county : '');

// What each place has, in the order it is shown
const FEATURES = [
  ['Staying over', { camp: 'Camping', cabin: 'Cabins or lodge' }],
  ['On the water', { ramp: 'Boat ramp', boat: 'Boating', paddle: 'Paddling or small boat launch', marina: 'Marina', dock: 'Boat dock', beach: 'Beach', swimming: 'Swimming', swim: 'Boat swim area', fish: 'Fishing' }],
  ['On the trail', { trail: 'Trails', bike: 'Biking', mtb: 'Mountain biking', horse: 'Horse riding', climb: 'Climbing', ohv: 'Off-road vehicles' }],
  ['In the snow', { ski: 'Cross-country skiing or snowshoeing', dhski: 'Downhill skiing', snowmo: 'Snowmobiling' }],
  ['While you’re there', { picnic: 'Picnic areas', play: 'Playground', disc: 'Disc golf', nature: 'Nature or visitor center', view: 'Scenic overlook', birds: 'Wildlife watching', stars: 'Stargazing', archery: 'Archery range', dog: 'Dog park' }],
  ['Handy to know', { wc: 'Restrooms', shower: 'Showers', water: 'Drinking water' }],
];

(function setupPlacePage() {
  const page = document.getElementById('place-page');
  if (!page) return;
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const code = (q.get('state') || '').toUpperCase();
  const places = Object.values(placesOf(code));
  const locals = localsOf(code);
  const d = q.get('in') === 'local' ? locals.find(p => p.slug === q.get('place')) : places.find(p => slugOf(p.name) === q.get('place'));
  if (!d) {
    document.title = 'Place not found | Teton';
    $('place-name').textContent = 'Place not found';
    $('place-summary').innerHTML = 'That link doesn’t match a place. Try the search box, or <a href="index.html">pick a state on the home page</a>.';
    $('place-body').hidden = true;
    $('place-crumbs').hidden = true;
    return;
  }
  const { name } = d;
  const state = STATES[code].name;
  const group = CATEGORIES.find(c => c.key === d.t);
  const county = countyOf(d);
  document.title = `${name}, ${state} | Teton`;
  $('place-name').textContent = name;
  $('place-state').textContent = `← ${group ? `${group.title} in ` : ''}${state}`;
  $('place-state').href = `${stateUrl(code)}#${d.t}`;
  $('place-kind').textContent = `${TYPE_LABELS[d.t]} · ${county ? `${county}, ` : ''}${state}`;

  // A plain summary: our own note if there is one, then the facts
  const has = new Set(SHOW_ACTIVITIES && d.has || []);
  const others = (PLACE_STATES[name] || []).filter(c => c !== code && !STATE_TYPES.has(d.t) || SHARED_STATE_PLACES.has(name) && c !== code);
  const size = d.land && d.water ? `${acres(d.land)} of land and ${acres(d.water)} of water`
    : d.land ? acres(d.land) : d.about ? `About ${acres(d.about).toLowerCase()}` : d.water ? `${acres(d.water)} of water` : '';
  const where = county && !others.length ? `${county}, ${state}` : state;
  const offers = [['camp', 'camping'], ['cabin', 'cabins or a lodge'], ['ramp', 'a boat ramp'], ['beach', 'a beach'], ['trail', 'trails'], ['mtb', 'mountain biking'], ['climb', 'climbing'], ['horse', 'horse riding']]
    .filter(([k]) => has.has(k)).map(x => x[1]);
  const listed = offers.length > 1 ? `${offers.slice(0, -1).join(', ')} and ${offers[offers.length - 1]}` : offers[0];
  const note = ((typeof NOTES !== 'undefined' && NOTES[code]) || {})[name];
  $('place-summary').textContent = [
    note,
    size ? `${size} in ${where}.` : note ? '' : `In ${where}.`,
    listed ? `You’ll find ${listed}.` : '',
  ].filter(Boolean).join(' ');

  const link = (href, text, cls) => Object.assign(document.createElement('a'), { href, textContent: text, className: cls || '', target: '_blank', rel: 'noopener' });
  // Named places are found by name; a bare map point is only used when the name is too common to search
  const directions = d.addr ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${name}, ${d.addr}`)}`
    : d.at ? `https://www.google.com/maps/dir/?api=1&destination=${d.at.join(',')}` : mapsUrl(name, code);
  $('place-actions').append(
    link(directions, d.addr || d.at ? 'Get directions' : 'Open in Google Maps', 'tile-btn'),
    link(webUrl(name, code), 'Find the official page', 'tile-btn'));
  ParkAlerts.show($('park-alerts'), { state: code, slugs: [slugOf(name)] });

  const HUNT = { OPEN: 'Open to hunting', RESTRICTED: 'Restricted: check where and when', NONE: 'Not allowed' };
  const OPEN = { OPEN: 'Open to the public', LIMITS: 'Some limits: check for permits, seasons, or closed areas' };
  const text = value => document.createTextNode(value);
  const facts = [
    ['Land', d.land && text(acres(d.land))],
    ['Water', d.water && text(acres(d.water))],
    ['Size', !d.land && d.about && text(`About ${acres(d.about).toLowerCase()}${others.length ? ` in ${state}` : ''}`)],
    ['Access', OPEN[d.access] && text(OPEN[d.access])],
    ['Hunting', d.hunt && text(HUNT[d.hunt])],
    ['Run by', (d.by || agencyFor(d.t, name, code)) && text(d.by || agencyFor(d.t, name, code))],
    ['County', county && text(county)],
    ['Address', d.addr && text(d.addr)],
    ['Nearest town', !d.addr && d.town && text(d.town)],
    ['Phone', d.phone && Object.assign(document.createElement('a'), { href: `tel:${d.phone.replace(/[^\d]/g, '').slice(0, 10)}`, textContent: d.phone })],
    ['Map point', d.at && text(d.at.join(', '))],
  ];
  facts.forEach(([label, value]) => {
    if (!value) return;
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.append(value);
    if (label === 'Hunting' && d.map) dd.append(document.createElement('br'), link(d.map, 'Hunting map (PDF) ↗'));
    row.append(dt, dd);
    $('place-facts').append(row);
  });
  if (others.length) {
    const row = document.createElement('div');
    const dt = Object.assign(document.createElement('dt'), { textContent: 'Also in' });
    const dd = document.createElement('dd');
    others.forEach((c, i) => dd.append(i ? ', ' : '', Object.assign(document.createElement('a'), { href: placeUrl(name, c), textContent: STATES[c].name })));
    row.append(dt, dd);
    $('place-facts').append(row);
  }

  // Ohio's state places come from the state's own map; everywhere else, from national records
  const rich = DETAILS[code].places && DETAILS[code].places[name];
  if (!rich) {
    $('place-features-note').textContent = 'From National Park Service, Forest Service, and U.S. Geological Survey records and OpenStreetMap. Some things may be missing, closed, or just over the boundary, so check before you go.';
    $('place-features-none').textContent = 'We don’t have activities on record for this place yet. That doesn’t mean there aren’t any, so check the official page.';
  }
  FEATURES.forEach(([title, items]) => {
    const on = Object.keys(items).filter(k => has.has(k));
    if (!on.length) return;
    const div = document.createElement('div');
    const h = document.createElement('h3');
    h.textContent = title;
    const ul = document.createElement('ul');
    on.forEach(k => ul.append(Object.assign(document.createElement('li'), { textContent: items[k] })));
    div.append(h, ul);
    $('place-features').append(div);
  });
  $('place-features-section').hidden = !SHOW_ACTIVITIES;
  $('place-features-none').hidden = has.size > 0;
  $('place-features-note').hidden = !has.size;

  // Where it is, on the state's outline: a dot, a trail or river's route, or shaded squares for scattered parcels
  const polys = DETAILS[code].outline;
  const mark = !d.slug && (DETAILS[code].marks || {})[name];
  if (polys.length) {
    const west = lon => (lon > 0 ? lon - 360 : lon); // the far Aleutians cross the date line
    const pts = polys.flat(2);
    if (d.at) pts.push([west(d.at[1]), d.at[0]]); // islands far offshore widen the map
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.cos((((y0 + y1) / 2) * Math.PI) / 180);
    const f = 300 / Math.max((x1 - x0) * k, y1 - y0);
    const pad = 16;
    const at = (lon, lat) => [((lon - x0) * k * f + pad).toFixed(1), ((y1 - lat) * f + pad).toFixed(1)];
    const path = polys.map(poly => poly.map(ring => `M${ring.map(p => at(...p).join(' ')).join('L')}Z`).join('')).join('');
    const dotAt = (cx, cy) => `<circle class="halo" cx="${cx}" cy="${cy}" r="13"/><circle cx="${cx}" cy="${cy}" r="6"/>`;
    let drawn = '';
    if (d.at) drawn = dotAt(...at(west(d.at[1]), d.at[0]));
    else if (mark && mark.l) {
      const lines = mark.l.map(l => Array.from({ length: l.length / 2 }, (_, i) => at(l[2 * i], l[2 * i + 1])));
      const mid = i => { const v = lines.flat().map(p => +p[i]); return [Math.min(...v), Math.max(...v)]; };
      const [ax, bx] = mid(0), [ay, by] = mid(1);
      // A short stretch would be lost at this size, so it gets a dot
      drawn = Math.max(bx - ax, by - ay) < 14 ? dotAt((ax + bx) / 2, (ay + by) / 2)
        : `<path class="route" d="${lines.map(l => `M${(l.length > 1 ? l : [l[0], l[0]]).map(p => p.join(' ')).join('L')}`).join('')}"/>`;
    } else if (mark && mark.c) {
      const [size, ...c] = mark.c;
      const s = (size * f).toFixed(1);
      for (let i = 0; i < c.length; i += 2) {
        const [cx, cy] = at(c[i], c[i + 1]);
        drawn += `<rect x="${cx}" y="${cy}" width="${s}" height="${s}"/>`;
      }
    }
    const marked = !drawn ? '' : d.at ? ' with this place marked' : mark.l ? ' with the route marked' : ' with the areas shaded';
    $('place-map').innerHTML = `<svg viewBox="0 0 ${((x1 - x0) * k * f + 2 * pad).toFixed(0)} ${((y1 - y0) * f + 2 * pad).toFixed(0)}" role="img" aria-label="Map of ${state}${marked}"><path d="${path}"/>${drawn}</svg>`;
    if (mark && mark.c && !d.at) $('place-map').append(Object.assign(document.createElement('p'), { className: 'panel-note', textContent: 'Scattered parcels. Shaded squares show roughly where most of the land is.' }));
  }

  const photo = d.slug ? null : photoFor(name);
  if (photo) $('place-photo').append(placePhoto(name, photo));

  $('place-nearby-section').hidden = !d.at;
  if (d.at) {
    [...places, ...locals].filter(p => p !== d && p.at)
      .map(p => [p, milesBetween(d.at, p.at)])
      .sort((a, b) => a[1] - b[1]).slice(0, 8)
      .forEach(([p, away]) => {
        const li = document.createElement('li');
        li.append(placeRow(p, code, { away, showType: true }));
        $('place-nearby').append(li);
      });
  }
  $('place-source').textContent = `Facts from the ${rich ? 'Ohio Department of Natural Resources' : 'U.S. Geological Survey’s Protected Areas Database (PAD-US 4.1)'}, checked December 2026.${d.at ? ' Big places are measured from one point, so distances are rough.' : ''} Rules, hours, and closures change, so check with whoever runs it before you go.`;
})();


/* ===== State page ===== */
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
    infoEl.innerHTML = 'That link doesn’t match a state. <a href="index.html">Pick one on the home page</a> instead.';
    content.hidden = true;
    document.getElementById('surprise').hidden = true;
    return;
  }

  document.title = `${state.name} public lands | Teton`;

  // State photo (optional; see photos.js): fills the whole banner, with the state name over it
  const photo = (typeof PHOTOS !== 'undefined' && PHOTOS[code]) || null;
  if (photo) {
    // The small copy shows straight away; the full photo fades in over it when it arrives
    const hero = document.getElementById('state-hero');
    const small = document.getElementById('hero-photo');
    const full = small.cloneNode();
    full.id = 'hero-photo-full';
    small.classList.add('is-small');
    small.after(full);
    [small, full].forEach(el => { if (photo.focus) el.style.backgroundPosition = photo.focus; });
    small.style.backgroundImage = `url("${stateThumb(photo.file)}")`;
    hero.classList.add('has-photo');
    const img = new Image();
    img.onload = () => {
      full.style.backgroundImage = `url("${photo.file}")`;
      hero.classList.add('is-sharp');
    };
    img.src = photo.file;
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
  }
  nameEl.textContent = state.name;
  infoEl.textContent = state.info;

  const i = CODES.indexOf(code);
  const prev = CODES[(i - 1 + CODES.length) % CODES.length];
  const next = CODES[(i + 1) % CODES.length];
  Object.assign(document.getElementById('prev-state'), { href: stateUrl(prev), textContent: `← ${STATES[prev].name}` });
  Object.assign(document.getElementById('next-state'), { href: stateUrl(next), textContent: `${STATES[next].name} →` });

  const agencies = AGENCIES[code] || {};
  // Category title for use after "has no": lowercase, but keep BLM in capitals
  const inSentence = s => s.toLowerCase().replace('blm', 'BLM').replace('seashores and', 'seashores or');

  // "Places to start" rotates: the first visit shows the hand-picked places, and each later visit
  // shows the next few from the same state's best-known places that have photos.
  const SHOWN = 5;
  const startPool = (() => {
    const picked = state.places.filter(([n]) => photoFor(n));
    const have = new Set(picked.map(([n]) => n));
    const pictures = new Set(picked.map(([n]) => photoFor(n).source));
    // Everything else with a photo, taking one of each kind in turn so every set is a mix
    const kinds = [state.parks.map(p => [`${p} National Park`, 'np']),
      ...['monument', 'forest', 'nra', 'seashore', 'trail', 'blm', 'river', 'wild', 'refuge', 'sp']
        .map(t => ((LANDS[t] || {})[code] || []).map(n => [n, t]))]
      .map(list => list.filter(([n]) => photoFor(n) && !photoFor(n).listOnly));
    const more = [];
    for (let i = 0; kinds.some(k => i < k.length); i++) {
      kinds.forEach(k => {
        if (!k[i] || have.has(k[i][0])) return;
        have.add(k[i][0]);
        // Two places can share one picture; only show it once
        const { source } = photoFor(k[i][0]);
        if (pictures.has(source)) return;
        pictures.add(source);
        more.push(k[i]);
      });
    }
    const pool = [...picked, ...more].slice(0, SHOWN * 3); // up to three sets
    if (pool.length < SHOWN) pool.push(...state.places.filter(([n]) => !have.has(n)));
    return pool;
  })();
  const rotates = startPool.length > SHOWN;
  const turnKey = `teton-start-${code}`;
  let turn = 0;
  try { turn = Number(localStorage.getItem(turnKey)) || 0; } catch (e) { /* storage unavailable */ }
  function saveTurn() {
    try { localStorage.setItem(turnKey, (turn + 1) % startPool.length); } catch (e) { /* storage unavailable */ }
  }
  // A page built ahead of time (see loadAhead) only counts once the visitor really opens it
  if (document.prerendering) document.addEventListener('prerenderingchange', saveTurn, { once: true });
  else saveTurn();
  const startPlaces = () => (rotates
    ? Array.from({ length: SHOWN }, (_, i) => startPool[(turn * SHOWN + i) % startPool.length])
    : startPool);

  const byType = {};
  Object.values(placesOf(code)).forEach(p => (byType[p.t] = byType[p.t] || []).push(p));
  function itemsFor(cat) {
    const notes = (typeof NOTES !== 'undefined' && NOTES[code]) || {};
    if (cat.key === 'start') return startPlaces().map(([n, t]) => ({ name: n, type: t, kind: TYPE_LABELS[t] || '', note: notes[n] }));
    const list = cat.key === 'local' ? localsOf(code) : byType[cat.key] || [];
    return [...list].sort((a, b) => a.name.localeCompare(b.name)).map(d => ({ name: d.name, d, note: d.slug ? '' : notes[d.name] }));
  }

  const counts = {};
  CATEGORIES.forEach(c => (counts[c.key] = c.key === 'start' ? startPlaces().length : c.key === 'local' ? DETAILS[code].local : (byType[c.key] || []).length));
  const federalTotal = CATEGORIES.filter(c => c.group === 'federal').reduce((n, c) => n + counts[c.key], 0);
  document.getElementById('state-total').textContent =
    // Ohio's fishing list is mostly city and park-district water, so it isn't counted as state land
    [['federal', federalTotal], ['state', CATEGORIES.filter(c => c.group === 'state' && !(code === 'OH' && c.key === 'fish')).reduce((n, c) => n + counts[c.key], 0)], ['local', counts.local]]
      .filter(([, n]) => n).map(([word, n]) => `${n.toLocaleString()} ${word}`).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' places';

  if (typeof TRAIL_STATES !== 'undefined' && Object.hasOwn(TRAIL_STATES, code)) {
    const trails = TRAIL_STATES[code];
    const a = Object.assign(document.createElement('a'), { className: 'trails-link', href: `trails.html?state=${code}` });
    const el = (tag, props) => Object.assign(document.createElement(tag), props);
    const words = el('span', { className: 'trails-link-text' });
    words.append(el('strong', { textContent: `${trails.name} trail map` }), el('span', { textContent: `${trails.count.toLocaleString()} named trails with distance, climb, and what’s near you` }));
    words.append(el('span', { className: 'tile-btn trails-link-go', textContent: 'Open the map' }));
    a.append(el('img', { src: `images/trail-maps/${code}.svg?v=9`, alt: '' }), words);
    content.before(a);
  }

  // Side menu: one line per kind of public land, grouped Federal / State.
  // On small screens it is replaced by the dropdown below (see styles.css).
  const listEl = document.getElementById('category-list');
  const groups = [['start', null], ['federal', 'Federal land'], ['state', 'State land'], ['local', 'Local land']];
  const buttons = {};
  groups.forEach(([g, label]) => {
    const section = document.createElement('div');
    section.className = 'type-group';
    if (label) {
      const h = document.createElement('h2');
      h.className = 'type-group-title';
      h.textContent = label;
      section.append(h);
    }
    const grid = document.createElement('ul');
    grid.className = 'type-list';
    const missing = [];
    CATEGORIES.filter(c => c.group === g).forEach(c => {
      if (!counts[c.key]) { if (!c.optional) missing.push(inSentence(c.title)); return; }
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'type-link';
      b.dataset.key = c.key;
      b.setAttribute('aria-controls', 'category-panel');
      const t = document.createElement('span');
      t.textContent = c.title;
      const n = document.createElement('span');
      n.className = 'type-count';
      n.textContent = counts[c.key].toLocaleString();
      b.append(t, n);
      b.addEventListener('click', () => select(c.key, true));
      li.append(b);
      grid.append(li);
      buttons[c.key] = b;
    });
    section.append(grid);
    if (missing.length) {
      const p = document.createElement('p');
      p.className = 'type-none';
      const list = missing.length > 1
        ? `${missing.slice(0, -1).join(', ')} or ${missing[missing.length - 1]}`
        : missing[0];
      p.textContent = g === 'state'
        ? `No ${list} on record for ${state.name}.`
        : `${state.name} has no ${list}.`;
      section.append(p);
    }
    listEl.append(section);
  });

  // Small screens: a dropdown that stays under the header while the list scrolls
  let barSelect = null;
  (function buildBar() {
    const bar = document.createElement('div');
    bar.className = 'type-bar';
    const label = document.createElement('span');
    label.className = 'visually-hidden';
    label.id = 'type-bar-label';
    label.textContent = 'Type of public land:';

    // Custom dropdown (the native one renders as a grey system menu on Mac)
    const dd = document.createElement('div');
    dd.className = 'dd';
    const ddBtn = document.createElement('button');
    ddBtn.type = 'button';
    ddBtn.className = 'dd-btn';
    ddBtn.setAttribute('aria-haspopup', 'listbox');
    ddBtn.setAttribute('aria-expanded', 'false');
    ddBtn.setAttribute('aria-labelledby', 'type-bar-label type-bar-current');
    const ddText = document.createElement('span');
    ddText.id = 'type-bar-current';
    const ddCaret = document.createElement('span');
    ddCaret.className = 'dd-caret';
    ddCaret.setAttribute('aria-hidden', 'true');
    ddBtn.append(ddText, ddCaret);
    const ddList = document.createElement('ul');
    ddList.className = 'dd-list';
    ddList.setAttribute('role', 'listbox');
    ddList.hidden = true;
    const opts = [];
    groups.forEach(([g, glabel]) => {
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
        n.textContent = counts[c.key].toLocaleString();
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
        ddText.textContent = c ? `${c.title} (${(counts[key] || 0).toLocaleString()})` : '';
        opts.forEach(o => o.setAttribute('aria-selected', String(o.dataset.key === key)));
      },
    };

    bar.append(label, dd);
    content.prepend(bar);

    // The menu and dropdown stick just below the site header
    const topNav = document.querySelector('body > nav');
    const place = () => document.documentElement.style.setProperty('--nav-h', `${topNav ? topNav.offsetHeight : 0}px`);
    place();
    window.addEventListener('resize', place);
  })();

  // Panel
  const title = document.getElementById('panel-title');
  const desc = document.getElementById('panel-desc');
  const note = document.getElementById('panel-note');
  const filterWrap = document.getElementById('panel-filter');
  const filterInput = document.getElementById('panel-filter-input');
  const placeList = document.getElementById('place-list');
  const empty = document.getElementById('panel-empty');
  const link = document.getElementById('panel-link');
  // Shows the next set of places to start
  const more = document.getElementById('start-more');
  more.addEventListener('click', () => {
    turn += 1;
    saveTurn();
    select('start');
    placeList.classList.remove('is-new');
    void placeList.offsetWidth; // restart the fade
    placeList.classList.add('is-new');
    const panel = document.getElementById('category-panel');
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' });
  });
  let currentItems = [];
  let showCards = false; // only the short "Places to start" list is shown as photo cards

  // "Places to start": photo cards, one large and the rest smaller
  function renderCards() {
    const photoOf = it => photoFor(it.name);
    // The large card goes to the first place whose photo is big and wide enough
    const lead = currentItems.find(it => photoOf(it) && !photoOf(it).tight) || currentItems[0];
    [lead, ...currentItems.filter(it => it !== lead)].forEach(it => {
      const photo = photoOf(it);
      const li = document.createElement('li');
      const btn = document.createElement('a');
      btn.className = 'photo-card';
      btn.href = placeUrl(it.name, code);
      const img = document.createElement('img');
      img.src = photo ? photo.file : 'images/state-banner-mountains.svg';
      img.alt = '';
      img.loading = 'lazy';
      btn.append(img);
      const text = document.createElement('span');
      text.className = 'photo-card-text';
      [['kind', it.kind && !it.name.includes(it.kind) ? it.kind : ''], ['place-name', it.name], ['place-note', it.note]].forEach(([cls, value]) => {
        if (!value) return;
        const el = document.createElement('span');
        el.className = cls;
        el.textContent = value;
        text.append(el);
      });
      btn.append(text);
      li.append(btn);
      placeList.append(li);
    });
    fadeUp(placeList.children);
  }

  // Filters and sorting, for states with full records
  const tools = document.getElementById('panel-tools');
  const count = document.getElementById('panel-count');
  const sort = document.getElementById('panel-sort');
  const chips = document.getElementById('panel-chips');
  const wanted = new Set();
  let here = null;
  // Each button, and which activities count towards it
  const TESTS = [
    ['camp', 'Camping'], ['cabin', 'Cabins'], ['trail', 'Trails'], ['bike', 'Biking', ['bike', 'mtb']], ['horse', 'Horse riding'], ['climb', 'Climbing'],
    ['fish', 'Fishing'], ['boat', 'Boating and paddling', ['ramp', 'boat', 'paddle', 'marina', 'dock']], ['swim', 'Beaches and swimming', ['beach', 'swimming', 'swim']],
    ['snow', 'Snow sports', ['ski', 'dhski', 'snowmo']], ['ohv', 'Off-roading'], ['picnic', 'Picnicking'], ['play', 'Playground'], ['dog', 'Dog park'],
    ['view', 'Overlooks'], ['wc', 'Restrooms'], ['open', 'Open to hunting'], ['public', 'Open to the public'],
  ];
  const COUNTS_AS = Object.fromEntries(TESTS.map(([k, , keys]) => [k, keys || [k]]));
  const passes = (d, k) => (k === 'open' ? d.hunt === 'OPEN' : k === 'public' ? d.access === 'OPEN' : COUNTS_AS[k].some(x => (d.has || []).includes(x)));

  function setupTools() {
    const recs = currentItems.map(it => it.d).filter(Boolean);
    tools.hidden = showCards || currentItems.length <= 12;
    wanted.clear();
    sort.value = 'name';
    chips.replaceChildren();
    if (tools.hidden || !SHOW_ACTIVITIES) return;
    TESTS.forEach(([k, label]) => {
      const n = recs.filter(d => passes(d, k)).length;
      if (!n || n === recs.length) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.append(label, Object.assign(document.createElement('span'), { className: 'chip-count', textContent: n.toLocaleString() }));
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        const on = !wanted.delete(k);
        if (on) wanted.add(k);
        b.setAttribute('aria-pressed', String(on));
        empty.hidden = true;
        renderList(filterInput.value);
      });
      chips.append(b);
    });
    // A long row of buttons would push the list off a phone screen, so the rest wait behind one more
    const extra = [...chips.children].slice(8);
    if (extra.length > 1) {
      extra.forEach(b => (b.hidden = true));
      const more = Object.assign(document.createElement('button'), { type: 'button', className: 'chip chip-more', textContent: `${extra.length} more filters` });
      more.addEventListener('click', () => { extra.forEach(b => (b.hidden = false)); more.remove(); extra[0].focus({ preventScroll: true }); });
      chips.append(more);
    }
  }

  function applyTools(items) {
    if (tools.hidden) return items;
    const rows = items.map(it => ({ ...it })).filter(it => [...wanted].every(k => passes(it.d, k)));
    if (sort.value === 'size') rows.sort((a, b) => totalAcres(b.d) - totalAcres(a.d));
    if (sort.value === 'near' && here) {
      rows.forEach(it => (it.away = it.d.at ? milesBetween(here, it.d.at) : null));
      rows.sort((a, b) => (a.away ?? 1e9) - (b.away ?? 1e9));
    }
    return rows;
  }

  sort.addEventListener('change', () => {
    const redraw = () => { empty.hidden = true; renderList(filterInput.value); };
    if (sort.value !== 'near' || here) { redraw(); return; }
    const failed = () => { sort.value = 'name'; redraw(); count.textContent = 'Couldn’t get your location, so this is still A to Z.'; };
    if (!('geolocation' in navigator)) { failed(); return; }
    count.textContent = 'Finding you…';
    navigator.geolocation.getCurrentPosition(p => { here = [p.coords.latitude, p.coords.longitude]; redraw(); }, failed, { timeout: 10000, maximumAge: 600000 });
  });

  const PAGE = 200; // long lists are drawn a page at a time
  let limit = PAGE;
  const moreRows = document.getElementById('list-more');
  moreRows.addEventListener('click', () => { const from = limit; limit += PAGE; renderList(filterInput.value, true); placeList.querySelectorAll('.place-row')[from]?.focus({ preventScroll: true }); });

  function renderList(q = '', keep = false) {
    if (!keep) limit = PAGE;
    const fq = q.trim(), fit = finder(fq);
    const shown = applyTools(fq ? currentItems.filter(it => fit(fold(it.name), code)) : currentItems);
    placeList.innerHTML = '';
    placeList.classList.toggle('two-col', shown.length > 12);
    placeList.classList.toggle('photo-cards', showCards);
    // Small photos when most of the list has one; the rest get a plain tile so names line up
    const showThumbs = !showCards && currentItems.length > 0 && !currentItems[0].d.slug && currentItems.filter(it => photoFor(it.name)).length * 2 >= currentItems.length;
    placeList.classList.toggle('has-thumbs', showThumbs);
    moreRows.hidden = true;
    if (showCards) { renderCards(); return; }
    count.textContent = tools.hidden ? '' : `${shown.length.toLocaleString()} ${shown.length === 1 ? 'place' : 'places'}${wanted.size ? ' on record' : ''}`;
    shown.slice(0, limit).forEach(it => {
      const li = document.createElement('li');
      const photo = it.d.slug ? null : photoFor(it.name);
      const thumb = showThumbs && (photo ? placeThumb(photo.file) : 'images/state-banner-mountains.svg');
      li.append(placeRow(it.d, code, { away: it.away, note: it.note, thumb }));
      placeList.append(li);
    });
    moreRows.hidden = shown.length <= limit;
    moreRows.textContent = `Show more (${(shown.length - limit).toLocaleString()} left)`;
    if (currentItems.length && !shown.length) {
      empty.hidden = false;
      empty.textContent = fq ? `Nothing matches “${q.trim()}”.` : 'Nothing here matches those filters.';
    }
  }

  let wantedKey = null; // the list being loaded, unless another is picked meanwhile
  function select(key, fromUser) {
    if (key !== 'local') wantedKey = null;
    const cat = CATEGORIES.find(c => c.key === key) || CATEGORIES[0];
    // City and county parks are a bigger file, fetched the first time they're wanted
    if (cat.key === 'local' && counts.local && !(window.LOCAL && LOCAL[code])) {
      title.textContent = cat.title;
      desc.textContent = 'Loading…';
      const file = document.createElement('script');
      file.src = `js/data/places/${code}-local.js${new URL(document.querySelector('script[src*="js/app.js"]').src).search}`;
      wantedKey = key;
      file.onload = () => { if (wantedKey === key) select(key, fromUser); };
      file.onerror = () => { desc.textContent = 'That list didn’t load. Check your connection and try again.'; file.remove(); };
      document.head.append(file);
      return;
    }
    Object.values(buttons).forEach(b => b.removeAttribute('aria-current'));
    if (buttons[cat.key]) buttons[cat.key].setAttribute('aria-current', 'true');
    if (barSelect) barSelect.value = cat.key;

    currentItems = itemsFor(cat);
    showCards = cat.key === 'start';
    more.hidden = !(showCards && rotates);
    title.textContent = cat.title;
    desc.textContent = cat.desc;

    const agency = cat.agency ? agencies[cat.agency] : '';
    const rich = code === 'OH' && cat.group === 'state';
    note.textContent = cat.key === 'start' ? ''
      : cat.complete ? `Complete list for ${state.name}, including places shared with neighboring states.`
        : `Every one on record with the ${rich ? 'Ohio Department of Natural Resources' : 'U.S. Geological Survey'}, checked December 2026.${agency ? ` Run mostly by ${agency}.` : ''}`;
    note.hidden = !note.textContent;

    empty.hidden = currentItems.length > 0;
    empty.textContent = currentItems.length ? '' :
      cat.complete ? `${state.name} has no ${inSentence(cat.title)}.`
                   : 'None on record.';

    setupTools();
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
      // Only move the page if the top of the list has scrolled out of view
      const panel = document.getElementById('category-panel');
      const navH = document.querySelector('body > nav').offsetHeight;
      if (panel.getBoundingClientRect().top < navH) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  filterInput.addEventListener('input', () => { empty.hidden = true; renderList(filterInput.value); });
  window.addEventListener('hashchange', () => select(location.hash.slice(1) || 'start'));
  select(location.hash.slice(1) || 'start');
})();

/* ===== Shaded map ===== */
const MAP_METRICS = {
  all:    { label: 'federal places', count: c => PLACE_COUNTS[c].all },
  np:     { label: 'national parks', count: c => STATES[c].parks.length },
  wild:   { label: 'wilderness areas', count: c => PLACE_COUNTS[c].wild },
  forest: { label: 'national forests', count: c => PLACE_COUNTS[c].forest },
  refuge: { label: 'wildlife refuges', count: c => PLACE_COUNTS[c].refuge },
};
// From none to most; the colors are in styles.css, where dark mode has its own set
const SHADES = [0, 1, 2, 3, 4].map(n => `var(--shade-${n})`);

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

/* ===== States with 14ers link to the checklist ===== */
(function linkPeaks() {
  const link = document.getElementById('peaks-link'), code = (new URLSearchParams(location.search).get('code') || '').toUpperCase();
  if (!link || !document.getElementById('state-name') || !['CO', 'CA', 'WA', 'AK'].includes(code)) return;
  link.href = `14ers.html?state=${code}`;
  link.hidden = false;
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

/* ===== Which state a spot is in, for pages that load state-shapes.js ===== */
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
  // The outlines leave out California's Channel Islands, Catalina included; nothing else is out there
  if (lat > 32.75 && lat < 34.1 && lon > -120.55 && lon < -118.25) return 'CA';
  // On a beach, pier, or small island just off an outline: the closest state within 6 miles
  const across = Math.cos(lat * Math.PI / 180);
  let best = 6, near = null;
  for (const [code, polys] of Object.entries(STATE_SHAPES)) {
    for (const [ring] of polys) {
      ring.forEach(([x2, y2], i) => {
        const [x1, y1] = ring[i ? i - 1 : ring.length - 1];
        const dx = (x2 - x1) * across, dy = y2 - y1, px = (lon - x1) * across, py = lat - y1;
        const k = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
        const miles = Math.hypot(px - k * dx, py - k * dy) * 69;
        if (miles < best) { best = miles; near = code; }
      });
    }
  }
  return near;
}

/* ===== Near me ===== */
(function setupNearMe() {
  const btn = document.getElementById('near-me');
  const status = document.getElementById('map-status');
  if (!btn || !status || typeof STATE_SHAPES === 'undefined') return;
  const say = msg => { status.textContent = msg; status.hidden = !msg; };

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

/* ===== Shop: quick-shop popup and the Teton signup popup ===== */
(function setupShop() {
  const quick = document.getElementById('quick-shop');
  const offer = document.getElementById('offer');
  if (!quick || !offer) return;
  const $ = id => document.getElementById(id);

  // Both popups close with ×, Escape, or a click on the backdrop
  [quick, offer].forEach(dlg => {
    dlg.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  });

  const products = [...document.querySelectorAll('.product')];
  let current = 0;
  function show(i) {
    current = (i + products.length) % products.length;
    const p = products[current];
    const img = p.querySelector('img');
    $('quick-img').src = img.src;
    $('quick-img').alt = img.alt;
    $('quick-name').textContent = p.querySelector('.product-name').textContent;
    $('quick-price').textContent = p.querySelector('.price').textContent;
    $('quick-about').textContent = p.dataset.about;
    const buy = p.dataset.buy;
    if (buy) $('quick-buy').href = buy;
    $('quick-buy').hidden = !buy;
    $('quick-soon').hidden = !!buy;
  }
  products.forEach((p, i) => p.addEventListener('click', () => { show(i); quick.showModal(); }));
  $('quick-prev').addEventListener('click', () => show(current - 1));
  $('quick-next').addEventListener('click', () => show(current + 1));
  quick.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  const KEY = 'teton-shop-signed-up';
  let signedUp = false;
  try { signedUp = localStorage.getItem(KEY) === '1'; } catch { /* storage unavailable */ }

  // Netlify collects the form once the site is published there; other servers show the error
  $('offer-form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('[type="submit"]');
    btn.disabled = true;
    $('offer-error').hidden = true;
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(e.target)).toString(),
      });
      if (!res.ok) throw new Error(res.status);
      try { localStorage.setItem(KEY, '1'); } catch { /* storage unavailable */ }
      $('offer-ask').hidden = true;
      $('offer-done').hidden = false;
      offer.setAttribute('aria-label', 'You’re in');
    } catch {
      $('offer-error').hidden = false;
    }
    btn.disabled = false;
  });

  if (!signedUp) offer.showModal();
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

/* ===== Fade up the main blocks of each page (see fadeUp at the top) ===== */
fadeUp(document.querySelectorAll('.map-toolbar, .map-wrap, .map-legend, .state-index, .category-nav, .sticker-row > li, .page > *, .footer-inner'));

/* ===== Dropdowns: every <select> gets the same menu as the state pages =====
   The real <select> stays in the page, hidden, and keeps the value, so other code uses it as usual. */
document.querySelectorAll('select').forEach((select, n) => {
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const wrap = el('span', { className: 'dd dd-neat' });
  const btn = el('button', { type: 'button', className: 'dd-btn' });
  const text = el('span', { className: 'dd-text' });
  const caret = el('span', { className: 'dd-caret' });
  const menu = el('span', { className: 'dd-list', hidden: true, id: `dd-list-${n}` });
  const name = select.getAttribute('aria-label') || [...(select.labels[0]?.childNodes || [])].filter(c => c !== select).map(c => c.textContent.trim()).join(' ').trim();
  caret.setAttribute('aria-hidden', 'true');
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', menu.id);
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-label', name);
  btn.append(text, caret);
  select.before(wrap);
  wrap.append(btn, menu, select);
  select.hidden = true;

  const items = () => [...menu.children];
  function refresh() {
    const at = select.selectedIndex;
    text.textContent = select.options[at] ? select.options[at].textContent : '';
    btn.setAttribute('aria-label', text.textContent === name ? name : `${name}: ${text.textContent}`);
    items().forEach(o => o.setAttribute('aria-selected', String(+o.dataset.i === at)));
  }
  function rebuild() {
    // An option with no value is only a prompt, so it shows on the button but not in the menu
    menu.replaceChildren(...[...select.options].filter(o => o.value).map(o => {
      const item = el('span', { className: 'dd-opt', textContent: o.textContent, tabIndex: -1 });
      item.setAttribute('role', 'option');
      item.dataset.i = o.index;
      return item;
    }));
    refresh();
  }
  function close(back) {
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (back) btn.focus({ preventScroll: true });
  }
  function open() {
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    // Below the button if there's room for a few choices, otherwise above
    menu.classList.remove('up', 'end');
    menu.style.maxHeight = '';
    const b = btn.getBoundingClientRect(), m = menu.getBoundingClientRect();
    const tabs = document.querySelector('.tab-bar')?.offsetHeight || 0; // 0 when it isn't showing
    const below = innerHeight - tabs - b.bottom - 14, above = b.top - 14;
    const up = below < Math.min(m.height, 220) && above > below;
    menu.classList.toggle('up', up);
    // Keep it inside the page, and inside any scrolling panel that would cut it off
    let edge = document.documentElement.clientWidth;
    for (let box = wrap.parentElement; box && box !== document.body; box = box.parentElement) {
      if (getComputedStyle(box).overflowX !== 'visible') edge = Math.min(edge, box.getBoundingClientRect().left + box.clientLeft + box.clientWidth + 8);
    }
    menu.classList.toggle('end', m.right > edge - 8);
    menu.style.maxHeight = `${Math.min(352, Math.max(120, up ? above : below))}px`;
    const on = items().find(o => o.getAttribute('aria-selected') === 'true') || items()[0];
    if (on) { on.focus({ preventScroll: true }); menu.scrollTop = on.offsetTop - menu.clientHeight / 2; }
  }
  function choose(i) {
    const changed = i !== select.selectedIndex;
    select.selectedIndex = i;
    refresh();
    close(true);
    if (changed) select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  btn.addEventListener('click', () => (menu.hidden ? open() : close()));
  menu.addEventListener('click', e => {
    e.preventDefault(); // or a surrounding <label> would press the button again
    const item = e.target.closest('.dd-opt');
    if (item) choose(+item.dataset.i);
  });
  btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
  let typed = '', timer;
  menu.addEventListener('keydown', e => {
    const all = items(), i = all.indexOf(document.activeElement);
    const go = to => { e.preventDefault(); all[Math.min(all.length - 1, Math.max(0, to))]?.focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(all.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (all[i]) choose(+all[i].dataset.i); }
    else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'Tab') close(true);
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      clearTimeout(timer);
      timer = setTimeout(() => (typed = ''), 700);
      typed += e.key.toLowerCase();
      const hit = all.findIndex(o => o.textContent.toLowerCase().startsWith(typed));
      if (hit >= 0) go(hit);
    }
    e.stopPropagation();
  });
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });

  // Keep the button right when other code sets the value, changes the choices, or moves focus here
  const own = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  Object.defineProperty(select, 'value', { get() { return own.get.call(this); }, set(v) { own.set.call(this, v); refresh(); } });
  select.focus = options => btn.focus(options);
  new MutationObserver(rebuild).observe(select, { childList: true, subtree: true, characterData: true });
  rebuild();
});
