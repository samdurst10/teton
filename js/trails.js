/* Teton — trails: the trail map with Near me (trails.html), each trail's page (trail.html), and trails on place pages.
   Needs app.js first. Colorado only so far; the records are in js/data/trails/ (see the note at the top of CO.js). */

const TRAIL_STATE = 'CO';
const VERSION = new URL(document.currentScript.src).search;
const EFFORT = ['Not rated', 'Easy', 'Moderate', 'Hard', 'Very hard'];
const TRAIL_SOURCE = ['', 'U.S. Forest Service', 'Bureau of Land Management', 'National Park Service', 'U.S. Fish and Wildlife Service', 'Colorado Parks and Wildlife', 'Continental Divide Trail Coalition'];
const SURFACE = ['', 'Dirt', 'Gravel or packed', 'Paved'];
const num = n => Math.round(n).toLocaleString();
const milesLong = m => `${m < 10 ? +m.toFixed(1) || 0.1 : Math.round(m).toLocaleString()} ${+m.toFixed(1) === 1 ? 'mile' : 'miles'}`;
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };

const trailsOf = (() => {
  let made;
  return () => (made ||= (() => {
    const d = window.TRAILS && TRAILS[TRAIL_STATE];
    if (!d) return [];
    return d.rows.map(([name, miles, up, effort, low, high, lat, lon, county, source, places, flags, rules, nth, surface, number, season], id) => ({
      id, name, miles, up, effort, low, high, at: [lat, lon], county: d.counties[county] || '', source: TRAIL_SOURCE[source], places: places.map(i => d.places[i]),
      loop: !!(flags & 1), branches: !!(flags & 2), part: !!(flags & 4), motor: !!(flags & 8), bikes: rules[0], horses: rules[1],
      surface: SURFACE[surface || 0], number: number || '', season: season || [],
      slug: slugOf(`${name} ${d.counties[county] || ''}`) + (nth > 1 ? `-${nth}` : ''),
    }));
  })());
})();
const trailUrl = t => `trail.html?state=${TRAIL_STATE}&trail=${t.slug}`;

