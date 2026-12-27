/* Checking content, and adding lessons that did not come with the app.
   A pack is one JSON file with topics, lessons, questions, surprise items, clues and books. It holds text and numbers, never code.
   docs/CONTENT.md explains the format. The same checks run here and in tools/check-content.mjs. */
(function () {
  const has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k), list = x => Array.isArray(x) ? x : [], isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  /* Only a hint about spelling. Browsers from before 2023 may not read it, and must not stumble over it. */
  let BRITISH = /$^/; try { BRITISH = new RegExp(String.raw`\b(colou?rs?(?<!colors?)|favou?r(?<!favor)|behaviou?r(?<!behavior)|neighbou?r(?<!neighbor)|harbou?r(?<!harbor)|labou?r(?<!labor)|centre|metres?|kilometres?|litres?|theatre|grey|programme|(?:organ|recogn|real|civil|industrial|colon|modern|urban|general|special|symbol|memor|minim|maxim|emphas)is(?:e|ed|es|ing|ation|ations)|analys(?:e|ed|ing)|defence|offence|travell\w+|cancell(?:ed|ing)|modell\w+|labell\w+|plough\w*|sceptic\w*|aluminium|whilst|amongst|towards|maths|ageing|artefacts?|mould|catalogue|judgement|centuries-old|for ever|(?:way|ways|go|goes|going|went|gone|turn|turns|turned|turning|spin|spins|spinning|look|looked|looking|swing|swings) round(?! (?:numbers?|trips?|and round))|per cent|anti-?clockwise|learnt|spelt|storeys?|practis(?:e|ed|es|ing)|licences?|enrol|fulfil|instalments?|skilful|wilful|jewellery|cheques?|draughts?|tyres?|petrol|lorry|lorries|aeroplanes?|kerb)\b`, 'i'); } catch (e) { /* no hint, then */ }
  const TONES = ['accent', 'good', 'bad', 'shape', 'river', 'sea', 'land2', 'ink'], WIDGETS = ['tangent', 'riemann', 'unitcircle', 'truesize', 'rainshadow', 'timeline', 'gasbox', 'ceiling', 'voting', 'hadley', 'transition', 'beats', 'vanish', 'blindspot'];

  /* ---------- the shape of everything in a pack ----------
     t text, l a label (text without marks), s a field of the map, n a number, b true or false, e a formula, P paragraphs, W an explanation, x anything.
     [] means a list of these, and ! means that it must be there. */
  const SHAPE = {
    pack: { app: 't', format: 'n', id: 't', name: 'l', by: 'l', note: 'l', topics: 'topic[]', lessons: 'lesson[]', questions: 'question[]', asides: 'aside[]', clues: 'clue[]', books: 'books', units: 'unit[]', adopted: 'topic[]', added: 'n' },
    topic: { id: 't!', name: 'l!', blurb: 'l', region: 't!', at: 'n[]' }, unit: { subject: 's!', name: 'l!', note: 'l', lessons: 't[]!' },
    lesson: { id: 't!', subject: 's!', title: 'l!', minutes: 'n!', topics: 't[]!', steps: 'step[]!', experts: 'expert[]', cards: 'card[]', deeper: 'deeper[]', unit: 'l' },
    question: { id: 't', topic: 't!', depth: 'n!', q: 't!', options: 't[]!', why: 't!', fresh: 'b', shown: 'b' }, ask: { q: 't!', options: 't[]!', why: 't!', shown: 'b' }, card: { q: 't!', a: 't!', o: 't[]', why: 't', p: 't', d: 'n', gone: 'b', shown: 'b' },
    aside: { id: 't!', topic: 't!', title: 'l!', p: 'P!', ask: 'ask', src: 'src' }, clue: { id: 't!', topic: 't!', clue: 't!', answers: 't[]!', how: 't!' },
    expert: { who: 'l!', text: 'P!', src: 'src' }, src: { label: 'l!', url: 't!' }, deeper: { title: 'l!', by: 'l', note: 't', url: 't' }, book: { title: 'l!', by: 'l!', note: 't', topics: 't[]', url: 't' },
    items: { list: 't[]!' }, quote: { quote: 't!', by: 't' }, fig: { cap: 't', bars: 'bar[]', of: 'n', line: 'bar', plot: 'plot', table: 'row[]', map: 'map', cards: 't[]', w: 't', args: 'x', span: 'x', at: 'x', tracks: 'x', tall: 'b' },
    plot: { x: 'n[]!', y: 'n[]!', xs: 'x', ys: 'x', xl: 't', yl: 't', grid: 'b', lines: 'curve[]', marks: 'dot[]', name: 't', tall: 'b' }, curve: { pts: 'n[][]', f: 'e', from: 'n', to: 'n', smooth: 'b', dash: 'b', tone: 't', label: 't', at: 'n[]' }, dot: { at: 'n[]!', label: 't', dx: 'n', dy: 'n', tone: 't', open: 'b', drop: 'b' },
    map: { view: 'n[]!', layer: 't', items: 't[]', fill: 'x', marks: 'mark[]', lines: 'line[]', rivers: 'b', disputed: 'b', inset: 'inset' }, inset: { view: 'n[]!', corner: 't' }, mark: { key: 't', at: 'n[]', label: 't', tone: 't', dx: 'n', dy: 'n', below: 'b' }, line: { pts: 'n[][]!', label: 't', tone: 't', arrow: 'b', dash: 'b', w: 'n', where: 'n', dx: 'n', dy: 'n' }
  };
  const STEPS = {
    predict: { q: 't!', options: 't[]!', why: 'W!', keep: 'b' }, ask: { q: 't!', options: 't[]!', why: 'W!', keep: 'b', shown: 'b' }, type: { q: 't!', a: 't[]!', why: 'W!' }, solve: { q: 't!', ans: 't!', show: 't', tol: 'n', why: 'W!' }, estimate: { q: 't!', min: 'n!', max: 'n!', answer: 'n!', range: 'n[]', unit: 't', log: 'b', why: 'W!' },
    order: { q: 't!', items: 't[]!', why: 'W!' }, read: { h: 't', p: 'P!', fig: 'fig' }, widget: { w: 't!', h: 't', p: 'P', after: 'P', args: 'x', span: 'x', at: 'x', tracks: 'x' }, explain: { q: 't!', points: 't[]!', why: 'W' }
  }; for (const t in STEPS) Object.assign(STEPS[t], { t: 't!', topic: 't', topics: 't[]', depth: 'n' }, 'q' in STEPS[t] ? { fig: 'fig', again: 'n' } : {});
  /* Other names that writers use for the same thing, and remarks that do no harm. */
  const ALIAS = { type: ['t'], kind: ['t'], question: ['q', 'clue'], prompt: ['q'], heading: ['h'], title: ['h', 'label'], text: ['p', 'q'], paragraphs: ['p'], body: ['p'], content: ['p'], figure: ['fig'], caption: ['cap'], choices: ['options'], explanation: ['why', 'how'], reason: ['why'], answer: ['ans', 'answers', 'a'], answers: ['a'], wrong: ['o'], distractors: ['o'], author: ['by'], source: ['src'], link: ['url'], name: ['label', 'who', 'title'], description: ['blurb', 'note'], field: ['subject'] };
  const HARMLESS = /^(id|n|nr|number|comments?|remarks?|version|date|created|updated|license|language|lang|tags|\$schema|_.*)$/, FIELDS = { math: 'maths', mathematics: 'maths', chemistry: 'chem', biology: 'life', geography: 'geo', technology: 'tech' };

  /* A file or a chat can spoil a formula: with one backslash instead of two, \frac turns into an invisible sign and “rac”. People also mark formulas in other ways than with $. */
  const CONTROL = { '\b': 'b', '\f': 'f', '\n': 'n', '\r': 'r', '\t': 't' }, revive = (s, signs) => s.replace(signs, (m, c, w) => PM.texKnows(CONTROL[c] + w) ? '\\' + CONTROL[c] + w : m), everySign = /([\b\f\n\r\t])([a-zA-Z]+)/g;
  const formula = s => revive(s, everySign).trim().replace(/^(?:\$\$?|\\\(|\\\[)\s*([\s\S]*?)\s*(?:\$\$?|\\\)|\\\])$/, '$1');
  const DOLLAR = '\uE000', curly = s => s.replace(/(^|[\s(\[{\u2010-\u2015‘“])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[{\u2010-\u2015“])'(?=\S)/g, '$1‘').replace(/'/g, '’');
  const clean = s => {
    s = revive(s, /([\b\f])([a-zA-Z]+)/g).replace(/\\\$/g, DOLLAR).replace(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$/g, (m, a, b, c) => `$${(a || b || c).trim()}$`);
    const cut = s.split('$'); if (cut.length > 1 && cut.length % 2) s = cut.map((x, i) => { if (!(i % 2)) return x; const y = revive(x, everySign); return /[\\^_]/.test(y) ? y.trim() : y; }).join('$');
    return PM.formulas(s).map((x, i) => i % 2 ? x : curly(x.replace(/\\([%&#_~])/g, '$1'))).join('').replace(/\uE000/g, '$').trim();
  };
  const same = x => String(x).trim().toLowerCase().replace(/[.\s]+$/, '');
  /* The right option comes first. Some writers name it in a field of its own instead. */
  const rightFirst = (s, where, to) => {
    const key = ['answer', 'correct', 'right', 'correct_answer', 'correctAnswer', 'correct_index', 'correctIndex', 'answerIndex'].find(k => s[k] != null); if (!key || !Array.isArray(s.options)) return; const a = s[key], i = typeof a === 'string' ? s.options.findIndex(o => same(o) === same(a)) : -1; delete s[key];
    if (i >= 0) s.options = [s.options[i]].concat(s.options.filter((o, k) => k !== i)); else if (a !== 0 || s.options.some(o => same(o) === '0')) to.bad(where, `“${key}” is not used here. Put the right option first, and leave out “${key}”`);
  };
  const named = (kind, v, i, where) => { const id = isObj(v) && (v.id || v.title || v.name) || i + 1; return { lesson: 'lesson ' + id, question: 'question ' + id, aside: 'surprise item ' + id, clue: 'clue ' + id, topic: 'topic ' + id, unit: 'unit ' + id, book: 'book ' + id, step: `${where} step ${i + 1} (${isObj(v) ? v.t || v.type || v.kind : typeof v})`, expert: `${where} expert ${i + 1}`, card: `${where} card ${i + 1}` }[kind]; };

  /* Turns the harmless variations into the one form that the rest of the app expects, and reports everything that does not fit.
     to.err: it would not work. to.bad: it would work, but not as it was meant. Whatever has a mistake in its own fields is put into to.spoiled, and needs no further checks. */
  const fit = (kind, v, where, to, field) => {
    const what = field ? `“${field}” ` : '', wrong = (say, instead) => { to.err(where, what + say); return instead; };
    if (kind.endsWith('[]')) { const one = kind.slice(0, -2); return [].concat(isObj(v) || Array.isArray(v) || v == null ? v : one === 't' && /^(a|answers)$/.test(field) ? String(v).split(';').filter(x => x.trim()) : v).map((x, i) => { const at = named(one, x, i, where); return fit(one, x, at || where, to, at || !field ? '' : `${field} ${i + 1}`); }); }
    switch (kind) {
      case 'x': return v;
      case 'n': { const n = typeof v === 'string' && /^\s*[-−]?[\d,]*\.?\d+\s*$/.test(v) ? +v.replace(/,/g, '').replace('−', '-') : v; return typeof n === 'number' && isFinite(n) ? n : wrong('must be a number', 0); }
      case 'b': return /^(true|yes)$/i.test(v) ? true : /^(false|no)$/i.test(v) ? false : wrong('must be true or false', false);
      case 's': { const s = String(v).trim().toLowerCase(), f = has(FIELDS, s) ? FIELDS[s] : s; return has(PM.subject, f) ? f : wrong(`is “${v}”, which is no field of the map. Take one of ${PM.subjects.map(x => x.id).join(', ')}`, ''); }
      case 't': case 'l': case 'e': {
        if (Array.isArray(v) && v.length === 1) v = v[0]; if (typeof v === 'number') v = String(v); if (typeof v === 'boolean') v = v ? 'True' : 'False'; if (typeof v !== 'string') return wrong('must be text', ''); if (v.length > 2e4) return wrong('is far too long for one text', '');
        if (kind === 'e') return formula(v); v = clean(v); if (kind === 't') return v; v = v.replace(/\*+([^*]+)\*+/g, '$1'); if (PM.formulas(v).length > 1) to.bad(where, what + 'is shown as plain text, so write it without a formula'); return v;
      }
      case 'W': { const l = [].concat(v).map(x => fit('t', x, where, to, field)); return l.length > 1 ? l : l[0]; }
      case 'P': {
        const out = []; for (let x of [v].flat(9)) {
          if (isObj(x) && isObj(x.fig)) x = x.fig; if (isObj(x) && !['list', 'quote', 'eq'].some(k => k in x) && !Object.keys(x).some(k => has(SHAPE.fig, k)) && typeof (x.p || x.text) === 'string') x = x.p || x.text;
          if (x == null || (typeof x === 'string' && !x.trim())) wrong('has an empty paragraph'); else if (isObj(x)) { if (x.eq != null) [x.eq].flat().forEach(e => out.push({ eq: fit('e', e, where, to, 'eq') })); else out.push(fit(x.list != null ? 'items' : x.quote != null ? 'quote' : 'fig', x, where, to)); }
          else { const s = fit('t', x, where, to, field), alone = typeof x === 'string' && /^\s*(\$\$[^$]+\$\$|\\\[[\s\S]+\\\])\s*$/.test(x); if (alone) out.push({ eq: formula(x) }); else out.push(...s.split(/\n\s*\n/).map(y => y.trim())); }      // a blank line begins a new paragraph
        } return out;
      }
      case 'bar': { if (isObj(v)) v = [v.label || v.name, v.value].concat(v.note == null ? [] : v.note); if (!Array.isArray(v) || v.length < 2) return wrong('needs a label and a number, as in ["Label", 12]', ['', 0]); return [fit('t', v[0], where, to, field), fit('n', v[1], where, to, field)].concat(v[2] == null ? [] : fit('t', v[2], where, to, field), v[3] === true ? true : []); }
      case 'row': return Array.isArray(v) ? v.map(c => c == null || c === '' ? '' : fit('t', c, where, to, field)) : wrong('must be a list of cells', []);
      case 'books': { if (!isObj(v)) return wrong('needs the field that the books belong to, as in {"earth": […]}', {}); const out = {}; for (const k in v) { const f = fit('s', k, where, to, field); if (f) out[f] = list(out[f]).concat(fit('book[]', v[k], where, to, field)); } return out; }
    }
    if (!isObj(v)) { const lost = {}; to.spoiled.add(lost); return wrong('must be an object, between { and }', lost); } const s = Object.assign({}, v), out = {}; let shape = SHAPE[kind], own = false;
    if (kind === 'step') { const t = s.t || s.type || s.kind; if (!has(STEPS, t)) { to.err(where, `is not a kind of step that the app knows. It knows ${Object.keys(STEPS).filter(x => x !== 'widget').join(', ')}`); to.spoiled.add(out); return out; } shape = STEPS[t]; }
    for (const k of Object.keys(s)) if (!has(shape, k) && has(ALIAS, k)) { const other = ALIAS[k].find(x => has(shape, x) && s[x] == null); if (other) { s[other] = s[k]; delete s[k]; } }
    if (has(shape, 'options')) rightFirst(s, where, to);
    if (kind === 'card') { if (s.options != null && s.o == null) { const l = [].concat(s.options); if (s.a == null) s.a = l[0]; s.o = l.filter(o => same(o) !== same(s.a)); delete s.options; } if (Array.isArray(s.a)) s.a = s.o ? s.a[0] : s.a.join('; '); }
    if (kind === 'step' && s.t === 'read' && Array.isArray(s.fig)) { s.p = [s.p == null ? [] : s.p].flat().concat(s.fig.slice(1)); s.fig = s.fig[0]; }
    for (const k in shape) {
      const need = shape[k].endsWith('!'), as = need ? shape[k].slice(0, -1) : shape[k], x = s[k], n = to.n; if (x == null || x === '' || (Array.isArray(x) && !x.length)) { if (need) { to.err(where, `is missing “${k}”`); own = true; } continue; }
      out[k] = fit(as, x, where, to, k); if (to.n > n && !has(SHAPE, as.replace('[]', '')) && as !== 'step[]') own = true;
    }
    for (const k in s) if (!has(shape, k) && !HARMLESS.test(k)) to.bad(where, `“${k}” is not a field that the app knows here. It knows ${Object.keys(shape).filter(x => x !== 'adopted' && x !== 'added').join(', ')}`);
    if (kind === 'step' && out.t === 'solve' && out.show && out.show.includes('\\') && !out.show.includes('$')) out.show = `$${out.show}$`; if (own) to.spoiled.add(out); return out;
  };

  /* ---------- is it sound? ----------
     err: it would not work. bad: it would work, but it is a mistake. warn: somebody should look. topics: ids that exist besides the ones in the app. skip: says what fit() has already reported. */
  const ORDER = /\b(first|second|third|fourth|fifth) options?\b|\b(option|choice|answer) ?#?[1-5]\b|\b(all|none|any|both|neither) of the above\b|\boptions? (above|below)\b/i, LETTER = /\b([Oo]ption|[Cc]hoice|[Aa]nswer) \(?[A-E]\)?(?![\w’'])/, MAYBE = /\b(first|second|third|fourth|last) (choice|answer)\b|\blast option\b/i;
  let layers = null; const keys = layer => { if (!layers) { layers = {}; for (const l of ['regions', 'seas', 'rivers', 'countries', 'states']) layers[l] = new Set(PM.world.objects[l].map(o => o[0])); } return layers[layer]; };
  PM.checks = (err, warn, topics, bad, skip) => {
    bad = bad || err; skip = skip || (() => false); const C = { links: new Map(), shape: (kind, x, where) => fit(kind, x, where, { err, bad, n: 0, spoiled: new Set() }) }, short = s => s.length > 70 ? s.slice(0, 67) + '…' : s, num = x => typeof x === 'number' && isFinite(x);
    const tex = (where, f) => { const said = new Set(); PM.tex(f, p => said.add(p)); if (/[\^_](\d\d|-)/.test(f)) said.add('an exponent of more than one character needs braces, as in 2^{12} or 2^{-1}'); for (const p of said) bad(where, `the formula ${short(f)} has a mistake: ${p}`); if (/[a-z]{5,}/.test(f.replace(/\\[a-zA-Z]+(\{[^}]*\})?/g, ''))) warn(where, `words in the formula ${short(f)} need \\text{…}`); };
    const text = C.text = (where, s, o = {}) => {
      if (typeof s !== 'string' || !s.trim()) return bad(where, 'empty or missing text'); const cut = PM.formulas(s), words = cut.filter((x, i) => !(i % 2)).join('x'); cut.forEach((x, i) => { if (i % 2) tex(where, x.slice(1, -1)); });
      if (/\$(?!\d)/.test(words)) bad(where, 'a $ sign without its partner. A formula has one at each end, with no space inside them: ' + short(s)); if (/\\[a-zA-Z([]/.test(words)) bad(where, 'a formula needs $ signs around it: ' + short(s)); if ((words.match(/\*\*/g) || []).length % 2) bad(where, 'unbalanced ** in: ' + short(s));
      if (/<\/?(b|i|u|em|strong|br|p|sub|sup|ul|ol|li|h\d|a|span|div|img)\b[^>]*>/i.test(words)) bad(where, 'HTML is not used here. Write *italic* and **bold**: ' + short(s)); if (/\[[^\]]+\]\(https?:/.test(words)) bad(where, 'links do not work inside a text. A source goes into “src,” and a book into “deeper”: ' + short(s));
      if (/^\W*$/u.test(words.replace(/[\p{L}\p{N}]/gu, 'x')) && cut.length < 2 || /^\s*(undefined|null|NaN|\[object Object\])\s*$|\bTODO\b|\bTK\b|\?\?\?/.test(words)) bad(where, 'a placeholder was left in: ' + short(s));
      const b = words.match(BRITISH); if (b && !o.quote) warn(where, `British spelling “${b[0]}”`);
      if (/ {2,}/.test(s)) warn(where, 'double space'); if (/\s[,.;:!?](\s|$)/.test(words)) warn(where, 'space before punctuation: ' + short(s)); const dots = s.replace(/\.\.\./g, '').replace(/\b([ap]\.m|etc|Jr|Sr|Inc|U\.S|D\.C)\.,/g, '$1,'); if (/[.,][.,](?!\.)/.test(dots)) warn(where, 'double punctuation: ' + dots.match(/.{0,20}[.,][.,].{0,10}/)[0]);
      if (/(^|\s)'|'(\s|$)|[A-Za-z]'[A-Za-z]|"/.test(words)) warn(where, 'straight quotation marks: ' + short(s)); if (/”[.,](?!\d)/.test(s)) warn(where, 'American style puts , and . inside the quotation marks: ' + short(s));
    };
    const shuffled = (where, s) => { if (ORDER.test(s) || LETTER.test(s)) bad(where, `the options are shuffled on the screen, so nothing may refer to their order: “${(s.match(ORDER) || s.match(LETTER))[0]}”`); else if (MAYBE.test(s)) warn(where, `does “${s.match(MAYBE)[0]}” refer to the order of the options? They are shuffled`); };
    const options = C.options = (where, l) => {
      if (!Array.isArray(l) || l.length < 2 || l.length > 5) return bad(where, 'needs two to five options, the right one first'); l.forEach((x, i) => { text(`${where} option ${i + 1}`, x); shuffled(where, String(x)); }); if (l.some(x => typeof x !== 'string')) return;
      if (new Set(l.map(same)).size < l.length) bad(where, 'two options are the same');
      const len = l.map(x => x.replace(/[$*]/g, '').length); if (len[0] - Math.max(...len.slice(1)) >= 10) warn(where, `the right answer is much longer than the others (${len.join(', ')})`);
    };
    /* A typed answer has to be a word or two, or nobody will ever type it. */
    const typed = C.typed = (where, l) => { l.forEach(x => text(where, x)); if (!l.length || !PM.textMatch(l[0], l)) return err(where, 'its own answer is not accepted'); const s = l.reduce((a, b) => b.length < a.length ? b : a); if (l.some(x => PM.formulas(x).length > 1)) bad(where, 'nobody can type a formula as the answer. Use “solve,” or give wrong options as well'); else if (s.length > 45 || s.split(/\s+/).length > 5) bad(where, `“${short(s)}” is too long for a typed answer. Ask for a word or two, or give wrong options as well`); };
    const topic = C.topic = (where, id) => { if (!has(PM.topic, id) && !(topics && topics.has(id))) err(where, `unknown topic “${id}”` + (/^my-/.test(id) ? '. Ids that start with “my-” are topics somebody added to their own map. For another person, put it into “topics” under a new id' : '')); };
    const source = C.source = (where, s) => { if (!s) return; if (!s.label || !/^https:\/\/[^\s/.…@\\]+\.[^\s…@\\/]+(\/[^\s…]*)?$/.test(s.url || '')) err(where, 'a source needs a label and a full https link'); else C.links.set(s.url, (C.links.get(s.url) || []).concat(where)); };
    const map = (where, m) => {
      if (!Array.isArray(m.view) || m.view.length !== 4 || !m.view.every(num)) return err(where, 'map needs a view: [west, south, east, north]'); const layer = m.layer || 'countries', [w, s, e, n] = m.view; if (!(w < e && s < n && s >= -90 && n <= 90 && w >= -360 && e <= 360)) err(where, 'map view is inside out, or not in degrees: it is [west, south, east, north]'); if (!['countries', 'states', 'rivers', 'regions', 'seas', 'points'].includes(layer)) return err(where, `unknown map layer “${layer}”`);
      const tone = t => { if (t && !TONES.includes(t)) bad(where, `map tone “${t}” is unknown. It is one of ${TONES.join(', ')}`); };
      for (const k of list(m.items)) if (keys(layer) && !keys(layer).has(k.replace('US-', ''))) bad(where, `map item “${k}” is not in layer ${layer}`);
      if (m.fill && !isObj(m.fill)) return err(where, 'map fill must be an object, as in {"EGY": "accent"}'); for (const k in m.fill || {}) if (!keys('countries').has(k) && !keys('states').has(k.replace('US-', ''))) bad(where, `map fill “${k}” is unknown. It takes three-letter country codes, or US- and two letters`); else if (!/^#[0-9a-f]{3,8}$/i.test(m.fill[k])) tone(m.fill[k]);
      for (const k of list(m.marks)) { if (skip(k)) continue; if (k.key && !has(PM.place, k.key) && !PM.world.points[k.key]) bad(where, `map mark “${k.key}” is unknown`); if (!k.key && !(Array.isArray(k.at) && k.at.length === 2 && k.at.every(num))) err(where, 'map mark without a place: it needs "at": [longitude, latitude]'); else if (k.at) { const [x, y] = k.at; if (!(x >= w && x <= e && y >= s && y <= n)) bad(where, `map mark “${k.label}” is outside the view. A place is [longitude, latitude]`); } tone(k.tone); if (k.label) text(where, k.label); }
      for (const l of list(m.lines)) { if (skip(l)) continue; if (!Array.isArray(l.pts) || l.pts.length < 2 || !l.pts.every(p => Array.isArray(p) && p.length === 2 && p.every(num))) err(where, 'map line needs at least two points, each [longitude, latitude]'); tone(l.tone); if (l.label) text(where, l.label); }
      if (m.inset && !skip(m.inset)) { const c = m.inset.view, k = m.inset.corner; if (!Array.isArray(c) || c.length !== 4 || !c.every(num) || !(c[0] < c[2] && c[1] < c[3])) err(where, 'map inset needs a view of its own: [west, south, east, north]'); else if (!(c[0] >= w && c[1] >= s && c[2] <= e && c[3] <= n && (c[2] - c[0]) * 5 <= e - w && (c[3] - c[1]) * 5 <= n - s)) bad(where, 'map inset enlarges a small part of the map: it lies inside the view and is at most a fifth as wide and as high'); if (k && !['tl', 'tr', 'bl', 'br'].includes(k)) bad(where, `map inset corner “${k}” is unknown. It is one of tl, tr, bl, br`); }
    };
    const pair = p => Array.isArray(p) && p.length === 2 && p.every(num);
    const plot = C.plot = (where, o) => {
      if (!isObj(o) || skip(o)) return; if (!pair(o.x) || !pair(o.y) || o.x[0] >= o.x[1] || o.y[0] >= o.y[1]) return err(where, 'a graph needs its range, as in "x": [0, 10], "y": [0, 100]'); const inside = ([x, y]) => x >= o.x[0] && x <= o.x[1] && y >= o.y[0] && y <= o.y[1];
      for (const k of ['xs', 'ys']) if (o[k] != null && !(num(o[k]) && o[k] > 0) && !(Array.isArray(o[k]) && o[k].every(v => num(v) || Array.isArray(v) && num(v[0]) && typeof v[1] === 'string'))) err(where, `“${k}” says where the axis has its numbers: a distance, as in 5, or a list of places, as in [0, [7, "1 week"]]`); for (const k of ['xl', 'yl']) if (o[k]) text(where, o[k]);
      if (!list(o.lines).length && !list(o.marks).length) err(where, 'the graph is empty: it needs “lines” or “marks”');
      for (const l of list(o.lines)) { if (l.label) text(where, l.label); if (l.tone && !TONES.includes(l.tone)) bad(where, `the graph has an unknown tone “${l.tone}”. It is one of ${TONES.join(', ')}`); if (l.f != null) { try { const f = PM.parseExpr(l.f), a = l.from == null ? o.x[0] : l.from, b = l.to == null ? o.x[1] : l.to; let seen = 0; for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; if (inside([x, f({ x })])) seen++; } if (!seen) bad(where, `nothing of the line “${l.f}” lies inside the graph`); } catch (e) { err(where, `“${l.f}” is not a formula in x that the app can read`); } } else if (!Array.isArray(l.pts) || l.pts.length < 2 || !l.pts.every(pair)) err(where, 'a line of a graph needs “f,” a formula in x, or “pts,” at least two points'); else if (l.smooth && l.pts.some((p, i) => i && p[0] <= l.pts[i - 1][0])) err(where, 'the points of a smooth line must go from left to right'); }
      for (const m of list(o.marks)) { if (m.label) text(where, m.label); if (!pair(m.at)) err(where, 'a point of a graph needs "at": [x, y]'); else if (!inside(m.at)) bad(where, `the point at ${m.at.join(', ')} lies outside the graph`); }
    };
    const figure = C.figure = (where, f) => {
      if (!isObj(f)) return err(where, 'unknown figure'); if (skip(f)) return; if (f.cap) text(where, f.cap);
      if (f.map) { if (!skip(f.map)) map(where, f.map); } else if (f.w) { if (!WIDGETS.includes(f.w)) bad(where, `unknown widget “${f.w}”`); } else if (f.bars) { if (!list(f.bars).length || !f.bars.every(b => num(list(b)[1]))) err(where, 'bars need numbers, as in ["Label", 12]'); else if (f.bars.some(b => b[1] < 0) || !f.bars.some(b => b[1] > 0)) bad(where, 'bars show amounts, so none can be below zero. Give the size, and say in the label that it was lost'); f.bars.forEach(b => { text(where, b[0]); if (b[2]) text(where, b[2]); }); if (f.of && f.bars.some(b => b[1] > f.of)) bad(where, 'a bar is longer than “of,” the amount that fills the whole width'); if (f.line) { text(where, f.line[0]); if (!(f.line[1] > 0) || f.of && f.line[1] >= f.of) bad(where, 'the line across the bars lies outside the chart'); } }
      else if (f.plot) plot(where, f.plot);
      else if (f.table) { if (!list(f.table).length || new Set(f.table.map(r => list(r).length)).size > 1) return err(where, 'table rows differ in length'); f.table.flat().forEach(c => { if (typeof c !== 'string') err(where, 'table cells must be text'); else if (c) text(where, c); }); }
      else if (f.cards) f.cards.forEach(c => text(where, c)); else err(where, `unknown figure (${Object.keys(f).join(', ') || 'empty'}). A figure has “bars,” “plot,” “table” or “map”`);
    };
    const paras = C.paras = (where, p) => { for (const x of [].concat(p || [])) typeof x === 'string' ? text(where, x) : !x ? err(where, 'empty paragraph') : x.eq ? tex(where, x.eq) : x.list ? list(x.list).forEach(i => text(where, i)) : x.quote ? (text(where, x.quote, { quote: true }), x.by && text(where, x.by)) : figure(where, x); };
    const depth = (where, d) => { if (!(d >= 1 && d <= 5)) bad(where, 'depth must be 1 to 5'); };

    C.question = q => { const w = 'question ' + q.id; topic(w, q.topic); depth(w, q.depth); text(w, q.q); text(w + ' why', q.why); options(w, q.options); shuffled(w, q.why); };
    C.lesson = L => {
      const w = 'lesson ' + L.id, own = id => has(PM.topic, id) ? PM.topic[id].subject : topics && topics.get ? topics.get(id) : null; if (!has(PM.subject, L.subject)) err(w, `unknown field “${L.subject}”`); if (!L.title || !(L.minutes >= 5 && L.minutes <= 20)) bad(w, 'needs a title and 5 to 20 minutes'); if (!list(L.topics).length) return err(w, 'has no topics'); L.topics.forEach(t => topic(w, t));
      if (own(L.topics[0]) && own(L.topics[0]) !== L.subject) bad(w, `its first topic, ${L.topics[0]}, belongs to another field: ${own(L.topics[0])}`); if (!list(L.steps).length) return err(w, 'has no steps');
      L.steps.forEach((s, i) => {
        if (skip(s)) return; const v = `${w} step ${i + 1} (${s.t})`; if (!has(STEPS, s.t)) return err(v, 'unknown kind of step'); for (const k in STEPS[s.t]) if (STEPS[s.t][k].endsWith('!') && s[k] == null) return err(v, `is missing “${k}”`);
        if (s.q) text(v, s.q); if (s.options) { options(v, s.options); [].concat(s.why).forEach(x => shuffled(v, x)); } if (s.why) paras(v, s.why); if (s.p) paras(v, s.p); if (s.after) paras(v, s.after); if (s.h) text(v, s.h); if (s.fig) figure(v, s.fig); if (s.again != null && !(isObj(L.steps[i - s.again]) && PM.figureIn(L.steps[i - s.again]))) bad(v, `“again” repeats the figure of an earlier page, but ${s.again} back there is none`); if (s.topic) topic(v, s.topic); list(s.topics).forEach(t => topic(v, t)); if (s.depth != null) depth(v, s.depth);
        if (s.t === 'widget') figure(v, s); if (s.t === 'type') typed(v, list(s.a)); if (s.t === 'order') { if (list(s.items).length < 3 || s.items.length > 6) bad(v, 'needs three to six items'); if (new Set(s.items.map(same)).size < s.items.length) bad(v, 'two items are the same'); s.items.forEach(x => text(v, x)); } if (s.t === 'explain') list(s.points).forEach(x => text(v, x));
        if (s.t === 'estimate' && !(num(s.min) && num(s.max) && s.min < s.max && num(s.answer) && s.answer >= s.min && s.answer <= s.max && (!s.log || s.min > 0))) err(v, 'the answer is outside the range from “min” to “max”' + (s.log && !(s.min > 0) ? ', and with “log” the range must begin above zero' : '')); if (s.t === 'estimate' && s.range && !(s.range.length === 2 && s.range[0] < s.range[1] && s.range[0] >= s.min && s.range[1] <= s.max && s.range[0] <= s.answer && s.answer <= s.range[1])) err(v, '“range” needs two numbers, the lowest and the highest estimate, with the answer between them');
        if (s.t === 'solve') { const own = isObj(s.ans), reads = x => { try { return PM.checkMaths(String(x), PM.plainAnswer(s.ans, s.tol)); } catch (e) { return null; } }, plain = s.show != null && !/[\\$]/.test(s.show); if (reads(own ? s.show : s.ans) !== true) err(v, `the app cannot read the answer “${own ? s.show : s.ans}”. Write “ans” as one number, a fraction or an expression in plain text, like "3/4", "11.4" or "2x^2 - 5"`); else if (plain && /^(false|Close.*)$/.test(reads(s.show))) bad(v, `“show” says ${s.show}, but “ans” says ${s.ans}`); if (s.show != null) text(v, String(s.show)); }
      });
      if (!L.steps.some(s => s.t === 'explain')) warn(w, 'has no “explain it” step'); if (!L.steps.some(s => ['ask', 'solve', 'type'].includes(s.t))) bad(w, 'never asks anything: it needs a step of the kind ask, solve or type');
      if (!list(L.experts).length) warn(w, 'has no expert comments'); list(L.experts).forEach((x, i) => { if (skip(x)) return; const v = `${w} expert ${i + 1}`; text(v, x.who); paras(v, x.text); if (!skip(x.src)) source(v, x.src); });
      if (list(L.cards).length < 3) bad(w, 'needs at least three recall cards'); if (list(L.cards).length > 8) warn(w, `has ${L.cards.length} recall cards. Four to six are enough`);
      const words = x => typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(words) : [], said = words(Object.assign({}, L, { cards: 0 })).join(' '), told = ` ${PM.plain(said)} ${PM.plain(said.replace(/ \([^()]*\)/g, ''))}` /* also without what stands in parentheses, such as the sound of a name */;
      list(L.cards).forEach((c, i) => { if (skip(c)) return; const v = `${w} card ${i + 1}`; text(v, c.q); if (typeof c.a !== 'string') return; const l = c.a.split(';').map(x => x.trim()).filter(Boolean); if (c.o) options(v, [c.a].concat(c.o)); else typed(v, l);
        if (!c.o && l.length && l.every(a => /\p{L}/u.test(a) && !/\d/.test(a)) && !l.some(a => { const x = PM.plain(a); return told.includes(' ' + (x.length > 8 ? x.slice(0, -3) : x)); })) warn(v, `asks for “${l[0]},” which the lesson never says`); if (c.p) topic(v, c.p); if (c.d != null) depth(v, c.d); if (c.why) { text(v, c.why); if (c.o) shuffled(v, c.why); } });
      list(L.deeper).forEach(d => { if (skip(d)) return; text(w, d.title); if (d.by) text(w, d.by); if (d.url) source(w, { label: d.title, url: d.url }); if (d.note) text(w, d.note); });
    };
    C.aside = a => { const w = 'surprise item ' + a.id; topic(w, a.topic); text(w, a.title); paras(w, a.p); if (!skip(a.src)) source(w, a.src); if (a.ask && !skip(a.ask)) { text(w, a.ask.q); options(w, a.ask.options); text(w, a.ask.why); shuffled(w, a.ask.why); } };
    C.clue = c => { const w = 'clue ' + c.id; topic(w, c.topic); text(w, c.clue); text(w, c.how); if (!list(c.answers).length) return err(w, 'no answer'); typed(w, c.answers); for (const a of c.answers) if (a.length > 3 && String(c.clue).toLowerCase().includes(a.toLowerCase())) bad(w, 'the clue gives away the answer'); };
    C.book = (b, field) => { const w = 'book ' + b.title; if (!has(PM.subject, field)) err(w, 'unknown field ' + field); if (b.url) source(w, { label: b.title, url: b.url }); text(w, b.title); text(w, b.by); if (b.note) text(w, b.note); list(b.topics).forEach(t => topic(w, t)); };
    return C;
  };

  /* ---------- packs ---------- */
  const ID = /^[a-z0-9][a-z0-9-]{1,40}$/;
  /* A question is known by its text, so that it keeps its history when a new edition of the pack has other questions before it. */
  const asked = p => list(p.questions).map(q => Object.assign({}, q, { id: `${q.topic}.${p.id}-${PM.hash(String(q.q)).toString(36)}` }));
  /* Topics that this person added to the map. A pack may teach them, and then carries them along. */
  const mineOf = () => PM.store && PM.store.state ? Object.values(PM.store.state.custom).filter(c => has(PM.clusters, c.cluster)) : [];
  /* Everything wrong with a pack, as a list of sentences. An empty list means that it can be added. `pack` is the pack in the form that the app uses.
     stored: this pack was accepted before, perhaps by an earlier version. Then only what would not work counts, so that new rules never take lessons away. */
  PM.checkPack = (p, stored) => { try { return check(p, stored); } catch (e) { return { errors: ['Something in this pack does not have the shape that the guide describes: ' + e.message], notes: [], links: new Map(), pack: null }; } };
  const check = (given, stored) => {
    const errors = [], notes = [], line = (l, where, what) => { const s = where ? `${where}: ${what}` : what; if (!l.includes(s)) l.push(s); }, end = (say, p, links) => { if (say) errors.push(say); return { errors, notes, links: links || new Map(), pack: p || null }; };
    if (!isObj(given) || given.app !== 'polymath-pack') return end('This is not a Polymath pack. A pack begins with "app": "polymath-pack".'); if (given.format > 1) return end('This pack was made for a newer version of the app.');
    const to = { n: 0, spoiled: new Set(), err: (w, s) => { to.n++; line(errors, w, s); }, bad: (w, s) => { if (!stored) line(errors, w, s); } }, warn = (w, s) => line(notes, w, s), skip = x => to.spoiled.has(x);
    for (const k of ['topics', 'lessons', 'questions', 'asides', 'clues']) if (list(given[k]).length > 3000) return end(`This pack has more than 3,000 ${k}, which is more than the app can hold.`); const p = fit('pack', given, '', to); if (!ID.test(p.id || '')) to.err('', 'The pack needs an id of small letters, digits and hyphens.'); if (!p.name) to.err('', 'The pack needs a name.');
    const topics = new Map(), old = (PM.store && PM.store.kv.packs || {})[p.id], mine = new Set((old ? [].concat(list(old.topics), list(old.lessons), asked(old), list(old.asides), list(old.clues)) : []).concat(mineOf()).map(x => x.id));
    for (const t of list(p.topics)) { if (skip(t)) continue; if (!ID.test(t.id)) to.err(`topic ${t.id}`, 'an id has small letters, digits and hyphens only'); if (!has(PM.clusters, t.region)) to.err(`topic ${t.id}`, `unknown region “${t.region}.” It must be one from the list of topics, like “earth/Space”`); topics.set(t.id, (PM.clusters[t.region] || {}).subject); }
    for (const t of list(p.adopted)) if (has(PM.clusters, t.region)) topics.set(t.id, PM.clusters[t.region].subject); for (const c of mineOf()) if (!topics.has(c.id)) topics.set(c.id, PM.clusters[c.cluster].subject);
    const C = PM.checks(to.err, warn, topics, to.bad, skip), run = (l, f, reg, kind) => { const seen = new Set(); for (const x of list(l)) { if (skip(x)) continue; if (!/^[\w.-]+$/.test(x.id)) to.err(`${kind} ${x.id}`, 'needs an id of letters, digits, hyphens and dots'); if (seen.has(x.id)) to.err(`${kind} ${x.id}`, 'is in the pack twice'); else if (x.id in {} || (has(reg, x.id) && !mine.has(x.id))) to.err(`${kind} ${x.id}`, 'this id is already taken'); seen.add(x.id); try { if (f) f(x); } catch (e) { to.err(`${kind} ${x.id}`, e.message); } } };
    run(p.topics, t => { C.text('topic ' + t.id, t.name); if (t.blurb) C.text('topic ' + t.id, t.blurb); }, PM.topic, 'topic'); run(p.lessons, C.lesson, PM.lesson, 'lesson'); run(asked(p).filter((q, i) => !skip(p.questions[i])), C.question, PM.question, 'question'); run(p.asides, C.aside, PM.aside, 'surprise item'); run(p.clues, C.clue, PM.clue, 'clue');
    for (const f in p.books || {}) p.books[f].forEach(b => { if (!skip(b)) C.book(b, f); }); const lessons = new Set(list(p.lessons).map(l => l.id)); for (const u of list(p.units)) if (!skip(u)) for (const i of u.lessons) if (!lessons.has(i)) to.err('unit ' + u.name, `unknown lesson “${i}”`);
    if (!['topics', 'lessons', 'questions', 'asides', 'clues'].some(k => list(p[k]).length)) to.err('', 'The pack is empty.'); return end('', p, C.links);
  };
  /* Puts a checked pack among the app's own content. */
  PM.addPack = p => {
    p = JSON.parse(JSON.stringify(p)); PM.newNames(); const all = JSON.stringify(p); p.adopted = list(p.adopted).concat(mineOf().filter(c => all.includes(JSON.stringify(c.id))).map(c => ({ id: c.id, name: c.name, blurb: c.blurb, region: c.cluster, at: [c.x, c.y] })));   // also a topic that has become one of their own since
    for (const t of list(p.topics).concat(list(p.adopted))) if (!has(PM.topic, t.id) && has(PM.clusters, t.region)) { const c = PM.clusters[t.region]; PM.topics.push(PM.topic[t.id] = { id: t.id, name: t.name, blurb: (t.blurb || '').replace(/\.$/, ''), subject: c.subject, cluster: t.region }); c.topics.push(t.id); PM.byTopic[t.id] = []; PM.layout[t.id] = t.at; }
    for (const q of asked(p)) { PM.questions.push(PM.question[q.id] = Object.assign({ id: q.id, topic: q.topic, depth: q.depth, q: q.q, options: q.options, why: q.why }, q.fresh ? { fresh: true } : null, q.shown ? { shown: true } : null)); PM.byTopic[q.topic].push(q.id); }
    list(p.lessons).forEach(PM.addLesson); list(p.asides).forEach(PM.addAside); for (const c of list(p.clues)) PM.clues.push(PM.clue[c.id] = c); for (const f in p.books || {}) (PM.books[f] = PM.books[f] || []).push(...p.books[f]);
    const placed = new Set(); for (const u of list(p.units)) { (PM.programs[u.subject] = PM.programs[u.subject] || []).push({ name: u.name, note: u.note, items: u.lessons.map(i => 'L:' + i) }); u.lessons.forEach(i => placed.add(i)); }
    for (const s of PM.subjects) { const rest = list(p.lessons).filter(l => l.subject === s.id && !placed.has(l.id)); if (rest.length) (PM.programs[s.id] = PM.programs[s.id] || []).push({ name: p.name, note: p.note, items: rest.map(l => 'L:' + l.id) }); }
  };
  /* Checks a pack, gives its new topics a place on the map, adds it, and keeps it. Says whether the page has to be reloaded (an older edition was in use).
     added: when somebody added this edition. It travels along with the pack, and the later edition wins on every device. So it is always later than that of the edition it replaces, even if the clock of this device is behind. */
  PM.installPack = async (p, stored) => {
    const { errors, pack: copy } = PM.checkPack(p, stored); if (errors.length) { const e = new Error(errors[0]); e.all = errors; throw e; }
    const all = Object.assign({}, PM.store.kv.packs), old = all[copy.id], mine = Object.fromEntries(mineOf().map(c => [c.id, c])), text = JSON.stringify(copy), at = Object.fromEntries(list(old && old.topics).map(t => [t.id, t.at]));
    for (const t of list(copy.topics)) { const m = mine[t.id]; t.at = at[t.id] || (m && m.cluster === t.region ? [m.x, m.y] : PM.freeSpot(t.region, PM.store.state)); if (!old) PM.layout[t.id] = t.at; }
    const gone = Object.assign({}, PM.store.kv.removed); if (!stored) copy.added = Math.max(PM.now(), (old && old.added || 0) + 1, (gone[copy.id] || 0) + 1); copy.adopted = Object.values(mine).filter(c => text.includes(JSON.stringify(c.id)) && !list(copy.topics).some(t => t.id === c.id)).map(c => ({ id: c.id, name: c.name, blurb: c.blurb, region: c.cluster, at: [c.x, c.y] }));
    for (const t of list(old && old.topics)) if (!list(copy.topics).some(x => x.id === t.id)) outlive(t, copy.id);
    if (!old) PM.addPack(copy); all[copy.id] = copy; delete gone[copy.id]; await PM.store.setKv('removed', gone); await PM.store.setKv('packs', all); return !!old;
  };
  /* What somebody knows about a topic outlives the pack that brought it: such a topic stays on the map as one of their own. */
  const outlive = (t, from) => { const s = PM.store.state, day = PM.dayNumber(PM.now()), used = Object.values(PM.store.kv.packs || {}).some(p => p.id !== from && JSON.stringify(p).includes(JSON.stringify(t.id))); if (t.at && (used || PM.height(s, t.id, day) > 0 || s.scan[t.id] || s.notes.concat(s.said).some(n => n.topic === t.id) || Object.values(s.cards).some(c => c.topic === t.id))) PM.store.log('topic', { id: t.id, name: t.name, blurb: (t.blurb || '').replace(/\.$/, ''), cluster: t.region, x: t.at[0], y: t.at[1] }); };
  PM.removePack = async id => {
    const all = Object.assign({}, PM.store.kv.packs);
    list(all[id] && all[id].topics).forEach(t => outlive(t, id));
    delete all[id]; await PM.store.setKv('removed', Object.assign({}, PM.store.kv.removed, { [id]: Math.max(PM.now(), (PM.store.kv.packs[id] || {}).added || 0) })); await PM.store.setKv('packs', all); };
  /* A pack as text: from a file, or copied out of a chat with its fences and remarks around it. */
  PM.readPack = text => {
    const s = String(text), a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('There is no pack in this text. A pack starts with { and ends with }.'); const body = s.slice(a, b + 1);
    try { return JSON.parse(body); } catch (e) { try { return JSON.parse(mend(body)); } catch (x) { throw new Error(/[{,]\s*[“”„«‘’]\s*[\w-]+\s*[“”»‘’]\s*:/.test(body) ? 'The straight quotation marks of this pack have been turned into curly ones. Mail and notes apps sometimes do that. Send yourself the pack as a file and add the file, or copy the text again from where it was written.' : `The app cannot read this, because it is not valid JSON. ${cut(mend(body)) ? 'Perhaps the end is missing.' : 'Perhaps a quotation mark or a comma is missing or in the wrong place.'} ${x.message}`); } }
  };
  /* Is something still open at the end? */
  const cut = s => { let n = 0; for (const [c] of s.replace(/"(\\.|[^"\\])*"/g, '').matchAll(/[{}[\]"]/g)) n += c === '"' ? 1 : /[{[]/.test(c) ? 1 : -1; return n > 0; };
  /* The slips that people and chats make in JSON: a comma after the last entry, a remark, one backslash instead of two, a line that was broken inside a text. */
  const mend = s => {
    let out = '', i = 0, inside = false;
    while (i < s.length) {
      const c = s[i], rest = s.slice(i, i + 6);
      if (inside) { if (c === '\\') { const good = /^\\(["\\/bfnrt]|u[0-9a-fA-F]{4})/.exec(rest); if (good) { out += good[0]; i += good[0].length; } else { out += '\\\\'; i++; } continue; } if (c === '"') inside = false; out += c < ' ' ? ' ' : c; i++; continue; }
      if (c === '"') inside = true; else if (rest.startsWith('//')) { while (i < s.length && s[i] !== '\n') i++; continue; } else if (rest.startsWith('/*')) { const e = s.indexOf('*/', i); i = e < 0 ? s.length : e + 2; continue; } else if (c === ',') { let j = i + 1; while (/\s/.test(s[j] || '')) j++; if (s[j] === '}' || s[j] === ']') { i++; continue; } }
      out += c; i++;
    }
    return out;
  };
  /* The guide, followed by what the writer needs to know about this map. */
  PM.fullGuide = (s, day) => `${PM.guide}
## The topics on the map

The last column says how well the reader knows a topic now. From low to high: Unexplored, Heard of, Know some of it, Claimed (not proven), then Recognize, Recall, Explain, Apply and Teach, which match questions of depth 1 to 5. Topics whose id starts with “my-” were added by the reader, and you can use them like the others.

id | name | region | level
${PM.allTopics(s).map(x => `${x.id} | ${x.name} | ${x.cluster} | ${PM.standing(s, x.id, day).replace(/, not proven/, '')}`).join('\n')}

## The lessons that exist

Do not repeat them. Build on them. A new lesson needs an id that is not in this list.

id | title | field
${PM.lessons.map(L => `${L.id} | ${L.title} | ${L.subject}`).join('\n')}
`;
  /* At the start: the packs that were added before. */
  PM.loadPacks = () => {
    let left = Object.values(PM.store.kv.packs || {}), bad = [], n = -1;
    /* one pack may need a topic that another one brings, so those that do not fit get another chance as long as something goes in */
    while (left.length && left.length !== n) { n = left.length; bad = []; for (const p of left) { const { errors, pack } = PM.checkPack(p, true); try { if (errors.length) throw new Error(errors[0]); PM.addPack(pack); } catch (e) { bad.push([p, e.message]); } } left = bad.map(b => b[0]); } PM.badPacks = bad;
  };
})();
