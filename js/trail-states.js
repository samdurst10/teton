/* The states that have trails. To add one: put its files in js/data/trails/, then add a line here.
   count must match the state's file; edges are south-west and north-east; towns are for "Start from a town".
   On the trail map and trail pages this also loads the chosen state's records, before app.js runs. */
const TRAIL_STATES = {
  CO: {
    name: 'Colorado', count: 8769, edges: [[36.99, -109.06], [41.01, -102.04]],
    towns: { Aspen: [39.191, -106.818], Boulder: [40.015, -105.27], Breckenridge: [39.482, -106.038], 'Colorado Springs': [38.834, -104.821], Denver: [39.74, -104.99], Durango: [37.275, -107.88], 'Estes Park': [40.377, -105.522], 'Fort Collins': [40.585, -105.084], 'Grand Junction': [39.064, -108.55], Salida: [38.535, -105.999], 'Steamboat Springs': [40.485, -106.832], Telluride: [37.937, -107.812] },
  },
  UT: {
    name: 'Utah', count: 3874, edges: [[36.99, -114.06], [42.01, -109.03]],
    towns: { Blanding: [37.624, -109.478], 'Cedar City': [37.677, -113.062], Escalante: [37.77, -111.602], Kanab: [37.047, -112.526], Logan: [41.737, -111.834], Moab: [38.573, -109.55], Ogden: [41.223, -111.974], 'Park City': [40.646, -111.498], Provo: [40.234, -111.659], 'Salt Lake City': [40.761, -111.891], Springdale: [37.189, -112.999], 'St. George': [37.096, -113.568], Torrey: [38.299, -111.419], Vernal: [40.456, -109.529] },
  },
};
const TRAIL_STATE = (() => {
  const map = document.getElementById('trail-map-page'), trail = document.getElementById('trail-page');
  const asked = (new URLSearchParams(location.search).get('state') || '').toUpperCase();
  let code = Object.hasOwn(TRAIL_STATES, asked) ? asked : null;
  if (!map && !trail) return code;
  // Links to a spot on the map from before there was a second state
  if (!code && map && location.hash.length > 1) code = 'CO';
  // The Trails link in the menu names no state, so it opens the page for finding one
  if (map) { map.hidden = !code; document.getElementById('trail-home').hidden = !!code; }
  if (!code) return null;
  const { name } = TRAIL_STATES[code];
  if (map) {
    document.title = `${name} trail map | Teton`;
    document.querySelector('meta[name="description"]').content = `${name} trails on one free map: distance, climb, and effort for each, and what’s near you.`;
    map.querySelector('h1').textContent = `${name} trails`;
    document.getElementById('trail-map').setAttribute('aria-label', `Map of ${name} trails`);
  } else {
    const back = trail.querySelector('.crumbs a');
    back.textContent = `← ${name} trails`;
    back.href = `trails.html?state=${code}`;
  }
  const version = new URL(document.currentScript.src).search;
  if (map) document.write(`<script src="js/data/places/${code}.js${version}"><\/script>`);
  document.write(`<script src="js/data/trails/${code}.js${version}"><\/script>`);
  return code;
})();