// Routes come in small files, one per quarter degree, fetched as the map reaches them
const cellOf = t => `${Math.floor(t.at[1] * 4)}_${Math.floor(t.at[0] * 4)}`;
const loadCell = (() => {
  const got = {};
  return key => (got[key] ||= fetch(`js/data/trails/${TRAIL_STATE}/${key}.json${VERSION}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete got[key]; throw e; }));
})();
const drawLines = lines => lines.map(l => {
  const out = [];
  let x = 0, y = 0;
  for (let i = 0; i < l.length; i += 2) { x += l[i]; y += l[i + 1]; out.push([y / 1e5, x / 1e5]); }
  return out;
});

const trailLength = t => (t.loop ? `${milesLong(t.miles).replace(/ miles?$/, '-mile')} loop` : t.branches ? `${milesLong(t.miles)} in all` : `${milesLong(t.miles)} one way`);
const trailFacts = (t, away) => [trailLength(t), t.up >= 0 && (t.up < 20 ? 'flat' : `${num(t.up)} ft up`), t.effort && EFFORT[t.effort], away != null && `${milesText(away)} away`].filter(Boolean).join(' · ');
function trailRow(t, { away } = {}) {
  const text = make('span', { className: 'place-text' },
    make('span', { className: 'place-name', textContent: t.name }),
    make('span', { className: 'place-facts-line', textContent: trailFacts(t, away) }),
    make('span', { className: 'place-facts-line', textContent: t.places[0] ? t.places[0][0] : t.county }));
  const chev = make('span', { className: 'chev' });
  chev.setAttribute('aria-hidden', 'true');
  return make('a', { className: 'place-row', href: trailUrl(t) }, text, chev);
}

/* ===== The map itself: free topographic maps from the U.S. Geological Survey ===== */
const COLORADO = [[36.99, -109.06], [41.01, -102.04]];
const INK = '#1b2f5e', SKY = '#35789f';
function baseMap(el, options) {
  const map = L.map(el, { minZoom: 6, maxZoom: 17, zoomSnap: 0.5, renderer: L.canvas({ tolerance: 8, padding: 0.3 }), ...options });
  map.attributionControl.setPrefix(false);
  const layer = kind => L.tileLayer(`https://basemap.nationalmap.gov/arcgis/rest/services/${kind}/MapServer/tile/{z}/{y}/{x}`, { maxNativeZoom: 16, maxZoom: 17, className: kind === 'USGSTopo' ? 'topo' : 'satellite', attribution: 'Map: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map" target="_blank" rel="noopener">U.S. Geological Survey</a>' });
  const topo = layer('USGSTopo').addTo(map);
  L.control.layers({ Topographic: topo, Satellite: layer('USGSImageryTopo') }, null, { position: 'topright' }).addTo(map);
  L.control.scale({ metric: false }).addTo(map);
  return map;
}
const popupFor = (href, name, line) => make('div', { className: 'map-pop' }, make('strong', { textContent: name }), make('span', { textContent: line }), make('a', { href, textContent: 'See the details' }));

// Dots for where trails start, and their routes once you are close enough to tell them apart
function trailLayers(map) {
  const dots = L.layerGroup().addTo(map);
  const routes = L.layerGroup().addTo(map);
  const drawn = new Map();
  let wanted = new Map();
  const CLOSE = 11;
  let width = 0;
  const popup = t => popupFor(trailUrl(t), t.name, trailFacts(t));
  async function drawRoutes() {
    if (map.getZoom() < CLOSE) { routes.clearLayers(); drawn.clear(); return; }
    const b = map.getBounds().pad(0.2);
    const cells = Object.entries(TRAILS[TRAIL_STATE].cells).filter(([, [w, s, e, n]]) => w <= b.getEast() && e >= b.getWest() && s <= b.getNorth() && n >= b.getSouth()).map(([k]) => k);
    const files = await Promise.all(cells.map(k => loadCell(k).catch(() => ({}))));
    if (map.getZoom() < CLOSE) return;
    const now = map.getBounds().pad(0.2);
    const thin = map.getZoom() < 13 ? 2 : 3;
    if (thin !== width) { routes.clearLayers(); drawn.clear(); width = thin; }
    files.forEach(f => Object.entries(f).forEach(([id, [lines]]) => {
      const t = wanted.get(+id);
      if (!t || drawn.has(t.id)) return;
      const ll = drawLines(lines);
      if (!now.intersects(L.latLngBounds(ll.flat()))) return;
      const line = L.polyline(ll, { color: INK, weight: thin, opacity: 0.85 }).bindPopup(() => popup(t));
      line.on('mouseover', () => line.setStyle({ color: SKY, weight: 5 })).on('mouseout', () => line.setStyle({ color: INK, weight: thin }));
      drawn.set(t.id, line);
      routes.addLayer(line);
    }));
  }
  map.on('moveend', drawRoutes);
  return trails => {
    wanted = new Map(trails.map(t => [t.id, t]));
    dots.clearLayers();
    routes.clearLayers();
    drawn.clear();
    trails.forEach(t => L.circleMarker(t.at, { radius: 4, weight: 1.5, color: '#fffdf8', fillColor: SKY, fillOpacity: 1 }).bindPopup(() => popup(t)).addTo(dots));
    drawRoutes();
  };
}

/* ===== trails.html: the map, a list of what's on it, and Near me ===== */
(function setupTrailMap() {
  const page = document.getElementById('trail-map-page');
  if (!page) return;
  const $ = id => document.getElementById(id);
  const all = trailsOf();
  const LENGTHS = [['Under 2 miles', 0, 2], ['2 to 5', 2, 5], ['5 to 10', 5, 10], ['Over 10', 10, Infinity]];
  const picked = { length: new Set(), effort: new Set() };
  let showing = 'trails', you = null, youMark = null, limit = 60, ready = false;

  const map = baseMap('trail-map', {});
  map.zoomControl.setPosition('topright');
  const setTrails = trailLayers(map);
  const placeDots = L.layerGroup();

  // Zoomed out, Public land shows only the big names, best known first; smaller places join once you are close
  const CLOSE = 11;
  const RANK = { np: 1, monument: 2, nra: 3, blm: 4, nps: 5, forest: 6, grass: 7, sp: 8, refuge: 9 };
  const LEAST = { np: 0, monument: 1000, nra: 0, blm: 0, nps: 500, forest: 0, grass: 0, sp: 80, refuge: 10000 };
  const wellKnown = p => !p.slug && p.t in RANK && totalAcres(p) >= LEAST[p.t] && (p.t !== 'sp' || /^[^/-]* State Park$/.test(p.name) && !/^(Arkansas Headwaters|Colorado River|Highline) State/.test(p.name));
  const MID = 7.5; // state parks and refuges join here, so the whole-state view isn't crowded
  const byFame = (p, q) => (RANK[p.t] || 99) - (RANK[q.t] || 99) || totalAcres(q) - totalAcres(p);

  // The address remembers the view, so Back and shared links return to the same spot
  const wholeState = () => map.fitBounds(COLORADO, { padding: [4, 4] });
  const seeingAll = () => map.getZoom() <= map.getBoundsZoom(COLORADO) && map.getBounds().pad(0.15).contains(COLORADO);
  function fromAddress() {
    const spot = location.hash.match(/^#([\d.]+)\/(-?[\d.]+)\/(-?[\d.]+)$/);
    if (spot && Math.abs(+spot[2]) <= 90) map.setView([+spot[2], +spot[3]], +spot[1]); else wholeState();
  }
  fromAddress();
  window.addEventListener('hashchange', fromAddress);
  map.setMaxBounds([[33, -115], [45, -96]]);

  const passes = t => (!picked.length.size || [...picked.length].some(i => t.miles >= LENGTHS[i][1] && t.miles < LENGTHS[i][2])) && (!picked.effort.size || picked.effort.has(t.effort));
  let chosen = all;
  const matches = item => { const q = fold($('trail-search').value.trim()); return !q || fold(item.name).includes(q); };

  function placesHere() {
    return [...Object.values(placesOf(TRAIL_STATE)).filter(p => p.t !== 'trust'), ...localsOf(TRAIL_STATE)].filter(p => p.at);
  }
  function draw() {
    const b = map.getBounds();
    const from = you || [map.getCenter().lat, map.getCenter().lng];
    const searching = !!$('trail-search').value.trim();
    // A forest can fill the view while its middle is far away, so places with trails in view count as here too
    const far = showing === 'places' && !searching && map.getZoom() < CLOSE;
    const around = new Set(showing === 'places' && !far ? all.filter(t => b.contains(t.at)).flatMap(t => t.places.map(p => p[1] || p[0])) : []);
    const covers = x => !b.contains(x.at) && around.has(x.slug || x.name);
    const pool = (showing === 'trails' ? chosen : placesHere().filter(matches)).filter(x => searching || b.contains(x.at) || covers(x))
      .filter(x => !far || wellKnown(x) && (RANK[x.t] <= 7 || map.getZoom() >= MID))
      .map(x => (covers(x) ? { x, away: 0, wide: true } : { x, away: milesBetween(from, x.at) }));
    const sort = $('trail-sort').value;
    const size = x => (showing === 'trails' ? x.miles : totalAcres(x));
    pool.sort(sort === 'name' ? (p, q) => p.x.name.localeCompare(q.x.name) : sort === 'short' ? (p, q) => size(p.x) - size(q.x) : sort === 'long' ? (p, q) => size(q.x) - size(p.x) : far && !you ? (p, q) => byFame(p.x, q.x) : (p, q) => p.away - q.away);
    const word = showing === 'trails' ? ['trail', 'trails'] : ['place', 'places'];
    $('trail-count').textContent = `${pool.length.toLocaleString()} ${word[pool.length === 1 ? 0 : 1]} ${searching ? 'found' : 'in this view'}`;
    $('zoom-hint').hidden = !far;
    $('whole-state').hidden = seeingAll();
    $('trail-list').replaceChildren(...pool.slice(0, limit).map(({ x, away, wide }) => make('li', {}, showing === 'trails' ? trailRow(x, { away: you ? away : null }) : placeRow(x, TRAIL_STATE, { away: you && !wide ? away : null, showType: true, note: wide ? 'Reaches into this view' : '' }))));
    $('trail-more').hidden = pool.length <= limit;
    $('trail-empty').hidden = pool.length > 0;
    if (showing === 'places') {
      placeDots.clearLayers();
      // Names show on hover; a click or tap opens the details
      [...pool].sort((p, q) => byFame(q.x, p.x)).slice(-1500).forEach(({ x }) => {
        const known = wellKnown(x), size = known ? (RANK[x.t] <= 3 ? 8 : 6) : 4;
        const dot = L.circleMarker(x.at, { radius: size, weight: 2, color: '#fffdf8', fillColor: known ? INK : SKY, fillOpacity: 1 })
          .bindPopup(() => popupFor(recordUrl(x, TRAIL_STATE), x.name, [TYPE_LABELS[x.t], acres(totalAcres(x))].filter(Boolean).join(' · ')))
          .addTo(placeDots);
        if (!L.Browser.mobile) {
          dot.bindTooltip(x.name, { direction: 'top', offset: [0, -size], className: 'map-name' });
          dot.on('mouseover', () => dot.setRadius(size + 3)).on('mouseout', () => dot.setRadius(size)).on('popupopen', () => dot.closeTooltip());
        }
      });
    }
    return pool;
  }
  function refilter() {
    limit = 60;
    chosen = all.filter(t => passes(t) && matches(t));
    if (showing === 'trails') setTrails(chosen);
    draw();
  }

  const chips = (el, labels, set, value) => labels.forEach((label, i) => {
    const b = make('button', { type: 'button', className: 'chip', textContent: label });
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      const v = value(i);
      if (!set.delete(v)) set.add(v);
      b.setAttribute('aria-pressed', String(set.has(v)));
      refilter();
    });
    el.append(b);
  });
  chips($('trail-lengths'), LENGTHS.map(l => l[0]), picked.length, i => i);
  chips($('trail-efforts'), EFFORT.slice(1), picked.effort, i => i + 1);

  // A search looks across the whole state, then moves the map to what it found
  let typing;
  $('trail-search').addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => {
      refilter();
      if (!$('trail-search').value.trim()) return;
      const found = showing === 'trails' ? chosen : placesHere().filter(matches);
      if (found.length) map.fitBounds(L.latLngBounds(found.map(t => t.at)), { maxZoom: 12, padding: [40, 40] });
    }, 250);
  });
  $('trail-sort').addEventListener('change', () => { limit = 60; draw(); });
  $('trail-more').addEventListener('click', () => { const from = limit; limit += 60; draw(); $('trail-list').querySelectorAll('.place-row')[from]?.focus({ preventScroll: true }); });

  const LONG = { trails: 'Longest first', places: 'Largest first' }, SHORT = { trails: 'Shortest first', places: 'Smallest first' };
  document.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', async () => {
    if (showing === b.dataset.show) return;
    showing = b.dataset.show;
    document.querySelectorAll('[data-show]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    $('trail-filters').hidden = showing !== 'trails';
    $('trail-search').placeholder = showing === 'trails' ? 'Find a trail' : 'Find a park or forest';
    $('trail-search').setAttribute('aria-label', $('trail-search').placeholder);
    $('trail-sort').querySelector('[value="long"]').textContent = LONG[showing];
    $('trail-sort').querySelector('[value="short"]').textContent = SHORT[showing];
    if (showing === 'trails') { map.removeLayer(placeDots); refilter(); return; }
    setTrails([]);
    placeDots.addTo(map);
    limit = 60;
    if (!(window.LOCAL && LOCAL[TRAIL_STATE])) {
      $('trail-count').textContent = 'Loading…';
      await new Promise(done => document.head.append(make('script', { src: `js/data/places/${TRAIL_STATE}-local.js${VERSION}`, onload: done, onerror: done })));
    }
    if (showing === 'places') draw();
  }));

  /* Near me: stays on this device, nothing is sent anywhere */
  const say = text => { $('trail-status').textContent = text; $('trail-status').hidden = !text; };
  const near = $('near-me');
  near.addEventListener('click', () => {
    const cannot = text => { say(text); $('towns').focus({ preventScroll: true }); };
    if (!('geolocation' in navigator)) { cannot('This browser can’t share your location. Pick a town instead.'); return; }
    const finding = on => { near.disabled = on; near.textContent = on ? 'Finding you…' : 'Near me'; };
    finding(true);
    say('If your browser asks, choose Allow. Your location stays on your device.');
    navigator.geolocation.getCurrentPosition(p => {
      finding(false);
      const here = [p.coords.latitude, p.coords.longitude];
      if (!L.latLngBounds(COLORADO).pad(0.05).contains(here)) {
        const edge = [Math.min(41, Math.max(37, here[0])), Math.min(-102.05, Math.max(-109.05, here[1]))];
        cannot(`You’re about ${milesText(milesBetween(here, edge))} from Colorado, the only state with trails so far. Pick a town to plan a trip.`);
        return;
      }
      $('towns').value = '';
      goTo(here, 'you', true);
    }, e => {
      finding(false);
      cannot(e.code === 1 ? 'Your browser is blocking your location. Allow it in your browser’s settings for this site, or pick a town.' : 'Couldn’t find your location. Try again, or pick a town.');
    }, { timeout: 12000, maximumAge: 60000 });
  });
  function goTo(here, name, exact) {
    you = here;
    if (youMark) youMark.remove();
    youMark = L.circleMarker(here, { radius: 9, weight: 5, color: INK, fillColor: '#fffdf8', fillOpacity: 1 }).bindTooltip(exact ? 'You are here' : name).addTo(map);
    $('trail-sort').value = 'near';
    limit = 60;
    say(`Showing what’s near ${name}, closest first.`);
    map.setView(here, 11.5);
    draw();
  }
  const TOWNS = { Aspen: [39.191, -106.818], Boulder: [40.015, -105.27], Breckenridge: [39.482, -106.038], 'Colorado Springs': [38.834, -104.821], Denver: [39.74, -104.99], Durango: [37.275, -107.88], 'Estes Park': [40.377, -105.522], 'Fort Collins': [40.585, -105.084], 'Grand Junction': [39.064, -108.55], Salida: [38.535, -105.999], 'Steamboat Springs': [40.485, -106.832], Telluride: [37.937, -107.812] };
  Object.keys(TOWNS).forEach(name => $('towns').append(make('option', { textContent: name, value: name })));
  $('towns').addEventListener('change', () => { const name = $('towns').value; if (name) goTo(TOWNS[name], name); });
  // Back to the start: the whole state, and no longer sorted around you
  $('whole-state').addEventListener('click', () => {
    you = null;
    if (youMark) youMark.remove();
    $('towns').value = '';
    say('');
    wholeState();
    draw();
  });

  map.on('moveend', () => {
    const c = map.getCenter();
    if (ready) history.replaceState(null, '', `#${map.getZoom()}/${c.lat.toFixed(4)}/${c.lng.toFixed(4)}`);
    if (ready) { limit = 60; draw(); }
  });
  setTrails(all);
  draw();
  ready = true;
})();

