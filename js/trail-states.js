/* The states that have trails. To add one: put its files in js/data/trails/, then add a line here.
   count must match the state's file; edges are south-west and north-east; towns are for "Start from a town".
   On the trail map and trail pages this also loads the chosen state's records, before app.js runs. */
const TRAIL_STATES = {
  AZ: {
    name: 'Arizona', count: 1990, edges: [[31.33, -114.82], [37.01, -109.04]],
    towns: { Flagstaff: [35.198, -111.651], 'Grand Canyon Village': [36.054, -112.14], Kingman: [35.189, -114.053], Page: [36.915, -111.456], Patagonia: [31.54, -110.756], Payson: [34.231, -111.325], Phoenix: [33.448, -112.074], 'Pinetop-Lakeside': [34.143, -109.96], Prescott: [34.54, -112.469], Sedona: [34.87, -111.761], 'Sierra Vista': [31.555, -110.304], Tucson: [32.222, -110.975] },
  },
  CA: {
    name: 'California', count: 9213, edges: [[32.53, -124.42], [42.01, -114.13]],
    towns: { 'Big Bear Lake': [34.244, -116.911], 'Big Sur': [36.27, -121.807], Bishop: [37.364, -118.395], Fresno: [36.738, -119.787], 'Joshua Tree': [34.135, -116.313], 'Los Angeles': [34.052, -118.244], 'Mammoth Lakes': [37.649, -118.972], 'Mount Shasta': [41.31, -122.311], 'Palm Springs': [33.83, -116.545], Redding: [40.587, -122.392], Sacramento: [38.582, -121.494], 'San Diego': [32.716, -117.161], 'San Francisco': [37.775, -122.419], 'Santa Barbara': [34.421, -119.698], 'Santa Cruz': [36.974, -122.031], 'South Lake Tahoe': [38.94, -119.977], 'Three Rivers': [36.439, -118.904], 'Yosemite Valley': [37.746, -119.59] },
  },
  CO: {
    name: 'Colorado', count: 8801, edges: [[36.99, -109.06], [41.01, -102.04]],
    towns: { Aspen: [39.191, -106.818], Boulder: [40.015, -105.27], Breckenridge: [39.482, -106.038], 'Colorado Springs': [38.834, -104.821], Denver: [39.74, -104.99], Durango: [37.275, -107.88], 'Estes Park': [40.377, -105.522], 'Fort Collins': [40.585, -105.084], 'Grand Junction': [39.064, -108.55], Salida: [38.535, -105.999], 'Steamboat Springs': [40.485, -106.832], Telluride: [37.937, -107.812] },
  },
  ID: {
    name: 'Idaho', count: 5015, edges: [[41.98, -117.25], [49.01, -111.04]],
    towns: { Boise: [43.615, -116.202], "Coeur d'Alene": [47.678, -116.78], Driggs: [43.723, -111.111], 'Idaho Falls': [43.492, -112.034], Ketchum: [43.681, -114.364], Lewiston: [46.4, -117.001], McCall: [44.911, -116.099], Pocatello: [42.871, -112.446], Salmon: [45.176, -113.896], Sandpoint: [48.277, -116.553], Stanley: [44.216, -114.931], 'Twin Falls': [42.563, -114.461] },
  },
  MT: {
    name: 'Montana', count: 3887, edges: [[44.35, -116.05], [49.01, -104.03]],
    towns: { Billings: [45.783, -108.501], Bozeman: [45.68, -111.039], Butte: [46.004, -112.535], Gardiner: [45.032, -110.706], 'Great Falls': [47.505, -111.301], Hamilton: [46.247, -114.16], Helena: [46.589, -112.039], Kalispell: [48.196, -114.313], Missoula: [46.872, -113.994], 'Red Lodge': [45.186, -109.247], 'West Yellowstone': [44.662, -111.104], Whitefish: [48.411, -114.338] },
  },
  NV: {
    name: 'Nevada', count: 1774, edges: [[35.0, -120.01], [42.01, -114.03]],
    towns: { Baker: [39.013, -114.124], 'Boulder City': [35.978, -114.832], 'Carson City': [39.164, -119.767], Elko: [40.832, -115.763], Ely: [39.253, -114.877], 'Incline Village': [39.251, -119.973], 'Las Vegas': [36.17, -115.14], Mesquite: [36.805, -114.067], Reno: [39.53, -119.814], Tonopah: [38.067, -117.23], Winnemucca: [40.973, -117.736] },
  },
  NM: {
    name: 'New Mexico', count: 1399, edges: [[31.33, -109.06], [37.01, -103.0]],
    towns: { Alamogordo: [32.9, -105.96], Albuquerque: [35.084, -106.65], Carlsbad: [32.421, -104.229], Farmington: [36.728, -108.219], Gallup: [35.528, -108.743], 'Las Cruces': [32.32, -106.764], 'Los Alamos': [35.881, -106.299], Ruidoso: [33.332, -105.673], 'Santa Fe': [35.687, -105.938], 'Silver City': [32.77, -108.28], Taos: [36.407, -105.573] },
  },
  NY: {
    name: 'New York', count: 3530, edges: [[40.49, -79.77], [45.02, -71.85]],
    towns: { Albany: [42.653, -73.757], Beacon: [41.505, -73.97], Buffalo: [42.887, -78.879], Ellicottville: [42.275, -78.673], Ithaca: [42.444, -76.502], 'Lake George': [43.426, -73.712], 'Lake Placid': [44.28, -73.98], Montauk: [41.036, -71.954], 'New Paltz': [41.748, -74.087], 'New York City': [40.754, -73.984], 'Niagara Falls': [43.095, -79.04], 'Old Forge': [43.71, -74.973], Phoenicia: [42.084, -74.314], Rochester: [43.157, -77.609], Syracuse: [43.048, -76.147], 'Watkins Glen': [42.381, -76.873] },
  },
  UT: {
    name: 'Utah', count: 3874, edges: [[36.99, -114.06], [42.01, -109.03]],
    towns: { Blanding: [37.624, -109.478], 'Cedar City': [37.677, -113.062], Escalante: [37.77, -111.602], Kanab: [37.047, -112.526], Logan: [41.737, -111.834], Moab: [38.573, -109.55], Ogden: [41.223, -111.974], 'Park City': [40.646, -111.498], Provo: [40.234, -111.659], 'Salt Lake City': [40.761, -111.891], Springdale: [37.189, -112.999], 'St. George': [37.096, -113.568], Torrey: [38.299, -111.419], Vernal: [40.456, -109.529] },
  },
  WY: {
    name: 'Wyoming', count: 1824, edges: [[40.99, -111.06], [45.01, -104.05]],
    towns: { Buffalo: [44.348, -106.699], Casper: [42.85, -106.325], Cody: [44.526, -109.056], Dubois: [43.533, -109.63], Jackson: [43.48, -110.762], Lander: [42.833, -108.731], Laramie: [41.311, -105.591], Pinedale: [42.866, -109.861], Saratoga: [41.455, -106.806], Sheridan: [44.797, -106.956], Sundance: [44.406, -104.376] },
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
