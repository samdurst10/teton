/* Teton — trails: the trail map with Near me (trails.html), each trail's page (trail.html), and trails on place pages.
   Needs trail-states.js (which states, and the current one) and app.js first. The records are in js/data/trails/ (see the note at the top of CO.js). */

const VERSION = new URL(document.currentScript.src).search;
const EFFORT = ['Not rated', 'Easy', 'Moderate', 'Hard', 'Very hard'];
const TRAIL_SOURCE = ['', 'U.S. Forest Service', 'Bureau of Land Management', 'National Park Service', 'U.S. Fish and Wildlife Service', 'Colorado Parks and Wildlife', 'Continental Divide Trail Coalition', 'Utah Geospatial Resource Center', 'Arizona Trail Association', 'Nevada Department of Conservation and Natural Resources', 'Idaho Department of Parks and Recreation', 'Bureau of Reclamation', 'Washington State Recreation and Conservation Office', 'Texas Parks and Wildlife Department', 'California Department of Parks and Recreation', 'Pacific Crest Trail Association', 'California Coastal Commission', 'City of San Diego', 'Los Angeles County Parks and Recreation', 'New York State Parks', 'New York State Department of Environmental Conservation', 'North Country Trail Association', 'Appalachian Trail Conservancy', 'Massachusetts Bureau of Geographic Information', 'Vermont Agency of Natural Resources', 'New Jersey Department of Environmental Protection', 'Pennsylvania Department of Conservation and Natural Resources', 'New Hampshire GRANIT', 'State of Tennessee', 'Indiana Department of Natural Resources', 'West Virginia GIS Technical Center', 'Florida Department of Environmental Protection', 'Iowa Department of Natural Resources', 'Virginia Department of Conservation and Recreation', 'Ohio Department of Natural Resources', 'Minnesota Department of Natural Resources', 'Michigan Department of Natural Resources', 'Connecticut Department of Energy and Environmental Protection', 'New Jersey State Park Service', 'Maryland Department of Natural Resources', 'Alabama Department of Conservation and Natural Resources', 'North Carolina State Parks', 'Delaware Department of Natural Resources and Environmental Control', 'Kentucky Division of Geographic Information', 'Nebraska Game and Parks Commission', 'Alaska State Parks', 'Pennsylvania Game Commission', 'Missouri Department of Conservation', 'South Dakota Department of Game, Fish and Parks', 'Arkansas GIS Office', 'Missouri State Parks', 'Hawaii Department of Land and Natural Resources', 'Macomb County, Michigan', 'North Dakota Parks and Recreation Department', 'Missouri Department of Natural Resources', 'Kentucky State Parks', 'Arkansas Game and Fish Commission', 'Ice Age Trail Alliance', 'Florida Trail Association', 'Wisconsin Department of Natural Resources', 'DeSoto County, Mississippi', 'Tennessee Valley Authority', 'DC Geographic Information System', 'Kentucky Department of Fish and Wildlife Resources', 'New Hampshire Department of Information Technology', 'Connecticut Forest & Park Association', 'Trinity Trail Preservation Association', 'Tennessee Department of Environment and Conservation', 'OpenStreetMap contributors'];
const SURFACE = ['', 'Dirt', 'Gravel or packed', 'Paved'];
const num = n => Math.round(n).toLocaleString();
const milesLong = m => `${m < 10 ? +m.toFixed(1) || 0.1 : Math.round(m).toLocaleString()} ${+m.toFixed(1) === 1 ? 'mile' : 'miles'}`;
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };

// Trails that distance and climb alone would rate too low. Each has a warning, and a rating: 4 very hard (a fall could kill), or 3 hard where given.
const RUNGS = 'This trail climbs cliffs with big drop-offs, using iron rungs or ladders.';
const EXPOSED = {
  AK: {
    'flattop-mountain-trail-anchorage-municipality': ['The last stretch to the top is a steep, rocky scramble.', 3],
    'mount-marathon-trail-kenai-peninsula-borough': 'This trail is very steep, with cliffs near the bottom and loose rock higher up.',
  },
  AR: { 'big-bluff-goat-trail-newton-county': 'This trail follows a narrow ledge across a high cliff above the Buffalo River.' },
  AZ: {
    'echo-canyon-trail-maricopa-county': ['This trail is a steep climb over boulders and bare rock, with handrails in places.', 3],
    'cholla-trail-maricopa-county': ['The top part is a steep scramble over bare rock with drop-offs.', 3],
    'hunter-trail-pinal-county': 'This trail climbs steep rock with steel cables to hold and long drops beside it.',
    'cathedral-rock-trail-yavapai-county': ['This trail is a steep climb on bare rock, and you’ll use your hands in places.', 3],
    'siphon-draw-trail-pinal-county': ['Past the end of this trail, the climb to the Flatiron is a steep, unmarked rock scramble.', 3],
  },
  CA: {
    'mist-trail-mariposa-county': ['This trail climbs steep stone steps beside the waterfalls, and they’re often wet and slick.', 3],
    'clouds-rest-trail-mariposa-county': ['The last stretch to the top is a narrow rock ridge with long drops on both sides.', 3],
  },
  CO: { 'capitol-peak-route-pitkin-county': 'This route leads toward Capitol Peak, where the climb crosses loose rock and a knife-edge ridge with long drops. People have died there.' },
  HI: { 'koko-crater-tramway-honolulu-county': ['This trail is about 1,000 steep steps on old railroad ties, and one stretch is a bridge with gaps.', 3] },
  MD: { 'billy-goat-trail-section-a-montgomery-county': ['This trail scrambles over big rocks and up a steep cliff face above the river.', 3] },
  ME: {
    'knife-edge-trail-piscataquis-county': 'This trail follows a narrow, rocky ridge with long drops on both sides.',
    'cathedral-trail-piscataquis-county': 'This trail climbs straight up steep boulders and ledges.',
    'precipice-trail-hancock-county': RUNGS, 'beehive-trail-hancock-county': RUNGS, 'jordan-cliffs-trail-hancock-county': RUNGS,
    'beech-cliff-trail-hancock-county': RUNGS, 'ladder-trail-hancock-county': RUNGS,
  },
  NC: {
    'grandfather-trail-avery-county': 'This trail climbs cliffs on ladders and cables, with steep drops.',
    'daniel-boone-scout-trail-caldwell-county': ['Near the top, this trail climbs steep rock with a cable and a ladder.', 3],
  },
  NH: {
    'huntington-ravine-trail-coos-county': 'This trail climbs steep, exposed rock slabs, where a slip could mean a long fall.',
    'king-ravine-trail-coos-county': 'This trail scrambles over huge boulders and up a very steep headwall.',
    'madison-gulf-trail-coos-county': 'This trail climbs a very steep headwall with slick rock slabs.',
  },
  NM: { 'alcove-house-trail-sandoval-county': ['The last part climbs 140 feet up a cliff on wooden ladders and stone stairs.', 3] },
  TX: { 'emory-peak-trail-brewster-county': ['The last few yards to the top are a steep rock scramble with drop-offs.', 3] },
  UT: {
    'angels-landing-trail-washington-county': 'This trail follows a narrow ridge with chains to hold and long drops on both sides.',
    'kings-peak-trail-duchesne-county': 'The last climb is a long scramble over loose boulders above 12,000 feet.',
  },
  VA: {
    'bearfence-loop-trail-page-county': ['This loop includes a rock scramble where you need to use your hands.', 3],
    'dragons-tooth-trail-roanoke-county': ['The top part is a rock scramble with iron rungs.', 3],
  },
  VT: {
    'hell-brook-trail-lamoille-county': 'This trail climbs very steep rock that’s often wet and slick.',
    'profanity-trail-lamoille-county': ['This trail is short but very steep and rocky.', 3],
  },
  WA: {
    'aasgard-pass-trail-chelan-county': 'This route is a very steep climb over loose rock and boulders, and people have died there.',
    'putrid-petes-peak-trail-king-county': 'This is a steep, rough route with a rock scramble and drop-offs near the top.',
  },
  WI: {
    'balanced-rock-trail-sauk-county': ['This trail climbs steep, uneven stone steps up the face of the bluff.', 3],
    'potholes-trail-sauk-county': ['This trail climbs steep, uneven stone steps up the face of the bluff.', 3],
  },
};
// Trails from OpenStreetMap live in their own files (js/data/trails/osm/); their ids start here so the two sets never clash
const OSM_ID = 1e6;
const FULL_ID = 2e6; // full hikes start here
const OSM_LINK = 'https://www.openstreetmap.org/copyright';
const fullHikes = (window.FULL_HIKES && FULL_HIKES[TRAIL_STATE]) || [];
const fullFor = slug => fullHikes.find(h => h.same?.includes(slug)); // the full hike that took this trail's place
const trailsOf = (() => {
  let made;
  return () => (made ||= (() => {
    const main = window.TRAILS && TRAILS[TRAIL_STATE], more = window.OSM_TRAILS && OSM_TRAILS[TRAIL_STATE];
    if (!main) return [];
    const read = (d, osm) => d.rows.map(([name, miles, up, effort, low, high, lat, lon, county, source, places, flags, rules, nth, surface, number, season], i) => ({
      id: osm ? OSM_ID + i : i, osm, name, miles, up, effort, low, high, at: [lat, lon], county: d.counties[county] || '', source: TRAIL_SOURCE[source], places: places.map(i => d.places[i]),
      loop: !!(flags & 1), branches: !!(flags & 2), part: !!(flags & 4), motor: !!(flags & 8), joined: !!(flags & 16), bikes: rules[0], horses: rules[1],
      surface: SURFACE[surface || 0], number: number || '', season: season || [],
      slug: slugOf(`${name} ${d.counties[county] || ''}`) + (nth > 1 ? `-${nth}` : ''),
    }));
    const all = more ? [...read(main, false), ...read(more, true)] : read(main, false);
    all.forEach(t => {
      const [warning, effort = 4] = [EXPOSED[TRAIL_STATE]?.[t.slug] || []].flat();
      if (warning) Object.assign(t, { warning, effort: Math.max(effort, t.effort) });
    });
    const full = fullHikes.map((h, i) => ({
      ...h, id: FULL_ID + i, osm: true, full: true, joined: true, source: '', branches: false, part: false, follows: h.part || [], motor: false, bikes: '-', horses: '-', surface: '', number: '', season: [],
    }));
    return [...full, ...all.filter(t => !fullFor(t.slug))];
  })());
})();
const trailUrl = t => `trail.html?state=${TRAIL_STATE}&trail=${t.slug}`;