/* ===== trail.html: one trail ===== */
(function setupTrailPage() {
  const page = document.getElementById('trail-page');
  if (!page) return;
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const t = (q.get('state') || '').toUpperCase() === TRAIL_STATE && trailsOf().find(x => x.slug === q.get('trail'));
  if (!t) {
    document.title = 'Trail not found | Teton';
    $('trail-name').textContent = 'Trail not found';
    $('trail-summary').innerHTML = 'That link doesn’t match a trail. Try the search box, or <a href="trails.html">look on the trail map</a>.';
    $('trail-body').hidden = true;
    return;
  }
  const state = STATES[TRAIL_STATE].name;
  document.title = `${t.name}, ${state} | Teton`;
  document.querySelector('meta[name="description"]').content = `${t.name} in ${t.county || state}: map, distance, climb, and elevation.`;
  $('trail-name').textContent = t.name;
  $('trail-kind').textContent = ['Trail', [t.county, state].filter(Boolean).join(', ')].join(' · ');
  const placeLink = p => make('a', { textContent: p[0], href: p[1] ? `place.html?state=${TRAIL_STATE}&place=${p[1]}&in=local` : placeUrl(p[0], TRAIL_STATE) });
  const climbs = t.up >= 100 ? `, climbing ${num(t.up)} feet` : t.up >= 0 ? ', mostly flat' : '';
  const theLead = /^(BLM land|.*\b(Forest|Wilderness|Refuge|Monument|Area|Grassland)$)/.test(t.places[0]?.[0] || '') && !/^BLM/.test(t.places[0][0]) ? 'the ' : '';
  $('trail-summary').append(t.part ? 'The stretches of this long trail on record under its own name. Other parts are listed under local trail names. ' : '',
    t.branches ? `${milesLong(t.miles)} of trail in all${t.high - t.low >= 100 ? `, between ${num(t.low)} and ${num(t.high)} feet` : ''}` : t.loop ? `A ${milesLong(t.miles).replace(/ miles?$/, '-mile')} loop${climbs}` : `${milesLong(t.miles)} one way${climbs}`,
    ...(t.places[0] ? [`, in ${theLead}`, t.places[0][0]] : t.county ? [`, in ${t.county}`] : []), '.');

  const out = (href, text, cls) => make('a', { href, textContent: text, className: cls, target: '_blank', rel: 'noopener' });
  $('trail-actions').append(out(`https://www.google.com/maps/dir/?api=1&destination=${t.at.join(',')}`, 'Directions to the start', 'tile-btn'));
  const save = make('button', { type: 'button', className: 'tile-btn tile-btn-ghost', textContent: 'Save the route (GPX)' });
  $('trail-actions').append(save, out(`https://www.google.com/search?q=${encodeURIComponent(`${t.name} ${t.places[0] ? t.places[0][0] : t.county} ${state}`)}`, 'Find the official page', 'tile-btn tile-btn-ghost'));

  // Walking pace of 2 miles an hour, plus half an hour for every 1,000 feet up
  const hours = (mi, up) => { const h = Math.max(0.5, Math.round((mi / 2 + up / 2000) * 2) / 2); return h === 0.5 ? 'About half an hour' : `About ${String(h).replace('.5', '½')} ${h === 1 ? 'hour' : 'hours'}`; };
  const day = s => { const [m, d] = s.split('/').map(Number); return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${d}`; };
  const span = s => s.split('-').map(day).join(' to ');
  const rule = (v, s) => (v === 'y' ? `Allowed${s ? `, ${span(s)}` : ''}` : v === 'n' ? 'Not allowed' : '');
  const dl = $('trail-facts');
  const fact = (label, ...value) => { if (value[0]) dl.append(make('div', {}, make('dt', { textContent: label }), make('dd', {}, ...value))); };
  let down = 0;
  function facts() {
    dl.replaceChildren();
    const back = !t.loop && !t.branches;
    fact('Distance', back ? `${milesLong(t.miles)} one way, ${milesLong(t.miles * 2)} there and back` : trailLength(t));
    fact('Climb', t.up >= 0 && `${num(t.up)} ft up${down >= 50 ? `, ${num(down)} ft down` : ''}`);
    fact('Elevation', `${num(t.low)} to ${num(t.high)} ft`);
    fact('Effort', t.effort && `${EFFORT[t.effort]} (our estimate)`);
    fact('Time', t.up >= 0 && t.miles <= 15 && `${hours(back ? t.miles * 2 : t.miles, back ? t.up + down : t.up)} on foot${back ? ', there and back' : ''}`);
    fact('Surface', t.surface);
    fact('Hiking season', t.season[0] && `${span(t.season[0])} in Forest Service records`);
    fact('Bikes', rule(t.bikes, t.season[1]));
    fact('Horses', rule(t.horses, t.season[2]));
    fact('Motor vehicles', t.motor && 'Shared with motorcycles or off-road vehicles');
    fact('Runs through', ...t.places.flatMap((p, i) => (i ? [', ', placeLink(p)] : [placeLink(p)])));
    fact('Trail number', t.number);
    fact('On record with', t.source);
  }
  facts();
  $('trail-rules').textContent = t.source === 'U.S. Forest Service'
    ? 'Bike, horse, and season rules are from the Forest Service. Dogs, permits, and closures aren’t listed here, so check before you go.'
    : 'We don’t have reliable rules for bikes, horses, dogs, or permits on this trail, so check with whoever runs it before you go.';

  const map = baseMap('trail-map', { scrollWheelZoom: false, dragging: !L.Browser.mobile });
  map.setView(t.at, 13);
  $('trail-big').href = `trails.html#13/${t.at.join('/')}`;
  const route = L.layerGroup().addTo(map);
  save.disabled = true;
  loadCell(cellOf(t)).then(file => {
    const [lines, steps, drop] = file[t.id];
    const ll = drawLines(lines);
    L.polyline(ll, { color: '#fffdf8', weight: 8, opacity: 0.9, interactive: false }).addTo(route);
    L.polyline(ll, { color: INK, weight: 4, interactive: false }).addTo(route);
    L.circleMarker(ll[0][0], { radius: 7, weight: 3, color: '#fffdf8', fillColor: SKY, fillOpacity: 1 }).bindTooltip(t.branches ? 'On this trail' : t.loop ? 'Start and finish' : 'Lower end').addTo(route);
    map.fitBounds(L.latLngBounds(ll.flat()), { padding: [28, 28], maxZoom: 16 });
    const c = map.getCenter();
    $('trail-big').href = `trails.html#${Math.max(11, Math.min(15, map.getZoom()))}/${c.lat.toFixed(4)}/${c.lng.toFixed(4)}`;
    down = drop || 0;
    facts();
    save.disabled = false;
    save.addEventListener('click', () => {
      const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Teton" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><desc>Route from the U.S. Geological Survey. Simplified, so don't rely on it alone.</desc></metadata>\n<trk><name>${esc(t.name)}</name>${ll.map(l => `<trkseg>${l.map(([a, b]) => `<trkpt lat="${a.toFixed(5)}" lon="${b.toFixed(5)}"/>`).join('')}</trkseg>`).join('')}</trk>\n</gpx>\n`;
      const url = URL.createObjectURL(new Blob([gpx], { type: 'application/gpx+xml' }));
      make('a', { href: url, download: `${t.slug}.gpx` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    });
    if (steps) profile(ll[0], steps);
  }).catch(() => { $('trail-map-note').textContent = 'The route didn’t load. Refresh the page to try again.'; });

  // Elevation along the way; move across it to see the spot on the map
  function profile(line, steps) {
    let h = 0;
    const ft = steps.map(s => (h += s));
    const lo = Math.min(...ft), hi = Math.max(...ft), room = Math.max(300, hi - lo);
    const base = lo - room * 0.08, W = 800, H = 200;
    const x = i => (i / (ft.length - 1)) * W, y = v => H - ((v - base) / (room * 1.16)) * H;
    const top = ft.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L');
    $('trail-profile-section').hidden = false;
    $('trail-profile').innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Elevation from ${num(ft[0])} feet to ${num(ft[ft.length - 1])} feet, highest ${num(hi)} feet"><path class="fill" d="M0 ${H}L${top}L${W} ${H}Z"/><path class="line" d="M${top}"/></svg><span class="profile-mark" hidden></span>`;
    $('profile-start').textContent = `${t.loop ? 'Start' : 'Lower end'}: ${num(ft[0])} ft`;
    $('profile-end').textContent = `${milesLong(t.miles)}: ${num(ft[ft.length - 1])} ft`;
    const far = [0];
    for (let i = 1; i < line.length; i++) far.push(far[i - 1] + milesBetween(line[i - 1], line[i]));
    const spot = L.circleMarker(line[0], { radius: 6, weight: 4, color: SKY, fillColor: '#fffdf8', fillOpacity: 1, interactive: false });
    const box = $('trail-profile'), bar = box.querySelector('.profile-mark');
    const move = e => {
      const r = box.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const at = f * far[far.length - 1];
      let i = far.findIndex(d => d >= at);
      if (i < 1) i = 1;
      const k = (at - far[i - 1]) / (far[i] - far[i - 1] || 1);
      spot.setLatLng([line[i - 1][0] + (line[i][0] - line[i - 1][0]) * k, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * k]).addTo(route);
      bar.hidden = false;
      bar.style.left = `${f * 100}%`;
      $('profile-now').textContent = `${(f * t.miles).toFixed(1)} mi: ${num(ft[Math.round(f * (ft.length - 1))])} ft`;
    };
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerdown', move);
    box.addEventListener('pointerleave', () => { spot.remove(); bar.hidden = true; $('profile-now').textContent = ''; });
  }

  trailsOf().filter(x => x !== t).map(x => [x, milesBetween(t.at, x.at)]).sort((a, b) => a[1] - b[1]).slice(0, 8)
    .forEach(([x, away]) => $('trail-nearby').append(make('li', {}, trailRow(x, { away }))));
})();

/* ===== Place pages in Colorado: the trails inside ===== */
(function setupPlaceTrails() {
  const section = document.getElementById('place-trails-section');
  const q = new URLSearchParams(location.search);
  if (!section || (q.get('state') || '').toUpperCase() !== TRAIL_STATE) return;
  const local = q.get('in') === 'local';
  const key = q.get('place');
  const add = (tag, props) => new Promise((done, fail) => document.head.append(make(tag, { ...props, onload: done, onerror: fail })));
  add('script', { src: `js/data/trails/${TRAIL_STATE}.js${VERSION}` }).then(async () => {
    const here = trailsOf().filter(t => t.places.some(p => (local ? p[1] === key : !p[1] && slugOf(p[0]) === key)));
    if (!here.length) return;
    await Promise.all([add('link', { rel: 'stylesheet', href: `js/vendor/leaflet/leaflet.css${VERSION}` }), add('script', { src: `js/vendor/leaflet/leaflet.js${VERSION}` })]);
    section.hidden = false;
    const FIRST = 12;
    document.getElementById('trails-title').textContent = `${here.length.toLocaleString()} ${here.length === 1 ? 'trail' : 'trails'} here`;
    const list = document.getElementById('place-trails'), more = document.getElementById('place-trails-more');
    const sorted = [...here].sort((a, b) => b.miles - a.miles);
    let shown = 0;
    const next = n => { sorted.slice(shown, shown + n).forEach(t => list.append(make('li', {}, trailRow(t)))); shown += n; more.hidden = shown >= sorted.length; more.textContent = `Show more (${Math.max(0, sorted.length - shown).toLocaleString()} left)`; };
    next(FIRST);
    more.addEventListener('click', () => { const from = shown; next(60); list.querySelectorAll('.place-row')[from]?.focus({ preventScroll: true }); });
    const map = baseMap('place-trail-map', { scrollWheelZoom: false, dragging: !L.Browser.mobile });
    map.fitBounds(L.latLngBounds(here.map(t => t.at)), { padding: [30, 30], maxZoom: 14 });
    trailLayers(map)(here);
    const c = map.getCenter();
    document.getElementById('place-trails-big').href = `trails.html#${map.getZoom()}/${c.lat.toFixed(4)}/${c.lng.toFixed(4)}`;
  }).catch(() => {});
})();
