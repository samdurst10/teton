/* Teton — the 14er checklist: 14ers.html, and the 14ers tab on the trail maps. What's checked is kept by ClimbedPeaks in saved.js. */

/* How hard the easiest standard route is, by climbing class */
const PEAK_CLASSES = [
  [1, 'Class 1', 'A hike on a clear trail.'],
  [2, 'Class 2', 'Rougher hiking, often over loose rock and sometimes off trail.'],
  [3, 'Class 3', 'Scrambling. You need your hands, and a fall could be serious.'],
  [4, 'Class 4', 'Steep climbing with big drops, where a fall could kill you. Some people use a rope.'],
  ['glacier', 'Glacier climb', 'Needs ropes, an ice axe, crampons, and glacier skills, or a guide.'],
];
const peakClass = c => (PEAK_CLASSES.find(k => k[0] === c) || [])[1] || '';

/* One mountain to check off. list: { state, say(text, undo), draw(), onlyLeft, dating }; dating is the peak whose date is being picked. */
const peakRow = (() => {
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const $ = id => document.getElementById(id);
  const long = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
  return function row([name, ft, range, trails, , level, note], climbed, list, away = '') {
    const save = (ok, text = '', undo) => { if (ok) list.say(text, undo); else list.say('This browser isn’t letting us save that. Private windows often block it.'); list.draw(); };
    const id = slugOf(name), done = climbed.get(name), facts = text => el('span', { className: 'place-facts-line' }, ...text);
    const box = el('input', { type: 'checkbox', id: `check-${id}`, checked: !!done });
    box.addEventListener('change', () => {
      const was = ClimbedPeaks.get(name), back = () => save(ClimbedPeaks.put(name, was));
      list.dating = '';
      if (box.checked) save(ClimbedPeaks.check(name), list.onlyLeft ? `${name} is checked off.` : '', list.onlyLeft && back);
      else save(ClimbedPeaks.uncheck(name), `${name} is unchecked.${done.hike ? ' The hike is still in My hikes.' : ''}`, back);
      const again = $(`check-${id}`);
      if (again) again.focus({ preventScroll: true });
    });
    const text = el('div', { className: 'peak-text' },
      el('div', {}, el('label', { className: 'place-name', htmlFor: box.id, textContent: name }), ...(level ? [' ', el('span', { className: `peak-tag${level >= 3 || level === 'glacier' ? ' peak-hard' : ''}`, textContent: peakClass(level) })] : [])),
      facts([[range, away].filter(Boolean).join(' · ')]));
    if (trails.length) text.append(facts(trails.flatMap(([slug, trail], i) => [...(i ? [', '] : []), el('a', { href: `trail.html?state=${list.state}&trail=${slug}`, textContent: trail })])));
    else if (!note && list.state !== 'AK') text.append(facts(['No trail to the top on our map']));
    if (note) text.append(facts([`${note[0]} `, el('a', { href: note[1], target: '_blank', rel: 'noopener', textContent: 'Learn more' })]));
    if (done) {
      const when = el('div', { className: 'peak-when' });
      if (list.dating === name) {
        const day = el('input', { type: 'date', value: done.date, max: todayIs(), id: 'peak-date' });
        day.setAttribute('aria-label', `Date you climbed ${name}`);
        const close = (ok = true) => { list.dating = ''; save(ok); const b = $(`when-${id}`); if (b) b.focus({ preventScroll: true }); };
        const keep = () => { if (!day.value && day.validity.badInput) return; if (day.value && !day.checkValidity()) { day.reportValidity(); return; } close(day.value === done.date || ClimbedPeaks.check(name, day.value)); };
        day.addEventListener('keydown', e => { if (e.key === 'Enter') keep(); else if (e.key === 'Escape') close(); });
        when.append(day, el('button', { type: 'button', className: 'text-btn', textContent: 'Save', onclick: keep }));
      } else {
        const b = el('button', { type: 'button', className: 'text-btn', id: `when-${id}`, textContent: done.date ? 'Change date' : 'Add date', onclick: () => { list.dating = name; list.draw(); $('peak-date').focus({ preventScroll: true }); } });
        b.setAttribute('aria-label', `${b.textContent}: ${name}`);
        when.append(el('span', { className: 'hike-date', textContent: done.date ? `Climbed ${long(done.date)}` : 'Climbed' }), b);
      }
      text.append(when);
    }
    return el('li', { id, className: `peak-row${done ? ' climbed' : ''}` }, box, text, el('span', { className: 'peak-ft', textContent: `${ft.toLocaleString()} ft` }));
  };
})();

