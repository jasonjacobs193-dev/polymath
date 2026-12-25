/* The daily session. Shows one card at a time. Every answer is saved the moment it is given, before you see whether it was right,
   so you can close the app at any point and lose nothing. */
(function () {
  const el = PM.el, st = () => PM.store.state;
  const rich = (tag, text, cls) => el(tag, { html: PM.rich(text), class: cls });
  const paras = list => [].concat(list || []).map(x => typeof x === 'string' ? rich('p', x) : x.eq ? el('div', { class: 'eq', html: PM.tex(x.eq) }) : x.list ? el('ul', {}, x.list.map(i => rich('li', i))) : x.quote ? el('blockquote', {}, rich('p', x.quote), x.by && el('cite', {}, x.by)) : figure(x));
  const button = (label, onclick, cls) => el('button', { type: 'button', class: cls || 'plain', onclick }, label);
  /* Said on every page and during a session: what was done last could not be saved. */
  const alarm = () => PM.store.trouble ? el('p', { class: 'alert', role: 'alert' }, PM.store.trouble, PM.store.rescue ? [' ', button('Save a backup', () => PM.app.backup(), 'link')] : null) : null;

  /* ---------- figures ---------- */
  const figure = f => {
    const box = el('figure', { class: 'fig' });
    if (f.map) { const m = el('div', { class: 'geo-box' + (f.tall ? ' tall' : '') }); box.append(m); whenShown(m, () => new PM.GeoMap(m, Object.assign({ label: f.cap }, f.map))); }
    else if (f.w) { const w = el('div', { class: 'widget' }); box.append(w); whenShown(w, () => { const make = PM.widgets[f.w]; if (make) make(w, f); }); }
    else if (f.bars) { const max = Math.max(...f.bars.map(b => b[1])); box.append(el('table', { class: 'bars' }, el('tbody', {}, f.bars.map(([k, v, note]) => el('tr', {}, rich('th', k), el('td', {}, el('span', { class: 'bar', style: `width:${Math.max(1.5, v / max * 100)}%` })), el('td', { class: 'n' }, note || String(v))))))); }
    else if (f.cards) box.append(el('div', { class: 'faces' }, f.cards.map(c => rich('span', c))));
    else if (f.table) box.append(el('div', { class: 'scroll' }, el('table', { class: 'data' }, el('thead', {}, el('tr', {}, f.table[0].map(h => rich('th', h)))), el('tbody', {}, f.table.slice(1).map(r => el('tr', {}, r.map((c, i) => rich(i ? 'td' : 'th', c))))))));
    if (f.cap) box.append(rich('figcaption', f.cap)); return box;
  };
  const whenShown = (n, f) => { let k = 0; const go = () => n.isConnected && n.getBoundingClientRect().width ? f() : k++ < 40 && setTimeout(go, 25); setTimeout(go, 0); };
  PM.figure = figure;

  const ICON = {
    good: 'M5 12.5l4.5 4.5L19 7.5', bad: 'M7 7l10 10M17 7L7 17', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', whole: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', back: 'M9 6h12v12H9l-6-6zM12.5 9.5l5 5M17.5 9.5l-5 5', keyboard: 'M3 6h18v12H3zM7 10h.1M11 10h.1M15 10h.1M8 14h8', save: 'M12 4v11.5M7.5 11.2l4.5 4.5 4.5-4.5M5 20h14', share: 'M12 15V3.5M7.8 7.5L12 3.3l4.2 4.2M6.5 11H5v9.5h14V11h-1.5',
    list: 'M9 6.5h11M9 12h11M9 17.5h11M4.4 6.5h.1M4.4 12h.1M4.4 17.5h.1', today: 'M3 18.5h18M6.5 18.5a5.5 5.5 0 0 1 11 0M12 5.5v3.2M4.4 10l2.1 1.7M19.6 10l-2.1 1.7', map: 'M9 4.3L3.5 6.6v13.1L9 17.4l6 2.3 5.5-2.3V4.3L15 6.6zM9 4.3v13.1M15 6.6v13.1', program: 'M6.6 19h7.7a3.4 3.4 0 0 0 0-6.8H9.7a3.4 3.4 0 0 1 0-6.8h7.7M6.6 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM21.4 5.4a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    progress: 'M3.5 20.5h17M4.8 15.8l4.7-5 4 3.2 6-8.2M15.4 5.3h4.4v4.4', settings: 'M3.5 7.5h9M17 7.5h3.5M3.5 16.5H7M11.5 16.5h9M16.9 7.5a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0zM11.4 16.5a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0z'
  };
  const icon = k => el('svg', { viewBox: '0 0 24 24', class: 'icon', 'aria-hidden': 'true' }, el('path', { d: ICON[k] }));
  PM.ui = { rich, paras, button, alarm, icon };

  /* What has just been added to a card should be seen. The page moves up for it, but only until `stay` is at the top: the answer that was marked, or the map. */
  const bring = (n, acts, stay) => {
    const root = n.closest('.session'), box = x => x.getBoundingClientRect(), need = PM.small() ? box(n).bottom - box(acts).top + 10 : box(acts).bottom - innerHeight + 10; if (!root || need <= 0) return;
    root.scrollBy({ top: Math.min(need, Math.max(0, box(stay || n).top - box(root.querySelector('.top') || root).bottom - 10)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  /* ---------- questions ---------- */
  const question = (card, api) => {
    const box = el('section', { class: 'card question' }), feedback = el('div', { class: 'feedback', 'aria-live': 'polite' }), hint = el('p', { class: 'hint', role: 'status' }); let choice = null, done = false, map = null, field = null, pad = null;
    const tag = card.retry ? 'Once more' : card.tag || (card.clue ? 'Work it out from what you know' : card.predict ? 'Before you read on, make a prediction' : card.own ? 'Your own question' : '');
    if (tag) box.append(el('p', { class: 'tag' }, tag)); box.append(rich('h2', card.prompt, 'prompt')); const acts = el('div', { class: 'acts' });
    const sure = el('div', { class: 'sure', role: 'group', 'aria-label': 'How sure are you?' }, el('p', {}, 'How sure are you? ', el('span', { class: st().answers > 40 ? 'known' : '' }, 'Your choice submits the answer.')), ['Guessing', 'Fairly sure', 'Certain'].map((l, c) => el('button', { type: 'button', class: 'sure-btn', disabled: true, 'data-c': c, onclick: () => submit(c) }, l)));
    const ready = on => sure.querySelectorAll('button').forEach(b => { b.disabled = !on; });
    const why = list => Array.isArray(list) && list.length > 1 ? el('ol', { class: 'steps' }, list.map(x => rich('li', x))) : paras(list);

    const finish = (ok, c, shown) => {
      if (done) return; done = true; hint.textContent = ''; box.classList.add('answered', ok ? 'was-right' : 'was-wrong'); acts.replaceChildren(); if (field) field.disabled = true;
      api.answer({ ok, c });
      const head = card.predict ? (ok ? 'You called it.' : 'Not this time.') : ok ? (c === 0 ? 'Right, though you were guessing, so it will come back.' : 'Right.') : shown ? null : 'Not quite.';
      const line = el('p', { class: 'verdict ' + (ok ? 'good' : card.predict ? 'soft' : 'bad') }, !card.predict && icon(ok ? 'good' : 'bad'), el('strong', {}, ok || !shown ? head : 'The answer: '), !ok && shown ? el('span', { html: PM.rich(shown) }) : null); feedback.append(line);
      if (!ok && c === 2 && !card.predict) feedback.append(el('p', { class: 'soft' }, 'You were certain, which makes this a valuable one. Confident mistakes, once corrected, tend to stay corrected.'));
      if (card.why && card.why.length) feedback.append(el('div', { class: 'why' }, why(card.why)));
      const go = button('Continue', api.go, 'primary'), wrong = !card.own && !card.predict && flagButton(card, api.where()); if (PM.small() && wrong) feedback.append(wrong); acts.append(go); if (!PM.small() && wrong) acts.append(wrong); go.focus({ preventScroll: true }); if (pad) pad.remove(); bring(feedback, acts, card.kind === 'map' ? holder : opts ? opts.querySelector('.right, .wrong') : field);
    };
    const submit = c => {
      if (done || choice == null) return;
      if (card.kind === 'mc') { const ok = choice === card.right; [...opts.children].forEach((b, i) => { b.disabled = true; if (i === card.right) { b.classList.add('right'); b.prepend(icon('good')); } else if (i === choice) { b.classList.add('wrong'); b.prepend(icon('bad')); } }); finish(ok, c); if (map && card.place) map.reveal(card.place); }
      else if (card.kind === 'map') { const ok = choice === card.place; map.reveal(card.place, choice); finish(ok, c, ok ? null : `${PM.placeName(card.place)} is shown in green.`); }
      else if (card.kind === 'text') { const ok = PM.textMatch(field.value, card.accept, card); finish(ok, c, ok ? null : card.show); if (map) map.reveal(card.place); }
      else if (card.kind === 'maths') { const v = PM.checkMaths(field.value, card.ans); if (typeof v === 'string') { hint.textContent = v; field.focus(); return; } finish(v, c, v ? null : card.show); }
    };
    let opts = null; const holder = el('div', { class: 'answer' }); box.append(holder);
    if (card.map || card.kind === 'map') {
      const S = PM.placeSet[card.set], m = el('div', { class: 'geo-box tall' }); holder.append(m);
      whenShown(m, () => { map = new PM.GeoMap(m, { view: PM.placeView(card.place), layer: S.layer, items: PM.placeItems(card.place), label: card.kind === 'map' ? 'Blank map. Tap the place, or use the arrow keys to step through the choices.' : 'Map with one place highlighted', pick: card.kind === 'map' ? k => { choice = k; ready(true); } : null }); if (card.kind !== 'map') map.highlight(card.place, 'accent', card.hide ? '' : PM.placeName(card.place)); });
    }
    if (card.kind === 'mc') {
      opts = el('div', { class: 'options' + (card.map ? ' few' : ''), role: 'radiogroup', 'aria-label': 'Answers' }, card.options.map((o, i) => el('button', { type: 'button', class: 'option', role: 'radio', 'aria-checked': 'false', onclick: () => { if (done) return; if (card.predict) { choice = i; [...opts.children].forEach((b, k) => { b.disabled = true; if (k === card.right) b.classList.add('right'); else if (k === i) b.classList.add('chosen'); }); return finish(i === card.right, null); } choice = i; [...opts.children].forEach((b, k) => { b.classList.toggle('chosen', k === i); b.setAttribute('aria-checked', String(k === i)); }); ready(true); } }, rich('span', o)))); holder.append(opts);
      box.addEventListener('keydown', e => { const n = +e.key; if (n >= 1 && n <= card.options.length && !done) { opts.children[n - 1].click(); if (!card.predict) sure.querySelectorAll('button')[1].focus(); } });
    }
    if (card.kind === 'text' || card.kind === 'maths') { const maths = card.kind === 'maths', reads = el('p', { class: 'reads', 'aria-hidden': 'true' }); field = el('input', { type: 'text', class: 'field' + (maths ? ' maths' : ''), autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Your answer', placeholder: maths ? 'Type your answer' : '', oninput: () => { choice = field.value.trim() || null; hint.textContent = ''; ready(!!choice); if (maths) { const t = PM.reads(field.value, card.ans); reads.innerHTML = t ? PM.tex(t).replace('<math>', '<math displaystyle="true">') : ''; } }, onkeydown: e => { if (e.key === 'Enter' && choice != null) { e.preventDefault(); sure.querySelectorAll('button')[1].focus(); } } }); holder.append(field); if (maths) holder.append(reads);
      /* on a touch screen the app has its own keys for math, and the ordinary keyboard is one tap away */
      if (maths && PM.touch()) {
        const S = card.id && card.id[0] === 's' && PM.skill[card.id.slice(2)], own = el('button', { type: 'button', class: 'own-keys', onclick: () => { const mine = pad.hidden; pad.hidden = !mine; field.inputMode = mine ? 'none' : 'text'; field.blur(); field.focus({ preventScroll: true }); say(); } }, icon('keyboard')), say = () => { own.setAttribute('aria-label', pad.hidden ? 'Use the math keys' : 'Use the ordinary keyboard'); own.classList.toggle('on', pad.hidden); };
        pad = PM.mathKeys(field, card.ans, S ? S.level : 0); field.inputMode = 'none'; const entry = el('div', { class: 'entry' }); field.before(entry); entry.append(field, own); say(); PM.small() ? acts.prepend(pad) : holder.append(pad);
      }
      if (matchMedia('(pointer: fine)').matches || pad) setTimeout(() => field.focus({ preventScroll: true }), 30); }
    if (card.kind === 'self') {
      const back = el('div', { class: 'why', hidden: true }, rich('p', card.back)), show = button('Show the answer', () => { back.hidden = false; show.remove(); marks.hidden = false; marks.querySelector('button').focus(); }, 'primary'), end = (ok, c) => { if (done) return; done = true; api.answer({ ok, c }); api.go(); };
      const marks = el('div', { class: 'sure', hidden: true, role: 'group', 'aria-label': 'How did you do?' }, el('p', {}, 'How did you do?'), el('button', { type: 'button', class: 'sure-btn', onclick: () => end(false, 0) }, 'Missed it'), el('button', { type: 'button', class: 'sure-btn', onclick: () => end(true, 1) }, 'Got it, just'), el('button', { type: 'button', class: 'sure-btn', onclick: () => end(true, 2) }, 'Got it easily')); holder.append(back); acts.append(show, marks); box.append(acts); return box;
    }
    const skip = button('I don’t know', () => { if (card.kind === 'mc') { [...opts.children].forEach((b, i) => { b.disabled = true; if (i === card.right) b.classList.add('right'); }); } choice = 'skip'; if (map) map.reveal(card.place); finish(false, 0, card.kind === 'maths' || card.kind === 'text' ? card.show : card.kind === 'map' ? `${PM.placeName(card.place)} is shown in green.` : card.options[card.right]); }, 'quiet');
    if (!card.predict) acts.append(sure, skip); box.append(hint, feedback, acts); return box;
  };
  /* A question can be set aside for good. For a page of a lesson, or a math problem that is new every time, only your note is kept. */
  const flagButton = (card, where) => {
    const stop = card.t === 'q' && !/^[ls]:/.test(card.id), text = String(card.prompt || card.h || card.q || (card.lesson ? '' : where)).slice(0, 200) + (card.t === 'q' && card.id[0] === 's' ? ' Answer given: ' + (card.show || card.options[card.right]) : '');
    const b = button('This looks wrong', () => {
      let kept = null; const put = q => { const t = note.value.trim(); if (kept && kept.q === q && kept.note === t) return; if (kept) PM.store.undo(kept.i); kept = PM.store.log('flag', { q, note: t, where, text }); draft(''); }, own = 'n:' + PM.now().toString(36), draft = t => { if (t || PM.store.kv.remark) PM.store.setKv('remark', t ? { q: own, note: t, where, text } : undefined); };
      /* what was typed is kept as soon as one goes on, also without the button, and until then as a draft */
      const note = el('input', { class: 'field', type: 'text', 'aria-label': 'What looks wrong?', placeholder: 'What looks wrong?', oninput: () => draft(note.value.trim()), onchange: () => { if (note.value.trim() || kept) put(own); } }), box = el('div', { class: 'flag' }, note, button(stop ? 'Stop asking me this' : 'Save this note', () => { put(stop ? card.id : own); box.replaceChildren(el('p', { class: 'soft', role: 'status' }, stop ? 'Set aside. You will find it under Settings.' : 'Saved. You will find it under Settings.')); })); b.replaceWith(box); note.focus();
    }, 'quiet'); return b;
  };

  /* ---------- everything that is not a question ---------- */
  const next = (api, label) => el('div', { class: 'acts' }, button(label || 'Continue', () => { api.answer(null); api.go(); }, 'primary'));
  const CARDS = {
    q: question,
    read: (c, api) => el('section', { class: 'card reading' }, c.first && lessonTitle(c), c.h && rich('h2', c.h), paras(c.p), c.fig && figure(c.fig), next(api)),
    widget: (c, api) => el('section', { class: 'card reading' }, c.h && rich('h2', c.h), paras(c.p), figure(Object.assign({}, c)), c.after && paras(c.after), next(api)),
    estimate: (c, api) => {
      const log = !!c.log, to = v => log ? Math.pow(10, v) : v, lo = log ? Math.log10(c.min) : c.min, hi = log ? Math.log10(c.max) : c.max, whole = [c.min, c.max, c.answer].every(Number.isInteger);
      /* the slider moves in steps that a person would say: two digits on a scale of powers of ten, about a hundredth of the range otherwise */
      const step = Math.pow(10, Math.floor(Math.log10((c.max - c.min) / 100) + 1e-9)), round = v => { const x = log ? +v.toPrecision(2) : Math.round(v / step) * step; return Math.max(c.min, Math.min(c.max, whole ? Math.round(x) : x)); }, year = whole && !c.unit && c.min >= 1000 && c.max <= 2100, fmt = v => v.toLocaleString('en-US', { maximumFractionDigits: 12, useGrouping: !year }) + (c.unit ? ' ' + c.unit : '');
      const out = el('output', { class: 'big' }, '?'), range = el('input', { type: 'range', min: 0, max: 1000, value: 500, class: 'range', 'aria-label': 'Your estimate', oninput: () => { out.textContent = fmt(val()); go.disabled = false; } }), val = () => round(to(lo + (hi - lo) * range.value / 1000)), after = el('div', { class: 'feedback', 'aria-live': 'polite' });
      const go = el('button', { type: 'button', class: 'primary', disabled: true, onclick: () => { const g = val(), pos = v => Math.max(0, Math.min(100, ((log ? Math.log10(v) : v) - lo) / (hi - lo) * 100)); range.disabled = true; const off = log ? Math.max(g / c.answer, c.answer / g) : Math.abs(g - c.answer) / (c.max - c.min); after.append(el('div', { class: 'number-line' }, el('span', { class: 'mark guess', style: `left:${pos(g)}%` }, 'You'), el('span', { class: 'mark truth', style: `left:${pos(c.answer)}%` }, 'Actual')), el('p', { class: 'verdict' }, el('strong', {}, `${fmt(c.answer)}. `), (log ? off < 1.35 : off < 0.06) ? 'Very close.' : (log ? off < 2.5 : off < 0.18) ? 'In the right region.' : 'A long way off, which is why it is worth knowing.'), el('div', { class: 'why' }, paras(c.why))); const on = next(api); acts.replaceWith(on); on.firstChild.focus({ preventScroll: true }); bring(after, on); } }, 'Lock it in'), acts = el('div', { class: 'acts' }, go);
      return el('section', { class: 'card question' }, el('p', { class: 'tag' }, 'Take a guess first'), rich('h2', c.q, 'prompt'), out, range, el('div', { class: 'ends' }, el('span', {}, fmt(c.min)), el('span', {}, fmt(c.max))), after, acts);
    },
    order: (c, api) => {
      const items = PM.rng(PM.hash(c.q)).shuffle(c.items.map((x, i) => [x, i])), picked = [], after = el('div', { class: 'feedback', 'aria-live': 'polite' }), check = el('button', { type: 'button', class: 'primary', disabled: true, onclick: () => { const ok = picked.every((p, i) => p === i); list.replaceChildren(...c.items.map((x, i) => el('li', { class: 'option ' + (picked[i] === i ? 'right' : 'moved') }, el('span', { class: 'num' }, i + 1), rich('span', x)))); api.answer({ ok }); after.append(el('p', { class: 'verdict ' + (ok ? 'good' : 'bad') }, icon(ok ? 'good' : 'bad'), el('strong', {}, ok ? 'In order.' : 'Not quite. This is the order.')), el('div', { class: 'why' }, paras(c.why))); const on = button('Continue', api.go, 'primary'); acts.replaceChildren(on); on.focus({ preventScroll: true }); bring(after, acts, list); } }, 'Check the order'), acts = el('div', { class: 'acts' }, check);
      const list = el('ol', { class: 'options order' }), paint = () => { list.replaceChildren(...items.map(([x, i]) => { const n = picked.indexOf(i); return el('li', {}, el('button', { type: 'button', class: 'option' + (n >= 0 ? ' chosen' : ''), onclick: () => { n >= 0 ? picked.splice(n, 1) : picked.push(i); check.disabled = picked.length < items.length; paint(); } }, el('span', { class: 'num' }, n >= 0 ? n + 1 : ''), rich('span', x))); })); }; paint();
      return el('section', { class: 'card question' }, rich('h2', c.q, 'prompt'), el('p', { class: 'hint' }, 'Tap them in order. Tap again to undo.'), list, after, acts);
    },
    /* What you write is kept for good on the page of its topic, however short it is. It goes into the record when you compare it. After that you can still improve it. The draft stays until you have judged yourself, in case you have to stop in the middle of it. */
    explain: (c, api) => {
      const key = `${c.id || c.lesson} ${PM.hash(c.q)}`, topic = c.topics[0], name = (PM.findTopic(topic) || {}).name || 'its topic', begun = drafted()[key] || {}, area = el('textarea', { class: 'field', rows: 4, 'aria-label': 'Your explanation', placeholder: 'A few sentences, in your own words. Or say it out loud.' }), after = el('div', { class: 'feedback', 'aria-live': 'polite' });
      let kept = begun.i || null; const text = () => area.value.trim(), typing = soon(() => draftOf(key, { text: area.value, t: PM.now(), i: kept, topic, q: c.q })); area.value = begun.text || ''; area.addEventListener('input', typing.later);
      const last = () => st().said.find(x => x.i === kept), keep = () => { const old = last(); if (text() && !(old && old.text === text())) kept = PM.store.log('said', Object.assign({ topic, q: c.q, text: text() }, old ? { old: old.i } : {})).i; else if (!text() && old) { PM.store.log('unsaid', { id: old.i }); kept = null; } };
      const end = ok => { keep(); typing.drop(); draftOf(key, null); api.answer({ ok }); api.go(); };
      const go = button('Compare', () => {
        keep(); typing.later(); typing.now(); const all = st().said.filter(x => x.topic === topic && x.i !== kept), before = all.filter(x => x.q === c.q).pop() || all.pop();
        after.append(el('div', { class: 'compare' }, el('p', { class: 'verdict' }, el('strong', {}, c.whole ? 'Did you have all four?' : 'A strong answer covers')), el('ul', { class: 'points' }, c.points.map(p => rich('li', p))), c.why && el('div', { class: 'why' }, paras(c.why)), c.facts && c.facts.length ? [el('p', { class: 'verdict' }, el('strong', {}, 'Things you have met here')), el('ul', { class: 'points' }, c.facts.map(p => rich('li', p)))] : null,
          before && [el('p', { class: 'verdict' }, el('strong', {}, `What you wrote on ${PM.dayLabel(PM.dayNumber(before.t))}`)), el('blockquote', { class: 'mine' }, before.text)], text() && el('p', { class: 'hint' }, `Your text is kept on the page of ${name}. You can still improve it above.`)));
        acts.replaceChildren(button('I had the main idea', () => end(true), 'primary'), button('I missed something important', () => end(false))); acts.firstChild.focus({ preventScroll: true }); bring(after, acts);
      }, 'primary'), acts = el('div', { class: 'acts two' }, go);
      return el('section', { class: 'card question' }, el('p', { class: 'tag' }, 'Explain it as you would to a student'), rich('h2', c.q, 'prompt'), c.whole && el('p', { class: 'hint' }, 'Two or three minutes, without looking anything up. Say what it is, how it works, one example, and what is still argued about.'), !!begun.text && el('p', { class: 'hint' }, begun.i ? 'You stopped before you judged this. Press “Compare” again, then say how it went.' : 'You began this before. So far it is a draft on this device.'), area, after, acts);
    },
    experts: (c, api) => el('section', { class: 'card experts' }, el('h2', {}, 'What specialists would add'), el('ol', { class: 'thread' }, c.list.map(x => el('li', {}, el('h3', {}, x.who), paras(x.text), x.src && el('p', { class: 'src' }, 'Source: ', el('a', { href: x.src.url, target: '_blank', rel: 'noopener' }, x.src.label))))), el('p', { class: 'soft' }, 'Written for this app in the voice of a specialist, from the sources shown. They are not quotations.'), next(api)),
    deeper: (c, api) => el('section', { class: 'card' }, el('h2', {}, 'If you want to go further'), el('ul', { class: 'books' }, c.list.map(b => el('li', {}, el('cite', {}, b.url ? el('a', { href: b.url, target: '_blank', rel: 'noopener' }, b.title) : b.title), b.by && el('span', {}, ' by ' + b.by), b.note && rich('p', b.note)))), next(api)),
    teach: (c, api) => {
      const S = PM.skill[c.skill], T = S.teach, steps = T.ex.slice(1); let shown = 0; const ol = el('ol', { class: 'steps' }), small = PM.small(), more = button('Next step', () => { const li = rich('li', steps[shown++]); ol.append(li); if (shown < steps.length) { if (small) bring(li, on); return; } more.remove(); rest.hidden = on.hidden = false; on.append(last); last.focus({ preventScroll: true }); if (small) bring(rest, on); }, 'plain'), on = next(api, 'Practice it'), last = on.firstChild; if (small) on.replaceChildren(more); else { last.remove(); on.hidden = true; }
      const rest = el('div', { hidden: true }, el('p', { class: 'slip' }, el('strong', {}, 'Where people slip. '), el('span', { html: PM.rich(T.slip) })), el('p', { class: 'soft', html: PM.rich(T.use) }));
      return el('section', { class: 'card reading' }, el('h2', {}, S.name), paras(T.idea), T.w && figure({ w: T.w[0], args: T.w.slice(1) }), el('div', { class: 'worked' }, el('p', { class: 'tag' }, 'Worked example. Try to see each step coming.'), rich('p', T.ex[0], 'example'), ol, !small && more), rest, on);
    },
    verdict: (c, api) => el('section', { class: 'card' }, el('h2', {}, c.pass ? `${PM.skill[c.skill].name}: solid` : `${PM.skill[c.skill].name}: not solid yet`), el('p', {}, c.pass ? (c.cold ? 'You already had this one. It is on your map, and nobody needs to teach it to you.' : 'You got there. A question on it will turn up in a few days, mixed in with other things, to check that it stuck.') : 'That is useful to know, and it is normal. It will come back in a couple of days. Sleep and a gap do more here than another ten minutes would.'), next(api)),
    /* The scan: one topic at a time, and four answers that never move, so that a thumb finds them without looking. They stand side by side, because a finger that misses lands too high or too low more often than in the next column.
       Above is what has just been said, where a tap on a line changes it. Below is what comes next. */
    scan: (c, api) => {
      const S = PM.part.scan, list = c.p.list, first = S.place(c.p), theme = document.documentElement.dataset.theme, water = r => `background:rgb(${PM.rampColor(PM.claim(r)[3], theme).join(',')})`; let shown = first, again = false, since = 0;
      const how = el('p', { class: 'soft' }, `Go fast. If you waver, take the lower answer. A few of these do not exist: they show how far to trust the rest. To change an answer, ${PM.touch() ? 'tap its line.' : 'click its line. The keys 1 to 4 work too.'}`), lines = el('ol', {}), past = el('div', { class: 'past' }, how, lines), name = el('p', { class: 'name' }), note = el('p', { class: 'soft' }), ahead = el('ol', {});
      const line = i => { const x = list[i], r = S.said(x); return el('li', {}, r == null ? el('span', {}, x.name) : el('button', { type: 'button', onclick: () => { again = true; paint(i); rate.querySelector('[aria-pressed=true]').focus(); } }, el('span', {}, x.name), el('span', { class: 'claim' }, el('span', { class: 'chip', style: water(r) }), PM.claim(r)[1]))); };
      const paint = i => { const from = Math.max(again ? 0 : first, i - 9), some = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, k) => line(a + k)), r = S.said(list[i]); shown = i; how.hidden = again; lines.replaceChildren(...some(from, i)); if (box.isConnected && how.getBoundingClientRect().top < past.getBoundingClientRect().top) how.hidden = true /* the lines have pushed it out */; name.textContent = list[i].name; note.textContent = again ? 'Choose again, then continue.' : ''; ahead.replaceChildren(...some(i + 1, Math.min(list.length, i + 10))); [...rate.children].forEach((b, k) => b.setAttribute('aria-pressed', String(r === PM.CLAIMS[k][0]))); since = performance.now(); };
      /* the lines move up by one, the new name is there at once */
      const slide = () => { if (matchMedia('(prefers-reduced-motion: reduce)').matches || !lines.animate) return; for (const n of [lines, ahead]) n.animate([{ transform: `translateY(${lines.lastElementChild.offsetHeight}px)` }, { transform: 'none' }], { duration: 140, easing: 'ease-out' }); };
      const say = k => { const was = again; api.answer({ at: shown, r: PM.CLAIMS[k][0] }); again = false; if (!S.left(c.p)) return api.go(); paint(S.place(c.p)); if (!was) slide(); };
      /* nobody reads a name in a fifth of a second: a tap that comes sooner was the last one, twice */
      const rate = el('div', { class: 'acts rate', role: 'group', 'aria-label': 'How well do you know it?' }, PM.CLAIMS.map((a, k) => el('button', { type: 'button', onclick: e => { if (!e.detail || e.timeStamp - since > 200) say(k); } }, el('i', { style: water(a[0]) }), el('span', {}, a[1]))));
      const box = el('section', { class: 'card scan' }, el('h2', {}, 'How well do you know this?'), el('div', { class: 'tape' }, past, el('div', { class: 'now', 'aria-live': 'polite' }, name, note), el('div', { class: 'ahead' }, ahead)), rate);
      const keys = e => { if (!box.isConnected) return removeEventListener('keydown', keys); const k = +e.key; if (k >= 1 && k <= 4 && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) say(k - 1); }; addEventListener('keydown', keys);
      paint(first); return box;
    },
    scandone: (c, api) => {
      const s = st(), said = (from, r) => Object.values(from).filter(x => x === r).length, f = Object.keys(s.foils).length, fooled = f - said(s.foils, 0);
      return el('section', { class: 'card' }, el('h2', {}, 'Your map has its first outlines'), el('p', {}, `Out of ${PM.topics.length} topics, you say you could explain ${said(s.scan, 2)}. You know ${said(s.scan, 1.5)} more in part, and have heard of another ${said(s.scan, 1)}. The better you say you know one, the shallower the water over it. It becomes land when you prove it.`),
        el('p', {}, `${f} of the topics were made up. `, fooled ? `You knew ${fooled} of those, or had heard of ${fooled === 1 ? 'it' : 'them'}. That is common, and useful to know: familiar-sounding words feel like knowledge. The map will discount your other claims a little until they are tested.` : 'All of them were new to you: nobody fools you. The map will take your word for the rest until it is tested.'), next(api));
    },
    report: (c, api) => report(c.part, () => { api.answer(null); api.go(); }),
    aside: (c, api) => { const a = PM.aside[c.id], T = PM.topic[a.topic]; return el('section', { class: 'card reading' }, el('p', { class: 'tag' }, `From ${PM.subject[T.subject].name.toLowerCase()}`), el('h2', {}, a.title), paras(a.p), a.src && el('p', { class: 'src' }, 'Source: ', el('a', { href: a.src.url, target: '_blank', rel: 'noopener' }, a.src.label)), next(api)); },
    own: (c, api) => ownStudy(c.topic, () => { api.answer(null); api.go(); }, false, c.part.draft, k => { c.part.draft = k; api.save(); })
  };
  const lessonTitle = c => { const L = PM.lesson[c.lesson]; return el('header', { class: 'lesson-title' }, el('p', { class: 'tag' }, PM.subject[L.subject].name), el('h1', {}, L.title)); };

  const report = (p, done) => {
    const rows = PM.assessReport(p), A = PM.assessment[p.id], maths = p.id === 'maths', gap = maths ? PM.firstGap(p.p) : null;
    const weak = rows.slice().sort((a, b) => a.value - b.value), strong = rows.slice().sort((a, b) => b.value - a.value);
    return el('section', { class: 'card' }, el('h2', {}, `${A.name}: what it found`), maths
      ? el('p', {}, gap ? el('span', { html: PM.rich(`The first weak link is **${PM.skill[gap].name.toLowerCase()}**. ${PM.skill[gap].needs.length ? 'Everything it depends on looks solid' : 'Nothing in the program comes before it'}, so that is where your lessons will start.${PM.skill[gap].level < 8 ? ' It may not be where the trouble *felt* worst.' : ''}`) }) : 'No gaps found in anything tested. Math will come back for review, and your lessons will go to other subjects.')
      : el('p', {}, rows.length > 2 ? `Strongest: ${strong[0].name.toLowerCase()}. Weakest: ${weak[0].name.toLowerCase()}. Lessons will lean toward the weak side.` : `You answered ${p.right} of ${p.i} correctly.`),
      el('table', { class: 'bars report' }, el('tbody', {}, rows.map(r => el('tr', {}, el('th', {}, r.name), el('td', {}, el('span', { class: 'bar', style: `width:${Math.max(2, r.value * 100)}%` })), el('td', { class: 'n' }, maths ? `${r.known} of ${r.of}` : r.level || `${r.known} of ${r.of}`))))),
      gap && el('details', {}, el('summary', {}, 'Every gap it found'), el('ul', {}, rows.filter(r => r.gaps.length).map(r => el('li', {}, el('strong', {}, r.name + ': '), r.gaps.map(g => g.toLowerCase()).join(', '))))),
      el('p', { class: 'soft' }, maths ? `This is an estimate from ${PM.plural(p.i, 'question')}.${gap ? ' If it is wrong about a skill, you will pass that lesson in two questions and move on.' : ''}` : 'A first estimate from a small number of questions. It sharpens every time you answer one.'), el('div', { class: 'acts' }, button('Continue', done, 'primary')));
  };
  PM.showReport = report;

  /* What is being typed is saved a moment after the last key, and at once when the page is hidden or closed. */
  const unsaved = new Set(), flush = () => { for (const x of [...unsaved]) x.now(); }; PM.saveTyping = flush; addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  const soon = f => { let timer = 0; const me = { later: () => { clearTimeout(timer); unsaved.add(me); timer = setTimeout(me.now, 300); }, drop: () => { clearTimeout(timer); timer = 0; unsaved.delete(me); }, now: () => { if (timer) { me.drop(); f(); } } }; return me; };

  /* A draft that is not in the shape it should have is left out, because one of them must not keep the app from starting. */
  const only = (all, good) => Object.fromEntries(Object.entries(all && typeof all === 'object' ? all : {}).filter(([, d]) => !!d && typeof d === 'object' && good(d))), text = x => x == null || typeof x === 'string';
  /* The explanations that were begun: {which one: {text, t, i}}. i is the entry in the record, once it has been compared. (Earlier versions had room for a single one.) */
  const drafted = () => { const x = PM.store.kv.typed || {}; return only(typeof x.key === 'string' ? { [x.key]: { text: x.text } } : x, d => typeof d.text === 'string'); };
  const draftOf = (key, d) => { const all = Object.assign({}, drafted()); if (d && (d.text.trim() || d.i)) all[key] = d; else if (key in all) delete all[key]; else return; const old = Object.keys(all).sort((a, b) => (all[b].t || 0) - (all[a].t || 0)).slice(60); for (const k of old) delete all[k]; PM.store.setKv('typed', Object.keys(all).length ? all : undefined); };

  /* An explanation that was begun and not gone on with goes into the record as it is, after a day, or at once when the session that it belongs to is given up (now). Otherwise nobody would ever see it again. */
  PM.settleDrafts = now => {
    if (PM.store.clock()) return; const r = PM.store.kv.remark; if (r && r.q) { PM.store.log('flag', { q: r.q, note: r.note, where: r.where, text: r.text }); PM.store.setKv('remark', undefined); } /* a remark that was being typed when the app was closed */ const s = PM.store.kv.session, waiting = s && s.parts ? JSON.stringify(s.parts.slice(s.at)) : ''; for (const [key, d] of Object.entries(drafted())) {
      if (!d.topic || waiting.includes(JSON.stringify(key.split(' ')[0])) || !(now || PM.now() - d.t > 864e5)) continue; const text = (d.text || '').trim(), old = st().said.find(x => x.i === d.i);
      if (text && !(old && old.text === text)) PM.store.log('said', Object.assign({ topic: d.topic, q: d.q, text }, old ? { old: old.i } : {})); draftOf(key, null);
    }
  };

  /* What you write about your own study is kept as you type it, each piece under a name of its own, until you save it. So closing the app loses nothing, and neither does beginning another one. */
  const drafts = topic => Object.entries(only(PM.store.kv.drafts, d => text(d.topic) && text(d.src) && text(d.text) && (d.pairs == null || (Array.isArray(d.pairs) && d.pairs.every(Array.isArray))))).filter(([, d]) => !topic || d.topic === topic).sort((a, b) => b[1].t - a[1].t);
  PM.draftOn = topic => drafts(topic).length > 0;
  const ownStudy = (topic, done, alone, open, tell) => {
    const every = drafts(), here = open && every.find(d => d[0] === open), waiting = drafts(topic), [name, kept] = here || (open !== '' && waiting[0]) || [PM.now().toString(36), {}], others = waiting.filter(d => d[0] !== name), ideas = topic || kept.t ? [] : PM.ideas(3, 'ideas' + PM.dayNumber(PM.now()));
    const s = st(), all = PM.allTopics(s).slice().sort((a, b) => a.name.localeCompare(b.name)), sel = el('select', { class: 'field', id: 'own-topic' }, el('option', { value: '' }, 'Choose a topic'), all.map(t => el('option', { value: t.id }, `${t.name} (${PM.subject[t.subject].name})`))); if (topic) sel.value = topic;
    const src = el('input', { class: 'field', type: 'text', id: 'own-src', placeholder: 'A book, a video, a museum, a conversation' }), text = el('textarea', { class: 'field', id: 'own-text', rows: 5, placeholder: 'What would you want to remember a year from now?' }), qs = el('div', { class: 'own-qs' }), msg = el('p', { class: 'hint', role: 'status' });
    /* Questions to read for, and where to look. Reading with a question in mind is remembered better. */
    const guide = el('div', {}), lead = () => { const T = PM.findTopic(sel.value), want = T ? PM.readFor(T.id).slice(0, 4) : [], shelf = T ? PM.books[T.subject] || [] : [], books = shelf.filter(b => b.topics && b.topics.includes(T.id)).concat(shelf.filter(b => !b.topics)).slice(0, 3); guide.replaceChildren(...(want.length || books.length ? [el('div', { class: 'ideas' }, !!want.length && el('h3', {}, 'Read to find out'), !!want.length && el('ul', {}, want.map(q => rich('li', q))), !!books.length && el('h3', {}, 'Good places to look'), !!books.length && el('ul', {}, books.map(b => el('li', {}, el('cite', {}, b.url ? el('a', { href: b.url, target: '_blank', rel: 'noopener' }, b.title) : b.title), ' by ' + b.by))))] : [])); };
    const addQ = (q, a) => qs.append(el('div', { class: 'pair' }, el('input', { class: 'field', type: 'text', 'aria-label': 'Question', placeholder: 'Question', value: q || '' }), el('input', { class: 'field', type: 'text', 'aria-label': 'Answer', placeholder: 'Answer', value: a || '' }))), pairsNow = () => [...qs.children].map(d => [...d.children].map(i => i.value.trim()));
    if (kept.topic) sel.value = kept.topic; src.value = kept.src || ''; text.value = kept.text || ''; (kept.pairs || []).forEach(p => addQ(p[0], p[1])); if (!qs.children.length) addQ(); sel.addEventListener('change', lead); lead();
    const put = d => { const all = Object.assign({}, PM.store.kv.drafts); if (d) all[name] = d; else delete all[name]; if (tell) tell(d ? name : undefined); return PM.store.setKv('drafts', all); };
    const writing = soon(() => { const pairs = pairsNow().filter(p => p[0] || p[1]); put(src.value.trim() || text.value.trim() || pairs.length ? { topic: sel.value, src: src.value, text: text.value, pairs, t: PM.now() } : null); }), draft = writing.later;
    const words = d => (d.text || d.src || (d.pairs || []).flat().join(' ')).trim(), short = t => `“${t.length > 40 ? t.slice(0, 40).replace(/\s+\S*$/, '') + ' …' : t}”`, titleOf = d => (!topic && d.topic && PM.findTopic(d.topic) || {}).name || short(words(d)), switchTo = k => () => { writing.now(); const other = ownStudy(topic, done, alone, k, tell); card.replaceWith(other); const h = other.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
    const card = el('section', { class: 'card', oninput: draft }, el('h2', {}, topic ? PM.findTopic(topic).name : 'Learn from anything'), el('p', {}, topic ? 'Read or watch something about this. Then come back and record it here. It goes on your map, and your questions join the daily recall.' : 'Read, watch or visit whatever has caught your interest. Then come back and record it here. It goes on your map, and your questions join the daily recall.'),
      !!(kept.t || others.length) && el('p', { class: 'note' }, kept.t ? `You began this on ${PM.dayLabel(PM.dayNumber(kept.t))}. It is kept as a draft on this device until you press “Save.” ` : 'Drafts on this device: ', !!kept.t && button('Begin something new', switchTo(''), 'link'), !!kept.t && !!others.length && '. Also waiting: ', others.slice(0, 6).map(([k, d], i) => [i ? ', ' : '', button(titleOf(d), switchTo(k), 'link')]), '.'),
      !!ideas.length && el('div', { class: 'ideas' }, el('h3', {}, 'If nothing comes to mind'), el('ul', {}, ideas.map(x => el('li', {}, button(x.topic.name, () => { sel.value = x.topic.id; if (x.book) src.value = x.book.title; draft(); lead(); src.focus(); }, 'link'), x.topic.blurb && el('span', {}, `: ${x.topic.blurb.charAt(0).toLowerCase()}${x.topic.blurb.slice(1)}.`), x.book && el('p', { class: 'soft' }, 'Try ', el('cite', {}, x.book.url ? el('a', { href: x.book.url, target: '_blank', rel: 'noopener' }, x.book.title) : x.book.title), ' by ' + x.book.by + '.'))))), el('label', { for: 'own-topic' }, 'Where does it belong?'), sel, guide, el('label', { for: 'own-src' }, 'What was it?'), src, el('label', { for: 'own-text' }, 'What did you learn?'), text, el('h3', {}, 'Ask your future self'), qs, button('Add another question', () => addQ(), 'quiet'), msg,
      el('div', { class: 'acts side' }, button('Save', () => { const pairs = pairsNow().filter(p => p[0] && p[1]), half = [...qs.children].find(d => !d.children[0].value.trim() !== !d.children[1].value.trim()); if (!sel.value) { msg.textContent = 'Choose a topic first, so it has a place on the map.'; sel.focus(); return; } if (!text.value.trim() && !pairs.length) { msg.textContent = 'Write down at least one thing you learned.'; text.focus(); return; } if (half) { const [q, a] = half.children, missing = q.value.trim() ? a : q; msg.textContent = missing === a ? 'One of your questions has no answer yet. Write one, or clear the question.' : 'One of your answers has no question yet. Write one, or clear the answer.'; missing.focus(); return; } if (text.value.trim() || src.value.trim()) PM.store.log('note', { topic: sel.value, text: text.value.trim() || src.value.trim(), source: text.value.trim() ? src.value.trim() : '' }); for (const [q, a] of pairs) PM.store.log('card', { id: PM.now().toString(36) + Math.random().toString(36).slice(2, 6), topic: sel.value, q, a }); writing.drop(); put(null); done(); }, 'primary'), button(alone ? 'Finish later' : 'Skip', () => { writing.now(); done(); })));
    return card;
  };
  PM.ownStudy = ownStudy;

  /* ---------- the running session ---------- */
  const scaleBar = plan => el('div', { class: 'scale', role: 'img', 'aria-label': `Step ${Math.min(plan.length, plan.filter(p => p.done).length + 1)} of ${plan.length}` }, plan.map(p => el('span', { class: 'seg', style: `flex-grow:${Math.max(1.5, p.total || p.minutes)}` }, el('i', { style: `width:${p.done ? 100 : Math.min(100, p.size ? p.at / p.size * 100 : 0)}%` }))));
  PM.scaleBar = scaleBar;

  PM.Session = function (host, sess, onExit) {
    const top = el('header', { class: 'top' }), body = el('main', { class: 'body', tabindex: -1 }), root = el('div', { class: 'session' }, top, body); host.replaceChildren(root); let t0 = performance.now(), part, P, card, over = false;
    if (!sess.h0) { sess.h0 = {}; for (const id in st().topics) { const h = PM.height(st(), id, sess.day); if (h > 0) sess.h0[id] = +h.toFixed(2); } }
    const save = () => { if (!sess.side) PM.store.setKv('session', sess); }, clock = () => { const s = Math.min({ own: 5400, explain: 600, read: 600, experts: 600 }[card && card.t] || 240, (performance.now() - t0) / 1000); t0 = performance.now(); sess.secs += s; sess.all = (sess.all || 0) + s; };
    const logTime = () => { const m = Math.round(sess.secs / 6) / 10; if (m >= 0.1) { PM.store.log('time', { min: m }); sess.secs = 0; } };
    const head = () => { const plan = PM.sessionPlan(sess); plan.forEach((p, i) => { const x = sess.parts[i]; x.total = x.total || Math.max(1, p.minutes); p.total = x.total; }); const now = plan[sess.at]; top.replaceChildren(el('div', { class: 'top-row' }, el('p', { class: 'part' }, now ? now.title + (now.left ? `, ${now.left} to go` : '') : 'Finished'), !over && button('Save and stop', stop, 'quiet')), scaleBar(plan), ...[alarm()].filter(Boolean)); };
    const api = { save, answer: res => { clock(); P.next(part, res, card); sess.cards++; save(); head(); }, go: () => step(), where: () => P.title(part) + (part.kind === 'lesson' ? `, step ${part.i}` : '') };
    const show = c => { card = c; t0 = performance.now(); const n = CARDS[c.t](c, api); body.replaceChildren(n); if ((c.lesson || c.t === 'aside' || c.t === 'teach') && c.t !== 'q') { const say = el('p', { class: 'report-line' }, flagButton(c, P.title(part) + (part.kind === 'lesson' ? `, step ${part.i + 1}` : ''))), acts = PM.small() && [...n.children].find(x => x.matches('.acts')); acts ? acts.before(say) : body.append(say); } head(); window.scrollTo(0, 0); body.scrollTop = 0; root.scrollTop = 0; const f = n.querySelector('h1, h2'); if (f && !n.querySelector('input.field:not([type=range])')) { f.tabIndex = -1; f.focus({ preventScroll: true }); } };
    const step = () => { for (;;) { part = sess.parts[sess.at]; if (!part) return finish(); try { P = PM.part[part.kind]; const c = P.card(part); if (c) { if (part.kind === 'assess') save(); return show(c); } } catch (e) { console.error(e); return lost(e); } sess.at++; save(); } };
    /* a page that cannot be shown says so, and does not block the rest */
    const lost = e => { card = { t: 'read' }; const on = () => { try { if (part.kind !== 'lesson') throw e; P.next(part, null, card); } catch (x) { sess.at++; } save(); step(); }; body.replaceChildren(el('section', { class: 'card' }, el('h2', {}, 'This page cannot be shown'), el('p', {}, part.kind === 'lesson' ? 'Something in this lesson is not as the app expects. Go on with the next page.' : 'Something here is not as the app expects. Go on with the next part.'), el('p', { class: 'soft' }, 'What went wrong: ' + e.message), el('div', { class: 'acts' }, button('Continue', on, 'primary')))); head(); };
    const stop = () => { flush(); clock(); logTime(); save(); onExit('stopped'); };
    const rises = () => { const out = [], s = st(); for (const id in s.topics) { const a = sess.h0[id] || 0, b = PM.height(s, id, PM.dayNumber(PM.now())), T = PM.findTopic(id); if (T && PM.level(b) > PM.level(a)) out.push({ id, name: T.name, from: PM.level(a), to: PM.level(b), up: b - a }); } return out.sort((x, y) => y.up - x.up); };
    const finish = () => {
      over = true; clock(); logTime(); if (!sess.side) PM.store.setKv('session', undefined); PM.store.file.sync(0); const back = sess.side && PM.resume(), up = rises(), week = PM.week(), w = week.done ? week : PM.week(sess.day) /* past midnight on a Sunday */, mins = Math.max(1, Math.round((sess.all || 0) / 60)); head();
      const s = st(), extra = w.done - w.goal; body.replaceChildren(el('section', { class: 'card finish' }, el('h2', {}, back ? 'Done.' : 'Done for today.'), el('p', {}, `${PM.plural(mins, 'minute')}. ${extra > 0 ? `${PM.plural(extra, 'day')} more than you planned this week.` : extra === 0 ? `All ${w.goal} days of your week, done.` : `Day ${w.done} of ${w.goal} this week.`}`),
        up.length ? el('div', {}, el('h3', {}, up.length === 1 ? 'One place on your map rose' : `${up.length} places on your map rose`), el('ul', { class: 'rises' }, up.slice(0, 8).map(r => el('li', {}, el('span', {}, r.name), el('span', { class: 'soft' }, r.from ? `${PM.LEVELS[r.from]} to ${PM.LEVELS[r.to]}` : PM.LEVELS[r.to])))), up.length > 8 && el('p', { class: 'soft' }, `and ${up.length - 8} more`)) : el('p', {}, 'Nothing changed height today. Keeping what you have from eroding counts just as much.'),
        el('div', { class: 'acts two' }, back && button('Pick up where you left off', () => onExit('back'), 'primary'), button('See your map', () => onExit('done', up), back ? 'plain' : 'primary'), !back && button('Keep going for 10 more minutes', () => onExit('more')))));
      body.querySelector('.primary').focus();
    };
    document.addEventListener('visibilitychange', () => { if (over || !root.isConnected) return; if (document.hidden) { clock(); logTime(); save(); } else t0 = performance.now(); });
    /* the second half of a double click, or a key held down, must not answer the next page as well */
    let last = null, finger = false, then = 0, there = new Set(); root.addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; }, true);
    root.addEventListener('click', e => { const b = e.target.closest('button'), n = performance.now(), fast = b && finger && n - then < 350 && !there.has(b) && b.closest('.acts') /* it has only just appeared under the finger */; if (b && b !== last && (fast || (e.detail > 1 && !finger))) { e.preventDefault(); e.stopPropagation(); } else { last = b; then = n; there = new Set(root.querySelectorAll('button')); } }, true);
    root.addEventListener('keydown', e => { if (e.repeat && e.key === 'Enter' && e.target.closest('button')) e.preventDefault(); }, true);
    const off = PM.store.listen(() => { if (root.isConnected) head(); else off(); });
    step(); return { stop };
  };
})();
