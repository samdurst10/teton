/* Light or dark. Loads in the <head>, before anything is drawn, so a dark page never flashes white.
   Follows the visitor's device until they pick one with the sun/moon button, then remembers their pick. */
(() => {
  const KEY = 'teton-theme', root = document.documentElement;
  const device = matchMedia('(prefers-color-scheme: dark)');
  let picked = null;
  try { picked = localStorage.getItem(KEY); } catch (e) { /* storage unavailable */ }
  if (picked !== 'dark' && picked !== 'light') picked = null;

  let button = null;
  function apply() {
    const dark = (picked || (device.matches ? 'dark' : 'light')) === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    if (button) button.setAttribute('aria-pressed', String(dark));
  }
  apply();
  device.addEventListener('change', apply);
  window.addEventListener('storage', e => { // another tab changed it
    if (e.key === KEY) { picked = e.newValue === 'dark' || e.newValue === 'light' ? e.newValue : null; apply(); }
  });

  document.addEventListener('DOMContentLoaded', () => {
    const menu = document.querySelector('.menu-toggle');
    if (!menu) return;
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.title = 'Light or dark';
    button.setAttribute('aria-label', 'Dark mode');
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20 14.6A8.3 8.3 0 0 1 9.4 4a8.3 8.3 0 1 0 10.6 10.6z"/><g class="sun"><circle cx="12" cy="12" r="4.3"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4 7 7M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"/></g></svg>';
    button.addEventListener('click', () => {
      picked = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, picked); } catch (e) { /* storage unavailable */ }
      apply();
    });
    menu.before(button);
    apply();
  });
})();