/* ===== 14ers.html ===== */
(function setupPeaks() {
  if (!document.getElementById('peak-states')) return;
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const codes = Object.keys(PEAKS);
  const asked = (new URLSearchParams(location.search).get('state') || '').toUpperCase();
  let state = codes.includes(asked) ? asked : codes[0], list = { say, draw, onlyLeft: false, dating: '' };

  function say(text, undo) {
    $('peak-status').replaceChildren(text, ...(undo ? [' ', el('button', { type: 'button', className: 'text-btn', textContent: 'Undo', onclick: undo })] : []));
    $('peak-status').hidden = !text;
  }

  function draw() {
    list.state = state;
    const climbed = ClimbedPeaks.all(), all = PEAKS[state], count = code => PEAKS[code].filter(p => climbed.has(p[0])).length, n = count(state);
    [...$('peak-states').children].forEach((b, i) => {
      const c = count(codes[i]);
      b.textContent = `${STATES[codes[i]].name}${c ? ` (${c})` : ''}`;
      b.setAttribute('aria-pressed', String(codes[i] === state));
    });
    const words = n === all.length ? `You’ve climbed ${n === 2 ? 'both' : `all ${n}`} 14ers in ${STATES[state].name}. Incredible.` : `${n} of ${all.length} climbed`;
    if ($('peak-count').textContent !== words) $('peak-count').textContent = words;
    $('peak-note').hidden = state !== 'AK';
    $('class-key').hidden = state === 'AK';
    $('peak-bar').style.width = `${n / all.length * 100}%`;
    $('peak-left').setAttribute('aria-pressed', String(list.onlyLeft));
    $('peak-left').textContent = list.onlyLeft ? 'Show them all' : 'Only show what’s left';
    $('peak-left').hidden = !n && !list.onlyLeft;
    const sort = $('peak-sort').value, shown = all.filter(p => !list.onlyLeft || !climbed.has(p[0]));
    if (sort === 'name') shown.sort((a, b) => a[0].localeCompare(b[0]));
    const rows = peaks => el('ul', { className: 'place-list' }, ...peaks.map(p => peakRow(p, climbed, list)));
    // In groups: each one's heading, how many are climbed, and for classes what it means
    const at = sort === 'class' ? 5 : 2, groups = sort === 'class' ? PEAK_CLASSES.map(k => k[0]) : [...new Set(all.map(p => p[2]))];
    $('peak-list').replaceChildren(...(!(sort === 'range' || sort === 'class' && all.some(p => p[5])) ? [rows(shown)] : groups.flatMap(r => {
      const there = all.filter(p => p[at] === r), some = shown.filter(p => p[at] === r), means = sort === 'class' && PEAK_CLASSES.find(k => k[0] === r)[2];
      return some.length ? [el('h2', { className: 'peak-range' }, sort === 'class' ? peakClass(r) : r, ' ', el('span', { textContent: `${there.filter(p => climbed.has(p[0])).length} of ${there.length}` })), ...(means ? [el('p', { className: 'peak-means', textContent: means })] : []), rows(some)] : [];
    })));
  }

  $('class-list').append(...PEAK_CLASSES.map(([, name, means]) => el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: means }))));
  $('peak-states').append(...codes.map(code => el('button', { type: 'button', onclick: () => {
    state = code; list.dating = '';
    history.replaceState(history.state, '', `${location.pathname}?state=${code}`);
    say('');
    draw();
  } })));
  $('peak-left').addEventListener('click', () => { list.onlyLeft = !list.onlyLeft; say(''); draw(); });
  $('peak-sort').addEventListener('change', draw);
  SavedHikes.onChange(() => { list.dating = ''; draw(); });

  // A link to one mountain (14ers.html#mount-elbert) opens its state and goes to it
  function goTo() {
    const want = location.hash.slice(1), code = want && codes.find(c => PEAKS[c].some(p => slugOf(p[0]) === want));
    if (code) { state = code; list.onlyLeft = false; }
    draw();
    if (code) $(want).scrollIntoView({ block: 'center' });
  }
  addEventListener('hashchange', goTo);
  goTo();
})();
