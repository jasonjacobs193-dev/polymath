/* What to study next.
   A session is a list of parts. Each part is plain data, so it can be saved after every answer and picked up later. */
(function () {
  const st = () => PM.store.state, today = () => PM.dayNumber(PM.now()), meant = id => st().meant[id] || [] /* what you have said means the same */, also = (list, ...ids) => ({ accept: list.concat(...ids.map(meant)), known: list.length } /* the first ones are the app’s own */);
  const flagged = q => !!st().flags[q];

  /* ---------- one question, built from an item id ---------- */
  PM.card = (id, seed) => {
    const r = PM.rng(seed), kind = id[0], key = id.slice(2);
    if (kind === 'q') {
      const q = PM.question[key]; if (!q) return null;
      const opts = r.shuffle(q.options);
      return { t: 'q', id, kind: 'mc', prompt: q.q, options: opts, right: opts.indexOf(q.options[0]), why: q.why, depth: q.depth, topics: [q.topic] };
    }
    if (kind === 'c') {
      const cut = key.lastIndexOf('.'), L = PM.lesson[key.slice(0, cut)], c = L && L.cards[+key.slice(cut + 1)]; if (!c) return null;
      const base = { t: 'q', id, prompt: c.q, why: c.why || '', depth: c.d || 2, topics: [c.p || L.topics[0]], from: L.title };
      if (c.o) { const all = r.shuffle([c.a].concat(c.o)); return Object.assign(base, { kind: 'mc', options: all, right: all.indexOf(c.a) }); }
      const acc = c.a.split(';').map(x => x.trim()); return Object.assign(base, { kind: 'text', show: acc[0] }, also(acc, id));
    }
    if (kind === 'x') {
      const T = PM.findTopic(key); if (!T) return null; const facts = (PM.byTopic[key] || []).slice(0, 3).map(k => { const q = PM.question[k]; return [q.q, q.options[0], q.why]; });
      return { t: 'explain', id, whole: true, q: `${T.name}: explain it from memory.`, blurb: T.blurb, topics: [key], depth: 4, facts, points: ['What it is, in one sentence that a student could follow', 'How it works, or why it happened', 'One example with a name, a number or a date in it', 'Where it stops being true, or what is still argued about'] };
    }
    if (kind === 's') { const S = PM.skill[key]; if (!S) return null; const g = S.gen(PM.rng(seed)); return Object.assign({ t: 'q', id, kind: g.options ? 'mc' : 'maths', depth: S.depth, topics: [S.topic], from: S.name }, g.options ? mix(g, r) : g, { prompt: g.q, why: g.why || '' }); }
    if (kind === 'p') {
      const [k, what] = [key.slice(0, key.lastIndexOf(':')), key.slice(key.lastIndexOf(':') + 1)], P = PM.place[k]; if (!P) return null;
      const set = PM.placeSet[P.set], base = { t: 'q', id, depth: 2, topics: [set.topic], place: k, set: set.id, why: P.hook, say: (what === 'cap' ? [P.capital, P.name] : [P.name]).filter((n, i, a) => PM.sounds[n] && a.indexOf(n) === i).map(n => [n, PM.sounds[n]]) };
      if (what === 'cap') {
        /* Where a country has several capitals or a disputed one, its set brings the question and the answers that count. */
        const own = (set.ask || {})[P.code], ask = own ? own[0] : `What is the capital of ${PM.the(k)}?`, accept = own ? own.slice(1) : P.capitals;
        const typed = r.next() < 0.35 && (st().items[id] || {}).n > 1;
        if (typed) return Object.assign(base, { kind: 'text', prompt: ask, show: P.capital, map: true }, also(accept, id));
        const others = r.shuffle(set.places.filter(x => x !== k && PM.place[x].capital && !P.capitals.includes(PM.place[x].capital))).slice(0, 3).map(x => PM.place[x].capital), all = r.shuffle([P.capital, ...others]);
        return Object.assign(base, { kind: 'mc', prompt: ask, options: all, right: all.indexOf(P.capital), map: true });
      }
      if (what === 'name' || (what === 'find' && (st().items[id] || {}).n > 2 && r.next() < 0.4)) {
        const all = r.shuffle([k, ...r.shuffle(set.places.filter(x => x !== k)).slice(0, 3)]);
        return Object.assign(base, { kind: 'mc', prompt: 'Which place is highlighted?', options: all.map(x => PM.place[x].name), spoken: all.map(PM.the), right: all.indexOf(k), map: true, hide: true });
      }
      return Object.assign(base, { kind: 'map', prompt: `Find ${PM.the(k)}` });
    }
    if (kind === 'w') { const C = PM.clue[key]; return C ? Object.assign({ t: 'q', id, kind: 'text', prompt: C.clue, show: C.answers[0], why: C.how, depth: 3, topics: [C.topic], clue: true }, also(C.answers, id, 'l:clue.' + key)) : null; }
    if (kind === 'u') { const c = st().cards[key]; return c ? { t: 'q', id, kind: 'self', prompt: c.q, back: c.a, depth: 3, topics: [c.topic], why: '', own: true } : null; }
    return null;
  };
  const mix = (g, r) => { const all = r.shuffle(g.options); return { options: all, right: all.indexOf(g.options[0]) }; };

  /* ---------- recall: what is due, most fragile first, subjects mixed ---------- */
  const subjectOf = id => { const m = st().items[id], t = m && m.p[0] || (id[0] === 'q' && PM.question[id.slice(2)] || {}).topic, T = PM.topic[t]; return T ? T.subject : 'x'; };
  PM.has = id => { const k = id.slice(2); switch (id[0]) { case 'q': return !!PM.question[k]; case 's': return !!PM.skill[k]; case 'u': return !!st().cards[k]; case 'x': return !!PM.findTopic(k); case 'w': return !!PM.clue[k]; case 'p': return !!PM.place[k.slice(0, k.lastIndexOf(':'))]; case 'c': { const L = PM.lesson[k.slice(0, k.lastIndexOf('.'))], c = L && L.cards[+k.slice(k.lastIndexOf('.') + 1)]; return !!c && !c.gone /* taken out of use */; } } return false; };
  PM.due = day => Object.keys(st().items).filter(id => st().items[id].due <= day && id[0] !== 'x' && !flagged(id) && PM.has(id));
  /* Minutes one card takes. */
  const COST = { p: 0.2, s: 1.2, x: 3, w: 0.6 }; PM.cost = id => COST[id[0]] || 0.35;
  /* When more is waiting than fits: three in four are cards that have faded to about 70 percent, and every fourth is the weakest of all.
     In simulated years of study, the weakest first made a third of the answers wrong, and never taking the weakest let a tenth more be forgotten.
     Confident mistakes and the first look back at a lesson jump the queue. Places on the map never take more than half the time while something else is waiting. */
  PM.pickRecall = (minutes, day) => {
    const items = st().items, now = id => PM.fsrs.recall(day - items[id].last, items[id].S), rank = id => { const m = items[id]; return Math.abs(now(id) - 0.7) - (m.c === 2 && !m.ok ? 0.3 : 0) - (m.n === 0 ? 0.15 : 0); };
    const by = f => PM.due(day).map(id => [f(id), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]), near = by(rank), weak = by(now), used = new Set(), due = [], pool = [], late = []; let time = 0, map = 0;
    for (let i = 1; due.length < near.length; i++) { const from = i % 4 ? near : weak, id = from.find(x => !used.has(x)); used.add(id); due.push(id); if (due.length > 200) break; }
    for (const id of due) { const c = PM.cost(id); if (time + c > minutes + 0.01) continue; if (id[0] === 'p' && map + c > minutes / 2) { late.push(id); continue; } pool.push(id); time += c; if (id[0] === 'p') map += c; }
    for (const id of late) { const c = PM.cost(id); if (time + c > minutes + 0.01) break; pool.push(id); time += c; }
    return PM.interleave(pool);
  };
  /* Recall takes about a third of a session, and up to 45 percent while a lot is waiting. */
  PM.recallRoom = (minutes, day) => Math.min(17, minutes * (0.3 + 0.15 * Math.min(1, PM.due(day).reduce((a, id) => a + PM.cost(id), 0) / 80)));
  /* Never two in a row from the same subject if it can be helped. */
  PM.interleave = pool => { const by = {}, out = []; pool.forEach(id => { const s = subjectOf(id); (by[s] = by[s] || []).push(id); }); let last = ''; while (out.length < pool.length) { const k = Object.keys(by).filter(s => by[s].length).sort((a, b) => (a === last) - (b === last) || by[b].length - by[a].length)[0]; out.push(by[k].shift()); last = k; } return out; };
  /* Questions never asked, starting with topics you say you know. */
  PM.unproven = (max, r, subject) => {
    const s = st(), open = PM.questions.filter(q => !s.items['q:' + q.id] && !flagged('q:' + q.id) && (!subject || PM.topic[q.topic].subject === subject));
    const want = q => 4 - 2 * (s.scan[q.topic] || 0) + (s.topics[q.topic] ? 1 : 0) + Math.abs(q.depth - 3) * 0.3 + r.next();
    const seen = {}; return open.map(q => [want(q), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter(q => !seen[q.topic] && (seen[q.topic] = 1)).slice(0, max).map(q => 'q:' + q.id);
  };

  /* ---------- programs ---------- */
  const skillKnown = id => { const k = st().skills[id]; return !!k && (k.passed || (k.p != null && k.p >= 0.8)); };
  PM.skillReady = id => PM.skill[id].needs.every(skillKnown);
  PM.entry = ref => {
    const kind = ref[0], id = ref.slice(2), s = st(), day = today();
    if (kind === 'L') { const L = PM.lesson[id], x = s.lessons[id]; return { ref, title: L.title, minutes: L.minutes, subject: L.subject, status: x && x.done ? 'done' : x && x.at ? 'started' : L.topics.every(t => PM.level(PM.height(s, t, day)) >= 4) ? 'known' : 'todo' }; }
    if (kind === 'D') { const P = PM.placeSet[id], x = s.lessons['D:' + id], got = P.places.filter(k => { const m = s.items['p:' + k + ':find']; return m && m.n && m.ok; }).length; return { ref, title: P.name, minutes: Math.round(4 + P.places.length * 0.8), subject: 'geo', status: x && x.done ? 'done' : PM.half('drill.' + id) ? 'started' : 'todo', note: `${got} of ${P.places.length} placed` }; }
    const S = PM.skill[id], k = s.skills[id]; return { ref, title: S.name, minutes: 14, subject: 'maths', status: k && k.passed ? 'done' : skillKnown(id) ? 'known' : PM.half('skill.' + id) ? 'started' : !PM.skillReady(id) ? 'later' : 'todo', tried: k && k.tried };
  };
  /* What is left to do in a subject, in order. A math skill that went badly waits two days if anything else can go first. */
  PM.aheadIn = subject => {
    const all = (PM.programs[subject] || []).flatMap(u => u.items).map(PM.entry), day = today(), rest = e => e.tried && day - e.tried < 2;
    const fresh = all.filter(e => e.status === 'todo'); return all.filter(e => e.status === 'started').concat(fresh.filter(e => !rest(e)), fresh.filter(rest));
  };
  PM.nextIn = subject => PM.aheadIn(subject)[0] || null;
  /* Beyond the lessons: the first topic, in the order of the field, that still stands below “Explain,” then below “Apply,” then below the top. A topic whose lesson is still to come waits for it, and one that was studied in the last two weeks is passed over. */
  PM.topicsOf = ref => ref[0] === 'L' ? PM.lesson[ref.slice(2)].topics : [ref[0] === 'S' ? PM.skill[ref.slice(2)].topic : PM.placeSet[ref.slice(2)].topic];
  PM.nextTopic = subject => {
    const s = st(), day = today(), ahead = (PM.programs[subject] || []).flatMap(u => u.items).filter(ref => !/^(done|known)$/.test(PM.entry(ref).status)), soon = new Set(ahead.flatMap(PM.topicsOf).concat(s.notes.filter(n => day - PM.dayNumber(n.t) < 14).map(n => n.topic), Object.values(s.cards).filter(c => day - c.day < 14).map(c => c.topic))), list = Object.values(PM.clusters).filter(c => c.subject === subject).flatMap(c => c.topics).filter(t => !soon.has(t));
    for (const goal of [3, 4, 5]) { const id = list.find(t => PM.level(PM.height(s, t, day)) < goal); if (id) return PM.topic[id]; } return null;
  };
  /* What to look for when you study a topic from a book: its questions that you have not got right yet, without their answers. */
  PM.readFor = id => (PM.byTopic[id] || []).map(q => PM.question[q]).filter(q => !/\b(of these|which (statement|one is|best|comes closest))\b/i.test(q.q) && !(st().items['q:' + q.id] || {}).ok && !flagged('q:' + q.id)).map(q => q.q);
  PM.focus = s => PM.store.setting('focus.' + s, PM.subject[s].focus || 0);
  PM.pickSubjects = day => {
    const recent = {}; for (const [s, d] of st().mains) if (day - d < 21) recent[s] = (recent[s] || 0) + 1;
    const lastDay = {}; for (const [s, d] of st().mains) lastDay[s] = d;
    return PM.subjects.filter(s => PM.focus(s.id) > 0 && PM.programs[s.id] && PM.nextIn(s.id))
      .map(s => [((recent[s.id] || 0) + 0.5) / PM.focus(s.id) + ((lastDay[s.id] || 0) === day ? 0.35 : 0), s.id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };

  /* ---------- assessments ---------- */
  PM.assessments = [
    { id: 'maths', name: 'Math', subjects: ['maths'], size: 48, minutes: 38, note: 'Works up and down from fractions to calculus until it finds the exact steps where things break.' },
    { id: 'geo', name: 'Geography', subjects: ['geo'], size: 30, places: 14, start: 2, minutes: 15, note: 'Finding places on a blank map, then how the physical and human world works.' },
    { id: 'world', name: 'World history', subjects: ['world'], size: 24, start: 2, minutes: 14, note: 'From the first farmers to the end of the Cold War.' },
    { id: 'us', name: 'American history', subjects: ['us'], size: 20, start: 3, minutes: 12, note: 'Before Columbus to the present, starting above textbook level.' },
    { id: 'civics', name: 'Government and economics', subjects: ['civics'], size: 18, start: 2, minutes: 11, note: 'How governments and economies work.' },
    { id: 'science', name: 'Science', subjects: ['physics', 'chem', 'earth', 'life'], size: 28, start: 3, minutes: 16, note: 'It starts hard and goes past high school.' },
    { id: 'culture', name: 'Ideas, arts, mind and technology', subjects: ['ideas', 'arts', 'mind', 'tech'], size: 28, start: 2, minutes: 16, note: 'Everything else a polymath bumps into.' }
  ];
  PM.assessment = Object.fromEntries(PM.assessments.map(a => [a.id, a]));

  /* Maths: a map of what depends on what. Each answer shifts belief about that skill, everything beneath it and everything built on it. */
  const kin = {}; const above = {};
  const family = () => {
    if (Object.keys(kin).length) return;
    const walk = (id, d, out) => { for (const n of PM.skill[id].needs) if (!(n in out) || out[n] > d) { out[n] = d; walk(n, d + 1, out); } return out; };
    for (const s of PM.skills) { kin[s.id] = walk(s.id, 1, {}); above[s.id] = above[s.id] || {}; }
    for (const s of PM.skills) for (const [n, d] of Object.entries(kin[s.id])) above[n][s.id] = d;
  };
  /* tries: [[skill, right 1/0, chance of a lucky guess], ...]. Belief is worked out afresh from every answer so far, in two steps:
     an overall level (which sets the odds for skills not asked about), then what each answer implies up and down the chain of skills. */
  const squash = x => 1 / (1 + Math.exp(-x)), SLIP = 0.1;
  PM.mathsBelief = tries => {
    family(); const q = {}, grid = []; let total = 0;
    for (let th = 0; th <= 15; th += 0.5) { let w = Math.exp(-0.5 * Math.pow((th - 7) / 3.6, 2)); for (const [id, ok, g] of tries) { const k = squash((th - PM.skill[id].level) / 1.4), good = k * (1 - SLIP) + (1 - k) * g; w *= ok ? good : 1 - good; } grid.push([th, w]); total += w; }
    for (const s of PM.skills) q[s.id] = Math.min(0.9, Math.max(0.06, grid.reduce((a, [th, w]) => a + w / total * squash((th - s.level) / 1.4), 0)));
    for (const [id, ok, g] of tries) {
      const a = q[id], now = ok ? a * (1 - SLIP) / (a * (1 - SLIP) + (1 - a) * g) : a * SLIP / (a * SLIP + (1 - a) * (1 - g)); q[id] = now;
      if (ok) for (const [n, d] of Object.entries(kin[id])) q[n] = 1 - (1 - q[n]) * (1 - now * 0.88 * Math.pow(0.97, d - 1));
      else for (const [n, d] of Object.entries(above[id])) q[n] *= 1 - (1 - now) * 0.85 * Math.pow(0.94, d - 1);
      for (const k in q) q[k] = Math.min(0.985, Math.max(0.015, q[k]));
    }
    for (const k in q) q[k] = +q[k].toFixed(3); return q;
  };
  PM.mathsPick = (p, asked, lastMissed, r) => {
    family(); const count = {}; asked.forEach(a => count[a] = (count[a] || 0) + 1);
    const open = PM.skills.filter(s => p[s.id] > 0.08 && p[s.id] < 0.93 && (count[s.id] || 0) < 2); if (!open.length) return null;
    if (lastMissed) { const below = PM.skill[lastMissed].needs.filter(n => open.some(s => s.id === n)); if (below.length) return below.sort((a, b) => Math.abs(p[a] - 0.5) - Math.abs(p[b] - 0.5))[0]; }
    const lastStrand = asked.length ? PM.skill[asked[asked.length - 1]].strand : '';
    const worth = s => { const x = p[s.id], H = -(x * Math.log2(x) + (1 - x) * Math.log2(1 - x)); const reach = [...Object.keys(kin[s.id]), ...Object.keys(above[s.id])].filter(n => p[n] > 0.08 && p[n] < 0.93).length; return H * (1 + 0.12 * reach) - (count[s.id] || 0) * 0.5 - (s.strand === lastStrand ? 0.25 : 0) + r.next() * 0.05; };
    return open.map(s => [worth(s), s.id]).sort((a, b) => b[0] - a[0])[0][1];
  };
  /* The first skill in the program that is missing while everything beneath it is there: where lessons will start. */
  PM.firstGap = p => { const id = PM.programs.maths.flatMap(u => u.items.map(x => x.slice(2))).find(x => p[x] < 0.8 && PM.skill[x].needs.every(n => p[n] >= 0.8)); return id || null; };
  /* The next question, or null at the end. The last few are kept for asking the first weak link again, so that one careless slip does not decide where lessons start. */
  PM.mathsNext = (p, tries, asked, missed, r) => {
    const size = PM.assessment.maths.size, id = tries.length < size - 4 ? PM.mathsPick(p, asked, missed, r) : null; if (id) return id; if (tries.length >= size) return null;
    const gap = PM.firstGap(p), mine = tries.filter(t => t[0] === gap); return gap && mine.length < 3 && mine.filter(t => !t[1]).length < 2 ? gap : null;
  };
  /* Height each maths topic earns from the skills judged known. */
  PM.mathsHeights = p => { const by = {}; for (const s of PM.skills) (by[s.topic] = by[s.topic] || []).push(s); const out = {}; for (const [t, list] of Object.entries(by)) { const known = list.filter(s => p[s.id] >= 0.8); if (known.length) out[t] = +(Math.max(...known.map(s => s.depth)) * (0.35 + 0.65 * known.length / list.length)).toFixed(2); } return out; };

  /* ---------- parts ---------- */
  const log = (k, d) => { const e = PM.store.log(k, d); if (k === 'ans') PM.answered = e.i; return e; };      // the last answer, so that it can be taken back
  const answer = (card, res, mode) => log('ans', { q: card.id, p: card.topics, d: card.depth, ok: res.ok ? 1 : 0, c: res.c, m: mode, ms: res.ms });
  const P = PM.part = {};

  P.recall = {
    make: (items, name) => ({ kind: 'recall', name: name || 'Recall', items, i: 0, seed: PM.newSeed(), again: [] }),
    size: p => p.items.length + p.again.length, at: p => p.i, minutes: p => Math.max(1, Math.round(p.items.concat(p.again).slice(p.i).reduce((a, id) => a + PM.cost(id), 0))),
    title: p => p.name,
    card: p => { const n = p.items.length; for (; p.i < n + p.again.length; p.i++) { const id = p.i < n ? p.items[p.i] : p.again[p.i - n]; const c = PM.card(id, p.seed + p.i * 7919); if (c && !flagged(id)) { c.retry = p.i >= n; return c; } } return null; },
    next: (p, res, card) => { if (!card.retry) { answer(card, res, st().items[card.id] ? 'r' : 'a'); if (!res.ok && card.kind !== 'self' && card.t === 'q') p.again.push(card.id); } p.i++; },
    /* the answer was right after all, or, if that is taken back, wrong after all */
    meant: (p, card, yes) => { const k = p.again.lastIndexOf(card.id); if (yes) { if (k >= Math.max(0, p.i - p.items.length)) p.again.splice(k, 1); } else p.again.push(card.id); }
  };

  /* the figure of a page: the one below its text, or else the first between its paragraphs */
  const figureIn = PM.figureIn = s => s.fig || [].concat(s.p || []).find(x => x && typeof x === 'object' && !x.eq && !x.list && !x.quote);
  P.lesson = {
    make: (id, until) => { const x = st().lessons[id]; return { kind: 'lesson', id, i: x && !x.done ? Math.min(x.at, P.lesson.steps(id).length - 1) : 0, until: until || null, seed: PM.hash(id) }; },
    steps: id => { const L = PM.lesson[id]; return L.all || (L.all = L.steps.concat((L.experts || []).length ? [{ t: 'experts', list: L.experts }] : [], (L.deeper || []).length ? [{ t: 'deeper', list: L.deeper }] : [])); },
    size: p => (p.until || P.lesson.steps(p.id).length), at: p => p.i, title: p => PM.lesson[p.id].title,
    minutes: p => Math.max(1, Math.round(PM.lesson[p.id].minutes * (P.lesson.size(p) - p.i) / P.lesson.steps(p.id).length)),
    card: p => {
      const L = PM.lesson[p.id], all = P.lesson.steps(p.id); if (p.over) return null; if (p.i >= all.length) p.i = all.length - 1;      // a new edition can be shorter than the one that was begun
      const s = all[p.i]; if (p.i >= P.lesson.size(p)) return null;
      const c = Object.assign({}, s, { lesson: p.id, topics: s.topics || [s.topic || L.topics[0]], depth: s.depth || 2, first: p.i === 0 }), from = s.again && all[p.i - s.again]; if (from) c.fig = figureIn(from);
      if (s.t === 'ask' || s.t === 'predict') { const r = PM.rng(p.seed + p.i), all = s.keep ? s.options : r.shuffle(s.options); Object.assign(c, { t: 'q', kind: 'mc', prompt: s.q, options: all, right: all.indexOf(s.options[0]), predict: s.t === 'predict', id: 'l:' + p.id + '.' + p.i }); }
      if (s.t === 'type') Object.assign(c, { t: 'q', kind: 'text', prompt: s.q, show: s.a[0], id: 'l:' + p.id + '.' + p.i }, also(s.a, 'l:' + p.id + '.' + p.i));
      if (s.t === 'solve') Object.assign(c, { t: 'q', kind: 'maths', prompt: s.q, ans: PM.plainAnswer(s.ans, s.tol), show: s.show || String(s.ans), id: 'l:' + p.id + '.' + p.i, meant: meant('l:' + p.id + '.' + p.i) });
      return c;
    },
    next: (p, res, card) => {
      if (card.t === 'q' && !card.predict && res) log('ans', { p: card.topics, d: card.depth, ok: res.ok ? 1 : 0, c: res.c, m: 'l', ms: res.ms });
      if ((card.t === 'explain' || card.t === 'order') && res) log('ans', { p: card.topics, d: 3, ok: res.ok ? 1 : 0, m: 'l' });
      p.i++; const L = PM.lesson[p.id], total = P.lesson.steps(p.id).length;
      if (p.i >= total) { p.over = true; const x = st().lessons[p.id]; log('done', { l: p.id, s: L.subject, pool: x && x.done ? [] : (L.cards || []).map((c, i) => ({ q: `c:${p.id}.${i}`, p: [c.p || L.topics[0]] })).filter(c => PM.has(c.q)) }); } else log('step', { l: p.id, at: p.i });
    }
  };

  /* Skills, place drills and tests can be split over several short sessions: what is half done is kept under its own name.
     It counts for nothing once the same thing has been finished after it was begun, perhaps on another device. After two months it is better to begin again. */
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  PM.knows = key => { const kind = key.split('.')[0], all = { skill: PM.skill, drill: PM.placeSet, assess: PM.assessment }[kind]; return !!all && has(all, key.slice(kind.length + 1)); };
  /* what a half-done part needs, or this version cannot go on with it */
  const NEEDS = { skill: p => typeof p.phase === 'string' && Array.isArray(p.mixed), drill: p => Array.isArray(p.q) && p.q.every(Array.isArray), assess: p => Array.isArray(p.asked) && Array.isArray(p.log) && p.i >= 0 && (p.id === 'maths' ? Array.isArray(p.tries) && !!p.p : !!p.ptr && !!p.count) };
  PM.half = key => {
    const p = PM.store.kv[key], kind = key.split('.')[0], id = key.slice(kind.length + 1), s = st(); if (!p || p.kind !== kind || !has({ skill: PM.skill, drill: PM.placeSet, assess: PM.assessment }[kind], id) || !NEEDS[kind](p)) return null;
    const end = ((kind === 'skill' ? s.skills[id] : kind === 'drill' ? s.lessons['D:' + id] : s.assessed[id]) || {}).t || 0; return (end >= p.begun && end !== p.ended) || (!p.report && PM.now() - p.begun > 60 * 864e5) ? null : p;
  };
  const kept = (key, until) => { const old = PM.half(key); if (!old) return null; const p = JSON.parse(JSON.stringify(old)); delete p.total; p.until = until ? p.i + until : null; return p; };
  const keep = (key, p, over) => { p.saved = Math.max(PM.now(), (p.saved || 0) + 1); p.begun = Math.min(p.begun, PM.now()); if (over ? PM.store.kv[key] : true) PM.store.setKv(key, over ? undefined : p); };
  P.drill = {
    make: (set, until) => { const old = kept('drill.' + set, until); if (old) return old; const r = PM.rng(PM.newSeed()), S = PM.placeSet[set]; return { kind: 'drill', set, begun: PM.now(), seed: r.int(1, 1e9), i: 0, until: until || null, q: r.shuffle(S.places).map(k => [k, 'find', 0]).concat(PM.place[S.places[0]].capital ? r.shuffle(S.places).map(k => [k, 'cap', 0]) : []) }; },
    size: p => p.until ? Math.min(p.until, p.q.length) : p.q.length, at: p => p.i, title: p => PM.placeSet[p.set].name, minutes: p => Math.max(1, Math.round((P.drill.size(p) - p.i) * 0.22)),
    card: p => { while (p.q[p.i] && !PM.place[p.q[p.i][0]]) p.q.splice(p.i, 1); const x = p.q[p.i]; if (!x || (p.until && p.i >= p.until)) return null; const c = PM.card(`p:${x[0]}:${x[1]}`, p.seed + p.i * 31); c.retry = x[2] > 0; c.teach = true; return c; },
    next: (p, res, card) => {
      const [k, what, tries] = p.q[p.i]; if (!tries) answer(card, res, 'd');
      if (!res.ok && tries < 3) P.drill.later(p, p.i, k, what, tries);
      p.i++; const over = p.i >= p.q.length; keep('drill.' + p.set, p, over); if (over) log('done', { l: 'D:' + p.set, s: 'geo' });
    },
    later: (p, i, k, what, tries) => p.q.splice(Math.min(p.q.length, i + 4 + (i % 2)), 0, [k, what === 'find' && !tries ? 'name' : what === 'name' ? 'find' : what, tries + 1]),
    meant: (p, card, yes) => { const [k, what, tries] = p.q[p.i - 1]; if (yes) { const j = p.q.findIndex((x, n) => n >= p.i && x[0] === k && x[1] === what && x[2] === tries + 1); if (j >= 0) p.q.splice(j, 1); } else P.drill.later(p, p.i - 1, k, what, tries); const over = p.i >= p.q.length; keep('drill.' + p.set, p, over); if (over) log('done', { l: 'D:' + p.set, s: 'geo' }); }
  };

  /* A maths skill: try it cold, learn it, practise until solid, then mix it with older skills. */
  P.skill = {
    make: (id, until) => kept('skill.' + id, until) || { kind: 'skill', id, begun: PM.now(), seed: PM.newSeed(), i: 0, until: until || null, phase: 'cold', right: 0, tried: 0, mixed: [], est: 9 },
    size: p => p.until ? Math.min(p.until, Math.max(p.est, p.i)) : Math.max(p.est, p.i + 1), at: p => p.i, title: p => PM.skill[p.id].name, minutes: p => Math.max(1, Math.round((P.skill.size(p) - p.i) * 1.4)),
    card: p => {
      const S = PM.skill[p.id], seed = p.seed + p.i * 104729;
      if (p.phase === 'done' || (p.until && p.i >= p.until)) return null;
      if (p.phase === 'cold') return Object.assign(PM.card('s:' + p.id, seed), { cold: true, tag: 'Try it cold' });
      if (p.phase === 'teach') return { t: 'teach', skill: p.id };
      if (p.phase === 'practice') return Object.assign(PM.card('s:' + p.id, seed), { tag: `Practice: ${p.right} of 3 solid` });
      if (p.phase === 'mix') { p.mixed = p.mixed.filter(x => PM.skill[x]); if (!p.mixed.length) p.phase = 'pass'; }
      if (p.phase === 'mix') return Object.assign(PM.card('s:' + p.mixed[0], seed), { tag: 'Mixed in' });
      return { t: 'verdict', skill: p.id, pass: p.phase === 'pass', cold: p.coldPass };
    },
    next: (p, res, card) => {
      const older = () => { const r = PM.rng(p.seed), pool = PM.skills.filter(s => s.id !== p.id && skillKnown(s.id)).map(s => s.id), near = PM.skill[p.id].needs.filter(skillKnown); const a = r.shuffle(pool), out = near.slice(0, 1).concat(a.filter(x => !near.slice(0, 1).includes(x)).slice(0, 2)); return r.shuffle(out.concat(p.id)); };
      if (p.phase === 'cold') { answer(card, res, 'a'); if (res.ok && res.c > 0) { p.right++; if (p.right >= 2) { p.coldPass = true; p.phase = 'pass'; } } else { p.phase = 'teach'; p.right = 0; } }
      else if (p.phase === 'teach') p.phase = 'practice';
      else if (p.phase === 'practice') { log('ans', { q: card.id, p: card.topics, d: card.depth, ok: res.ok ? 1 : 0, c: res.c, m: 'l', ms: res.ms }); p.tried++; p.right = res.ok ? p.right + 1 : Math.max(0, p.right - 1); if (p.right >= 3) { p.mixed = older(); p.phase = p.mixed.length > 1 ? 'mix' : 'pass'; } else if (p.tried >= 9) p.phase = 'fail'; }
      else if (p.phase === 'mix') { answer(card, res, 'r'); p.mixed.shift(); if (!p.mixed.length) p.phase = 'pass'; }
      else { log('skill', { s: p.id, pass: p.phase === 'pass' ? 1 : 0 }); p.phase = 'done'; }
      p.i++; p.est = p.i + ({ cold: 2, teach: 6, practice: 3 - Math.min(3, p.right) + 5, mix: p.mixed.length + 1, pass: 1, fail: 1, done: 0 })[p.phase]; keep('skill.' + p.id, p, p.phase === 'done');
    }
  };

  P.assess = {
    make: (id, until) => { const A = PM.assessment[id], p = kept('assess.' + id) || { kind: 'assess', id, begun: PM.now(), i: 0, right: 0, asked: [], seed: PM.newSeed(), log: [] }; if (id === 'maths' && !p.p) { p.tries = []; p.p = PM.mathsBelief([]); } if (id !== 'maths' && !p.ptr) { p.ptr = {}; p.count = {}; for (const c of Object.values(PM.clusters)) if (A.subjects.includes(c.subject)) { p.ptr[c.id] = A.start; p.count[c.id] = 0; } if (A.places) { const r = PM.rng(p.seed), sets = PM.placeSets.filter(s => !s.id.startsWith('us-')); p.places = []; for (let i = 0; i < A.places; i++) { const s = sets[(i * 5 + r.int(0, 4)) % sets.length], k = r.pick(s.places); if (!p.places.includes(k)) p.places.push(k); } } } p.until = until ? p.i + until : null; p.over = false; return p; },
    size: p => p.until ? Math.min(p.until, PM.assessment[p.id].size) : PM.assessment[p.id].size, at: p => p.report ? P.assess.size(p) : p.i, title: p => { const a = st().assessed[p.id]; return PM.assessment[p.id].name + ' assessment' + (a && !p.report ? (today() - a.day > 330 ? ', a year on' : ', once more') : ''); },
    minutes: p => p.report ? 1 : Math.max(1, Math.round((P.assess.size(p) - p.i) * PM.assessment[p.id].minutes / PM.assessment[p.id].size)),
    card: p => {
      if (p.over || (p.until && p.i >= p.until)) return null;
      /* what an update or a removed pack has taken away is forgotten, and what is new in math gets its place */
      const lost = id => !PM.has(p.id === 'maths' ? 's:' + id : id); if (p.places) p.places = p.places.filter(k => PM.place[k]);
      if (p.asked.some(lost) || (p.cur && lost(p.cur)) || (p.p && PM.skills.some(s => !(s.id in p.p)))) { p.asked = p.asked.filter(a => !lost(a)); p.log = p.log.filter(x => PM.has(x[0])); if (p.cur && lost(p.cur)) p.cur = null; if (p.missed && lost(p.missed)) p.missed = null; if (p.tries) { p.tries = p.tries.filter(t => !lost(t[0])); p.p = PM.mathsBelief(p.tries); } }
      const A = PM.assessment[p.id], r = PM.rng(p.seed + p.i * 6151);
      if (p.report) return { t: 'report', part: p };
      if (!p.cur) {
        if (p.id === 'maths') p.cur = PM.mathsNext(p.p, p.tries, p.asked, p.missed, r);
        else if (p.i < A.size) {
          if (p.places && p.places.length && p.i % 2 === 0) p.cur = 'p:' + p.places[0] + ':find';
          else {
            const seen = new Set(p.asked), topicsSeen = new Set(p.asked.filter(a => a.startsWith('q:')).map(a => PM.question[a.slice(2)].topic));
            const order = Object.keys(p.ptr).filter(c => PM.clusters[c]).map(c => [p.count[c] + r.next() * 0.5, c]).sort((a, b) => a[0] - b[0]);
            for (const [, c] of order) {
              const open = PM.clusters[c].topics.flatMap(t => PM.byTopic[t]).map(q => PM.question[q]).filter(q => !seen.has('q:' + q.id) && !flagged('q:' + q.id));
              if (!open.length) continue;
              p.cur = 'q:' + open.map(q => [Math.abs(q.depth - p.ptr[c]) + (topicsSeen.has(q.topic) ? 1.5 : 0) + (st().items['q:' + q.id] ? 3 : 0) + r.next() * 0.4, q]).sort((a, b) => a[0] - b[0])[0][1].id; break;
            }
          }
        }
        if (!p.cur) { finish(p); return { t: 'report', part: p }; }
      }
      const id = p.id === 'maths' ? 's:' + p.cur : p.cur, c = PM.card(id, p.seed + p.i * 13); c.assess = true; return c;
    },
    next: (p, res, card) => {
      if (card.t === 'report') { p.over = true; keep('assess.' + p.id, p, true); return; }
      const good = res.ok && res.c > 0; answer(card, res, 'a'); p.asked.push(p.cur); if (res.ok) p.right++; p.log.push([card.id, res.ok ? 1 : 0, res.c, card.depth]);
      if (p.id === 'maths') { p.tries.push([p.cur, good ? 1 : 0, card.kind === 'mc' ? 0.25 : 0.06]); p.p = PM.mathsBelief(p.tries); p.missed = good ? null : p.cur; }
      else if (p.cur.startsWith('p:')) p.places.shift();
      else { const c = PM.topic[PM.question[p.cur.slice(2)].topic].cluster; p.count[c] = (p.count[c] || 0) + 1; p.ptr[c] = p.ptr[c] || PM.assessment[p.id].start; p.ptr[c] = Math.min(5, Math.max(1, p.ptr[c] + (good ? 1 : -1))); }
      p.cur = null; p.i++; keep('assess.' + p.id, p);
    }
  };
  const finish = p => {
    if (p.report) return; p.report = true; const d = { a: p.id, right: p.right, of: p.i };
    if (p.id === 'maths') { d.skills = p.p; d.raise = PM.mathsHeights(p.p); }
    const rows = PM.assessReport(p); d.score = +(rows.reduce((a, r) => a + r.value, 0) / Math.max(1, rows.length)).toFixed(3); if (p.id === 'maths') d.score = +(PM.skills.filter(s => p.p[s.id] >= 0.8).length / PM.skills.length).toFixed(3);
    p.ended = log('adone', d).t; keep('assess.' + p.id, p);
  };
  PM.assessReport = p => {
    if (p.id === 'maths') { const by = {}; for (const s of PM.skills) (by[s.strand] = by[s.strand] || []).push(s); return Object.entries(by).map(([name, l]) => ({ name, known: l.filter(s => p.p[s.id] >= 0.8).length, of: l.length, value: l.filter(s => p.p[s.id] >= 0.8).length / l.length, gaps: l.filter(s => p.p[s.id] < 0.8).map(s => s.name) })); }
    const by = {}; for (const [id, ok, c, d] of p.log) { const t = id.startsWith('q:') ? PM.topic[PM.question[id.slice(2)].topic] : null, k = t ? t.cluster : 'places'; (by[k] = by[k] || []).push([ok && c > 0, d]); }
    return Object.entries(by).map(([k, l]) => { const right = l.filter(x => x[0]); const depth = k === 'places' ? null : Math.max(0, Math.min(5, l.reduce((s, [ok, d]) => s + (ok ? d : d - 1.6), 0) / l.length)); return { name: k === 'places' ? 'Finding places' : PM.clusters[k].name, subject: k === 'places' ? '' : PM.clusters[k].subject, known: right.length, of: l.length, value: depth == null ? right.length / l.length : depth / 5, level: depth == null ? '' : PM.LEVELS[PM.level(depth)] }; });
  };

  /* The scan goes through every topic, mixed with some that do not exist. Every answer is in the record at once, so the place in the list is simply the first one without an answer. */
  P.scan = {
    make: () => { const s = st(), r = PM.rng('scan-order'), all = r.shuffle(PM.topics.map(t => ({ id: t.id, name: t.name })).concat(PM.foils.map(f => ({ id: 'foil:' + f, name: f, f: 1 })))); return { kind: 'scan', list: all.filter(x => x.f ? !(x.id in s.foils) : !(x.id in s.scan)) }; },
    said: x => (x.f ? st().foils : st().scan)[x.id], place: p => { const i = p.list.findIndex(x => P.scan.said(x) == null); return i < 0 ? p.list.length : i; }, left: p => p.list.length - P.scan.place(p),
    size: p => p.list.length + 1, at: p => P.scan.place(p) + (p.end ? 1 : 0), title: () => 'Quick scan', minutes: p => Math.max(1, Math.round(P.scan.left(p) * 0.028)),
    card: p => P.scan.left(p) ? { t: 'scan', p } : p.end ? null : { t: 'scandone' },
    next: (p, res, card) => { if (card.t === 'scandone') { p.end = true; return; } const x = p.list[res.at]; log('scan', x.f ? { p: x.id, r: res.r, f: 1 } : { p: x.id, r: res.r }); }
  };
  PM.scanLeft = () => PM.topics.filter(t => !(t.id in st().scan)).length;

  P.aside = { make: id => ({ kind: 'aside', id, i: 0 }), size: p => PM.aside[p.id].ask ? 2 : 1, at: p => p.i, title: () => 'From somewhere else', minutes: () => 4,
    card: p => { const a = PM.aside[p.id]; if (p.i === 0) return { t: 'aside', id: p.id }; if (p.i === 1 && a.ask) { const all = PM.rng(PM.hash(p.id)).shuffle(a.ask.options); return { t: 'q', kind: 'mc', id: 'l:aside.' + p.id, prompt: a.ask.q, options: all, right: all.indexOf(a.ask.options[0]), why: a.ask.why, depth: 2, topics: [a.topic] }; } return null; },
    next: (p, res, card) => { if (card.t === 'q') log('ans', { p: card.topics, d: 2, ok: res.ok ? 1 : 0, c: res.c, m: 'l' }); p.i++; if (p.i >= P.aside.size(p)) log('aside', { a: p.id }); } };
  P.clue = { make: id => ({ kind: 'clue', id, i: 0 }), size: () => 1, at: p => p.i, title: () => 'Work it out', minutes: () => 1,
    card: p => p.i ? null : Object.assign({ t: 'q', kind: 'text', id: 'l:clue.' + p.id, prompt: PM.clue[p.id].clue, show: PM.clue[p.id].answers[0], why: PM.clue[p.id].how, depth: 3, topics: [PM.clue[p.id].topic], clue: true }, also(PM.clue[p.id].answers, 'l:clue.' + p.id, 'w:' + p.id)),
    /* A clue that was missed or guessed joins the recall, under the letter w. */
    next: (p, res) => { log('ans', Object.assign({ p: [PM.clue[p.id].topic], d: 3, ok: res.ok ? 1 : 0, c: res.c, m: 'c' }, res.ok && res.c > 0 ? {} : { q: 'w:' + p.id })); log('clue', { a: p.id, ok: res.ok ? 1 : 0 }); p.i++; } };
  /* Bring your own lesson: read anything, anywhere, and record what you learned. Works forever, with no content from this app. */
  P.own = { make: (topic, min) => ({ kind: 'own', topic: topic || null, min: min || 15, i: 0 }), size: () => 1, at: p => p.i, title: () => 'Your own study', minutes: p => p.min || 15, card: p => p.i ? null : { t: 'own', topic: p.topic && PM.findTopic(p.topic) ? p.topic : null, part: p }, next: p => { p.i++; } };

  /* Where to read next: topics still low on the map in the fields you care about most, those with a good book first, never the same three every day. */
  PM.ideas = (n, seed) => {
    const s = st(), day = today(), r = PM.rng(seed), book = t => (PM.books[t.subject] || []).find(b => b.topics && b.topics.includes(t.id));
    const inOrder = new Set(PM.subjects.map(S => PM.nextTopic(S.id)).filter(Boolean).map(t => t.id)), covered = new Set(PM.lessons.filter(L => !(s.lessons[L.id] || {}).done).flatMap(L => L.topics).concat(PM.placeSets.map(x => x.topic), PM.skills.map(x => x.topic)));
    const open = PM.allTopics(s).filter(t => (t.custom || PM.focus(t.subject) > 0) && !covered.has(t.id) && !s.notes.some(x => x.topic === t.id)).map(t => { const b = book(t); return { t, b, w: PM.height(s, t.id, day) - PM.focus(t.subject) * 0.25 - (b && b.by !== 'OpenStax' ? 1.6 : 0) /* a textbook is there for every topic */ - (inOrder.has(t.id) ? 1.4 : 0) - (s.scan[t.id] > 0 && s.scan[t.id] < 2 ? 0.4 : 0) - (t.custom ? 3 : 0) + r.next() * 1.6 }; }).sort((a, b) => a.w - b.w), out = [];
    for (const x of open) { if (out.length === n) break; if (!out.some(y => y.t.subject === x.t.subject || (x.t.custom && y.t.custom))) out.push(x); } /* at most one topic of one's own, so that the ordered program goes on */ return out.map(x => ({ topic: x.t, book: x.b || null }));
  };

  /* A whole topic to explain from memory: one that is due again, or else one that stands high enough and never has been. Where there are no more questions to climb by, a lower one will do. */
  PM.explainable = r => {
    const s = st(), day = today(), due = Object.keys(s.items).filter(id => id[0] === 'x' && s.items[id].due <= day && PM.has(id)).sort((a, b) => s.items[a].due - s.items[b].due); if (due.length) return due[0].slice(2);
    const spent = t => PM.byTopic[t.id].every(q => (s.items['q:' + q] || {}).ok), open = PM.topics.filter(t => { if (s.items['x:' + t.id]) return false; const l = PM.level(PM.height(s, t.id, day)); return l >= 3 || (l === 2 && spent(t)); }); return open.length ? r.pick(open).id : null;
  };

  /* ---------- building a session ---------- */
  const partFor = (ref, left) => {
    const id = ref.slice(2);
    if (ref[0] === 'L') { const p = P.lesson.make(id), all = P.lesson.steps(id).length; if (left < P.lesson.minutes(p) * 0.7) { const per = PM.lesson[id].minutes / all; p.until = Math.min(all, p.i + Math.max(3, Math.round(left / per))); if (all - p.until < 3) p.until = null; } return p; }
    const cut = (full, per, least) => { if (left >= full.minutes * 0.7) return null; const n = Math.max(least, Math.round(left / per)); return full.cards - n < 3 ? null : n; };
    if (ref[0] === 'D') { const p = P.drill.make(id), n = cut({ minutes: P.drill.minutes(p), cards: p.q.length - p.i }, 0.22, 10); return n ? P.drill.make(id, n) : p; }
    if (ref[0] === 'A') { const A = PM.assessment[id], p = P.assess.make(id), leftQ = A.size - p.i, can = Math.max(6, Math.round(left * A.size / A.minutes)); return leftQ - can > 5 ? P.assess.make(id, can) : p; }
    if (ref[0] === 'S') { const p = P.skill.make(id), n = cut({ minutes: P.skill.minutes(p), cards: p.est - p.i }, 1.4, 4); return n ? P.skill.make(id, n) : p; }
    if (ref[0] === 'O') return P.own.make(id === '-' ? null : id, Math.round(Math.max(6, Math.min(25, left))));
    if (ref[0] === 'C') return P.scan.make();
    if (ref[0] === 'V') return P.recall.make(PM.unproven(12, PM.rng(PM.newSeed()), id === '-' ? null : id), 'Prove it');
    return null;
  };
  PM.partFor = partFor;
  /* The next few main things, best first: finish the baseline, then rotate through your subjects. */
  PM.nextMains = () => {
    const s = st(), out = []; if (PM.scanLeft() > 20) out.push('C:scan');
    for (const id in s.lessons) if (s.lessons[id].at && !s.lessons[id].done && PM.lesson[id]) out.push('L:' + id);
    for (const key in PM.store.kv) if (/^(skill|drill)\./.test(key)) { const ref = (key[0] === 's' ? 'S:' : 'D:') + key.slice(6); if (PM.half(key) && PM.entry(ref).status === 'started') out.push(ref); }
    const open = PM.assessments.filter(a => !PM.store.setting('skip.' + a.id, 0)), waiting = open.filter(a => !s.assessed[a.id]).map(a => 'A:' + a.id);
    const lessons = PM.pickSubjects(today()).map(x => PM.nextIn(x).ref);
    /* first maths, then alternate assessments with lessons so it never feels like a week of exams */
    if (waiting.length) { const doneCount = PM.assessments.length - waiting.length; out.push(waiting[0]); if (doneCount >= 2) { out.push(lessons[0], waiting[1], lessons[1]); } else out.push(waiting[1], lessons[0]); }
    /* a year after each assessment it comes up once more, so that you can see what the year was worth */
    const old = open.filter(a => s.assessed[a.id] && today() - s.assessed[a.id].day >= 365).sort((a, b) => s.assessed[a.id].day - s.assessed[b.id].day).map(a => 'A:' + a.id); if (old.length && today() - Math.max(0, ...Object.values(s.assessed).map(a => a.day)) >= 3) out.push(old[0]);
    out.push(...lessons); if (!lessons.length) out.push('O:-');
    return [...new Set(out.filter(Boolean))];
  };
  PM.describe = ref => { const id = ref.slice(2); if (ref[0] === 'C') return { ref, title: 'A quick scan of everything', kind: 'Baseline', minutes: P.scan.make && Math.round(PM.scanLeft() * 0.028) || 1 }; if (ref[0] === 'A') return { ref, title: PM.assessment[id].name + ' assessment', kind: st().assessed[id] ? 'A year on' : 'Baseline', minutes: PM.assessment[id].minutes }; if (ref[0] === 'O') return { ref, title: 'Your own study', kind: 'Anything you like', minutes: 15 }; if (ref[0] === 'V') return { ref, title: 'Prove what you claimed', kind: 'Quick questions', minutes: 6 }; const e = PM.entry(ref); return { ref, title: e.title, kind: PM.subject[e.subject].name, minutes: e.minutes, subject: e.subject }; };
  const oneOf = (list, seen, r, avoid) => { const open = list.filter(x => !(x.id in seen)); if (!open.length) return null; const other = open.filter(x => PM.topic[x.topic] && !avoid.includes(PM.topic[x.topic].subject)); return r.pick(other.length ? other : open).id; };

  PM.buildSession = (minutes, first) => {
    const day = today(), s = st(), r = PM.rng(PM.newSeed()), parts = []; let left = minutes;
    const mains = PM.nextMains(), baseline = mains[0] && mains[0][0] === 'C';
    if (!baseline) {
      /* A fifth of the recall is kept for questions you have never seen, because only those can raise the map. */
      const room = PM.recallRoom(minutes, day), due = PM.pickRecall(room * 0.8, day), spent = due.reduce((a, id) => a + PM.cost(id), 0);
      const items = first ? due : PM.interleave(due.concat(PM.unproven(Math.min(10, Math.round((room - spent) / 0.35)), r)));
      if (items.length) { const p = P.recall.make(items); parts.push(p); left -= P.recall.minutes(p); }
    }
    const extras = minutes >= 28 ? 6 : 0, used = [];
    /* One main thing for each subject first. Only when that does not fill the time, a second one from the same subject. */
    const spare = () => PM.pickSubjects(day).flatMap(x => PM.aheadIn(x).slice(1, 4)).map(e => e.ref), taken = new Set();
    for (const [queue, twice] of [[(first ? [first] : []).concat(mains.filter(m => m !== first)), false], [spare(), true]]) while (left - extras > 5 && queue.length && taken.size < 4) {
      const ref = queue.shift(), sub = ref[0] === 'L' || ref[0] === 'D' || ref[0] === 'S' ? PM.entry(ref).subject : ref; if (taken.has(ref) || (used.includes(sub) && !twice) || (!twice && used.length > 2)) continue;
      const p = partFor(ref, left - extras); if (!p || !P[p.kind].size(p)) continue; const m = P[p.kind].minutes(p);
      if (used.length && m > (left - extras) * 1.35) continue;
      parts.push(p); used.push(sub); taken.add(ref); left -= m;
    }
    if (left - extras > 8 && !baseline && !parts.some(p => p.kind === 'own')) { const p = partFor('O:-', left - extras); parts.push(p); left -= p.min; }
    if (minutes >= 28 && !baseline && r.next() < (mains[0] === 'O:-' ? 0.8 : 0.4)) { const x = PM.explainable(r); if (x) { parts.push(P.recall.make(['x:' + x], 'In your own words')); left -= 3; } }
    if (minutes >= 28 && !baseline) {
      const a = oneOf(PM.asides, s.asides, r, used.map(String)); if (a) parts.push(P.aside.make(a));
      const c = oneOf(PM.clues, s.clues, r, []); if (c) parts.push(P.clue.make(c));
    }
    return { id: PM.now().toString(36), day, minutes, parts, at: 0, secs: 0, cards: 0 };
  };
  /* What was done on the side since a session was planned does not come up in it again: finished parts go, and the others go on from where they now stand. */
  const catchUp = x => {
    const from = parseInt(x.id, 36) || 0, ev = PM.store.events, done = new Set(), asked = new Set();
    for (let i = ev.length - 1; i >= 0 && ev[i].t >= from; i--) { const e = ev[i]; if (e.k === 'ans' && e.q) asked.add(e.q); else if (e.k === 'done') done.add(/^D:/.test(e.l) ? e.l : 'L:' + e.l); else if (e.k === 'skill') done.add('S:' + e.s); else if (e.k === 'adone') done.add('A:' + e.a); else if (e.k === 'aside' || e.k === 'clue') done.add(e.k + ':' + e.a); }
    /* the part whose last answer has not been read to the end yet stays, even if nothing more is left in it */
    const left = p => {
      const id = p.id || p.set, k = /^(skill|drill|assess)$/.test(p.kind) && PM.half(`${p.kind}.${id}`), ref = ({ lesson: 'L', drill: 'D', skill: 'S', assess: 'A' }[p.kind] || p.kind) + ':' + id;
      if (p.kind === 'recall') { if (p.i < p.items.length) p.items = p.items.filter((q, i) => i < p.i || !asked.has(q)); return p.i < p.items.length + p.again.length; }
      if (!k && done.has(ref)) return false; if (p.kind === 'lesson') p.i = Math.max(p.i, (st().lessons[id] || {}).at || 0);
      if (k && (k.i > p.i || (k.report && !p.report))) Object.assign(p, JSON.parse(JSON.stringify(k)), { until: p.until, total: p.total });
      return !p.until || p.i < p.until || !!p.report;
    }, current = x.parts[x.at]; x.parts = x.parts.filter((p, n) => n < x.at || left(p) || (!!x.shown && p === current));
  };
  /* A saved session from an earlier day keeps your place in the lesson but refreshes the recall. */
  PM.resume = () => { try { return waiting(); } catch (e) { console.error(e); return null; /* a damaged session is worth less than a working app */ } };
  const waiting = () => {
    const x = PM.store.kv.session; if (!x || !x.parts) return null;
    /* leave out anything whose content is no longer there, after an update or when a pack was removed */
    const all = { lesson: PM.lesson, skill: PM.skill, aside: PM.aside, clue: PM.clue, assess: PM.assessment, drill: PM.placeSet }, here = p => !!P[p.kind] && (!all[p.kind] || !!all[p.kind][p.id || p.set]);
    if (!x.parts.every(here)) { x.at -= x.parts.slice(0, x.at).filter(p => !here(p)).length; x.parts = x.parts.filter(here); } catchUp(x); if (x.at >= x.parts.length) return null;
    if (x.day !== today()) { x.day = today(); const i = x.parts.findIndex(p => p.kind === 'recall' && p.name === 'Recall'); if (i >= x.at) { const items = PM.pickRecall(10, today()); if (items.length) x.parts[i] = P.recall.make(items); } }
    return x;
  };
  /* One damaged part must not hide the others. */
  const about = (p, what, instead) => { try { return P[p.kind][what](p); } catch (e) { return instead; } };
  PM.sessionLeft = x => x.parts.slice(x.at).reduce((s, p) => s + about(p, 'minutes', 1), 0);
  PM.sessionPlan = x => x.parts.map((p, i) => ({ title: about(p, 'title', 'Cannot be shown'), minutes: about(p, 'minutes', 1), size: about(p, 'size', 1), at: about(p, 'at', 0), left: p.kind === 'scan' ? about(p, 'left', 0) : 0, kind: p.kind, done: i < x.at }));

  /* ---------- the week ---------- */
  PM.week = d => { const s = st(), day = d || today(), w = PM.weekStart(day), goal = PM.store.setting('days', 5); const days = [0, 1, 2, 3, 4, 5, 6].map(i => ({ n: w + i, on: !!s.days[w + i], today: w + i === day })); return { days, done: days.filter(d => d.on).length, goal }; };
})();