// Routes come in small files, one per quarter degree, fetched as the map reaches them
const cellOf = t => `${t.osm ? 'osm/' : ''}${Math.floor(t.at[1] * 4)}_${Math.floor(t.at[0] * 4)}`;
const loadCell = (() => {
  const got = {};
  const read = async key => {
    const osm = key.startsWith('osm/');
    const r = await fetch(`js/data/trails/${osm ? 'osm/' : ''}${TRAIL_STATE}/${key.replace('osm/', '')}.json${VERSION}`);
    if (!r.ok) throw new Error(r.status);
    const file = await r.json();
    return osm ? Object.fromEntries(Object.entries(file).map(([i, route]) => [OSM_ID + +i, route])) : file;
  };
  return key => (got[key] ||= read(key).catch(e => { delete got[key]; throw e; }));
})();
const routeOf = async t => (t.full ? [[t.line], t.steps, t.drop] : (await loadCell(cellOf(t)))[t.id]);
const drawLines = lines => lines.map(l => {
  const out = [];
  let x = 0, y = 0;
  for (let i = 0; i < l.length; i += 2) { x += l[i]; y += l[i + 1]; out.push([y / 1e5, x / 1e5]); }
  return out;
});

// Famous hikes, best known first, with notes (js/data/hikes/, one file per state)
const famousHikes = [...fullHikes.map(h => ({ slug: h.slug })), ...((window.HIKES && HIKES[TRAIL_STATE]) || []).filter(h => !fullFor(h.slug))];
const fameOf = new Map(famousHikes.map((h, i) => [h.slug, i]));
const fame = t => fameOf.get(t.slug) ?? Infinity;
const byKnown = (t, u) => (fame(t) === fame(u) ? 0 : fame(t) - fame(u));
const hikeNote = t => famousHikes[fameOf.get(t.slug)] || {};
const roundTrip = t => (t.loop ? `${t.total}-mile loop` : `${t.says || `${t.total} miles`} round trip`);
const trailLength = t => (t.full ? roundTrip(t) : hikeNote(t).last ? `Last ${milesLong(t.miles)} only` : t.loop ? `${milesLong(t.miles).replace(/ miles?$/, '-mile')} loop` : t.branches ? `${milesLong(t.miles)} in all` : `${milesLong(t.miles)} one way`);
const trailFacts = (t, away) => [trailLength(t), t.up >= 0 && (t.up < 20 ? 'flat' : `${num(t.up)} ft up`), t.effort && EFFORT[t.effort], away != null && `${milesText(away)} away`].filter(Boolean).join(' · ');
// The 14ers a trail climbs (js/data/fourteeners.js)
const peaksOn = t => fourteenersOn(TRAIL_STATE, t.slug);
// The climbing class of each 14er a trail climbs, easiest first: [peak, class, name, what it means]
const classesOn = t => {
  if (typeof PEAKS !== 'object' || typeof PEAK_CLASSES !== 'object') return [];
  const rank = c => PEAK_CLASSES.findIndex(k => k[0] === c);
  return peaksOn(t).flatMap(([peak]) => { const p = PEAKS[TRAIL_STATE].find(p => p[0] === peak); return p && p[5] ? [[peak, ...PEAK_CLASSES[rank(p[5])]]] : []; }).sort((a, b) => rank(a[1]) - rank(b[1]));
};
const peakUrl = peak => `14ers.html#${slugOf(peak)}`;
function trailRow(t, { away } = {}) {
  const text = make('span', { className: 'place-text' },
    make('span', { className: 'place-name' }, t.name, ...(peaksOn(t).length ? [' ', make('span', { className: 'peak-tag', textContent: '14er' })] : [])),
    make('span', { className: 'place-facts-line', textContent: trailFacts(t, away) }),
    make('span', { className: 'place-facts-line', textContent: t.places[0] ? t.places[0][0] : t.county }));
  const saved = SavedHikes.get(SavedHikes.key(TRAIL_STATE, t.slug));
  if (saved) text.append(make('span', { className: 'place-facts-line hike-mark', textContent: saved.done ? 'Hiked' : 'Saved' }));
  const chev = make('span', { className: 'chev' });
  chev.setAttribute('aria-hidden', 'true');
  return make('a', { className: 'place-row', href: trailUrl(t) }, text, chev);
}

