/* Teton — weather and wildfires, straight from the government to this browser. No keys needed.
   Weather: the National Weather Service (api.weather.gov), for trail pages. It can take ten seconds or more, so nothing waits for it.
   Wildfires: the National Interagency Fire Center's current fires, for every trail map and trail page.
   The last answers are kept in this browser, so a saved hike still shows them without signal. Load before trails.js. */
const Conditions = (() => {
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const out = (href, text) => el('a', { href, textContent: text, target: '_blank', rel: 'noopener' });
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
  const keep = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* full, or storage is off */ } };
  const MINUTE = 60000;
  const when = at => new Date(at).toLocaleString('en-US', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });

  async function ask(url, tries = 2) {
    for (let n = 1; ; n++) {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
        if (!r.ok) throw new Error(r.status);
        const d = await r.json();
        if (d.error) throw new Error(d.error.message);
        return d;
      } catch (e) {
        if (n >= tries || navigator.onLine === false) throw e;
        await new Promise(done => setTimeout(done, 1500));
      }
    }
  }

  /* ===== Weather ===== */
  const WEATHER = 'teton-weather', MOST = 15; // how many trails' forecasts to keep
  async function forecast(key, [lat, lon]) {
    const all = read(WEATHER) || {}, old = all[key];
    const age = old ? Date.now() - old.at : Infinity;
    if (age >= 0 && age < 30 * MINUTE) return { ...old, fresh: true };
    if (navigator.onLine === false) return old || null;
    const at = `${+lat.toFixed(4)},${+lon.toFixed(4)}`;
    try {
      const warned = ask(`https://api.weather.gov/alerts/active?point=${at}`).catch(() => null);
      const { properties: p } = await ask(`https://api.weather.gov/points/${at}`);
      const { properties: f } = await ask(p.forecast);
      const warnings = await warned;
      const now = {
        at: Date.now(), zone: p.timeZone, feet: f.elevation && f.elevation.value != null ? Math.round(f.elevation.value / 0.3048) : null,
        sun: p.astronomicalData ? [p.astronomicalData.sunrise, p.astronomicalData.sunset] : null,
        days: daysOf(f.periods),
        warnings: warnings && (warnings.features || []).map(({ properties: w }) => ({ event: w.event, ends: w.ends || w.expires })),
      };
      if (!now.days.length) throw new Error('No forecast');
      const rest = Object.entries({ ...(read(WEATHER) || {}), [key]: now }).sort((a, b) => b[1].at - a[1].at).slice(0, MOST);
      keep(WEATHER, Object.fromEntries(rest));
      return { ...now, fresh: true };
    } catch (e) { return old || null; }
  }
  // The service sends each day and night on its own; this pairs them up
  function daysOf(periods) {
    const days = [];
    (periods || []).forEach(p => {
      const last = days[days.length - 1];
      if (!p.isDaytime && last && last.high != null && last.low == null) { last.low = p.temperature; return; }
      const wet = (p.probabilityOfPrecipitation && p.probabilityOfPrecipitation.value) || 0;
      days.push({ name: p.name, date: p.startTime.slice(0, 10), [p.isDaytime ? 'high' : 'low']: p.temperature, sky: p.shortForecast, wet, wind: p.windSpeed || '' });
    });
    return days;
  }
  function dayCard(d) {
    const kind = /snow|flurr|blizzard/i.test(d.sky) ? (/rain|shower(?!s? )|drizzle/i.test(d.sky.replace(/snow showers?/ig, '')) ? 'rain or snow' : 'snow') : 'rain';
    const temp = el('span', { className: 'day-temp' }, d.high != null ? el('strong', { textContent: `${d.high}°` }) : '', d.low != null ? el('span', { textContent: `${d.high != null ? ' / ' : 'Low '}${d.low}°` }) : '');
    return el('li', {}, el('span', { className: 'day-name', textContent: d.name }), temp,
      el('span', { className: 'day-sky', textContent: d.sky.replace(/ then /g, ', then ') }),
      el('span', { className: 'day-more', textContent: [d.wet >= 15 && `${d.wet}% chance of ${kind}`, d.wind && `Wind ${d.wind}`].filter(Boolean).join(' · ') }));
  }
  async function showWeather(box, { key, at, high }) {
    const title = el('h2', { id: 'weather-title', textContent: 'Weather' });
    const page = out(`https://forecast.weather.gov/MapClick.php?lat=${at[0].toFixed(4)}&lon=${at[1].toFixed(4)}`, 'Full forecast');
    box.setAttribute('aria-labelledby', 'weather-title');
    box.hidden = false;
    box.replaceChildren(title, el('p', { className: 'panel-note', textContent: 'Getting the forecast…' }));
    const w = await forecast(key, at);
    // Days that have passed are no use, which matters for a forecast kept from before
    const today = w && new Intl.DateTimeFormat('en-CA', { timeZone: w.zone }).format(new Date());
    const days = w ? w.days.filter(d => d.date >= today).slice(0, 5) : [];
    if (!days.length) {
      box.replaceChildren(title, el('p', { className: 'panel-note' }, navigator.onLine === false ? 'You’re offline, so there’s no forecast.' : 'The forecast didn’t load. ', ...(navigator.onLine === false ? [] : [page, '.'])));
      return;
    }
    const time = (s, more) => new Date(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: w.zone, ...more });
    const [rise, set] = (w.sun || []).map(s => Date.parse(s));
    const sun = rise > 1e12 && set > rise && set - rise < 864e5 ? `Sunrise ${time(rise)}, sunset ${time(set)}.` : ''; // missing where the sun stays up or down
    const warn = (w.warnings || []).filter((x, i, a) => (!x.ends || Date.parse(x.ends) > Date.now()) && a.findIndex(y => y.event === x.event) === i);
    const until = s => {
      const said = new Date(s).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', timeZone: w.zone });
      // "Saturday 12 AM" is easy to misread, so it's midnight on the day that's ending
      return / 12\sAM$/.test(said) ? `midnight ${new Date(Date.parse(s) - 36e5).toLocaleString('en-US', { weekday: 'long', timeZone: w.zone })}` : said;
    };
    const above = w.feet != null && high - w.feet;
    box.replaceChildren(title,
      ...(warn.length ? [el('p', { className: 'trail-note' }, `${warn.map(x => `${x.event}${x.ends ? ` until ${until(x.ends)}` : ''}`).join('. ')}. `, out(page.href, 'Read it'))] : []),
      el('ul', { className: 'day-list' }, ...days.map(dayCard)),
      el('p', { className: 'panel-note' }, [sun, w.feet != null && `Forecast for about ${w.feet.toLocaleString()} feet, near the start.`, above >= 1500 && `The trail climbs about ${(Math.round(above / 100) * 100).toLocaleString()} feet above that, where it’s colder and windier.`, `From the National Weather Service, checked ${when(w.at)}.${w.fresh ? '' : ' That may be out of date.'}`].filter(Boolean).join(' '), ' ', page));
  }

  /* ===== Wildfires ===== */
  const FIRES = 'teton-fires', BASE = 'https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/';
  const query = (layer, where, fields, more = '') => `${BASE}${layer}/FeatureServer/0/query?where=${encodeURIComponent(where)}&outFields=${fields}&outSR=4326&geometryPrecision=4&f=geojson${more}`;
  // Fires still burning: not out, not fully contained, and at least 10 acres, or 1 acre if they started in the last two days
  const burning = (p = '') => `${p}IncidentTypeCategory='WF' AND ${p}FireOutDateTime IS NULL AND ${p}ContainmentDateTime IS NULL AND (${p}PercentContained IS NULL OR ${p}PercentContained<100) AND (${p}IncidentSize>=10 OR (${p}IncidentSize>=1 AND ${p}FireDiscoveryDateTime>CURRENT_TIMESTAMP - INTERVAL '2' DAY))`;
  let asked = null;
  // Resolves to { at, fires, fresh }, or null when there's nothing to go on
  const fires = () => (asked ||= (async () => {
    const old = read(FIRES), age = old ? Date.now() - old.at : Infinity;
    if (age >= 0 && age < 15 * MINUTE) return { ...old, fresh: true };
    if (navigator.onLine === false) return old;
    try {
      const [points, shapes] = await Promise.all([
        ask(query('WFIGS_Incident_Locations_Current', burning(), 'IrwinID,IncidentName,IncidentSize,PercentContained,ModifiedOnDateTime_dt', '&resultRecordCount=2000')),
        ask(query('WFIGS_Interagency_Perimeters_Current', burning('attr_'), 'attr_IrwinID', '&maxAllowableOffset=0.001&resultRecordCount=2000')).catch(() => ({ features: [] })),
      ]);
      const edge = new Map(shapes.features.filter(f => f.geometry).map(f => [f.properties.attr_IrwinID, f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates]));
      const list = points.features.filter(f => f.geometry).map(({ properties: p, geometry: g }) => ({
        name: nameOf(p.IncidentName), acres: p.IncidentSize, held: p.PercentContained, on: p.ModifiedOnDateTime_dt, at: [g.coordinates[1], g.coordinates[0]], edge: edge.get(p.IrwinID) || null,
      }));
      const now = { at: Date.now(), fires: list };
      keep(FIRES, now);
      return { ...now, fresh: true };
    } catch (e) { return old; }
  })());
  const nameOf = s => {
    const n = String(s || '').trim().replace(/\s+/g, ' ');
    const plain = n === n.toUpperCase() ? n.toLowerCase().replace(/(^|[\s(/-])([a-z])/g, (m, a, b) => a + b.toUpperCase()) : n;
    return !plain ? 'Unnamed fire' : /\bfire$/i.test(plain) ? plain : `${plain} Fire`;
  };
  const sizeOf = f => [`${Math.round(f.acres).toLocaleString()} ${Math.round(f.acres) === 1 ? 'acre' : 'acres'}`, f.held != null && `${Math.round(f.held)}% contained`].filter(Boolean).join(', ');

  // Every fire on a Leaflet map, with its edge where one has been mapped
  async function addFires(map, layer) {
    const got = await fires();
    (got ? got.fires : []).forEach(f => {
      if (f.edge) f.edge.forEach(rings => L.polygon(rings.map(r => r.map(([x, y]) => [y, x])), { color: '#b3261e', weight: 2, fillColor: '#b3261e', fillOpacity: 0.18, interactive: false }).addTo(layer));
      const icon = L.divIcon({ className: 'fire-mark', iconSize: [26, 26], html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 2c.6 3.400 5.500 5.700 5.500 11.200A6 6 0 0 1 12 20a6 6 0 0 1-6-6.300c0-2.500 1.300-4.200 2.500-5.400.2 1.700.9 2.600 1.900 2.900C10.100 7.700 10.700 4.400 12.500 2z" fill="#fff"/></svg>' });
      L.marker(f.at, { icon, title: f.name, alt: f.name, keyboard: true }).bindPopup(() => el('div', { className: 'map-pop' },
        el('strong', { textContent: f.name }), el('span', { textContent: sizeOf(f) }), el('span', { textContent: `Updated ${when(f.on || got.at)}` }), out('https://inciweb.wildfire.gov/', 'Look it up on InciWeb'))).addTo(layer);
    });
  }

  const NEAR = 25; // miles
  // Miles between two [latitude, longitude] points, close enough over short distances
  const apart = ([a, b], [c, d]) => Math.hypot((c - a) * 69, (d - b) * 69.17 * Math.cos(a * Math.PI / 180));
  const inside = ([lat, lon], ring) => { let hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [x, y] = ring[i], [u, v] = ring[j]; if ((y > lat) !== (v > lat) && lon < (u - x) * (lat - y) / (v - y) + x) hit = !hit; } return hit; };
  // From anywhere on the trail to a fire's edge, or to the point it's reported at
  function milesTo(f, line) {
    const step = Math.max(1, Math.floor(line.length / 60)), spots = line.filter((p, i) => i % step === 0);
    if (!f.edge) return Math.min(...spots.map(p => apart(p, f.at)));
    if (spots.some(p => f.edge.some(rings => inside(p, rings[0])))) return 0;
    // One at a time: a big fire's edge has too many points to hand to Math.min at once
    let least = Infinity;
    for (const p of spots) for (const rings of f.edge) for (const [x, y] of rings[0]) least = Math.min(least, apart(p, [y, x]));
    return least;
  }
  async function showFires(box, line) {
    const got = await fires();
    const more = () => out('https://inciweb.wildfire.gov/', 'InciWeb');
    if (!got) {
      box.replaceChildren(el('p', { className: 'panel-note' }, 'We couldn’t check for wildfires. Look on ', more(), ' before you go.'));
      return;
    }
    const near = got.fires.map(f => ({ f, miles: milesTo(f, line) })).filter(x => x.miles <= NEAR).sort((a, b) => a.miles - b.miles);
    const stamp = `National Interagency Fire Center, checked ${when(got.at)}.${got.fresh ? '' : ' That may be out of date.'}`;
    if (!near.length) { box.replaceChildren(el('p', { className: 'panel-note', textContent: `No sizable wildfires reported within ${NEAR} miles. ${stamp}` })); return; }
    const far = ({ f, miles }) => (miles < 0.5 ? (f.edge ? 'at or next to this trail' : 'less than a mile from this trail') : `about ${Math.round(miles)} ${Math.round(miles) === 1 ? 'mile' : 'miles'} from this trail`);
    box.replaceChildren(el('h2', { textContent: near.length === 1 ? 'Wildfire nearby' : 'Wildfires nearby' }),
      ...near.slice(0, 4).map(x => el('p', { className: 'trail-note', textContent: `${x.f.name} is ${far(x)}: ${sizeOf(x.f)}.` })),
      el('p', { className: 'panel-note' }, `${near.length > 4 ? `${near.length - 4} more on the map. ` : ''}Fires move fast, and new ones may not show yet. Check `, more(), ` and the park or forest before you go. ${stamp}`));
  }
  return { showWeather, addFires, showFires, daysOf };
})();
