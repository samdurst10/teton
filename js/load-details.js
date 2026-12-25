/* State pages and place pages: load that state's records (js/data/places/XX.js) before app.js runs.
   City and county parks are in a second, larger file, loaded here only for a local park's own page. */
(() => {
  const q = new URLSearchParams(location.search);
  const code = (q.get('code') || q.get('state') || '').toUpperCase();
  if (!Object.hasOwn(STATES, code)) return;
  const version = new URL(document.currentScript.src).search;
  const add = file => document.write(`<script src="js/data/places/${file}.js${version}"><\/script>`);
  add(code);
  if (q.get('in') === 'local') add(`${code}-local`);
})();