/* ===== The map itself: free topographic maps from the U.S. Geological Survey ===== */
const mapUrl = (zoom, at) => `trails.html${TRAIL_STATE ? `?state=${TRAIL_STATE}` : ''}${at ? `#${zoom}/${at.map(n => (+n).toFixed(4)).join('/')}` : ''}`;
const INK = '#1b2f5e', SKY = '#35789f';
function baseMap(el, options) {
  const map = L.map(el, { minZoom: TRAIL_STATE === 'AK' ? 3 : 4, maxZoom: 17, zoomSnap: 0.5, renderer: L.canvas({ tolerance: 8, padding: 0.3 }), ...options });
  map.attributionControl.setPrefix(false);
  const layer = kind => L.tileLayer(`https://basemap.nationalmap.gov/arcgis/rest/services/${kind}/MapServer/tile/{z}/{y}/{x}`, { maxNativeZoom: 16, maxZoom: 17, className: kind === 'USGSTopo' ? 'topo' : 'satellite', attribution: 'Map: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map" target="_blank" rel="noopener">U.S. Geological Survey</a>' });
  const topo = layer('USGSTopo').addTo(map);
  const fires = L.layerGroup().addTo(map);
  L.control.layers({ Topographic: topo, Satellite: layer('USGSImageryOnly') }, { Wildfires: fires }, { position: 'topright' }).addTo(map);
  Conditions.addFires(map, fires);
  if (OSM_TRAIL_STATES.includes(TRAIL_STATE) || fullHikes.length) map.attributionControl.addAttribution(`Some trails © <a href="${OSM_LINK}" target="_blank" rel="noopener">OpenStreetMap</a>`);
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
  const popup = t => popupFor(trailUrl(t), t.name, `${peaksOn(t).length ? '14er · ' : ''}${trailFacts(t)}`);
  async function drawRoutes() {
    if (map.getZoom() < CLOSE) { routes.clearLayers(); drawn.clear(); return; }
    const b = map.getBounds().pad(0.2);
    const cells = [...Object.entries(TRAILS[TRAIL_STATE].cells), ...Object.entries(window.OSM_TRAILS?.[TRAIL_STATE]?.cells || {}).map(([k, box]) => [`osm/${k}`, box])].filter(([, [w, s, e, n]]) => w <= b.getEast() && e >= b.getWest() && s <= b.getNorth() && n >= b.getSouth()).map(([k]) => k);
    const files = await Promise.all(cells.map(k => loadCell(k).catch(() => ({}))));
    if (map.getZoom() < CLOSE) return;
    const now = map.getBounds().pad(0.2);
    const thin = map.getZoom() < 13 ? 2 : 3;
    if (thin !== width) { routes.clearLayers(); drawn.clear(); width = thin; }
    const full = Object.fromEntries([...wanted.values()].filter(t => t.full).map(t => [t.id, [[t.line]]]));
    [...files, full].forEach(f => Object.entries(f).forEach(([id, [lines]]) => {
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
    // Famous hikes get a bigger dot, on top of the rest
    const known = trails.filter(t => fameOf.has(t.slug)).sort((t, u) => byKnown(u, t));
    [...trails.filter(t => !fameOf.has(t.slug)), ...known].forEach(t => {
      const big = fameOf.has(t.slug);
      const dot = L.circleMarker(t.at, { radius: big ? 7 : 4, weight: big ? 2 : 1.5, color: '#fffdf8', fillColor: big ? INK : SKY, fillOpacity: 1 }).bindPopup(() => popup(t)).addTo(dots);
      if (big && !L.Browser.mobile) dot.bindTooltip(t.name, { direction: 'top', offset: [0, -7], className: 'map-name' }).on('popupopen', () => dot.closeTooltip());
    });
    drawRoutes();
  };
}

/* ===== Near me: your location stays on this device, nothing is sent anywhere ===== */
const trailStateAt = ([lat, lon]) => { const code = stateAt(lon, lat); return code in TRAIL_STATES ? code : null; };
// Miles from a spot to the closest point on a state's outline
function milesToState([lat, lon], code) {
  const across = Math.cos(lat * Math.PI / 180);
  let best = Infinity;
  STATE_SHAPES[code].forEach(([ring]) => ring.forEach(([x2, y2], i) => {
    const [x1, y1] = ring[i ? i - 1 : ring.length - 1];
    const dx = (x2 - x1) * across, dy = y2 - y1, px = (lon - x1) * across, py = lat - y1;
    const k = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, milesBetween([lat, lon], [y1 + k * dy, x1 + k * (x2 - x1)]));
  }));
  return best;
}
function farFromTrails(spot) {
  const codes = Object.keys(TRAIL_STATES);
  const [miles, code] = codes.map(c => [milesToState(spot, c), c]).sort((a, b) => a[0] - b[0])[0];
  return `You’re about ${milesText(miles)} from ${TRAIL_STATES[code].name}. That’s the closest state with trails.`;
}
// say(text) shows progress, cannot(text) shows why it failed, found(spot) gets [latitude, longitude]; instead is what to try next
function findMe(button, instead, say, cannot, found) {
  if (!('geolocation' in navigator)) { cannot(`This browser can’t share your location. ${instead} instead.`); return; }
  const finding = on => { button.disabled = on; button.textContent = on ? 'Finding you…' : 'Near me'; };
  finding(true);
  say('If your browser asks, choose Allow. Your location stays on your device.');
  navigator.geolocation.getCurrentPosition(p => { finding(false); found([p.coords.latitude, p.coords.longitude]); }, e => {
    finding(false);
    const or = `or ${instead[0].toLowerCase()}${instead.slice(1)}.`;
    cannot(e.code === 1 ? `Your browser is blocking your location. Allow it in your browser’s settings for this site, ${or}` : `Couldn’t find your location. Try again, ${or}`);
  }, { timeout: 12000, maximumAge: 60000 });
}

/* ===== trails.html with no state chosen: search every trail, Near me, or pick a state ===== */
(function setupTrailHome() {
  const page = document.getElementById('trail-home');
  if (!page || page.hidden) return;
  const $ = id => document.getElementById(id);
  const say = text => { $('home-status').textContent = text; $('home-status').hidden = !text; };
  const nearby = elsewhere => findMe($('home-near'), 'Pick a state', say, say, spot => {
    const code = trailStateAt(spot), state = stateAt(spot[1], spot[0]);
    if (code) location.href = `trails.html?state=${code}&near=me`;
    else if (elsewhere && state) location.href = `state.html?code=${state}`; // no trails there, but there is public land
    else say(`${farFromTrails(spot)} Pick a state to plan a trip.`);
  });
  $('home-near').addEventListener('click', () => nearby(false));
  // From the Near me tab on another page
  if (new URLSearchParams(location.search).get('near') === 'me') { history.replaceState(null, '', 'trails.html'); nearby(true); }
  Object.entries(TRAIL_STATES).forEach(([code, { name, count }]) => {
    const a = make('a', { href: `trails.html?state=${code}` });
    const photo = typeof PHOTOS !== 'undefined' && PHOTOS[code];
    if (photo) {
      const img = make('img', { alt: '', width: 1200, height: 800, loading: 'lazy', decoding: 'async', src: photo.file });
      if (photo.focus) img.style.objectPosition = photo.focus;
      a.append(img);
    }
    a.append(make('span', {}, make('strong', { textContent: name }), `${count.toLocaleString()} trails`));
    $('home-states').append(make('li', {}, a));
  });

  // Names are in one file for every state, fetched when someone starts a search
  const input = $('home-search');
  let names = null, asked = false, limit = 30, typing;
  function show() {
    const q = input.value.trim(), fit = finder(q);
    const found = q.length < 2 || !names ? [] : names.map(t => [t, fit(t.key, t.code)]).filter(([, n]) => n).sort(([a, m], [b, n]) => n - m || !!b.full - !!a.full || inOrder.compare(a.name, b.name)).map(([t]) => t);
    $('home-pick').hidden = q.length >= 2;
    $('home-count').textContent = q.length < 2 ? '' : names ? `${found.length.toLocaleString()} ${found.length === 1 ? 'trail' : 'trails'} found` : 'Loading…';
    $('home-results').replaceChildren(...found.slice(0, limit).map(t => {
      const chev = make('span', { className: 'chev' });
      chev.setAttribute('aria-hidden', 'true');
      return make('li', {}, make('a', { className: 'place-row', href: t.url }, make('span', { className: 'place-text' }, make('span', { className: 'place-name', textContent: t.name }), make('span', { className: 'place-facts-line', textContent: t.where })), chev));
    }));
    $('home-more').hidden = found.length <= limit;
  }
  function load() {
    if (asked) return;
    asked = true;
    const extra = make('script', { src: `js/data/trails/osm/names.js${VERSION}` });
    const full = make('script', { src: `js/data/full-hikes/names.js${VERSION}` });
    extra.onload = extra.onerror = () => document.head.append(full);
    full.onload = full.onerror = () => document.head.append(make('script', {
      src: `js/data/trails/names.js${VERSION}`,
      onload: () => {
        names = [...Object.entries(TRAIL_NAMES), ...Object.entries(window.OSM_TRAIL_NAMES || {})].flatMap(([code, d]) => d.rows.map(([name, c, nth]) => ({
          name, code, key: fold(name), where: [d.counties[c], STATES[code].name].filter(Boolean).join(', '),
          url: `trail.html?state=${code}&trail=${slugOf(`${name} ${d.counties[c] || ''}`)}${nth > 1 ? `-${nth}` : ''}`,
        })));
        const whole = Object.entries(window.FULL_HIKE_NAMES || {}), replaced = new Set(whole.flatMap(([code, hikes]) => hikes.flatMap(h => h[3].map(s => `trail.html?state=${code}&trail=${s}`))));
        names = [...whole.flatMap(([code, hikes]) => hikes.map(([name, slug, county]) => ({ name, code, key: fold(name), full: true, where: `Full hike in ${county}, ${STATES[code].name}`, url: `trail.html?state=${code}&trail=${slug}` }))), ...names.filter(t => !replaced.has(t.url))];
        show();
      },
      onerror: () => { asked = false; $('home-count').textContent = 'The trail names didn’t load. Check your connection and type again.'; },
    }));
    document.head.append(extra);
  }
  input.addEventListener('focus', load);
  input.addEventListener('input', () => { load(); clearTimeout(typing); typing = setTimeout(() => { limit = 30; show(); }, 120); });
  $('home-more').addEventListener('click', () => { const from = limit; limit += 60; show(); $('home-results').querySelectorAll('.place-row')[from]?.focus({ preventScroll: true }); });
  if (input.value) { load(); show(); } // the browser puts the search back when you return
})();

/* ===== trails.html: the map, a list of what's on it, and Near me ===== */
(function setupTrailMap() {
  const page = document.getElementById('trail-map-page');
  if (!page || !TRAIL_STATE) return;
  const $ = id => document.getElementById(id);
  const all = trailsOf();
  const here = TRAIL_STATES[TRAIL_STATE], EDGES = here.edges;
  const LENGTHS = [['Under 2 miles', 0, 2], ['2 to 5', 2, 5], ['5 to 10', 5, 10], ['Over 10', 10, Infinity]];
  const picked = { length: new Set(), effort: new Set() };
  // States with a list of famous hikes start with those
  const FIRST = famousHikes.length ? 'known' : 'near';
  if (FIRST === 'near') $('trail-sort').querySelector('[value="known"]').remove();
  $('trail-sort').value = FIRST;
  let showing = 'trails', you = null, youMark = null, limit = 60, ready = false;

  const map = baseMap('trail-map', {});
  map.zoomControl.setPosition('topright');
  const setTrails = trailLayers(map);
  const placeDots = L.layerGroup();

  // Zoomed out, Public land shows only the big names, best known first; smaller places join once you are close
  const CLOSE = 11;
  const RANK = { np: 1, monument: 2, nra: 3, blm: 4, nps: 5, forest: 6, grass: 7, sp: 8, refuge: 9 };
  const LEAST = { np: 0, monument: 1000, nra: 0, blm: 0, nps: 500, forest: 0, grass: 0, sp: 80, refuge: 10000 };
  const wellKnown = p => !p.slug && p.t in RANK && totalAcres(p) >= LEAST[p.t] && (p.t !== 'sp' || /^[^/-]* State Park$/.test(p.name) && !/^(Arkansas Headwaters|Colorado River|Highline|Jordan River Golf Course|Jordan River OHV) State/.test(p.name));
  const MID = 7.5; // state parks and refuges join here, so the whole-state view isn't crowded
  const byFame = (p, q) => (RANK[p.t] || 99) - (RANK[q.t] || 99) || totalAcres(q) - totalAcres(p);

  // The address remembers the view, so Back and shared links return to the same spot
  const wholeState = () => map.fitBounds(EDGES, { padding: [4, 4], ...(!ready && { animate: false }) });
  const seeingAll = () => map.getZoom() <= map.getBoundsZoom(EDGES) && map.getBounds().pad(0.15).contains(EDGES);
  function fromAddress() {
    const spot = location.hash.match(/^#([\d.]+)\/(-?[\d.]+)\/(-?[\d.]+)$/);
    if (spot && Math.abs(+spot[2]) <= 90) map.setView([+spot[2], +spot[3]], +spot[1]); else wholeState();
  }
  fromAddress();
  window.addEventListener('hashchange', fromAddress);
  const room = TRAIL_STATE === 'AK' ? 3 : 1; // zoomed out to fit Alaska, the map shows much more around it
  map.setMaxBounds([[EDGES[0][0] - 4 * room, EDGES[0][1] - 6 * room], [EDGES[1][0] + 4 * room, EDGES[1][1] + 6 * room]]);

  const passes = t => (!picked.length.size || [...picked.length].some(i => t.miles >= LENGTHS[i][1] && t.miles < LENGTHS[i][2])) && (!picked.effort.size || picked.effort.has(t.effort));
  let chosen = all;
  let looked = '', fits = null;
  const matches = item => {
    const q = $('trail-search').value.trim();
    if (q !== looked || !fits) { looked = q; fits = finder(q); }
    if (/^(14|fourteen)('?ers?)?$/i.test(q) && (item.peak || item.slug && peaksOn(item).length)) return true; // "14er" finds them all
    return !q || fits(fold(item.name), TRAIL_STATE) > 0;
  };

  function placesHere() {
    return [...Object.values(placesOf(TRAIL_STATE)).filter(p => p.t !== 'trust'), ...localsOf(TRAIL_STATE)].filter(p => p.at);
  }
  // 14ers: the whole state's list, to check off, with a dot for each. Climbed ones are navy
  const peakDots = L.layerGroup();
  const peaks = typeof PEAKS === 'object' && typeof peakRow === 'function' && Object.hasOwn(PEAKS, TRAIL_STATE) ? PEAKS[TRAIL_STATE].map(peak => ({ name: peak[0], at: peak[4], peak })) : [];
  const sayPeak = (text, undo) => {
    $('peak-status').replaceChildren(text, ...(undo ? [' ', make('button', { type: 'button', className: 'text-btn', textContent: 'Undo', onclick: undo })] : []));
    $('peak-status').hidden = !text;
  };
  const peakList = { state: TRAIL_STATE, say: sayPeak, draw: () => drawPeaks(true), onlyLeft: false, dating: '' };
  function drawPeaks(changed) {
    $('whole-state').hidden = seeingAll();
    $('zoom-hint').hidden = true;
    if (!changed && document.activeElement?.id === 'peak-date') return; // moving the map doesn't interrupt picking a date
    const climbed = ClimbedPeaks.all(), miles = new Map(you ? peaks.map(p => [p, milesBetween(you, p.at)]) : []);
    const pool = peaks.filter(matches).sort((p, q) => (you ? miles.get(p) - miles.get(q) : 0)); // highest first already
    $('trail-count').textContent = `${peaks.filter(p => climbed.has(p.name)).length} of ${peaks.length} climbed`;
    $('trail-list').replaceChildren(...pool.map(p => peakRow(p.peak, climbed, peakList, you ? `${milesText(miles.get(p))} away` : '')));
    $('trail-more').hidden = true;
    $('trail-empty').hidden = pool.length > 0;
    if (!changed && peakDots.getLayers().length && pool.length === peakDots.shown) return;
    peakDots.clearLayers();
    peakDots.shown = pool.length;
    [...pool].reverse().forEach(({ name, at, peak: [, ft, , trails, , level] }) => {
      const done = climbed.has(name);
      const dot = L.circleMarker(at, { radius: 7, weight: 2, color: '#fffdf8', fillColor: done ? INK : SKY, fillOpacity: 1 }).bindPopup(() => make('div', { className: 'map-pop' },
        make('strong', { textContent: name }), make('span', { textContent: [`${num(ft)} ft`, peakClass(level), done && 'Climbed'].filter(Boolean).join(' · ') }),
        ...trails.map(([slug, trail]) => make('a', { href: `trail.html?state=${TRAIL_STATE}&trail=${slug}`, textContent: trail })))).addTo(peakDots);
      if (!L.Browser.mobile) dot.bindTooltip(name, { direction: 'top', offset: [0, -7], className: 'map-name' }).on('popupopen', () => dot.closeTooltip());
    });
    return pool;
  }
  function draw() {
    if (showing === 'peaks') return drawPeaks();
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
    pool.sort(sort === 'name' ? (p, q) => p.x.name.localeCompare(q.x.name) : sort === 'short' ? (p, q) => size(p.x) - size(q.x) : sort === 'long' ? (p, q) => size(q.x) - size(p.x) : sort === 'known' ? (p, q) => (showing === 'trails' ? byKnown(p.x, q.x) : byFame(p.x, q.x)) || p.away - q.away : far && !you ? (p, q) => byFame(p.x, q.x) : (p, q) => p.away - q.away);
    const word = showing === 'trails' ? ['trail', 'trails'] : ['place', 'places'];
    $('trail-count').textContent = `${pool.length.toLocaleString()} ${word[pool.length === 1 ? 0 : 1]} ${searching ? 'found' : document.documentElement.classList.contains('map-app') ? '' : 'in this view'}`.trim();
    $('zoom-hint').hidden = !far;
    const inUse = picked.length.size + picked.effort.size;
    $('filter-toggle').textContent = inUse ? `Filters (${inUse})` : 'Filters';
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
  // Filters stay folded away until asked for; the button counts the ones in use
  const filtersOpen = () => $('filter-toggle').getAttribute('aria-expanded') === 'true';
  $('filter-toggle').addEventListener('click', () => {
    $('filter-toggle').setAttribute('aria-expanded', String(!filtersOpen()));
    $('trail-filters').hidden = !filtersOpen();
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
      const found = showing === 'trails' ? chosen : (showing === 'peaks' ? peaks : placesHere()).filter(matches);
      if (found.length) map.fitBounds(L.latLngBounds(found.map(t => t.at)), { maxZoom: 12, padding: [40, 40] });
    }, 250);
  });
  $('trail-sort').addEventListener('change', () => { limit = 60; draw(); });
  $('trail-more').addEventListener('click', () => { const from = limit; limit += 60; draw(); $('trail-list').querySelectorAll('.place-row')[from]?.focus({ preventScroll: true }); });

  $('show-peaks').hidden = !peaks.length;
  SavedHikes.onChange(() => { if (showing === 'peaks') drawPeaks(true); });
  $('peaks-all').href = `14ers.html?state=${TRAIL_STATE}`;
  const LONG = { trails: 'Longest first', places: 'Largest first' }, SHORT = { trails: 'Shortest first', places: 'Smallest first' };
  document.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', async () => {
    if (showing === b.dataset.show) return;
    showing = b.dataset.show;
    document.querySelectorAll('[data-show]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    $('filter-toggle').hidden = showing !== 'trails';
    $('trail-filters').hidden = showing !== 'trails' || !filtersOpen();
    $('trail-search').placeholder = { trails: 'Find a trail', places: 'Find a park or forest', peaks: 'Find a 14er' }[showing];
    const peaking = showing === 'peaks';
    $('trail-sort').closest('label').hidden = peaking;
    $('peaks-all').hidden = !peaking;
    $('peaks-hint').hidden = !peaking || TRAIL_STATE !== 'AK';
    peakList.dating = '';
    sayPeak('');
    map.closePopup();
    if (peaking) {
      map.removeLayer(placeDots);
      setTrails([]);
      peakDots.addTo(map);
      if (!peaks.some(p => map.getBounds().contains(p.at))) wholeState();
      drawPeaks(true);
    } else map.removeLayer(peakDots);
    $('trail-search').setAttribute('aria-label', $('trail-search').placeholder);
    if (peaking) return;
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

  const say = text => { $('trail-status').textContent = text; $('trail-status').hidden = !text; };
  const near = $('near-me');
  near.addEventListener('click', () => {
    const cannot = text => { say(text); if (!document.documentElement.classList.contains('map-full')) $('towns').focus({ preventScroll: true }); };
    findMe(near, 'Pick a town', say, cannot, spot => {
      const state = trailStateAt(spot);
      if (state && state !== TRAIL_STATE) { location.href = `trails.html?state=${state}&near=me`; return; }
      if (!state && milesToState(spot, TRAIL_STATE) > 15) { cannot(`${farFromTrails(spot)} Pick a town to plan a trip.`); return; }
      $('towns').value = '';
      goTo(spot, 'you', true);
    });
  });
  function goTo(spot, name, exact) {
    showMap();
    you = spot;
    if (youMark) youMark.remove();
    youMark = L.circleMarker(spot, { radius: 9, weight: 5, color: INK, fillColor: '#fffdf8', fillOpacity: 1 }).bindTooltip(exact ? 'You are here' : name).addTo(map);
    $('trail-sort').value = 'near';
    limit = 60;
    say(`Showing what’s near ${name}, closest first.`);
    // Close in, or as far out as it takes to show a few trails
    const [lat, lon] = spot;
    const reach = trailsOf().map(t => milesBetween(spot, t.at)).sort((a, b) => a - b)[2] / 69 * 1.1;
    const wide = reach / Math.cos(lat * Math.PI / 180);
    const zoom = Math.min(11.5, map.getBoundsZoom([[lat - reach, lon - wide], [lat + reach, lon + wide]]));
    // The map ignores a move while it is still zooming, so wait and then go to the latest pick
    if (map._animatingZoom) map.once('zoomend', () => setTimeout(() => { if (you === spot) map.setView(spot, zoom); }));
    else map.setView(spot, zoom);
    draw();
  }
  const TOWNS = here.towns;
  Object.keys(TOWNS).forEach(name => $('towns').append(make('option', { textContent: name, value: name })));
  $('towns').addEventListener('change', () => { const name = $('towns').value; if (name) goTo(TOWNS[name], name); });
  Object.entries(TRAIL_STATES).forEach(([code, { name }]) => $('trail-state').append(make('option', { textContent: name, value: code })));
  $('trail-state').value = TRAIL_STATE;
  $('trail-state').addEventListener('change', () => { location.href = `trails.html?state=${$('trail-state').value}`; });
  // Back to the start: the whole state, and no longer sorted around you
  L.DomEvent.disableClickPropagation(document.querySelector('.map-tools'));
  $('whole-state').addEventListener('click', () => {
    you = null;
    if (youMark) youMark.remove();
    $('towns').value = '';
    say('');
    if ($('trail-sort').value === 'near') $('trail-sort').value = FIRST;
    wholeState();
    draw();
  });

  // Computers: Hide list leaves only the map, until you close the tab.
  // Phones: the map covers the whole screen, and the phone's own back button closes it.
  const explorer = document.querySelector('.trail-explorer');
  const phone = matchMedia('(max-width: 900px), (pointer: coarse) and (max-height: 500px)');
  function mapOnly(on) {
    const all = on !== explorer.classList.contains('map-only') && seeingAll();
    explorer.classList.toggle('map-only', on);
    document.documentElement.classList.toggle('map-full', on && phone.matches);
    $('list-toggle').textContent = phone.matches ? (on ? 'Close' : 'Full screen') : on ? 'Show list' : 'Hide list';
    $('list-toggle').setAttribute('aria-expanded', String(!on));
    placeStatus();
    map.invalidateSize({ animate: false });
    if (all) wholeState();
  }
  $('list-toggle').addEventListener('click', () => {
    const on = !explorer.classList.contains('map-only');
    if (phone.matches) {
      if (on) { history.pushState({ ...history.state, mapFull: true }, '', location.href); mapOnly(true); }
      else if (history.state?.mapFull) history.back();
      else mapOnly(false);
      return;
    }
    mapOnly(on);
    if (on) explorer.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    try { sessionStorage.setItem('teton-map-only', on ? '1' : ''); } catch {}
  });
  addEventListener('popstate', () => {
    if (!phone.matches) return;
    mapOnly(!!history.state?.mapFull);
    const c = map.getCenter();
    history.replaceState(history.state, '', mapUrl(map.getZoom(), [c.lat, c.lng]));
  });
  // On phones Near me sits on the map, so it can be reached full screen too
  const nearSpot = document.createComment('Near me goes here on computers');
  near.before(nearSpot);
  // ... and the list is a sheet over the map, dragged between three heights: peek, half, and full
  const sheet = $('trail-side'), tabs = sheet.querySelector('.show-switch'), strip = page.querySelector('.trail-buttons'), root = document.documentElement;
  const STOPS = ['peek', 'half', 'full'], EDGE = 14; // the map reaches this far under the sheet's rounded corners
  const grip = make('button', { type: 'button', className: 'sheet-grip' });
  grip.setAttribute('aria-controls', 'trail-side');
  const notes = [...page.children].filter(n => n.matches('p.panel-note'));
  const statusSpot = document.createComment('the status goes here on computers, and over a full-screen map');
  $('trail-status').before(statusSpot);
  let stop = STOPS.includes(history.state?.sheet) ? history.state.sheet : 'half', settle;
  const tabBar = () => document.querySelector('.tab-bar')?.offsetHeight || 0;
  const heights = () => {
    const room = innerHeight - strip.getBoundingClientRect().bottom - tabBar();
    const peek = grip.offsetHeight + tabs.offsetHeight + 8;
    return { peek, half: Math.max(peek, Math.round(room * 0.52)), full: room };
  };
  const inSheet = () => phone.matches && !explorer.classList.contains('map-only');
  const tall = () => sheet.getBoundingClientRect().height;
  // The map ends where the sheet begins, so its middle and its list match what you can see
  function sizeMap(name, refit) {
    const before = refit && seeingAll(), h = heights();
    root.style.setProperty('--map-gap', `${tabBar() + (name === 'peek' ? h.peek : h.half) - EDGE}px`);
    map.invalidateSize({ pan: false });
    if (before) wholeState();
  }
  function setSheet(name, now) {
    const h = heights();
    clearTimeout(settle);
    stop = name;
    sheet.classList.toggle('is-settling', !now);
    sheet.style.height = `${h[name]}px`;
    if (name === 'peek') sheet.scrollTop = 0;
    grip.setAttribute('aria-expanded', String(name !== 'peek'));
    grip.setAttribute('aria-label', name === 'full' ? 'Show the map' : 'Show more of the list');
    if (now) sizeMap(name, true);
    else settle = setTimeout(() => { sheet.classList.remove('is-settling'); if (inSheet()) sizeMap(name, true); if (redraw) { redraw = false; draw(); } }, 300);
    if (ready) history.replaceState({ ...history.state, sheet: name }, '');
  }
  grip.addEventListener('click', () => { if (!grip.dragged) setSheet({ peek: 'half', half: 'full', full: 'peek' }[stop]); });
  grip.addEventListener('keydown', e => {
    const by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (by) { e.preventDefault(); setSheet(STOPS[Math.min(2, Math.max(0, STOPS.indexOf(stop) + by))]); }
  });
  tabs.addEventListener('click', () => { if (inSheet() && stop === 'peek') setSheet('half'); });
  $('trail-search').addEventListener('focus', () => { if (inSheet()) setSheet('full'); });
  // Sorting and filters need room to open
  sheet.querySelector('.panel-sort').addEventListener('click', () => { if (inSheet() && stop !== 'full') setSheet('full', true); }, true);
  const showMap = () => { if (inSheet() && stop === 'full') setSheet('half', true); };

  let drag = null, redraw = false;
  function dragStart(x, y, target) {
    drag = inSheet() && !target.closest('.dd-list') ? { x, y, from: tall(), last: y, at: performance.now(), speed: 0, head: !!target.closest('.sheet-grip, .show-switch'), on: null } : null;
    grip.dragged = false;
  }
  // Returns true while the sheet is being dragged; otherwise the finger is scrolling the list
  function dragMove(x, y) {
    if (!drag) return false;
    const h = heights(), up = drag.y - y;
    if (drag.on === null) {
      if (Math.max(Math.abs(up), Math.abs(x - drag.x)) < 4) return false;
      drag.on = Math.abs(up) >= Math.abs(x - drag.x) && (drag.head || (up > 0 ? drag.from < h.full - 1 : sheet.scrollTop <= 0));
      if (drag.on) { clearTimeout(settle); sheet.classList.remove('is-settling'); grip.dragged = true; if (stop !== 'peek') sizeMap('peek'); }
    }
    if (!drag.on) return false;
    const now = performance.now();
    drag.speed = 0.6 * drag.speed + 0.4 * (drag.last - y) / Math.max(1, now - drag.at);
    drag.last = y; drag.at = now;
    sheet.style.height = `${Math.min(h.full, Math.max(h.peek, drag.from + up))}px`;
    return true;
  }
  function dragEnd() {
    if (drag?.on) {
      setTimeout(() => { grip.dragged = false; }, 100); // the click that follows a drag isn't a tap
      const h = heights(), at = tall(), speed = performance.now() - drag.at > 90 ? 0 : drag.speed;
      const near = [...STOPS].sort((a, b) => Math.abs(h[a] - at) - Math.abs(h[b] - at))[0];
      setSheet(speed > 0.3 ? STOPS.find(n => h[n] > at + 1) || 'full' : speed < -0.3 ? [...STOPS].reverse().find(n => h[n] < at - 1) || 'peek' : near);
    }
    drag = null;
  }
  sheet.addEventListener('touchstart', e => { if (e.touches.length === 1) dragStart(e.touches[0].clientX, e.touches[0].clientY, e.target); else dragEnd(); }, { passive: true });
  sheet.addEventListener('touchmove', e => { if (dragMove(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault(); }, { passive: false });
  sheet.addEventListener('touchend', dragEnd);
  sheet.addEventListener('touchcancel', dragEnd);
  // With a mouse, in a narrow window, the top of the sheet drags it
  sheet.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button || !e.target.closest('.sheet-grip, .show-switch')) return;
    dragStart(e.clientX, e.clientY, e.target);
    const move = m => { if (dragMove(m.clientX, m.clientY)) m.preventDefault(); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', () => { removeEventListener('pointermove', move); dragEnd(); }, { once: true });
  });

  function placeStatus() { if (inSheet()) tabs.after($('trail-status')); else statusSpot.after($('trail-status')); }
  function measure() {
    const bar = document.querySelector('body > nav');
    if (!bar.querySelector('.nav-menu.open')) root.style.setProperty('--app-top', `${bar.getBoundingClientRect().height}px`);
    if (inSheet() && !drag) setSheet(stop, true);
  }
  function fitControls() {
    root.classList.toggle('map-app', phone.matches);
    if (phone.matches) { $('list-toggle').after(near); sheet.prepend(grip); sheet.append(...notes); }
    else { nearSpot.after(near); grip.remove(); page.append(...notes); sheet.style.height = ''; }
    mapOnly(explorer.classList.contains('map-only'));
    measure();
    map.invalidateSize({ animate: false });
  }
  fitControls();
  if (phone.matches) fromAddress();
  phone.addEventListener('change', fitControls);
  addEventListener('resize', measure);
  if (phone.matches) { if (history.state?.mapFull) mapOnly(true); }
  else try { if (sessionStorage.getItem('teton-map-only')) mapOnly(true); } catch {}

  map.on('moveend', () => {
    const c = map.getCenter();
    if (ready) history.replaceState(history.state, '', mapUrl(map.getZoom(), [c.lat, c.lng]));
    // Not while the sheet is dragged: redrawing would take away the row under your finger, and end the drag
    if (ready && drag?.on) redraw = true;
    else if (ready) { limit = 60; draw(); }
  });
  setTrails(all);
  draw();
  ready = true;
  // Sent here from another state's map by Near me
  if (new URLSearchParams(location.search).get('near') === 'me') { history.replaceState(null, '', mapUrl()); near.click(); }
})();

/* ===== trail.html: one trail ===== */
(function setupTrailPage() {
  const page = document.getElementById('trail-page');
  if (!page) return;
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  // Some trail pages were only a piece of a famous hike, so their links open the full one
  const whole = (q.get('state') || '').toUpperCase() === TRAIL_STATE && fullFor(q.get('trail'));
  if (whole) { location.replace(trailUrl(whole)); return; }
  const t = (q.get('state') || '').toUpperCase() === TRAIL_STATE && trailsOf().find(x => x.slug === q.get('trail'));
  if (!t) {
    document.title = 'Trail not found | Teton';
    $('trail-name').textContent = 'Trail not found';
    $('trail-summary').innerHTML = `That link doesn’t match a trail. Try the search box, or <a href="${mapUrl()}">look on the trail map</a>.`;
    $('trail-body').hidden = true;
    return;
  }
  const state = STATES[TRAIL_STATE].name;
  document.title = `${t.name}, ${state} | Teton`;
  document.querySelector('meta[name="description"]').content = `${t.name} in ${t.county || state}: map, distance, climb, and elevation.`;
  $('trail-name').textContent = t.name;
  $('trail-kind').textContent = [t.full ? 'Full hike' : 'Trail', peaksOn(t).length && '14er', (classesOn(t).at(-1) || [])[2], [t.county, state].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  const placeLink = p => make('a', { textContent: p[0], href: p[1] ? `place.html?state=${TRAIL_STATE}&place=${p[1]}&in=local` : placeUrl(p[0], TRAIL_STATE) });
  const climbs = t.up >= 100 ? `, climbing ${num(t.up)} feet` : t.up >= 0 ? ', mostly flat' : '';
  const theLead = /^(BLM land|.*\b(Forest|Wilderness|Refuge|Monument|Area|Grassland)$)/.test(t.places[0]?.[0] || '') && !/^BLM/.test(t.places[0][0]) ? 'the ' : '';
  $('trail-summary').append(t.part ? 'The stretches of this long trail on record under its own name. Other parts are listed under local trail names. ' : '',
    t.full ? `${t.loop ? `${/^8/.test(t.total) ? 'An' : 'A'} ${roundTrip(t)}` : roundTrip(t)}${t.up < 20 ? ', mostly flat' : `, climbing ${num(t.up)} feet${t.down ? ' on the way back' : ''}`}` : t.branches ? `${milesLong(t.miles)} of trail in all${t.high - t.low >= 100 ? `, between ${num(t.low)} and ${num(t.high)} feet` : ''}` : t.loop ? `A ${milesLong(t.miles).replace(/ miles?$/, '-mile')} loop${climbs}` : `${milesLong(t.miles)} one way${climbs}`,
    ...(t.places[0] ? [/ Trail$/.test(t.places[0][0]) ? ', on the ' : `, in ${theLead}`, t.places[0][0]] : t.county ? [`, in ${t.county}`] : []), '.');
  const out = (href, text, cls = '') => make('a', { href, textContent: text, className: cls, target: '_blank', rel: 'noopener' });
  const { last, link, note = last && 'This is only the last stretch. You have to hike other trails to reach it, so plan for a longer day.' } = hikeNote(t);
  if (t.full) {
    $('trail-summary').after(make('p', { className: 'hike-about', textContent: t.about }), ...(t.now ? [make('p', { className: 'trail-note', id: 'trail-now' }, t.now, ' ', out(...t.link))] : []));
    document.querySelector('meta[name="description"]').content = `${t.name}, ${state}: ${roundTrip(t)}. ${t.about}`;
  }
  // A trail that's one piece of a full hike points to it
  const wholes = fullHikes.filter(h => h.part?.includes(t.slug));
  if (wholes.length) $('trail-summary').after(make('p', { className: 'trail-note' }, 'For the whole hike, with parking and permits, see ', ...wholes.flatMap((h, i) => [...(i ? [' or '] : []), make('a', { href: trailUrl(h), textContent: h.name })]), '.'));
  if (note) $('trail-summary').after(make('p', { className: 'trail-note' }, note, ...(link ? [' ', out(...link)] : [])));

  $('trail-actions').append(out(`https://www.google.com/maps/dir/?api=1&destination=${(t.lot || t.at).join(',')}`, t.lot ? 'Directions to parking' : 'Directions to the start', 'tile-btn'));
  const save = make('button', { type: 'button', className: 'tile-btn', textContent: 'Save the route (GPX)' });

  // Save hike and I hiked this: kept in this browser, and listed on hikes.html
  const key = SavedHikes.key(TRAIL_STATE, t.slug);
  const keep = make('button', { type: 'button', className: 'tile-btn keep-hike' }), did = make('button', { type: 'button', className: 'tile-btn did-hike' });
  const told = make('p', { className: 'hike-status', hidden: true });
  told.setAttribute('role', 'status');
  let removed = null; // so saving again right away keeps the date
  const showSaved = () => {
    const h = SavedHikes.get(key);
    keep.textContent = h ? 'Saved' : 'Save hike';
    did.textContent = h && h.done ? 'Hiked' : 'I hiked this';
    keep.setAttribute('aria-pressed', String(!!h));
    did.setAttribute('aria-pressed', String(!!(h && h.done)));
  };
  // Save for offline: the page, its photo, and the map along the route, to open without signal
  const offline = make('button', { type: 'button', className: 'tile-btn', textContent: 'Save for offline', hidden: !Offline.works, disabled: true });
  let isOffline = false;
  const showOffline = async () => {
    isOffline = await Offline.has(key);
    offline.textContent = isOffline ? 'Remove offline copy' : 'Save for offline';
  };
  const keepIt = (ok, ...text) => {
    told.replaceChildren(...(ok ? text : ['This browser isn’t letting us save hikes. Private windows often block it.']));
    told.hidden = false;
    showSaved();
  };
  const myHikes = (hash = '') => make('a', { href: `hikes.html${hash}`, textContent: 'My hikes' });
  const fresh = () => ({ name: t.name, facts: trailFacts(t), place: t.places[0] ? t.places[0][0] : t.county, miles: t.total || t.miles, up: t.up >= 0 ? t.up : null, high: t.high > 0 ? t.high : null, at: Date.now(), done: null });
  keep.addEventListener('click', () => {
    const h = SavedHikes.get(key);
    if (h) { removed = h; keepIt(SavedHikes.remove(key), 'Removed from ', myHikes(), isOffline ? ', along with its offline copy.' : '.'); Offline.remove(key).then(showOffline); }
    else keepIt(SavedHikes.set(key, removed || fresh()), 'Saved to ', myHikes(removed && removed.done ? '#done' : ''), ' on this device.');
  });
  did.addEventListener('click', () => {
    const h = SavedHikes.get(key) || fresh();
    if (h.done) keepIt(SavedHikes.set(key, { ...h, done: null }), 'Moved back to the hikes you want to do in ', myHikes(), '.');
    else keepIt(SavedHikes.set(key, { ...h, done: todayIs() }), 'Nice. It’s marked done in ', myHikes('#done'), ...(peaksOn(t).some(p => !p[2]) ? [' and on your ', make('a', { href: '14ers.html', textContent: '14er checklist' })] : []), '.');
  });
  // Hikes saved from a page this one replaced move here
  (t.same || []).forEach(slug => {
    const old = SavedHikes.get(SavedHikes.key(TRAIL_STATE, slug));
    if (old && (SavedHikes.get(key) || SavedHikes.set(key, { ...fresh(), at: old.at, done: old.done }))) SavedHikes.remove(SavedHikes.key(TRAIL_STATE, slug));
  });
  SavedHikes.onChange(showSaved);
  showSaved();
  showOffline();
  $('trail-actions').prepend(keep, did, offline);
  $('trail-actions').after(told);
  $('trail-actions').append(save, t.full ? out(...t.link, 'tile-btn') : out(`https://www.google.com/search?q=${encodeURIComponent(`${t.name} ${t.places[0] ? t.places[0][0] : t.county} ${state}`)}`, 'Find the official page', 'tile-btn'));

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
    fact('Distance', t.full ? `${roundTrip(t)}${t.by ? ` (${t.by})` : ', measured on our map'}` : back && !last ? `${milesLong(t.miles)} one way, ${milesLong(t.miles * 2)} there and back` : trailLength(t));
    fact('Climb', t.full && t.up < 20 ? 'Mostly flat' : t.full ? `${num(t.up)} ft${t.down ? ', all on the way back' : ''}` : t.up >= 0 && `${num(t.up)} ft up${down >= 50 ? `, ${num(down)} ft down` : ''}`);
    fact('Elevation', `${num(t.low)} to ${num(t.high)} ft`);
    fact(peaksOn(t).length > 1 ? '14ers' : '14er', ...peaksOn(t).flatMap(([peak, ft, left], i) => [...(i ? ['; '] : []), make('a', { href: peakUrl(peak), textContent: peak }), `, ${num(ft)} ft${left ? `. This trail’s record ends about ${left} mile from the top.` : ''}`]));
    const classes = classesOn(t), same = new Set(classes.map(c => c[2])).size === 1;
    fact('Class', classes.length && `${same ? `${classes[0][2]}. ${classes[0][3]}` : classes.map(([peak, , name, means]) => `${peak}: ${name}. ${means}`).join(' ')} That’s for the mountain’s easiest standard route in summer.`);
    fact('Effort', t.effort && `${EFFORT[t.effort]} (our estimate)`);
    fact('Time', t.time ? `${t.time[0].toUpperCase()}${t.time.slice(1)}` : !last && t.up >= 0 && t.miles <= 15 && `${hours(back ? t.miles * 2 : t.miles, back ? t.up + down : t.up)} on foot${back ? ', there and back' : ''}`);
    fact('Surface', t.surface);
    fact('Hiking season', t.season[0] && `${span(t.season[0])} in Forest Service records`);
    fact('Bikes', rule(t.bikes, t.season[1]));
    fact('Horses', rule(t.horses, t.season[2]));
    fact('Motor vehicles', t.motor && 'Shared with motorcycles or off-road vehicles');
    fact('Runs through', ...t.places.flatMap((p, i) => (i ? [', ', placeLink(p)] : [placeLink(p)])));
    fact('Trail number', t.number);
    fact('Trails it follows', ...trailsOf().filter(x => t.follows?.includes(x.slug)).flatMap((x, i) => [...(i ? [', '] : []), make('a', { href: trailUrl(x), textContent: x.name })]));
    if (t.osm) fact('Mapped by', make('a', { href: OSM_LINK, target: '_blank', rel: 'noopener', textContent: 'OpenStreetMap contributors' }));
    else fact('On record with', t.joined ? `${t.source || 'The U.S. Geological Survey'}. We joined the trails it follows into one route.` : t.source);
  }
  facts();
  if (t.full) {
    if (t.photo) $('hike-photo').append(placePhoto(t.name, t.photo));
    else $('hike-plan').classList.add('no-photo');
    const plan = (label, text, ...more) => { if (text) $('hike-plan-facts').append(make('div', {}, make('dt', { textContent: label }), make('dd', {}, text, ...more))); };
    plan('Parking', t.park);
    plan('Permits', t.permit);
    plan('Dogs', t.dogNote || { n: 'Not allowed', leash: 'Allowed on a leash' }[t.dogs]);
    plan('Good to know', t.know);
    plan('Check first', out(...t.link), ...(t.more ? [', ', out(...t.more)] : []));
    $('hike-plan').hidden = false;
  }
  $('trail-source').textContent = `${t.full ? 'Route from OpenStreetMap, and climb measured from U.S. Geological Survey elevation data unless the park gives its own. Parking, permits, and rules were checked in January 2027.' : t.osm ? 'Route from OpenStreetMap, and climb measured from U.S. Geological Survey elevation data, December 2026.' : 'Route, length, and climb from the U.S. Geological Survey, December 2026.'} Routes are simplified and may be out of date, so carry a proper map and check for closures before you go.`;
  $('trail-rules').textContent = t.full ? [t.route, 'Effort is our estimate.', 'Volunteers mapped this route, so follow the signs if they differ.'].filter(Boolean).join(' ') : (t.warning ? `${t.warning} We rate it ${EFFORT[t.effort].toLowerCase()} for that reason. ` : '') + 'Effort counts distance and climb only, not drop-offs, heat, or water crossings. ' + (t.osm
    ? 'Volunteers mapped this trail, not the park. Check with the park that it’s open, and for rules on bikes, horses, dogs, and permits.'
    : t.source === 'U.S. Forest Service'
    ? 'Bike, horse, and season rules are from the Forest Service. Dogs, permits, and closures aren’t listed here, so check before you go.'
    : 'We don’t have reliable rules for bikes, horses, dogs, or permits on this trail, so check with whoever runs it before you go.');

  const map = baseMap('trail-map', { scrollWheelZoom: false, dragging: !L.Browser.mobile });
  map.setView(t.at, 13);
  $('trail-big').href = mapUrl(13, t.at);
  const route = L.layerGroup().addTo(map);
  save.disabled = true;

  // Full screen, and where you are. Your location stays on this device and works without signal.
  const bar = make('div', { className: 'map-bar' }), wide = make('button', { type: 'button', textContent: 'Full screen' }), me = make('button', { type: 'button', textContent: 'Where am I?' }), heard = make('span', { hidden: true });
  heard.setAttribute('role', 'status');
  bar.append(wide, me, heard);
  L.DomEvent.disableClickPropagation(bar);
  L.DomEvent.disableScrollPropagation(bar);
  $('trail-map').append(bar);
  const setWide = on => {
    document.documentElement.classList.toggle('trail-map-wide', on);
    wide.textContent = on ? 'Close map' : 'Full screen';
    map.scrollWheelZoom[on ? 'enable' : 'disable']();
    if (L.Browser.mobile) map.dragging[on ? 'enable' : 'disable']();
    const view = map.getBounds();
    map.invalidateSize({ pan: false });
    if (on) map.fitBounds(view);
  };
  const isWide = () => document.documentElement.classList.contains('trail-map-wide');
  // The phone's Back button closes the full-screen map instead of leaving the page
  wide.addEventListener('click', () => { if (isWide()) history.back(); else { history.pushState({ map: 1 }, ''); setWide(true); } });
  addEventListener('popstate', () => { if (isWide()) setWide(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isWide()) history.back(); });
  if (history.state?.map) history.replaceState(null, '');
  let watching = null, dot = null, line = [t.at];
  const hear = text => { heard.textContent = text; heard.hidden = !text; };
  const stop = () => { navigator.geolocation.clearWatch(watching); watching = null; if (dot) dot.remove(); dot = null; me.textContent = 'Where am I?'; };
  me.addEventListener('click', () => {
    if (watching !== null) { stop(); hear(''); return; }
    if (!('geolocation' in navigator)) { hear('This browser can’t share your location.'); return; }
    me.textContent = 'Finding you…';
    hear('');
    watching = navigator.geolocation.watchPosition(({ coords }) => {
      const at = [coords.latitude, coords.longitude];
      if (dot) { dot.eachLayer(l => l.setLatLng(at)); dot.area.setRadius(coords.accuracy); return; }
      const area = L.circle(at, { radius: coords.accuracy, weight: 1, color: SKY, fillColor: SKY, fillOpacity: 0.12, interactive: false });
      dot = L.layerGroup([area, L.circleMarker(at, { radius: 8, weight: 3, color: '#fffdf8', fillColor: '#1f6fd6', fillOpacity: 1, interactive: false })]).addTo(map);
      dot.area = area;
      me.textContent = 'Hide me';
      const away = Math.min(...line.map(p => milesBetween(p, at)));
      if (away < 5) map.fitBounds(map.getBounds().extend(at));
      else hear(`You’re about ${milesText(away)} from this trail.`);
    }, e => {
      if (dot) return; // a lost fix keeps the last spot
      stop();
      hear(e.code === 1 ? 'Your browser is blocking your location. Allow it in settings.' : 'Couldn’t find you. Try again with a clear view of the sky.');
    }, { enableHighAccuracy: true, timeout: 45000, maximumAge: 15000 });
  });
  routeOf(t).then(([lines, steps, drop]) => {
    const ll = drawLines(lines);
    line = ll.flat();
    Conditions.showFires($('trail-fires'), line);
    L.polyline(ll, { color: '#fffdf8', weight: 8, opacity: 0.9, interactive: false }).addTo(route);
    L.polyline(ll, { color: INK, weight: 4, interactive: false }).addTo(route);
    L.circleMarker(ll[0][0], { radius: 7, weight: 3, color: '#fffdf8', fillColor: SKY, fillOpacity: 1 }).bindTooltip(t.branches ? 'On this trail' : t.loop ? 'Start and finish' : t.joined ? 'Start' : 'Lower end').addTo(route);
    map.fitBounds(L.latLngBounds(ll.flat()), { padding: [28, 28], maxZoom: 16 });
    const c = map.getCenter();
    $('trail-big').href = mapUrl(Math.max(11, Math.min(15, map.getZoom())), [c.lat, c.lng]);
    down = drop || 0;
    facts();
    save.disabled = false;
    offline.disabled = false;
    offline.addEventListener('click', async () => {
      const tell = (...text) => { told.replaceChildren(...text); told.hidden = false; };
      if (isOffline) { await Offline.remove(key); await showOffline(); tell('The offline copy is gone. The hike is still in ', myHikes(), '.'); return; }
      if (navigator.onLine === false) { tell('You’re offline now. Connect to save this hike.'); return; }
      offline.disabled = true;
      offline.textContent = 'Saving…';
      tell('Keep this page open while it saves.');
      try {
        const { bytes, close } = await Offline.save(key, { lines: ll, tileUrl: (z, x, y) => `https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/${z}/${y}/${x}`, onProgress: n => { offline.textContent = `Saving ${n}%`; } });
        if (!SavedHikes.get(key)) SavedHikes.set(key, fresh());
        showSaved();
        tell(`Saved for offline (${Offline.sizeText(bytes)}). Without signal, open it from `, myHikes(), `. ${close ? '' : 'This trail is long, so its closest map views aren’t included. '}Test it in airplane mode before you go.`);
      } catch (e) {
        tell(e.name === 'BlockedError' ? 'This browser can’t keep pages for offline. Try Safari or Chrome, and not a private window.' : e.name === 'QuotaExceededError' ? 'There isn’t enough room on this device. Remove another offline hike and try again.' : 'That didn’t finish saving. Check your connection and try again.');
      }
      offline.disabled = false;
      showOffline();
    });
    save.addEventListener('click', () => {
      const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Teton" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><desc>${t.osm ? 'Route © OpenStreetMap contributors, under the Open Database License (openstreetmap.org/copyright).' : 'Route from the U.S. Geological Survey.'} Simplified, so don't rely on it alone.</desc></metadata>\n<trk><name>${esc(t.name)}</name>${ll.map(l => `<trkseg>${l.map(([a, b]) => `<trkpt lat="${a.toFixed(5)}" lon="${b.toFixed(5)}"/>`).join('')}</trkseg>`).join('')}</trk>\n</gpx>\n`;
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
    $('profile-start').textContent = `${t.loop || t.joined ? 'Start' : 'Lower end'}: ${num(ft[0])} ft`;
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

  Conditions.showWeather($('trail-weather'), { key, at: t.at, high: t.high });

  // Live alerts for national parks. A closure we wrote down ourselves gives way once the park's own list has loaded.
  ParkAlerts.show($('park-alerts'), { state: TRAIL_STATE, slugs: t.places.map(p => p[1] || slugOf(p[0])), trail: t.name })
    .then(({ live }) => { if (live && t.nowLive) $('trail-now').remove(); });

  trailsOf().filter(x => x !== t).map(x => [x, milesBetween(t.at, x.at)]).sort((a, b) => a[1] - b[1]).slice(0, 8)
    .forEach(([x, away]) => $('trail-nearby').append(make('li', {}, trailRow(x, { away }))));
})();

/* ===== Place pages, in states with trails: the trails inside ===== */
(function setupPlaceTrails() {
  const section = document.getElementById('place-trails-section');
  const q = new URLSearchParams(location.search);
  if (!section || !TRAIL_STATE) return;
  const local = q.get('in') === 'local';
  const key = q.get('place');
  const add = (tag, props) => new Promise((done, fail) => document.head.append(make(tag, { ...props, onload: done, onerror: fail })));
  Promise.all([add('script', { src: `js/data/trails/${TRAIL_STATE}.js${VERSION}` }),
    OSM_TRAIL_STATES.includes(TRAIL_STATE) && add('script', { src: `js/data/trails/osm/${TRAIL_STATE}.js${VERSION}` }).catch(() => {})]).then(async () => {
    const here = trailsOf().filter(t => t.places.some(p => (local ? p[1] === key : !p[1] && slugOf(p[0]) === key)));
    if (!here.length) return;
    await Promise.all([add('link', { rel: 'stylesheet', href: `js/vendor/leaflet/leaflet.css${VERSION}` }), add('script', { src: `js/vendor/leaflet/leaflet.js${VERSION}` })]);
    section.hidden = false;
    const FIRST = 12;
    document.getElementById('trails-title').textContent = `${here.length.toLocaleString()} ${here.length === 1 ? 'trail' : 'trails'} here`;
    const list = document.getElementById('place-trails'), more = document.getElementById('place-trails-more');
    const sorted = [...here].sort((a, b) => byKnown(a, b) || b.miles - a.miles);
    let shown = 0;
    const next = n => { sorted.slice(shown, shown + n).forEach(t => list.append(make('li', {}, trailRow(t)))); shown += n; more.hidden = shown >= sorted.length; more.textContent = `Show more (${Math.max(0, sorted.length - shown).toLocaleString()} left)`; };
    next(FIRST);
    more.addEventListener('click', () => { const from = shown; next(60); list.querySelectorAll('.place-row')[from]?.focus({ preventScroll: true }); });
    const map = baseMap('place-trail-map', { scrollWheelZoom: false, dragging: !L.Browser.mobile });
    map.fitBounds(L.latLngBounds(here.map(t => t.at)), { padding: [30, 30], maxZoom: 14 });
    trailLayers(map)(here);
    const c = map.getCenter();
    document.getElementById('place-trails-big').href = mapUrl(map.getZoom(), [c.lat, c.lng]);
  }).catch(() => {});
})();
