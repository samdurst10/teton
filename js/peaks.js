/* Teton — the 14er checklist: 14ers.html, and the 14ers tab on the trail maps. What's checked is kept by ClimbedPeaks in saved.js. */

/* One mountain to check off. list: { state, say(text, undo), draw(), onlyLeft, dating }; dating is the peak whose date is being picked. */
const peakRow = (() => {
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const $ = id => document.getElementById(id);
  const long = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
  return function row([name, ft, range, trails, , note], climbed, list, away = '') {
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
      el('label', { className: 'place-name', htmlFor: box.id, textContent: name }),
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
    $('peak-bar').style.width = `${n / all.length * 100}%`;
    $('peak-left').setAttribute('aria-pressed', String(list.onlyLeft));
    $('peak-left').textContent = list.onlyLeft ? 'Show them all' : 'Only show what’s left';
    $('peak-left').hidden = !n && !list.onlyLeft;
    const sort = $('peak-sort').value, shown = all.filter(p => !list.onlyLeft || !climbed.has(p[0]));
    if (sort === 'name') shown.sort((a, b) => a[0].localeCompare(b[0]));
    const rows = peaks => el('ul', { className: 'place-list' }, ...peaks.map(p => peakRow(p, climbed, list)));
    const ranges = [...new Set(all.map(p => p[2]))];
    $('peak-list').replaceChildren(...(sort !== 'range' ? [rows(shown)] : ranges.flatMap(r => {
      const there = all.filter(p => p[2] === r), some = shown.filter(p => p[2] === r);
      return some.length ? [el('h2', { className: 'peak-range' }, r, ' ', el('span', { textContent: `${there.filter(p => climbed.has(p[0])).length} of ${there.length}` })), rows(some)] : [];
    })));
  }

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
