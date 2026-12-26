/* What to study next.
   A session is a list of parts. Each part is plain data, so it can be saved after every answer and picked up later. */
(function () {
  const st = () => PM.store.state, today = () => PM.dayNumber(PM.now()), meant = id => st().meant[id] || [] /* what you have said means the same */, also = (list, ...ids) => ({ accept: list.concat(...ids.map(meant)), known: list.length } /* the first ones are the app’s own */);
  const flagged = q => !!st().flags[q], off = subject => st().settings['focus.' + subject] === 0;      // off: a field that you have turned down yourself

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
      const T = PM.findTopic(key); if (!T) return null; const facts = (PM.byTopic[key] || []).filter(q => !PM.keptBack().has(q)).slice(0, 3).map(k => { const q = PM.question[k]; return [q.q, q.options[0], q.why]; });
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
  PM.due = day => Object.keys(st().items).filter(id => st().items[id].due <= day && id[0] !== 'x' && !flagged(id) && PM.has(id) && (id[0] === 'u' || !off(subjectOf(id))));
  /* How long things really take you: the middle of the last twelve times, held against the minutes that were planned. It counts from the third time on, and only within limits, because a phone can also lie on the table. */
  PM.pace = kind => { const l = ((PM.store.kv.pace || {})[kind] || []).filter(x => x > 0); if (l.length < 3) return 1; const a = l.slice(-12).sort((x, y) => x - y); return Math.min(1.8, Math.max(0.6, a[a.length >> 1])); };
  PM.took = (kind, minutes, planned) => { if (!(planned > 0.3) || !(minutes > 0)) return; const all = PM.store.kv.pace || {}; PM.store.setKv('pace', Object.assign({}, all, { [kind]: (all[kind] || []).concat(+(minutes / planned).toFixed(2)).slice(-12) })); };
  const whole = (kind, plain) => Math.max(1, Math.round(plain * PM.pace(kind)));
  /* Minutes one card takes, with the explanation after it. */
  const COST = { p: 0.3, s: 1.3, x: 3, w: 0.8 }, plainCost = id => COST[id[0]] || 0.45; PM.cost = id => plainCost(id) * PM.pace('recall');
  /* When more is waiting than fits: three in four are cards that have faded to about 70 percent, and every fourth is the weakest of all.
     In simulated years of study, the weakest first made a third of the answers wrong, and never taking the weakest let a tenth more be forgotten.
     Confident mistakes and the first look back at a lesson jump the queue. Places on the map never take more than half the time while something else is waiting.
     How often you want a field moves its cards up or down, but only once you have chosen that yourself. not: what is in the plan already. quick: only cards that are answered in a moment. */
  const LEAN = { 1: 0.12, 5: -0.12 }, lean = subject => LEAN[st().settings['focus.' + subject]] || 0;
  PM.pickRecall = (minutes, day, not, quick) => {
    const items = st().items, now = id => PM.fsrs.recall(day - items[id].last, items[id].S), rank = id => { const m = items[id]; return Math.abs(now(id) - 0.7) - (m.c === 2 && !m.ok ? 0.3 : 0) - (m.n === 0 ? 0.15 : 0) + lean(subjectOf(id)); };
    const by = f => PM.due(day).filter(id => !(not && not.includes(id)) && !(quick && plainCost(id) > 0.5)).map(id => [f(id), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]), near = by(rank), weak = by(now), used = new Set(), due = [], pool = [], late = []; let time = 0, map = 0;
    for (let i = 1; due.length < near.length; i++) { const from = i % 4 ? near : weak, id = from.find(x => !used.has(x)); used.add(id); due.push(id); if (due.length > 200) break; }
    for (const id of due) { const c = PM.cost(id); if (time + c > minutes + 0.01) continue; if (id[0] === 'p' && map + c > minutes / 2) { late.push(id); continue; } pool.push(id); time += c; if (id[0] === 'p') map += c; }
    for (const id of late) { const c = PM.cost(id); if (time + c > minutes + 0.01) break; pool.push(id); time += c; }
    return PM.interleave(pool);
  };
  /* Recall takes about a third of a session, and up to 45 percent while a lot is waiting. */
  const MOST = 17; PM.recallRoom = (minutes, day) => Math.min(MOST, minutes * (0.3 + 0.15 * Math.min(1, PM.due(day).reduce((a, id) => a + PM.cost(id), 0) / 80)));
  /* Never two in a row from the same subject if it can be helped. */
  PM.interleave = pool => { const by = {}, out = []; pool.forEach(id => { const s = subjectOf(id); (by[s] = by[s] || []).push(id); }); let last = ''; while (out.length < pool.length) { const k = Object.keys(by).filter(s => by[s].length).sort((a, b) => (a === last) - (b === last) || by[b].length - by[a].length)[0]; out.push(by[k].shift()); last = k; } return out; };
  /* How well you say you know a region, from 0 to 2, or null while too little of it has been scanned. Invented topics that were claimed take something off. */
  PM.claimed = region => { const s = st(), l = PM.clusters[region].topics.filter(t => t in s.scan), n = PM.clusters[region].topics.length; return l.length < n * 0.6 ? null : l.reduce((a, t) => a + s.scan[t], 0) / l.length * (0.6 + 0.4 * PM.claimTrust(s)); };
  /* Questions never asked, starting with topics you say you know. In a field where you are strong they begin with the hard ones, because the easy ones would show nothing new. */
  const depthFor = q => { const s = st(), T = s.topics[q.topic], c = s.scan[q.topic]; if (T && T.h > 0) return Math.min(5, Math.max(2, T.h + 1)); return c === 2 ? (PM.claimed(PM.topic[q.topic].cluster) || 0) >= 1.3 ? 4 : 3.4 : c === 1.5 ? 3 : c == null ? 3 : 2.5; };
  PM.unproven = (max, r, subject, not) => {
    const s = st(), kept = PM.keptBack(), open = PM.questions.filter(q => !s.items['q:' + q.id] && !kept.has(q.id) && !(not && not.includes('q:' + q.id)) && !flagged('q:' + q.id) && (subject ? PM.topic[q.topic].subject === subject : !off(PM.topic[q.topic].subject)));
    const want = q => 4 - 2 * (s.scan[q.topic] || 0) + (s.topics[q.topic] ? 1 : 0) + Math.abs(q.depth - depthFor(q)) * 0.4 + r.next();
    const seen = {}; return open.map(q => [want(q), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter(q => !seen[q.topic] && (seen[q.topic] = 1)).slice(0, max).map(q => 'q:' + q.id);
  };

  /* ---------- questions that wait for next year ----------
     A test that comes once more after a year has to ask something new, or it only shows how well its answers were remembered. So every region keeps as many questions as its test asks there, and nobody sees them before that day.
     They are taken from those never asked, by a rule without chance, so that every device keeps the same ones: one from a topic, first where a topic has the most, and never the only one that a topic has. */
  const LATER = 300 /* days after the first time from which a test counts as the one a year on */, OWN = new Set(PM.questions.map(q => q.id)) /* those of a pack are left alone */, runs = id => ((st().assessed[id] || {}).all || []).map(x => x[0]);
  PM.yearOn = id => { const all = runs(id); return all.length > 0 && today() - all[0] >= LATER && !all.some(d => d - all[0] >= LATER); };
  /* Can most of the questions of that test be new, or has it been a long time with an earlier version, which kept none back? */
  PM.mostlyNew = id => { const A = PM.assessment[id]; return id === 'maths' || [...PM.keptBack()].filter(q => A.subjects.includes(PM.topic[PM.question[q].topic].subject)).length * 2 >= A.size - (A.places || 0); };
  const TWIN = new Set('marketrev.2 imperialism.1 precontact.1 industrial.1 chokepoints.1 courts.1'.split(' '));   // a lesson asks nearly the same, so they would be nothing new
  let back = { key: '' };
  PM.keptBack = () => {
    const s = st(), none = a => a.id === 'maths' || (!runs(a.id).length && !!PM.store.setting('skip.' + a.id, 0)) /* it was left out, so its questions join the recall */, key = [s.answers, PM.questions.length, Object.keys(s.flags).length, ...PM.assessments.map(a => runs(a.id).length + (none(a) ? '-' : ''))].join(); if (back.s === s && back.key === key) return back.set; const set = new Set();
    for (const A of PM.assessments) {
      const all = runs(A.id); if (none(A) || all.some(d => d - all[0] >= LATER)) continue;
      const many = c => c.topics.reduce((n, t) => n + PM.byTopic[t].length, 0), regions = Object.values(PM.clusters).filter(c => A.subjects.includes(c.subject)).sort((a, b) => many(b) - many(a) || (a.id < b.id ? -1 : 1)), size = A.size - (A.places || 0);
      regions.forEach((c, i) => {
        let left = Math.floor(size / regions.length) + (i < size % regions.length ? 1 : 0); const h = q => PM.hash('a year on ' + q) + (TWIN.has(q) ? 2 ** 32 : 0), topics = c.topics.map(t => PM.byTopic[t].filter(q => OWN.has(q)).sort((a, b) => h(a) - h(b))).filter(l => l.length > 1).sort((a, b) => b.length - a.length || h(a[0]) - h(b[0]));
        for (let round = 1; left && round < 4; round++) for (const l of topics) { const open = l.filter(q => !s.items['q:' + q] && !set.has(q) && !flagged('q:' + q)); if (left && open.length && l.filter(q => set.has(q)).length < round && round < l.length) { set.add(open[0]); left--; } }
      });
    }
    back = { s, key, set }; return set;
  };

  /* ---------- programs ---------- */
  const skillKnown = id => { const k = st().skills[id]; return !!k && (k.passed || (k.p != null && k.p >= 0.8)); };
  PM.skillReady = id => PM.skill[id].needs.every(skillKnown);
  PM.entry = ref => {
    const kind = ref[0], id = ref.slice(2), s = st(), day = today();
    if (kind === 'L') { const L = PM.lesson[id], x = s.lessons[id]; return { ref, title: L.title, minutes: whole('lesson', L.minutes), subject: L.subject, status: x && x.done ? x.by === 'test' ? 'known' : 'done' : x && x.at ? 'started' : L.topics.every(t => PM.level(PM.height(s, t, day)) >= 4) ? 'known' : 'todo' }; }
    if (kind === 'D') { const P = PM.placeSet[id], x = s.lessons['D:' + id], got = P.places.filter(k => { const m = s.items['p:' + k + ':find']; return m && m.n && m.ok; }).length; return { ref, title: P.name, minutes: whole('drill', P.places.length * (PM.place[P.places[0]].capital ? 0.8 : 0.4)), subject: 'geo', status: x && x.done ? 'done' : PM.half('drill.' + id) ? 'started' : 'todo', note: `${got} of ${P.places.length} placed` }; }
    const S = PM.skill[id], k = s.skills[id]; return { ref, title: S.name, minutes: whole('skill', 14), subject: 'maths', status: k && k.passed ? 'done' : skillKnown(id) ? 'known' : PM.half('skill.' + id) ? 'started' : !PM.skillReady(id) ? 'later' : 'todo', tried: k && k.tried, miss: k && k.miss || 0 };
  };
  /* A math page that did not work out rests for a few days, and longer each time, so that the others go on meanwhile. */
  PM.resting = e => e.tried ? [3, 7, 14, 30][Math.min(4, Math.max(1, e.miss || 1)) - 1] : 0; PM.backIn = miss => ['a few days', 'a week', 'two weeks', 'a month'][Math.min(4, Math.max(1, miss || 1)) - 1]; const rests = (e, day) => !!e.tried && day - e.tried < PM.resting(e);
  /* What is left to do in a subject, in order. What rests comes last. */
  PM.aheadIn = (subject, on) => {
    const all = (PM.programs[subject] || []).flatMap(u => u.items).map(PM.entry), day = on || today(), rest = e => rests(e, day);
    const fresh = all.filter(e => e.status === 'todo'); return all.filter(e => e.status === 'started').concat(fresh.filter(e => !rest(e)), fresh.filter(rest));
  };
  PM.nextIn = subject => PM.aheadIn(subject)[0] || null;
  /* Beyond the lessons: what is new to you, or was answered wrongly, comes first, then what stands lowest, and only between equals the order of the field decides. A topic whose lesson is still to come waits for it, and one that was studied in the last two weeks is passed over. */
  PM.topicsOf = ref => ref[0] === 'L' ? PM.lesson[ref.slice(2)].topics : [ref[0] === 'S' ? PM.skill[ref.slice(2)].topic : PM.placeSet[ref.slice(2)].topic];
  PM.nextTopic = subject => {
    const s = st(), day = today(), ahead = (PM.programs[subject] || []).flatMap(u => u.items).filter(ref => !/^(done|known)$/.test(PM.entry(ref).status)), soon = new Set(ahead.flatMap(PM.topicsOf).concat(s.notes.filter(n => day - PM.dayNumber(n.t) < 14).map(n => n.topic), Object.values(s.cards).filter(c => day - c.day < 14).map(c => c.topic))), list = Object.values(PM.clusters).filter(c => c.subject === subject).flatMap(c => c.topics).filter(t => !soon.has(t));
    const low = list.map((t, i) => [t, PM.level(PM.height(s, t, day)), i]).filter(x => x[1] < 5).map(([t, l, i]) => { const T = s.topics[t], missed = !!T && T.wrong > T.right; return [l >= 3 ? 10 + l : s.scan[t] <= 1 || missed ? l : 5 + l, i, t]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]); return low.length ? PM.topic[low[0][2]] : null;
  };
  /* What to look for when you study a topic from a book: its questions that you have not got right yet, without their answers. */
  PM.readFor = id => (PM.byTopic[id] || []).filter(q => !PM.keptBack().has(q)).map(q => PM.question[q]).filter(q => !/\b(of these|which (statement|one is|best|comes closest))\b/i.test(q.q) && !(st().items['q:' + q.id] || {}).ok && !flagged('q:' + q.id)).map(q => q.q);
  PM.focus = s => PM.store.setting('focus.' + s, PM.subject[s].focus || 0);
  /* Whose turn it is. Every new thing makes the other fields wait one turn longer, and a field that you want more often, or that has more ahead, gains faster. So all of them move along together, and no field is left over in one long row at the end.
     Map drills stand outside of this: there is one a week, as long as there is anything else to learn. Math begins when its test has found the place, or when you do not want the test. */
  const lessonsIn = (subject, day) => PM.aheadIn(subject, day).filter(e => e.ref[0] !== 'D'), stillIn = subject => PM.programs[subject].flatMap(u => u.items).filter(ref => ref[0] !== 'D' && !/^(done|known)$/.test(PM.entry(ref).status)).length, tested = id => !!st().assessed[id] || !!PM.store.setting('skip.' + id, 0);
  PM.pickSubjects = day => {
    const list = st().mains, n = list.length, at = {}; list.forEach(([s], i) => { at[s] = i; });
    return PM.subjects.filter(s => PM.focus(s.id) > 0 && PM.programs[s.id] && (s.id !== 'maths' || tested('maths'))).map(s => [s.id, lessonsIn(s.id, day).length && stillIn(s.id)]).filter(x => x[1]).map(([s, ahead]) => [(s in at ? n - at[s] : n + 1) * (PM.focus(s) + 1) * Math.max(3, ahead) ** 0.65, s]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  };

  /* ---------- assessments ---------- */
  PM.assessments = [
    { id: 'maths', name: 'Math', subjects: ['maths'], size: 48, minutes: 52, note: 'It works its way up and down between fractions and calculus until it finds the exact steps where things break.' },
    { id: 'geo', name: 'Geography', subjects: ['geo'], size: 30, places: 14, start: 2, minutes: 15, note: 'Finding places on a blank map, and how the land, the climate and the people on it work.' },
    { id: 'world', name: 'World history', subjects: ['world'], size: 24, start: 2, minutes: 14, note: 'From the first farmers to the years after the Cold War.' },
    { id: 'us', name: 'American history', subjects: ['us'], size: 20, start: 3, minutes: 12, note: 'From before Columbus to the present. It starts above the level of a textbook.' },
    { id: 'civics', name: 'Government and economics', subjects: ['civics'], size: 18, start: 2, minutes: 11, note: 'How governments, elections, courts, markets and money work.' },
    { id: 'science', name: 'Science', subjects: ['physics', 'chem', 'earth', 'life'], size: 28, start: 3, minutes: 16, note: 'Physics, chemistry, the Earth and space, and living things. It starts hard and goes past high school.' },
    { id: 'culture', name: 'Ideas, arts, mind and technology', subjects: ['ideas', 'arts', 'mind', 'tech'], size: 28, start: 2, minutes: 16, note: 'Philosophy and religion, the arts, mind and society, and technology.' }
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
    /* An evening has two rounds, one before the new thing and one after it. What is missed in the first one comes again in the second, where it helps memory more. later: this is the first round. first: what the first round asked. */
    make: (items, name) => ({ kind: 'recall', name: name || 'Recall', items, i: 0, seed: PM.newSeed(), again: [] }),
    size: p => p.items.length + p.again.length, at: p => p.i, plain: p => p.items.concat(p.again).slice(p.i).reduce((a, id) => a + plainCost(id), 0), minutes: p => whole('recall', P.recall.plain(p)),
    title: p => p.name,
    card: p => { if (p.first) { p.again = p.first.filter(id => { const m = st().items[id]; return m && !m.ok && m.last === today(); }).concat(p.again); delete p.first; } const n = p.items.length; for (; p.i < n + p.again.length; p.i++) { const id = p.i < n ? p.items[p.i] : p.again[p.i - n]; const c = PM.card(id, p.seed + p.i * 7919); if (c && !flagged(id)) { c.retry = p.i >= n; return c; } } return null; },
    next: (p, res, card) => { if (!card.retry) { answer(card, res, st().items[card.id] ? 'r' : 'a'); if (!res.ok && card.kind !== 'self' && card.t === 'q' && !p.later) p.again.push(card.id); } p.i++; },
    /* the answer was right after all, or, if that is taken back, wrong after all */
    /* what is left when its time is over simply stays due. What was missed is still asked once more */
    cut: p => { p.items = p.items.slice(0, p.i); }, asked: p => p.items.reduce((a, id) => a + plainCost(id), 0),
    meant: (p, card, yes) => { if (p.later) return; const k = p.again.lastIndexOf(card.id); if (yes) { if (k >= Math.max(0, p.i - p.items.length)) p.again.splice(k, 1); } else p.again.push(card.id); }
  };

  /* the figure of a page: the one below its text, or else the first between its paragraphs */
  const figureIn = PM.figureIn = s => s.fig || [].concat(s.p || []).find(x => x && typeof x === 'object' && !x.eq && !x.list && !x.quote);
  /* the first page of a lesson that is not a question. It carries the title, because in front of the opening question the title would often give the answer away */
  const front = all => Math.max(0, all.findIndex(s => s.t === 'read' || s.t === 'widget'));
  P.lesson = {
    make: (id, until) => { const x = st().lessons[id]; return { kind: 'lesson', id, i: x && !x.done ? Math.min(x.at, P.lesson.steps(id).length - 1) : 0, until: until || null, seed: PM.hash(id) }; },
    steps: id => { const L = PM.lesson[id]; return L.all || (L.all = L.steps.concat((L.experts || []).length ? [{ t: 'experts', list: L.experts }] : [], (L.deeper || []).length ? [{ t: 'deeper', list: L.deeper }] : [])); },
    size: p => (p.until || P.lesson.steps(p.id).length), at: p => p.i, title: p => PM.lesson[p.id].title,
    plain: p => PM.lesson[p.id].minutes * (P.lesson.size(p) - p.i) / P.lesson.steps(p.id).length, minutes: p => whole('lesson', P.lesson.plain(p)),
    card: p => {
      const L = PM.lesson[p.id], all = P.lesson.steps(p.id); if (p.over) return null;
      if (p.test) { p.test = p.test.filter((id, i) => i < p.got.length || (PM.has(id) && !flagged(id))); const id = p.test[p.got.length], right = p.got.filter(Boolean).length; if (id) return Object.assign(PM.card(id, p.seed + p.got.length * 7919), { tag: `Question ${p.got.length + 1} of ${p.test.length}` });
        const x = st().lessons[p.id]; if (right && right === p.got.length && !p.known) { p.known = true; if (!(x && x.by === 'test' && x.done === today())) log('done', { l: p.id, s: L.subject, by: 'test' }); } return { t: 'known', id: p.id, right, luck: p.luck || 0, of: p.got.length }; }
      if (p.i >= all.length) p.i = all.length - 1;      // a new edition can be shorter than the one that was begun
      const s = all[p.i]; if (p.i >= P.lesson.size(p)) return null;
      const c = Object.assign({}, s, { lesson: p.id, topics: s.topics || [s.topic || L.topics[0]], depth: s.depth || 2, first: p.i === front(all), open: p.i < front(all) }), from = s.again && all[p.i - s.again]; if (from) c.fig = figureIn(from);
      if (s.t === 'ask' || s.t === 'predict') { const r = PM.rng(p.seed + p.i), all = s.keep ? s.options : r.shuffle(s.options); Object.assign(c, { t: 'q', kind: 'mc', prompt: s.q, options: all, right: all.indexOf(s.options[0]), predict: s.t === 'predict', id: 'l:' + p.id + '.' + p.i }); }
      if (s.t === 'type') Object.assign(c, { t: 'q', kind: 'text', prompt: s.q, show: s.a[0], id: 'l:' + p.id + '.' + p.i }, also(s.a, 'l:' + p.id + '.' + p.i));
      if (s.t === 'solve') Object.assign(c, { t: 'q', kind: 'maths', prompt: s.q, ans: PM.plainAnswer(s.ans, s.tol), show: s.show || String(s.ans), id: 'l:' + p.id + '.' + p.i, meant: meant('l:' + p.id + '.' + p.i) });
      return c;
    },
    /* "I know this already": the questions that the lesson would bring into the recall are asked at once. If all of them are right, the lesson counts as done, and otherwise it goes on where it was. */
    prove: p => { p.test = PM.lesson[p.id].cards.map((c, i) => `c:${p.id}.${i}`).filter(id => !flagged(id)); p.got = []; p.luck = 0; },
    next: (p, res, card) => {
      if (card.t === 'known') { p.tried = 1; delete p.test; if (p.known) p.over = true; return; }
      if (p.test) { answer(card, res, st().items[card.id] ? 'r' : 'a'); p.got.push(res.ok && res.c > 0 ? 1 : 0); if (res.ok && !(res.c > 0)) p.luck = (p.luck || 0) + 1; return; }
      if (card.t === 'q' && !card.predict && res) log('ans', { p: card.topics, d: card.depth, ok: res.ok ? 1 : 0, c: res.c, m: 'l', ms: res.ms });
      if ((card.t === 'explain' || card.t === 'order') && res) log('ans', { p: card.topics, d: 3, ok: res.ok ? 1 : 0, m: 'l' });
      p.i++; const L = PM.lesson[p.id], total = P.lesson.steps(p.id).length;
      if (p.i >= total) { p.over = true; const x = st().lessons[p.id]; log('done', { l: p.id, s: L.subject, pool: x && x.done ? [] : (L.cards || []).map((c, i) => ({ q: `c:${p.id}.${i}`, p: [c.p || L.topics[0]] })).filter(c => PM.has(c.q)) }); } else log('step', { l: p.id, at: p.i });
    },
    meant: (p, card, yes) => { if (p.test && p.got.length) p.got[p.got.length - 1] = yes ? 1 : 0; }
  };

  /* Skills, place drills and tests can be split over several short sessions: what is half done is kept under its own name.
     It counts for nothing once the same thing has been finished after it was begun, perhaps on another device. Two months after the last piece it is better to begin again. */
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  PM.knows = key => { const kind = key.split('.')[0], all = { skill: PM.skill, drill: PM.placeSet, assess: PM.assessment }[kind]; return !!all && has(all, key.slice(kind.length + 1)); };
  /* what a half-done part needs, or this version cannot go on with it */
  const NEEDS = { skill: p => typeof p.phase === 'string' && Array.isArray(p.mixed), drill: p => Array.isArray(p.q) && p.q.every(Array.isArray), assess: p => Array.isArray(p.asked) && Array.isArray(p.log) && p.i >= 0 && (p.id === 'maths' ? Array.isArray(p.tries) && !!p.p : !!p.ptr && !!p.count) };
  PM.half = key => {
    const p = PM.store.kv[key], kind = key.split('.')[0], id = key.slice(kind.length + 1), s = st(); if (!p || p.kind !== kind || !has({ skill: PM.skill, drill: PM.placeSet, assess: PM.assessment }[kind], id) || !NEEDS[kind](p)) return null;
    const end = ((kind === 'skill' ? s.skills[id] : kind === 'drill' ? s.lessons['D:' + id] : s.assessed[id]) || {}).t || 0; return (end >= p.begun && end !== p.ended) || (!p.report && PM.now() - (p.saved || p.begun) > 60 * 864e5) ? null : p;
  };
  const kept = (key, until) => { const old = PM.half(key); if (!old) return null; const p = JSON.parse(JSON.stringify(old)); for (const k of ['total', 'secs', 'plain', 'redo']) delete p[k]; /* these belong to the evening on which it was played */ p.until = until ? p.i + until : null; return p; };
  const keep = (key, p, over) => { p.saved = Math.max(PM.now(), (p.saved || 0) + 1); p.begun = Math.min(p.begun, PM.now()); if (over ? PM.store.kv[key] : true) PM.store.setKv(key, over ? undefined : p); };
  P.drill = {
    make: (set, until) => { const old = kept('drill.' + set, until); if (old) return old; const r = PM.rng(PM.newSeed()), S = PM.placeSet[set]; return { kind: 'drill', set, begun: PM.now(), seed: r.int(1, 1e9), i: 0, until: until || null, q: r.shuffle(S.places).map(k => [k, 'find', 0]).concat(PM.place[S.places[0]].capital ? r.shuffle(S.places).map(k => [k, 'cap', 0]) : []) }; },
    size: p => p.until ? Math.min(p.until, p.q.length) : p.q.length, at: p => p.i, title: p => PM.placeSet[p.set].name, plain: p => (P.drill.size(p) - p.i) * 0.4, minutes: p => whole('drill', P.drill.plain(p)),
    card: p => {
      const had = p.q.length; while (p.q[p.i] && (!PM.place[p.q[p.i][0]] || flagged(`p:${p.q[p.i][0]}:${p.q[p.i][1] === 'cap' ? 'cap' : 'find'}`))) p.q.splice(p.i, 1); const x = p.q[p.i]; if (!x && p.i && had > p.i) { keep('drill.' + p.set, p, true); log('done', { l: 'D:' + p.set, s: 'geo' }); } /* nothing but places that you have set aside was left */ if (!x || (p.until && p.i >= p.until)) return null; const c = PM.card(`p:${x[0]}:${x[1]}`, p.seed + p.i * 31); c.retry = x[2] > 0; c.teach = true; if (!p.i) c.tag = 'New places on your map'; return c; },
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
    make: (id, until) => kept('skill.' + id, until) || { kind: 'skill', id, begun: PM.now(), seed: PM.cold(id), i: 0, until: until || null, phase: 'cold', right: 0, tried: 0, mixed: [], est: 9 },
    size: p => p.until ? Math.min(p.until, Math.max(p.est, p.i)) : Math.max(p.est, p.i + 1), at: p => p.i, title: p => PM.skill[p.id].name, plain: p => (P.skill.size(p) - p.i) * 1.4, minutes: p => whole('skill', P.skill.plain(p)),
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
    /* where a region begins: at the depth that fits what you said in the scan */
    start: (A, region) => { const c = PM.claimed(region); return c == null ? A.start : Math.min(4, Math.max(2, Math.round(1.5 + c * 1.3))); },
    make: (id, until) => { const A = PM.assessment[id], old = kept('assess.' + id), p = old && !(old.report && PM.yearOn(id)) ? old : { kind: 'assess', id, begun: PM.now(), i: 0, right: 0, asked: [], seed: PM.newSeed(), log: [], again: PM.yearOn(id) ? 1 : 0 }; if (id === 'maths' && !p.p) { p.tries = []; p.p = PM.mathsBelief([]); } if (id !== 'maths' && !p.ptr) { p.ptr = {}; p.count = {}; for (const c of Object.values(PM.clusters)) if (A.subjects.includes(c.subject)) { p.ptr[c.id] = P.assess.start(A, c.id); p.count[c.id] = 0; } if (A.places) { const r = PM.rng(p.seed), sets = PM.placeSets.filter(s => !s.id.startsWith('us-')); p.places = []; for (let i = 0; i < A.places; i++) { const s = sets[(i * 5 + r.int(0, 4)) % sets.length], k = r.pick(s.places); if (!p.places.includes(k)) p.places.push(k); } } } p.until = until ? p.i + until : null; p.over = false; return p; },
    size: p => p.until ? Math.min(p.until, PM.assessment[p.id].size) : PM.assessment[p.id].size, at: p => p.report ? P.assess.size(p) : p.i, title: p => { const a = st().assessed[p.id]; return PM.assessment[p.id].name + ' assessment' + (a && !p.report ? (p.again ? ', a year on' : ', once more') : ''); },
    plain: p => p.report ? 0.5 : (P.assess.size(p) - p.i) * PM.assessment[p.id].minutes / PM.assessment[p.id].size, minutes: p => whole('assess', P.assess.plain(p)),
    card: p => {
      if (p.over || (p.until && p.i >= p.until)) return null;
      /* what an update or a removed pack has taken away is forgotten, and what is new in math gets its place */
      const lost = id => !PM.has(p.id === 'maths' ? 's:' + id : id); if (p.places) p.places = p.places.filter(k => PM.place[k] && !flagged('p:' + k + ':find'));
      if (p.asked.some(lost) || (p.cur && lost(p.cur)) || (p.p && PM.skills.some(s => !(s.id in p.p)))) { p.asked = p.asked.filter(a => !lost(a)); p.log = p.log.filter(x => PM.has(x[0])); if (p.cur && lost(p.cur)) p.cur = null; if (p.missed && lost(p.missed)) p.missed = null; if (p.tries) { p.tries = p.tries.filter(t => !lost(t[0])); p.p = PM.mathsBelief(p.tries); } }
      const A = PM.assessment[p.id], r = PM.rng(p.seed + p.i * 6151);
      if (p.report) return { t: 'report', part: p };
      if (!p.i && !p.opened) return { t: 'opening', id: p.id, again: !!p.again };
      if (!p.cur) {
        if (p.id === 'maths') p.cur = PM.mathsNext(p.p, p.tries, p.asked, p.missed, r);
        else if (p.i < A.size) {
          if (p.places && p.places.length && p.i % 2 === 0) p.cur = 'p:' + p.places[0] + ':find';
          else {
            /* only the test a year on may use the questions that were kept back for it */
            const saved = PM.keptBack(), seen = new Set(p.asked), topicsSeen = new Set(p.asked.filter(a => a.startsWith('q:')).map(a => PM.question[a.slice(2)].topic));
            const order = Object.keys(p.ptr).filter(c => PM.clusters[c]).map(c => [p.count[c] + r.next() * 0.5 - (p.again && PM.clusters[c].topics.some(t => PM.byTopic[t].some(q => saved.has(q))) ? 0.6 : 0), c]).sort((a, b) => a[0] - b[0]);
            for (const [, c] of order) {
              const every = PM.clusters[c].topics.flatMap(t => PM.byTopic[t]).map(q => PM.question[q]).filter(q => !seen.has('q:' + q.id) && !flagged('q:' + q.id)), mine = every.filter(q => !!p.again === saved.has(q.id)), open = mine.length || !p.again ? mine : every;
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
      /* a test can be left out. Its field then goes on without one, and the test stays on the page of the program */
      if (card.t === 'opening') { p.opened = 1; if (res && res.skip) { p.over = true; log('set', { key: 'skip.' + p.id, val: 1 }); } else if (PM.store.setting('skip.' + p.id, 0)) log('set', { key: 'skip.' + p.id, val: 0 }); return; }
      if (PM.store.setting('skip.' + p.id, 0)) log('set', { key: 'skip.' + p.id, val: 0 });   // it was left out part way through, and is taken up again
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
    return Object.entries(by).map(([k, l]) => { const right = l.filter(x => x[0]); const depth = k === 'places' ? null : Math.max(0, Math.min(5, l.reduce((s, [ok, d]) => s + (ok ? d : d - 1.6), 0) / l.length)); return { name: k === 'places' ? 'Finding places' : PM.clusters[k].name, region: k, subject: k === 'places' ? '' : PM.clusters[k].subject, known: right.length, of: l.length, value: depth == null ? right.length / l.length : depth / 5, level: depth == null ? '' : PM.LEVELS[PM.level(depth)] }; });
  };

  /* The scan goes through every topic, mixed with some that do not exist. Every answer is in the record at once, so the place in the list is simply the first one without an answer. */
  P.scan = {
    make: () => { const r = PM.rng('scan-order'), all = r.shuffle(PM.topics.map(t => ({ id: t.id, name: t.name, s: t.subject })).concat(PM.foils.map(([f, s, old]) => ({ id: 'foil:' + f, name: f, s, f: 1, old: old && 'foil:' + old })))), open = x => P.scan.said(x) == null;
      /* none of the invented ones among the first ten, before you have got the feel of it */
      for (let i = 0, j = 10; i < 10; i++) if (all[i].f) { while (all[j].f) j++; [all[i], all[j]] = [all[j], all[i]]; }
      const at = all.findIndex(open); return { kind: 'scan', list: all.filter((x, i) => open(x) || (i < at && i >= at - 9 && !(x.f && st().foils[x.id] == null))) }; /* the last answers from the day before stand above the first new one, except those to a name that has been replaced since */ },
    /* old: the name that stood in this place before. Whoever has judged that one is not asked again */
    said: x => { const s = st(); return x.f ? s.foils[x.id] == null && x.old ? s.foils[x.old] : s.foils[x.id] : s.scan[x.id]; }, place: p => { const i = p.list.findIndex(x => P.scan.said(x) == null); return i < 0 ? p.list.length : i; }, left: p => p.list.filter(x => P.scan.said(x) == null).length,
    size: p => p.list.length + 1, at: p => P.scan.place(p) + (p.end ? 1 : 0), title: () => 'Quick scan', minutes: p => Math.max(1, Math.round(P.scan.left(p) * 0.028)),
    card: p => P.scan.left(p) ? { t: 'scan', p } : p.end ? null : { t: 'scandone' },
    next: (p, res, card) => { if (card.t === 'scandone') { p.end = true; return; } const x = p.list[res.at]; log('scan', x.f ? { p: x.id, r: res.r, f: 1 } : { p: x.id, r: res.r }); }
  };
  PM.scanLeft = () => PM.topics.filter(t => !(t.id in st().scan)).length;
  /* A scan that has been stopped goes on, also for its last few topics. When an update or a pack brings a few new topics long after it, that is no reason to begin again. */
  const scanning = () => { const n = PM.scanLeft(), all = PM.store.events; if (!n || n > 20) return n > 20; for (let i = all.length - 1; i >= 0 && PM.now() - all[i].t < 14 * 864e5; i--) if (all[i].k === 'scan') return true; return false; };

  P.aside = { make: id => ({ kind: 'aside', id, i: 0 }), size: p => PM.aside[p.id].ask ? 2 : 1, at: p => p.i, title: () => 'From somewhere else', minutes: () => 2,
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
    const s = st(), day = today(), due = Object.keys(s.items).filter(id => id[0] === 'x' && s.items[id].due <= day && PM.has(id) && !off((PM.findTopic(id.slice(2)) || {}).subject)).sort((a, b) => s.items[a].due - s.items[b].due); if (due.length) return due[0].slice(2);
    const kept = PM.keptBack(), spent = t => PM.byTopic[t.id].every(q => kept.has(q) || (s.items['q:' + q] || {}).ok), open = PM.topics.filter(t => { if (s.items['x:' + t.id] || off(t.subject)) return false; const l = PM.level(PM.height(s, t.id, day)); return l >= 3 || (l === 2 && spent(t)); }); return open.length ? r.pick(open).id : null;
  };

  /* ---------- building a session ---------- */
  const partFor = (ref, left) => {
    const id = ref.slice(2);
    if (ref[0] === 'L') { const p = P.lesson.make(id), all = P.lesson.steps(id).length; if (left < P.lesson.minutes(p) * 0.7) { const per = whole('lesson', PM.lesson[id].minutes) / all; p.until = Math.min(all, p.i + Math.max(3, Math.round(left / per))); if (all - p.until < 3) p.until = null; } return p; }
    const cut = (full, per, least) => { if (left >= full.minutes * 0.7) return null; const n = Math.max(least, Math.round(left / per)); return full.cards - n < 3 ? null : n; };
    if (ref[0] === 'D') { const p = P.drill.make(id), n = cut({ minutes: P.drill.minutes(p), cards: p.q.length - p.i }, 0.4 * PM.pace('drill'), 8); return n ? P.drill.make(id, n) : p; }
    if (ref[0] === 'A') { const A = PM.assessment[id], p = P.assess.make(id), leftQ = A.size - p.i, can = Math.max(3, Math.round(left * A.size / A.minutes / PM.pace('assess'))); return leftQ - can > 3 ? P.assess.make(id, can) : p; }
    if (ref[0] === 'S') { const p = P.skill.make(id), n = cut({ minutes: P.skill.minutes(p), cards: p.est - p.i }, 1.4 * PM.pace('skill'), 4); return n ? P.skill.make(id, n) : p; }
    if (ref[0] === 'O') return P.own.make(id === '-' ? null : id, Math.round(Math.max(6, Math.min(40, left))));
    if (ref[0] === 'C') return P.scan.make();
    if (ref[0] === 'V') return P.recall.make(PM.unproven(12, PM.rng(PM.newSeed()), id === '-' ? null : id), 'Prove it');
    return null;
  };
  PM.partFor = partFor;
  /* The new things, best first. What was begun goes on, the latest first. Then comes what was picked, or announced as the next one, then a map drill if the last one is a week ago, and then the fields take turns.
     kv.next: {ref, day, mine}. mine: you picked it yourself, so it counts for two weeks, whatever you have set for its field. */
  const announced = () => { const n = PM.store.kv.next, e = n && n.ref && waits(n.ref) && PM.entry(n.ref); return e && !rests(e, today()) && (n.mine ? today() - n.day < 14 : PM.focus(e.subject) > 0) ? n.ref : null; };
  const lastDrill = () => Math.max(0, ...PM.placeSets.map(x => (st().lessons['D:' + x.id] || {}).done || 0)), drills = days => PM.focus('geo') > 0 && today() - lastDrill() >= days ? PM.aheadIn('geo').filter(e => e.ref[0] === 'D').slice(0, 1).map(e => e.ref) : [], waits = ref => { try { return /^(todo|started)$/.test(PM.entry(ref).status); } catch (e) { return false; } };
  PM.putOff = ref => PM.store.setKv('off', ref ? { ref, day: today() } : undefined);
  PM.nextMains = day => {
    const s = st(), out = [], begun = [], d = day || today(), next = announced(), maps = PM.focus('geo') > 0 ? PM.aheadIn('geo', d).filter(e => e.ref[0] === 'D') : [], drill = maps[0], fields = PM.pickSubjects(d), turns = fields.map(x => lessonsIn(x, d)[0].ref);
    /* about one map a week, or as often as it takes for the maps to end together with everything else */
    const apart = Math.max(2, Math.min(7, Math.floor(1.4 * (1 + fields.reduce((a, x) => a + stillIn(x), 0) / Math.max(1, maps.length)))));
    const may = ref => ref === next || !off(PM.entry(ref).subject);   // what was begun in a field that is switched off waits there
    for (const id in s.lessons) if (s.lessons[id].at && !s.lessons[id].done && PM.lesson[id] && may('L:' + id)) begun.push([s.lessons[id].on || 0, 'L:' + id]);
    for (const key in PM.store.kv) if (/^(skill|drill)\./.test(key)) { const ref = (key[0] === 's' ? 'S:' : 'D:') + key.slice(6), p = PM.half(key); if (p && PM.entry(ref).status === 'started' && may(ref)) begun.push([p.saved || p.begun, ref]); }
    const o = PM.store.kv.off, later = o && o.day === d ? o.ref : null; out.push(...begun.sort((a, b) => b[0] - a[0]).map(x => x[1]).filter(ref => ref !== later)); if (next && next !== later) out.push(next);
    if (!off('maths')) { const again = PM.aheadIn('maths', d).find(e => e.ref[0] === 'S' && e.tried && !rests(e, d)); if (again) out.push(again.ref); }   // a math page that did not work out the last time
    if (drill && (!turns.length || (Object.keys(s.days).length > 3 && d - lastDrill() >= apart))) out.push(drill.ref);
    out.push(...turns.filter(ref => ref !== later)); if (drill && !turns.length) out.push(...PM.aheadIn('geo').map(e => e.ref)); if (later && may(later) && waits(later)) out.push(later); if (!turns.length) out.push('O:-');
    return [...new Set(out)];
  };
  /* The test that is waiting: the one that was begun, then math, then the others in their order. A year after the last time each of them comes once more, so that you can see what the year was worth. They never come close together. */
  PM.nextTest = () => {
    const s = st(), open = PM.assessments.filter(a => !PM.store.setting('skip.' + a.id, 0) && !a.subjects.every(off)), half = a => PM.half('assess.' + a.id), first = open.filter(a => !s.assessed[a.id]), begun = first.filter(half).sort((a, b) => half(b).saved - half(a).saved)[0] || first[0]; if (begun) return 'A:' + begun.id;
    const old = open.filter(a => today() - s.assessed[a.id].day >= 365).sort((a, b) => !!half(b) - !!half(a) || s.assessed[a.id].day - s.assessed[b.id].day)[0]; return old && (half(old) || today() - Math.max(...Object.values(s.assessed).map(a => a.day)) >= 3) ? 'A:' + old.id : null;
  };
  /* The question that something new begins with, for the last page of an evening. A few lessons begin with a page to read, or with a question that makes no sense without its answers. What is half done has asked its first question already. */
  const cold = PM.cold = id => PM.hash(`${id} ${(st().skills[id] || {}).t || 0}`);   // what its first problem is drawn with: the same one that was announced the evening before
  PM.opening = ref => {
    const id = ref.slice(2); if (/^[LDS]/.test(ref) && PM.entry(ref).status === 'started') return ''; if (ref[0] === 'L') { const s = PM.lesson[id].steps[0]; return s.shown || /^(Which of these|Imagine )/.test(s.q) ? '' : s.q || ''; }
    if (ref[0] === 'D') { const k = PM.placeSet[id].places[0], name = PM.the ? PM.the(k) : PM.place[k].name; return `Where on a blank map ${/^the .*(as|es|ps|ns)$/i.test(name) && !/(United States|Netherlands)$/.test(name) ? 'are' : 'is'} ${name}?`; }
    if (ref[0] === 'S') { const c = PM.card('s:' + id, cold(id)); return c.fig || c.prompt.length > 160 ? '' : c.prompt; } return '';
  };
  /* When nothing new can be taught before the first test is done (only math is switched on, say), the evening goes to the test, and not to a study of your own. */
  const early = ref => { const t = ref[0] === 'O' && PM.nextTest(); return t && !st().assessed[t.slice(2)] ? t : null; };
  PM.announce = () => { const old = PM.store.kv.next, main = PM.nextMains(today() + 1)[0], ref = early(main) || main; if (!old || old.ref !== ref) PM.store.setKv('next', { ref, day: today() }); return ref; };
  PM.describe = ref => { const id = ref.slice(2); if (ref[0] === 'C') return { ref, title: 'A quick scan of everything', kind: 'What you have met', minutes: Math.round(PM.scanLeft() * 0.028) || 1 }; if (ref[0] === 'A') return { ref, title: PM.assessment[id].name + ' assessment', kind: PM.half('assess.' + id) ? 'Part way through' : st().assessed[id] ? 'Once more' : 'Where you stand', minutes: PM.half('assess.' + id) ? P.assess.minutes(Object.assign({}, PM.half('assess.' + id), { until: null })) : whole('assess', PM.assessment[id].minutes) }; if (ref[0] === 'O') return { ref, title: 'Your own study', kind: 'Anything you like', minutes: 15 }; if (ref[0] === 'V') return { ref, title: 'Prove what you claimed', kind: 'Quick questions', minutes: 6 }; const e = PM.entry(ref); return { ref, title: e.title, kind: PM.subject[e.subject].name, minutes: e.minutes, subject: e.subject }; };
  const oneOf = (list, seen, r, avoid) => { const open = list.filter(x => !(x.id in seen)); if (!open.length) return null; const other = open.filter(x => PM.topic[x.topic] && avoid !== PM.topic[x.topic].subject); return r.pick(other.length ? other : open).id; };

  /* An evening: a few quick questions, the new thing, a piece of the test that is waiting, and then the rest of the recall, together with what was missed at the start. One small treat, a surprise or a clue, at a changing place.
     first: what was picked. It opens at once, and the recall comes after it. */
  const QUICK = m => m < 15 ? 4 : m < 28 ? 6 : 8, SLICE = m => m < 15 ? 3.5 : m < 28 ? 6 : 12;
  PM.buildSession = (minutes, first) => {
    const day = today(), s = st(), r = PM.rng(PM.newSeed()), parts = [], subject = ref => /^[LDS]/.test(ref) ? PM.entry(ref).subject : ''; let left = minutes, second = null; const add = (p, at) => { if (!p || !P[p.kind].size(p)) return null; at == null ? parts.push(p) : parts.splice(at, 0, p); left -= P[p.kind].minutes(p); return p; }, done = () => ({ id: PM.now().toString(36), day, minutes, parts, at: 0, secs: 0, cards: 0, t: PM.now() });
    /* The scan goes on first. If less than eight minutes are left after it, it was enough for this evening. */
    const scan = first ? first === 'C:scan' : scanning(); if (scan) { add(P.scan.make()); if (left < 8) return done(); }
    /* the result of a test that was never looked at, because the app was closed on that page */
    if (!first) { const seen = PM.assessments.find(a => { const p = PM.half('assess.' + a.id); return p && p.report && !PM.yearOn(a.id); }); if (seen) add(P.assess.make(seen.id)); }
    if (first && /^[LDS]/.test(first)) PM.store.setKv('next', { ref: first, day, mine: 1 }); const mains = PM.nextMains(), picked = first && !scan, prove = picked && first[0] === 'V', chosen = picked && !prove ? first : mains[0], studying = chosen[0] === 'O', only = !picked && !!early(chosen);
    /* what every evening has, and what it takes */
    /* When all of them have been seen: a clue that you missed at the time, or the surprise that was longest ago. */
    const once = () => { const c = PM.clues.filter(x => on(x) && s.clues[x.id] === 0), a = PM.asides.filter(on).sort((x, y) => s.asides[x.id] - s.asides[y.id])[0]; return c.length && (!a || r.next() < 0.5) ? P.clue.make(r.pick(c).id) : a ? P.aside.make(a.id) : null; };
    const on = x => !PM.topic[x.topic] || !off(PM.topic[x.topic].subject), some = PM.clues.filter(on), other1 = PM.asides.filter(on), clues = some.filter(c => !(c.id in s.clues)).length, asides = other1.filter(a => !(a.id in s.asides)).length, clue = clues && (minutes < 28 || r.next() < clues / (clues + asides)), treat = clue ? P.clue.make(oneOf(some, s.clues, r, subject(chosen))) : asides ? P.aside.make(oneOf(other1, s.asides, r, subject(chosen))) : once(), sweet = treat ? P[treat.kind].minutes(treat) : 0;
    /* The test that is waiting. On an evening of ten or twenty minutes there is no room for it, so every third day a piece of it takes the place of the warm-up. */
    const test = !picked || prove ? PM.nextTest() : null, half = test && PM.half('assess.' + test.slice(2)), rest = half && half.saved ? day - PM.dayNumber(half.saved) : Object.keys(s.days).length, swap = minutes < 28 && !!test && !picked && !scan && rest > 2;
    let warm = []; if (prove) add(partFor(first, left)); else if (!picked && !scan && !swap) { warm = PM.pickRecall(QUICK(minutes) * PM.cost('q:'), day, null, true).slice(0, QUICK(minutes)); if (warm.length < QUICK(minutes)) warm = PM.interleave(warm.concat(PM.unproven(QUICK(minutes) - warm.length, r))); if (warm.length) add(Object.assign(P.recall.make(warm, 'Warm-up'), { later: 1 })); }
    const asked = prove && parts[0] ? parts[0].items : warm, spent = asked.reduce((a, id) => a + PM.cost(id), 0), words = minutes >= 28 && r.next() < (studying ? 0.8 : 0.4) && PM.explainable(r), said = words ? 3 : 0;
    /* While the first tests last, these bring enough that is new. After that, a fifth of the recall is kept for questions you have never seen, because only those can raise the map. Room for the recall is kept only as far as something waits for it. */
    const fresh = !(test && !s.assessed[test.slice(2)]) && PM.unproven(1, r, null, asked).length > 0, waiting = PM.due(day).filter(id => !asked.includes(id)).reduce((a, id) => a + PM.cost(id), 0) + (fresh ? 10 * PM.cost('q:') : 0), room = () => Math.max(0, Math.min(PM.recallRoom(minutes, day) - spent, waiting));
    /* The new thing. Only a study of your own fills whatever the rest leaves free. */
    if (!only && !(studying && !picked && minutes < 15 && waiting > 20) /* ten minutes, nothing new left, and a lot to recall */) {
      const share = () => left - sweet - (studying ? said + room() + (test ? SLICE(minutes) : 0) : swap ? SLICE(minutes) : minutes < 15 ? 0 : 3), begun = !studying && PM.entry(chosen).status === 'started', p = add(partFor(chosen, share()));
      /* a page or two that were left over from yesterday are too little for one evening */
      if (begun && p && !p.until && P[p.kind].minutes(p) < 3) { second = mains.find(m => m !== chosen && /^[LDS]/.test(m)); if (second && share() >= 3) add(partFor(second, share())); else second = null; }
    } const middle = parts.length;
    if (test && (minutes >= 15 || swap || only)) { const t = swap ? SLICE(minutes) : only ? Math.min(25, left - sweet - said - room()) : Math.min(SLICE(minutes), left - sweet); if (t >= 3) add(partFor(test, t)); }
    /* When the new thing was a short one, there is room for a second one from another field, if it fits as a whole. A long evening may also begin one that goes on the next day, and when no other field has anything left, it ends with a study of your own. */
    const spare = left - sweet - said - room(), other = !studying && spare > 7 ? mains.concat(drills(3)).filter(m => m !== chosen && m !== second && m[0] !== 'O' && subject(m) !== subject(chosen) && !(second && subject(m) === subject(second))) : [], fit = other.find(m => { const t = PM.entry(m).minutes; return t <= spare * 1.25 && t >= 3; }), more = fit ? partFor(fit, 99) : other.length && spare > 14 ? partFor(other[0], spare) : !other.length && !studying && spare >= 10 ? partFor('O:-', spare) : null; if (more) left -= P[more.kind].minutes(more);
    /* The rest of the recall. What nothing else needs goes to it as well. */
    const free = Math.max(0, Math.min(left - sweet - said, more ? room() : MOST - spent)), due = PM.pickRecall(fresh ? free * 0.8 : free, day, asked), took = due.reduce((a, id) => a + PM.cost(id), 0), items = PM.interleave(due.concat(fresh ? PM.unproven(Math.min(10, Math.floor((free - took) / PM.cost('q:'))), r, null, asked) : []));
    if (items.length) add(Object.assign(P.recall.make(items), { first: warm, most: free * 1.3 })); else if (warm.length) delete parts.find(p => p.later).later;
    if (words) add(P.recall.make(['x:' + words], 'In your own words'));
    if (more) parts.push(more); if (treat) add(treat, r.pick([middle, parts.length, parts.length])); return done();
  };
  /* What was done on the side since a session was planned does not come up in it again: finished parts go, and the others go on from where they now stand. */
  const catchUp = PM.catchUp = x => {
    const from = parseInt(x.id, 36) || 0, ev = PM.store.events, done = new Set(), asked = new Set();
    for (let i = ev.length - 1; i >= 0 && ev[i].t >= from; i--) { const e = ev[i]; if (e.k === 'ans' && e.q) asked.add(e.q); else if (e.k === 'done') done.add(/^D:/.test(e.l) ? e.l : 'L:' + e.l); else if (e.k === 'skill') done.add('S:' + e.s); else if (e.k === 'adone') done.add('A:' + e.a); else if (e.k === 'aside' || e.k === 'clue') done.add(e.k + ':' + e.a); }
    /* the part whose last answer has not been read to the end yet stays, even if nothing more is left in it */
    const half = p => /^(skill|drill|assess)$/.test(p.kind) && PM.half(`${p.kind}.${p.id || p.set}`), ended = p => !half(p) && done.has(({ lesson: 'L', drill: 'D', skill: 'S', assess: 'A' }[p.kind] || p.kind) + ':' + (p.id || p.set)), left = p => {
      const id = p.id || p.set, k = half(p);
      if (p.kind === 'recall') { if (p.i < p.items.length) p.items = p.items.filter((q, i) => i < p.i || !asked.has(q)); return p.i < p.items.length + p.again.length || !!p.first && p.first.some(q => (st().items[q] || { ok: true }).ok === false); }
      if (ended(p)) return p.kind === 'lesson' && !!p.test && p.got.length >= p.test.length && !p.over /* the page that says so has not been read yet */; if (p.kind === 'assess' && !p.report && !x.trip && PM.store.setting('skip.' + id, 0)) return false; if (p.kind === 'lesson') p.i = Math.max(p.i, (st().lessons[id] || {}).at || 0);
      if (k && (k.i > p.i || (k.report && !p.report))) Object.assign(p, JSON.parse(JSON.stringify(k)), { until: p.until, total: p.total, secs: p.secs, plain: p.plain });
      return !p.until || p.i < p.until || !!p.report;
    }, current = x.parts[x.at]; x.parts = x.parts.filter((p, n) => {
      if (n < x.at || left(p)) return true; if (!x.shown || p !== current) return false;
      /* the explanation that was still on the screen is shown once more, and nothing after it that was done elsewhere */
      if (ended(p)) { p.over = true; if (p.kind === 'skill') p.phase = 'done'; if (p.kind === 'drill') p.q = p.q.slice(0, p.i); if (p.kind === 'assess') p.report = true; } return true;
    });
  };
  /* A session that was stopped can be picked up on the same day, or a few hours later. After that, a new evening is planned: it goes on with the lesson that was begun, and what else was left over is simply still due. */
  const NIGHT = 3 * 36e5; PM.recent = x => PM.now() - (x.t || parseInt(x.id, 36) || 0) < NIGHT;
  PM.resume = () => { try { return waiting(); } catch (e) { console.error(e); return null; /* a damaged session is worth less than a working app */ } };
  const waiting = () => {
    const x = PM.store.kv.session; if (!x || !x.parts) return null; if (x.day !== today() && !PM.recent(x)) { PM.store.setKv('session', undefined); if (PM.settleDrafts) PM.settleDrafts(true); return null; }
    /* leave out anything whose content is no longer there, after an update or when a pack was removed */
    const all = { lesson: PM.lesson, skill: PM.skill, aside: PM.aside, clue: PM.clue, assess: PM.assessment, drill: PM.placeSet }, here = p => !!P[p.kind] && (!all[p.kind] || !!all[p.kind][p.id || p.set]);
    if (!x.parts.every(here)) { x.at -= x.parts.slice(0, x.at).filter(p => !here(p)).length; x.parts = x.parts.filter(here); } catchUp(x); return x.at >= x.parts.length ? null : x;
  };
  /* One damaged part must not hide the others. */
  const about = (p, what, instead) => { try { return P[p.kind][what](p); } catch (e) { return instead; } };
  PM.sessionLeft = x => x.parts.slice(x.at).reduce((s, p) => s + about(p, 'minutes', 1), 0);
  PM.sessionPlan = x => x.parts.map((p, i) => ({ title: about(p, 'title', 'Cannot be shown'), minutes: about(p, 'minutes', 1), size: about(p, 'size', 1), at: about(p, 'at', 0), left: p.kind === 'scan' ? about(p, 'left', 0) : 0, kind: p.kind, done: i < x.at }));

  /* Has today's session been done? On another device, the minutes of the day tell. */
  PM.usual = () => PM.store.setting('minutes', 35); 
  /* kv.did: {day, on, min}. day: the evening that was done. on, min: it ended on the next day, and this many minutes of that day belong to it. */
  PM.did = () => { const d = PM.store.kv.did || {}, t = today(); return d.day === t || (st().minutes[t] || 0) - (d.on === t ? d.min : 0) >= PM.usual() * 0.6; };
  PM.done = day => { const t = today(); PM.store.setKv('did', day === t ? { day } : { day, on: t, min: st().minutes[t] || 0 }); };

  /* ---------- the week ---------- */
  PM.week = d => { const s = st(), day = d || today(), w = PM.weekStart(day), goal = PM.store.setting('days', 5); const days = [0, 1, 2, 3, 4, 5, 6].map(i => ({ n: w + i, on: !!s.days[w + i], today: w + i === day })); return { days, done: days.filter(d => d.on).length, goal }; };
})();
