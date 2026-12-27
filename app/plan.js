/* What to study next.
   A session is a list of parts. Each part is plain data, so it can be saved after every answer and picked up later. */
(function () {
  const st = () => PM.store.state, today = () => PM.dayNumber(PM.now()), meant = id => st().meant[id] || [] /* what you have said means the same */, also = (list, ...ids) => ({ accept: list.concat(...ids.map(meant)), known: list.length } /* the first ones are the app’s own */);
  const flagged = q => !!st().flags[q], off = subject => st().settings['focus.' + subject] === 0;      // off: a field that you have turned down yourself

  /* ---------- one question, built from an item id ---------- */
  /* A math problem. Some of them ask what a result means (S.ideas), the others for the result (S.gen). how: 'idea' for one of the first kind, 'plain' for one of the second.
     kv.used keeps what was asked lately, skill by skill, as [the problem, its kind]. A problem comes back only when all others that could be found have been used, and the kinds take turns. */
  const kindOf = g => PM.hash(g.idea ? 'what it means' : g.q.replace(/\$[^$]*\$/g, '#').replace(/[\d.,/]+/g, '#')), problem = (S, seed, how) => {
    const used = (PM.store.kv.used || {})[S.id] || [], idea = !!(S.ideas || []).length && (how === 'idea' || (how !== 'plain' && PM.rng(seed).next() < 0.3)); let best = null;
    const all = idea ? PM.rng(seed).shuffle(S.ideas).map(g => Object.assign({ idea: true }, g)) : null, last = (i, x) => { for (let k = used.length - 1; k >= 0; k--) if (used[k][i] === x) return k + 1; return 0; };
    for (let n = 0; n < (idea ? all.length : 60); n++) { const g = idea ? all[n] : S.gen(PM.rng(seed + n * 15485863)), at = last(0, PM.hash(g.q)), form = idea ? 0 : last(1, kindOf(g)), rank = at * 1000 + form; if (!best || rank < best[0]) best = [rank, g]; if (!rank) break; }
    return best[1];
  };
  PM.usedUp = card => { const S = PM.skill[card.id.slice(2)], all = PM.store.kv.used || {}; if (S) PM.store.setKv('used', Object.assign({}, all, { [S.id]: (all[S.id] || []).concat([[PM.hash(card.prompt), kindOf({ q: card.prompt, idea: card.idea })]]).slice(-40) })); };
  PM.card = (id, seed, how) => {
    const r = PM.rng(seed), kind = id[0], key = id.slice(2);
    if (kind === 'q') {
      const q = PM.question[key]; if (!q) return null;
      const opts = r.shuffle(q.options);
      return Object.assign({ t: 'q', id, kind: 'mc', prompt: q.q, options: opts, right: opts.indexOf(q.options[0]), why: q.why, depth: q.depth, topics: [q.topic] }, q.shown ? { shown: true } : null);
    }
    if (kind === 'c') {
      const cut = key.lastIndexOf('.'), L = PM.lesson[key.slice(0, cut)], c = L && L.cards[+key.slice(cut + 1)]; if (!c) return null;
      const base = { t: 'q', id, prompt: c.q, why: c.why || '', depth: c.d || 2, topics: [c.p || L.topics[0]], from: L.title };
      if (c.o) { const all = r.shuffle([c.a].concat(c.o)); return Object.assign(base, { kind: 'mc', options: all, right: all.indexOf(c.a) }, c.shown ? { shown: true } : null); }
      const acc = c.a.split(';').map(x => x.trim()); return Object.assign(base, { kind: 'text', show: acc[0] }, also(acc, id));
    }
    if (kind === 'x') {
      const T = PM.findTopic(key); if (!T) return null; /* what you have met here already, to hold your words against. A question that has not come up yet would be given away */
      const facts = (PM.byTopic[key] || []).filter(q => (st().items['q:' + q] || {}).n).slice(0, 4).map(k => { const q = PM.question[k]; return [q.q, q.options[0], q.why]; });
      return { t: 'explain', id, whole: true, q: `${T.name}: explain it from memory.`, blurb: T.blurb, topics: [key], depth: 4, facts, points: PM.pointsFor(T) };
    }
    if (kind === 'e') { const X = PM.closing(key); if (!X) return null; const L = PM.lesson[key], i = L.steps.lastIndexOf(L.steps.filter(s => s.t === 'explain').pop()), c = { t: 'explain', id, q: X.q, points: X.points, why: X.why, topics: [X.topic], depth: 4, back: L.title }; if (X.again && L.steps[i - X.again]) c.fig = PM.figureIn(L.steps[i - X.again]); return c; }
    if (kind === 's') {
      const S = PM.skill[key]; if (!S) return null; const g = problem(S, seed, how), few = g.options && (g.shown || /\b(which of (these|the)|which (one|statement|sentence|graph|curve|picture|line|table)|these)\b/i.test(g.q));
      return Object.assign({ t: 'q', id, kind: g.options ? 'mc' : 'maths', depth: S.depth, topics: [S.topic], from: S.name }, g.options ? mix(g, r) : g, { prompt: g.q, why: g.why || '' }, g.fig ? { fig: g.fig } : null, g.idea ? { idea: true } : null, few ? { shown: true } : null);
    }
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
  /* The main points of any topic of a field. Lessons have points of their own. */
  const POINTS = {
    any: ['What it is, in one sentence that a student could follow', 'How it works, or why it happens', 'One example with a name or a number in it', 'Where it stops being true, or what people often get wrong'],
    maths: ['What it is, in plain words', 'Why it works, and not only how to do it', 'One example with numbers', 'What it is good for, or the mistake that it invites'],
    past: ['What happened, and roughly when and where', 'Why it happened', 'What it changed, and for whom', 'What historians still argue about, or what the sources cannot tell'],
    geo: ['What it is, and where on Earth', 'How it works, or how it came about', 'One example with a name in it', 'What it means for the people who live there'],
    civics: ['What it is, and who decides', 'How it works', 'One example: a case, a country or a number', 'What people disagree about'],
    faith: ['Where and when it began, and who follows it or told it', 'What it teaches or tells', 'One text, story or custom, so that somebody else could recognize it', 'What its followers, or those who study it, see differently'],
    ideas: ['What the idea says', 'The best reason for it', 'One example, or one person who stood for it', 'The strongest objection'],
    mind: ['What it says', 'What it rests on: a study or an observation', 'One example from daily life', 'Where it fails, or what is still disputed'],
    arts: ['What it is, and when and where', 'One work that you have read, seen or heard, so that somebody else could recognize it', 'How it gets its effect, or what it was made for', 'What people still argue about'],
    lands: ['Where the region lies, and what surrounds it', 'Its large features: mountains, rivers, deserts, climates', 'Three of its countries or states, each with one thing that sets it apart', 'One quarrel or one bond between neighbors, and where it comes from'],
    waters: ['Three examples from different continents, and where each of them lies', 'How such things come about', 'Why people settled, traded or fought there', 'One that is changing today, and why']
  };
  PM.pointsFor = T => POINTS[PM.placeSets.some(s => s.topic === T.id) ? /rivers|relief|seas/.test(T.id) ? 'waters' : 'lands' : T.cluster === 'ideas/Religion and myth' ? 'faith' : T.cluster === 'mind/Language' || /^(harmony|projections|latlong|archaeology)$/.test(T.id) ? 'any' : /^(world|us)$/.test(T.subject) ? 'past' : POINTS[T.subject] ? T.subject : 'any'];
  const mix = (g, r) => { const all = r.shuffle(g.options); return { options: all, right: all.indexOf(g.options[0]) }; };

  /* ---------- recall: what is due, most fragile first, subjects mixed ---------- */
  const subjectOf = id => { const m = st().items[id], t = m && m.p[0] || (id[0] === 'q' && PM.question[id.slice(2)] || {}).topic, T = PM.topic[t]; return T ? T.subject : 'x'; };
  PM.has = id => { const k = id.slice(2); switch (id[0]) { case 'q': return !!PM.question[k]; case 's': return !!PM.skill[k]; case 'u': return !!st().cards[k]; case 'x': return !!PM.findTopic(k); case 'e': return !!PM.closing(k); case 'w': return !!PM.clue[k]; case 'p': return !!PM.place[k.slice(0, k.lastIndexOf(':'))]; case 'c': { const L = PM.lesson[k.slice(0, k.lastIndexOf('.'))], c = L && L.cards[+k.slice(k.lastIndexOf('.') + 1)]; return !!c && !c.gone /* taken out of use */; } } return false; };
  /* Explanations have a place of their own in the evening. A math problem waits until its page has been studied, or as long as you are thought to know it. */
  PM.due = day => Object.keys(st().items).filter(id => st().items[id].due <= day && !/^[xe]/.test(id) && !(id[0] === 's' && !skillKnown(id.slice(2))) && !flagged(id) && PM.has(id) && (id[0] === 'u' || !off(subjectOf(id))));
  /* How long things really take you: the middle of the last twelve times, held against the minutes that were planned. It counts from the third time on, and only within limits, because a phone can also lie on the table. */
  PM.pace = kind => { const l = ((PM.store.kv.pace || {})[kind] || []).filter(x => x > 0); if (l.length < 3) return 1; const a = l.slice(-12).sort((x, y) => x - y); return Math.min(1.8, Math.max(0.6, a[a.length >> 1])); };
  PM.took = (kind, minutes, planned) => { if (!(planned > 0.3) || !(minutes > 0)) return; const all = PM.store.kv.pace || {}; PM.store.setKv('pace', Object.assign({}, all, { [kind]: (all[kind] || []).concat(+(minutes / planned).toFixed(2)).slice(-12) })); };
  const whole = (kind, plain) => Math.max(1, Math.round(plain * PM.pace(kind)));
  /* Minutes one card takes, with the explanation after it. */
  const COST = { p: 0.3, s: 1.3, x: 3, e: 3, w: 0.8 }, plainCost = id => COST[id[0]] || 0.45; PM.cost = id => plainCost(id) * PM.pace('recall');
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
  const most = minutes => minutes < 40 ? 17 : 23; PM.recallRoom = (minutes, day) => Math.min(most(minutes), minutes * (0.3 + 0.15 * Math.min(1, PM.due(day).reduce((a, id) => a + PM.cost(id), 0) / 80)));
  /* Never two in a row from the same subject if it can be helped. */
  PM.interleave = pool => { const by = {}, out = []; pool.forEach(id => { const s = subjectOf(id); (by[s] = by[s] || []).push(id); }); let last = ''; while (out.length < pool.length) { const k = Object.keys(by).filter(s => by[s].length).sort((a, b) => (a === last) - (b === last) || by[b].length - by[a].length)[0]; out.push(by[k].shift()); last = k; } return out; };
  /* How well you say you know a region, from 0 to 2, or null while too little of it has been scanned. Invented topics that were claimed take something off. */
  PM.claimed = region => { const s = st(), l = PM.clusters[region].topics.filter(t => t in s.scan), n = PM.clusters[region].topics.length; return l.length < n * 0.6 ? null : l.reduce((a, t) => a + s.scan[t], 0) / l.length * (0.6 + 0.4 * PM.claimTrust(s)); };
  /* Questions never asked, starting with topics you say you know. In a field where you are strong they begin with the hard ones, because the easy ones would show nothing new. */
  const depthFor = q => { const s = st(), T = s.topics[q.topic], c = s.scan[q.topic], met = T ? Object.keys(T.items).filter(k => k[0] === 'q' && s.items[k] && s.items[k].n) : []; if (met.length) { const top = Math.max(...met.map(k => s.items[k].d)); return Math.min(5, Math.max(2, T.right > T.wrong ? top + 1 : top - 1)); } return c === 2 ? (PM.claimed(PM.topic[q.topic].cluster) || 0) >= 1.3 ? 4 : 3.4 : c === 1.5 ? 3 : c == null ? 3 : 2.5; };
  PM.unproven = (max, r, subject, not) => {
    const s = st(), kept = PM.keptBack(), open = PM.questions.filter(q => !s.items['q:' + q.id] && !kept.has(q.id) && !(not && not.includes('q:' + q.id)) && !flagged('q:' + q.id) && !PM.tooSoon(s, q.id) && (subject ? PM.topic[q.topic].subject === subject : !off(PM.topic[q.topic].subject)));
    const want = q => (PM.isNew(q.id) ? -4 : 0) /* a new case, once its topic has been explained */ + 4 - 2 * (s.scan[q.topic] || 0) + (s.topics[q.topic] ? 1 : 0) + Math.abs(q.depth - depthFor(q)) * 0.4 + r.next();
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
  /* st: the state of another day, for the map as it was. every: also what is no longer kept, because the test was left out or has been taken a second time. The levels are worked out with that, so that nothing on the map moves when questions are set free.
     Those are kept that are about as hard as what the first test will ask on average, or the comparison would show a change where there is none. That comes from the scan alone, so it stays the same afterward. */
  const back = new WeakMap();
  PM.keptBack = (state, every) => {
    const s = state || st(), had = id => ((s.assessed[id] || {}).all || []).map(x => x[0]), none = a => a.id === 'maths' || (!every && ((!had(a.id).length && !!s.settings['skip.' + a.id]) /* it was left out, so its questions join the recall */ || had(a.id).some((d, i, l) => d - l[0] >= LATER)));
    const key = [s.answers, Object.keys(s.scan).length, PM.questions.length, Object.keys(s.flags).length, ...PM.assessments.map(a => had(a.id).length + (none(a) ? '-' : ''))].join(), mine = back.get(s) || {}, slot = every ? 'all' : 'now', old = mine[slot]; if (old && old.key === key) return old.set; const set = new Set();
    for (const A of PM.assessments) {
      if (none(A)) continue;
      for (const [k, share] of Object.entries(quota(A))) if (k !== 'places') {
        const c = PM.clusters[k], said = c.topics.filter(t => t in s.scan), hard = 2.6 + (said.length ? said.reduce((a, t) => a + s.scan[t], 0) / said.length / 2 : 0.5) /* measured with made-up people, some who know a lot and some who know half */, h = q => PM.hash('a year on ' + q) / 2 ** 32 + Math.abs(PM.question[q].depth - hard) * 2 + (TWIN.has(q) ? 99 : 0), topics = c.topics.map(t => PM.byTopic[t].filter(q => OWN.has(q) && !PM.isNew(q)).sort((a, b) => h(a) - h(b))).filter(l => l.length > 1).sort((a, b) => b.length - a.length || h(a[0]) - h(b[0])); let left = share;
        for (let round = 1; left && round < 4; round++) for (const l of topics) { const open = l.filter(q => !s.items['q:' + q] && !set.has(q) && !s.flags['q:' + q]); if (left && open.length && !TWIN.has(open[0]) && l.filter(q => set.has(q)).length < round && round < l.length) { set.add(open[0]); left--; } }
      }
    }
    mine[slot] = { key, set }; back.set(s, mine); return set;
  };

  /* ---------- programs ---------- */
  const skillKnown = id => { const k = st().skills[id]; return !!k && (k.passed || (k.p != null && k.p >= 0.8)); };
  PM.skillReady = id => PM.skill[id].needs.every(skillKnown);
  PM.entry = ref => {
    const kind = ref[0], id = ref.slice(2), s = st(), day = today();
    if (kind === 'L') { const L = PM.lesson[id], x = s.lessons[id]; return { ref, title: L.title, minutes: whole('lesson', L.minutes), subject: L.subject, status: x && x.done ? x.by === 'test' ? 'known' : 'done' : x && x.at ? 'started' : L.topics.every(t => PM.level(PM.height(s, t, day)) >= 4) ? 'known' : 'todo' }; }
    if (kind === 'D') { const P = PM.placeSet[id], x = s.lessons['D:' + id], got = P.places.filter(k => { const m = s.items['p:' + k + ':find']; return m && m.n && m.ok; }).length; return { ref, title: P.name, minutes: whole('drill', P.places.length * (PM.place[P.places[0]].capital ? 0.8 : 0.4)), subject: 'geo', status: x && x.done ? 'done' : PM.half('drill.' + id) ? 'started' : 'todo', note: `${got} of ${P.places.length} placed` }; }
    const S = PM.skill[id], k = s.skills[id]; return { ref, title: S.name, minutes: whole('skill', 14), subject: 'maths', status: k && k.passed ? 'done' : skillKnown(id) ? k.right ? 'known' : 'likely' : PM.half('skill.' + id) ? 'started' : !PM.skillReady(id) ? 'later' : 'todo', tried: k && k.tried, miss: k && k.fails || 0, note: k && k.passed ? PM.skillSolid(k) ? 'Solid' : k.days >= 3 ? 'Missed last time' : `Right on ${Math.min(3, k.days)} of 3 days` : k && k.back ? 'Back again' : '' };
  };
  /* A math page that did not work out rests for a few days, and longer each time, so that the others go on meanwhile. */
  PM.resting = e => e.tried ? [3, 7, 14, 30][Math.min(4, Math.max(1, e.miss || 1)) - 1] : 0; PM.backIn = miss => ['a few days', 'a week', 'two weeks', 'a month'][Math.min(4, Math.max(1, miss || 1)) - 1]; const rests = (e, day) => !!e.tried && day - e.tried < PM.resting(e);
  /* What is left to do in a subject, in order. What rests comes last. */
  PM.aheadIn = (subject, on) => {
    const all = (PM.programs[subject] || []).flatMap(u => u.items).map(PM.entry), day = on || today(), rest = e => rests(e, day);
    const fresh = all.filter(e => e.status === 'todo'), turns = list => {
      const side = new Set((PM.programs[subject] || []).filter(u => u.beside).flatMap(u => u.items)); if (!side.size) return list; const passed = PM.skills.filter(S => (st().skills[S.id] || {}).passed).map(S => side.has('S:' + S.id));
      let two = passed.filter(x => x).length, one = passed.length - two; const a = list.filter(e => !side.has(e.ref)), b = list.filter(e => side.has(e.ref)), out = []; while (a.length || b.length) { if (b.length && (!a.length || two < Math.floor((one + 1) / 2))) { out.push(b.shift()); two++; } else { out.push(a.shift()); one++; } } return out;
    };
    return all.filter(e => e.status === 'started').concat(turns(fresh.filter(e => !rest(e))), fresh.filter(rest));
  };
  PM.nextIn = subject => PM.aheadIn(subject)[0] || null;
  /* Beyond the lessons: what is new to you, or was answered wrongly, comes first, then what stands lowest, and only between equals the order of the field decides. A topic whose lesson is still to come waits for it, and one that was studied in the last two weeks is passed over. */
  /* The topics that a lesson really teaches: those that one of its questions is about. The others it only touches on. */
  const taught = {}; PM.teaches = ref => { if (ref[0] !== 'L') return PM.topicsOf(ref); const id = ref.slice(2), L = PM.lesson[id]; return taught[id] || (taught[id] = [...new Set(L.steps.filter(s => /^(ask|type|solve|explain|order|estimate)$/.test(s.t)).flatMap(s => s.topics || [s.topic || L.topics[0]]))]); };
  PM.topicsOf = ref => ref[0] === 'L' ? PM.lesson[ref.slice(2)].topics : [ref[0] === 'S' ? PM.skill[ref.slice(2)].topic : PM.placeSet[ref.slice(2)].topic];
  PM.nextTopic = subject => {
    const s = st(), day = today(), ahead = (PM.programs[subject] || []).flatMap(u => u.items).filter(ref => !/^(done|known|likely)$/.test(PM.entry(ref).status)), soon = new Set(ahead.flatMap(PM.teaches)), list = Object.values(PM.clusters).filter(c => c.subject === subject).flatMap(c => c.topics).filter(t => !soon.has(t));
    /* A topic that you have studied has had its turn, whatever its level. It comes again when all the others have had theirs, the one that is longest ago first. */
    const studied = {}, on = (t, d) => { studied[t] = Math.max(studied[t] || 0, d); }; for (const n of s.notes) on(n.topic, PM.dayNumber(n.t)); for (const c of Object.values(s.cards)) on(c.topic, c.day);
    const low = list.filter(t => !(day - studied[t] < 14)).map((t, i) => { const T = s.topics[t], l = PM.level(PM.height(s, t, day)), missed = !!T && T.wrong > T.right; return [studied[t] ? 1000 + studied[t] : l >= 3 ? 10 + l : s.scan[t] <= 1 || missed ? l : 5 + l, i, t]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]); return low.length ? PM.topic[low[0][2]] : null;
  };
  /* What to look for when you study a topic from a book: its questions that you have not got right yet, without their answers. When none is left, the main points of a good explanation. */
  PM.readFor = id => { const l = unread(id), T = PM.findTopic(id); return l.length || !T ? l : PM.pointsFor(T); };
  const unread = id => (PM.byTopic[id] || []).filter(q => !PM.keptBack().has(q) && !PM.tooSoon(st(), q)).map(q => PM.question[q]).filter(q => !/\b(of these|which (statement|one is|best|comes closest))\b/i.test(q.q) && !(st().items['q:' + q.id] || {}).ok && !flagged('q:' + q.id)).map(q => q.q);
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
    { id: 'maths', name: 'Math', subjects: ['maths'], size: 52, minutes: 55, note: 'It works its way up and down between fractions and calculus until it finds the steps where things break. Now and then it asks what an idea means, and not how to calculate it.' },
    { id: 'geo', name: 'Geography', subjects: ['geo'], size: 30, places: 14, start: 2, minutes: 15, note: 'Finding places on a blank map, and how the land, the climate and the people on it work.' },
    { id: 'world', name: 'World history', subjects: ['world'], size: 24, start: 2, minutes: 14, note: 'From the first farmers to the years after the Cold War.' },
    { id: 'us', name: 'American history', subjects: ['us'], size: 20, start: 3, minutes: 12, note: 'From before Columbus to the present. It starts above the level of a textbook.' },
    { id: 'civics', name: 'Government and economics', subjects: ['civics'], size: 18, start: 2, minutes: 11, note: 'How governments, elections, courts, markets and money work.' },
    { id: 'science', name: 'Science', subjects: ['physics', 'chem', 'earth', 'life'], size: 28, start: 3, minutes: 16, note: 'Physics, chemistry, the Earth and space, and living things. It starts hard and goes past high school.' },
    { id: 'culture', name: 'Ideas, arts, mind and technology', subjects: ['ideas', 'arts', 'mind', 'tech'], size: 28, start: 2, minutes: 16, note: 'Philosophy and religion, the arts, mind and society, and technology.' }
  ];
  PM.assessment = Object.fromEntries(PM.assessments.map(a => [a.id, a]));

  /* Only the math test comes in parts of its own. The questions of the other six are the new ones in your recall, about ten on an evening, until each region has had its share.
     Every first answer in a region is in the state, with its time (probe), so the place in a test never has to be kept. It is worked out from the answers since the test began. */
  PM.regions = A => Object.values(PM.clusters).filter(c => A.subjects.includes(c.subject)).map(c => c.id).concat(A.places ? ['places'] : []);
  const quotas = {}, YEAR = 365 * 864e5, nameOf = k => k === 'places' ? 'Finding places' : PM.clusters[k].name, fieldOf = k => k === 'places' ? 'geo' : PM.clusters[k].subject;
  /* how many questions each region gets: the same number for all, and one more for those that have the most to ask */
  const quota = A => quotas[A.id] || (quotas[A.id] = (() => { const many = c => c.topics.reduce((n, t) => n + PM.byTopic[t].filter(q => OWN.has(q)).length, 0), l = Object.values(PM.clusters).filter(c => A.subjects.includes(c.subject)).sort((a, b) => many(b) - many(a) || (a.id < b.id ? -1 : 1)), n = A.size - (A.places || 0); return Object.assign(Object.fromEntries(l.map((c, i) => [c.id, Math.floor(n / l.length) + (i < n % l.length ? 1 : 0)])), A.places ? { places: A.places } : {}); })());
  /* a field that you have switched off is not tested, unless the test has no other */
  const fields = A => { const all = PM.regions(A), on = all.filter(k => !off(fieldOf(k))); return on.length ? on : all; };
  /* The answers of the test that is running, or of the one before it. A test begins again a year after its last result, or when you want it (the setting again.<test>), and only what was answered since then counts. */
  const since = A => { const a = st().assessed[A.id], again = PM.store.setting('again.' + A.id, 0); return !a ? 0 : again > a.t ? again : a.t + YEAR; };
  const rowsOf = (A, k, before) => { const a = st().assessed[A.id], all = st().probe[k] || [], from = before ? 0 : since(A); return before ? a ? all.filter(x => x[2] >= a.since && x[2] <= a.t) : [] : all.filter(x => x[2] >= from); };
  PM.open = A => since(A) <= PM.now(); PM.sizeOf = A => A.id === 'maths' ? A.size : fields(A).reduce((n, k) => n + quota(A)[k], 0); PM.asked = A => fields(A).reduce((n, k) => n + Math.min(quota(A)[k], rowsOf(A, k).length), 0);
  PM.probing = () => PM.assessments.filter(A => A.id !== 'maths' && !PM.store.setting('skip.' + A.id, 0) && !A.subjects.every(off) && PM.open(A));
  /* how hard the next question of a region should be: harder after a right answer, easier after a miss. Where you say that you know a lot, it begins with the hard ones */
  const startAt = (A, k) => { const c = k === 'places' ? null : PM.claimed(k); return c == null ? A.start : Math.min(4, Math.max(2, Math.round(1.5 + c * 1.3))); }, pointer = (A, k) => rowsOf(A, k).reduce((p, [ok]) => Math.min(5, Math.max(1, p + (ok ? 1 : -1))), startAt(A, k));
  /* The next n questions of the tests that are running, or of one of them (only): from the test that is furthest behind, and in it from the region that is. */
  PM.sample = (n, r, not, only) => {
    const s = st(), out = [], taken = new Set(not || []), kept = PM.keptBack(), more = {}, list = only ? [only] : PM.probing(), free = q => !taken.has(q) && !flagged(q) && !(q[0] === 'q' && PM.tooSoon(s, q.slice(2))), met = q => (s.items[q] || {}).n > 0, last = q => (s.items[q] || {}).last || 0, had = (A, k) => rowsOf(A, k).length + (more[k] || 0), seen = new Set(Object.keys(s.items).filter(q => q[0] === 'q' && met(q)).map(q => (PM.question[q.slice(2)] || {}).topic));
    const pick = (A, k) => {
      /* the test a year on takes the questions that were kept back for it. Later ones may have to repeat some that were asked long ago */
      const late = PM.yearOn(A.id), old = !!s.assessed[A.id], again = l => old ? l.filter(q => met(q) && today() - last(q) >= 30).sort((a, b) => last(a) - last(b)).slice(0, 3) : [];
      if (k === 'places') { const sets = PM.placeSets.filter(x => !x.id.startsWith('us-')).map(x => x.places.filter(p => PM.place[p]).map(p => `p:${p}:find`)), by = sets.map(l => [l.filter(q => met(q) || taken.has(q)).length + r.next(), l]).sort((a, b) => a[0] - b[0]); for (const [, l] of by) { const open = l.filter(q => free(q) && !met(q)); if (open.length) return r.pick(open); } const l = again(sets.flat().filter(free)); return l.length ? r.pick(l) : null; }
      const every = PM.clusters[k].topics.flatMap(t => PM.byTopic[t]).filter(q => free('q:' + q)), fresh = every.filter(q => !met('q:' + q)), mine = fresh.filter(q => late === kept.has(q)), rest = mine.length ? mine : late ? fresh : [], open = rest.length ? rest : again(every.filter(q => !kept.has(q)).map(q => 'q:' + q)).map(q => q.slice(2)), want = pointer(A, k); if (!open.length) return null;
      return 'q:' + open.map(q => PM.question[q]).map(q => [Math.abs(q.depth - want) + (seen.has(q.topic) ? 1.5 : 0) + r.next() * 0.4, q]).sort((a, b) => a[0] - b[0])[0][1].id;
    };
    while (out.length < n) {
      const behind = A => fields(A).reduce((a, k) => a + Math.min(quota(A)[k], had(A, k)), 0) / PM.sizeOf(A); let got = null;
      for (const [, A] of list.map(A => [behind(A), A]).sort((a, b) => a[0] - b[0])) {
        for (const [, k] of fields(A).filter(k => had(A, k) < quota(A)[k]).map(k => [had(A, k) / quota(A)[k] + r.next() * 0.1, k]).sort((a, b) => a[0] - b[0])) { const q = pick(A, k); if (q) { got = q; more[k] = (more[k] || 0) + 1; taken.add(q); if (q[0] === 'q') seen.add(PM.question[q.slice(2)].topic); break; } }
        if (got) break;
      }
      if (!got) break; out.push(got);
    }
    return out;
  };
  /* A test is over when every region has had its share, or has nothing more to ask. Its result is then written down once. */
  PM.settle = only => { const over = []; for (const A of only ? [only] : PM.probing()) { const from = since(A), rows = PM.regions(A).flatMap(k => rowsOf(A, k)); if (!PM.asked(A) || PM.sample(1, PM.rng(1), [], A).length) continue; log('adone', { a: A.id, right: rows.filter(x => x[0]).length, of: rows.length, since: from }); over.push(A.id); } return over; };
  /* How much of what a region asks you could show, from 0 to 1. A hard question counts for more than an easy one, and everything right is 1. rows: [right, how hard, when]. */
  PM.gauge = (k, rows) => {
    if (!rows.length) return null; const good = rows.filter(x => x[0]).length; if (good === rows.length || !good || !PM.clusters[k]) return good / rows.length;
    const open = PM.clusters[k].topics.flatMap(t => PM.byTopic[t]).map(q => PM.question[q].depth), A = PM.assessments.find(a => a.subjects.includes(PM.clusters[k].subject)); let want = A.start || 2, best = 0, n = 0;      // what somebody would get who has everything right
    while (n < rows.length && open.length) { const i = open.reduce((a, d, j) => Math.abs(d - want) < Math.abs(open[a] - want) ? j : a, 0); best += open.splice(i, 1)[0]; want = Math.min(5, want + 1); n++; }
    best = Math.max(best, rows.reduce((a, x) => a + x[1], 0) * n / rows.length);      // and never less than what was really asked
    /* A hard question that was missed says less against you than an easy one, but it never counts for more than the hardest that you had right. */
    const most = Math.max(...rows.filter(x => x[0]).map(x => x[1]));
    return Math.min(0.99, rows.reduce((a, [ok, d]) => a + (ok ? d : Math.min(most, Math.max(0, d - 1.6))), 0) / rows.length / (best / n));
  };
  /* The weakest regions so far, as a guess: from the last ten first answers in each, if there are at least two. With few answers a region is pulled toward the middle, because two misses can be bad luck. */
  PM.weakest = () => { const s = st(), all = PM.assessments.filter(A => A.id !== 'maths').flatMap(A => fields(A).map(k => [k, (s.probe[k] || []).slice(-10)])).filter(([, l]) => l.length > 1).map(([k, l]) => ({ region: k, name: nameOf(k), right: l.filter(x => x[0]).length, of: l.length, at: (PM.gauge(k, l) * l.length + 1) / (l.length + 2) })); return { n: all.reduce((a, x) => a + x.of, 0), list: all.filter(x => x.at < 0.5).sort((a, b) => a.at - b.at).slice(0, 3) }; };
  /* What a test found, row by row, worked out from the record, so that it can be shown at any time. */
  PM.assessReport = id => { const A = PM.assessment[id]; return PM.regions(A).map(k => [k, rowsOf(A, k, true)]).filter(([, l]) => l.length).map(([k, l]) => ({ region: k, name: nameOf(k), known: l.filter(x => x[0]).length, luck: l.filter(x => x[3]).length, of: l.length, value: PM.gauge(k, l) })); };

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
  /* A fourth entry in a try marks a question about one of the ideas (PM.IDEAS). It says something about that skill only: one can carry out the rules of calculus without knowing what a derivative means, and that is just what these questions are to find. */
  PM.IDEAS = ['graphs', 'symbols', 'fneval', 'inverse', 'compose', 'rates'].filter(id => PM.skill[id]);
  PM.mathsBelief = every => {
    const tries = every.filter(t => !t[3]);
    family(); const q = {}, grid = []; let total = 0;
    for (let th = 0; th <= 15; th += 0.5) { let w = Math.exp(-0.5 * Math.pow((th - 7) / 3.6, 2)); for (const [id, ok, g] of tries) { const k = squash((th - PM.skill[id].level) / 1.4), good = k * (1 - SLIP) + (1 - k) * g; w *= ok ? good : 1 - good; } grid.push([th, w]); total += w; }
    for (const s of PM.skills) q[s.id] = Math.min(0.9, Math.max(0.06, grid.reduce((a, [th, w]) => a + w / total * squash((th - s.level) / 1.4), 0)));
    for (const [id, ok, g] of tries) {
      const a = q[id], now = ok ? a * (1 - SLIP) / (a * (1 - SLIP) + (1 - a) * g) : a * SLIP / (a * SLIP + (1 - a) * (1 - g)); q[id] = now;
      if (ok) for (const [n, d] of Object.entries(kin[id])) q[n] = 1 - (1 - q[n]) * (1 - now * 0.88 * Math.pow(0.97, d - 1));
      else for (const [n, d] of Object.entries(above[id])) q[n] *= 1 - (1 - now) * 0.85 * Math.pow(0.94, d - 1);
      for (const k in q) q[k] = Math.min(0.985, Math.max(0.015, q[k]));
    }
    for (const id of here(PM.IDEAS)) { const l = every.filter(t => t[3] && t[0] === id), ok = l.filter(t => t[1]).length; if (l.length) q[id] = ok === l.length ? Math.max(q[id], 0.93) : ok > 1 ? Math.max(q[id], 0.85) : ok ? l.length > 2 ? 0.3 : 0.5 : Math.min(q[id], l.length > 1 ? 0.08 : 0.3); }
    /* What was itself asked and missed, and never right, is not made up for by right answers elsewhere. After one miss it stays open, and after two it is missing. What was right twice without a miss is there. */
    for (const s of PM.skills) { const l = tries.filter(t => t[0] === s.id), ok = l.filter(t => t[1]).length; if (l.length && !ok) q[s.id] = Math.min(q[s.id], l.length > 1 ? 0.3 : 0.79); else if (ok > 1 && ok === l.length) q[s.id] = Math.max(q[s.id], 0.85); }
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
  /* When nothing seems open any more: whoever is weak in one thing is not weak in everything that rests on it. So what was only thought to be missing gets one question in each strand, the easiest one there, before it is written off. */
  PM.mathsDoubt = (p, tries) => {
    const seen = id => tries.some(t => t[0] === id && !t[3]), strands = [...new Set(PM.skills.map(s => s.strand))], open = strands.map(k => PM.skills.filter(s => s.strand === k)).filter(l => !l.some(s => seen(s.id) && p[s.id] <= 0.08 && !tries.some(t => t[0] === s.id && t[1]))).map(l => l.filter(s => p[s.id] <= 0.08 && !seen(s.id)).sort((a, b) => a.level - b.level)[0]).filter(Boolean);
    return open.length ? open.sort((a, b) => a.level - b.level)[0].id : null;
  };
  /* The first skill in the program that is missing while everything beneath it is there: where lessons will start. */
  PM.firstGap = p => { const id = PM.programs.maths.flatMap(u => u.items.map(x => x.slice(2))).find(x => p[x] < 0.8 && PM.skill[x].needs.every(n => p[n] >= 0.8)); return id || null; };
  /* The next question, or null at the end: [skill, 1 if it asks for the idea]. Three easy ones first. Then up and down through the skills, and at every seventh place one of the ideas, asked directly, unless everything points to its being missing anyway. A miss there brings a second question, and one right answer out of two a third. The last few are kept for asking the first weak link again, so that one careless slip does not decide where the lessons start. */
  const EASY = ['percent', 'fracadd', 'lin1'], here = l => l.filter(id => PM.skill[id]);
  PM.mathsNext = (p, tries, asked, missed, r) => {
    const size = PM.assessment.maths.size, of = id => tries.filter(t => t[3] && t[0] === id), n = tries.length, second = here(PM.IDEAS).find(id => of(id).length < 3 && of(id).filter(t => !t[1]).length === 1 && of(id).filter(t => t[1]).length < 2); if (n >= size) return null; if (second) return [second, 1];
    if (here(EASY)[n]) return [here(EASY)[n], 0];
    const done = PM.IDEAS.filter(id => of(id).length).length, ideas = here(PM.IDEAS).filter(id => p[id] >= 0.3 && !of(id).length); if (ideas.length && n >= 8 + 6 * done) return [ideas[0], 1];
    const id = n < size - 6 - ideas.length ? PM.mathsPick(p, asked, missed, r) || PM.mathsDoubt(p, tries) : null; if (id) return [id, 0]; if (ideas.length) return [ideas[0], 1];
    const gap = PM.firstGap(p), mine = tries.filter(t => t[0] === gap); if (gap && mine.length < 3 && mine.filter(t => !t[1]).length < 2) return [gap, PM.IDEAS.includes(gap) ? 1 : 0];
    /* missed once, although nearly everything speaks for it: once more, because it may have been a slip */
    const slip = PM.skills.filter(s => { const l = tries.filter(t => t[0] === s.id && !t[3]); return l.length === 1 && !l[0][1] && p[s.id] >= 0.5; }).sort((a, b) => p[b.id] - p[a.id])[0]; return slip ? [slip.id, 0] : null;
  };
  /* What the math test found, in the light of everything since. shown: asked and right. likely: worked out from the answers to harder questions. shaky: missed, or missing below something that was missed. */
  PM.skillName = id => { const n = PM.skill[id].name; return n.charAt(0).toLowerCase() + n.slice(1); };
  const MEANS = { graphs: 'reading a graph', symbols: 'turning a sentence into an equation', fneval: 'what a function is', inverse: 'running a function backward', compose: 'functions inside functions', rates: 'what a derivative means' }, and = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || '';
  PM.mathsReport = () => {
    const a = st().assessed.maths; if (!a) return null; family(); const s = st(), of = id => s.skills[id] || {}, order = PM.programs.maths.flatMap(u => u.items.map(x => PM.skill[x.slice(2)])), by = f => order.filter(f).map(S => S.id), p = Object.fromEntries(PM.skills.map(S => [S.id, skillKnown(S.id) ? 0.9 : Math.min(0.7, of(S.id).p || 0)]));
    const shown = by(S => skillKnown(S.id) && of(S.id).right), likely = by(S => skillKnown(S.id) && !of(S.id).right), shaky = by(S => !skillKnown(S.id));
    /* Why calculus was hard is told from what was there on the day of the test, and not from what has been learned since. */
    const then = a.skills || {}, weak = by(S => S.id in then && then[S.id] < 0.8), strand = id => PM.skill[id].strand, calc = order.filter(S => S.strand === 'Calculus'), reach = id => calc.filter(S => id in kin[S.id]).length, low = weak.filter(id => strand(id) !== 'Calculus' && reach(id)).sort((x, y) => reach(y) - reach(x)), high = weak.filter(id => strand(id) === 'Calculus'), under = weak.filter(id => /^(Numbers|Algebra|Functions|Shape and angle)$/.test(strand(id))), missed = PM.IDEAS.filter(id => (a.ideas || {})[id] != null && a.ideas[id] < 1 && then[id] < 0.8), name = id => `**${PM.skillName(id)}**`, why = [];
    const now = a.day === today(), are = one => one ? now ? 'is' : 'was' : now ? 'are' : 'were', deep = low.filter(id => reach(id) * 2 > calc.length), some = deep.length ? deep : low, one = some.length === 1, alone = high.filter(id => !low.some(l => l in kin[id])); if (some.length) why.push(`${some === deep ? 'Calculus leans again and again on' : 'Some parts of calculus rest on'} ${and(some.slice(0, 3).map(name))}, and ${one ? 'that' : 'these'} ${are(one)} shaky. So ${some === deep ? 'most problems' : `a problem that needs ${one ? 'it' : 'them'}`} asked two things of you at once: a new idea, and an old skill that was not quite there.`);
    if (some.length && alone.length * 2 > high.length) why.push(`Most of what is missing begins in calculus itself, with ${name(alone[0])}.`);
    if (missed.length) why.push(`Asked directly, you did not have ${and(missed.map(id => `**${MEANS[id]}**`))}. One can learn the rules without that, and even pass, but then nothing explains anything else, and everything has to be remembered.`);
    if (!low.length && !missed.length && high.length) why.push(under.length ? `What calculus leans on held. ${(x => x.charAt(0).toUpperCase() + x.slice(1))(and(under.length > 3 ? under.slice(0, 2).map(id => PM.skillName(id)).concat(`${under.length - 2} other things`) : under.map(id => PM.skillName(id))))} ${are(under.length === 1)} shaky, but calculus hardly needs ${under.length === 1 ? 'it' : 'them'}. What is missing there begins in calculus itself, with ${name(high[0])}. So it was probably the new ideas that went by too fast.` : `Everything below calculus held. What is missing begins in calculus itself, with ${name(high[0])}. So it was probably the new ideas that went by too fast, and not your algebra.`);
    if (!why.length) why.push(high.length + low.length ? 'Nothing that calculus rests on was missing.' : 'Nothing in this test explains it. What calculus rests on is there, and so is calculus.');
    const first = PM.firstGap(p), next = first ? shaky.filter(id => id !== first).slice(0, 3) : []; return { day: a.day, of: a.of, shown, likely, shaky, why, first, next };
  };

  /* ---------- parts ---------- */
  const log = (k, d) => { const e = PM.store.log(k, d); if (k === 'ans') PM.answered = e.i; return e; };      // the last answer, so that it can be taken back
  /* b: you had the answer before you saw any choices. A question that makes no sense without its choices shows them at once, so it cannot tell. got: how many of the main points an explanation had, and of how many. */
  const before = (card, res) => card.t !== 'q' ? undefined : /^(mc|map)$/.test(card.kind) ? (card.shown || !(res.c > 0) ? 0 : 1) : 1;
  const enter = (card, res, mode) => log('ans', { q: card.id, p: card.topics, d: card.depth, ok: res.ok ? 1 : 0, c: res.c, m: mode, ms: res.ms, b: before(card, res), got: res.got }), answer = (card, res, mode) => { enter(card, res, mode); if (card.id[0] === 's') PM.usedUp(card); };
  const P = PM.part = {};

  P.recall = {
    /* An evening has two rounds, one before the new thing and one after it. What is missed in the first one comes again in the second, where it helps memory more. later: this is the first round. first: what the first round asked. probe: which of the questions belong to a test.
       When the last question of a test has been answered here, what it found is shown at the end (over). */
    make: (items, name) => ({ kind: 'recall', name: name || 'Recall', items, i: 0, seed: PM.newSeed(), again: [] }),
    size: p => p.items.length + p.again.length + (p.over || []).length, at: p => p.i + (p.told || 0), plain: p => p.items.concat(p.again).slice(p.i).reduce((a, id) => a + plainCost(id), 0), minutes: p => whole('recall', P.recall.plain(p)),
    title: p => p.name,
    card: p => {
      if (p.first) { p.again = p.first.filter(id => { const m = st().items[id]; return m && !m.ok && m.last === today(); }).concat(p.again); delete p.first; }
      const n = p.items.length; for (; p.i < n + p.again.length; p.i++) { const id = p.i < n ? p.items[p.i] : p.again[p.i - n]; const c = PM.card(id, p.seed + p.i * 7919); if (c && !flagged(id)) { c.retry = p.i >= n; return c; } }
      if (!p.over) p.over = p.later ? [] : PM.settle(); const id = p.over[p.told || 0]; return id ? { t: 'report', id } : null;
    },
    next: (p, res, card) => {
      if (card.t === 'report') { p.told = (p.told || 0) + 1; return; }
      if (!card.retry && !(res && res.none) /* thought about, but neither written nor said */) { answer(card, res, (p.probe || {})[card.id] || !(st().items[card.id] || {}).n ? 'a' : 'r'); if (!res.ok && card.kind !== 'self' && card.t === 'q' && !p.later) p.again.push(card.id); } else if (card.retry && card.id[0] === 's') PM.usedUp(card); if (res && res.none && !card.retry) PM.store.setKv('declined', Object.assign(Object.fromEntries(Object.entries(PM.store.kv.declined || {}).filter(([, d]) => today() - d < AWHILE)), { [card.id]: today() })); p.i++;
    },
    /* what is left when its time is over simply stays due. What was missed is still asked once more */
    cut: p => { p.items = p.items.slice(0, p.i); }, asked: p => p.items.reduce((a, id) => a + plainCost(id), 0),
    /* the answer was right after all, or, if that is taken back, wrong after all */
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
      if ((card.t === 'explain' || card.t === 'order') && res && !res.none) log('ans', { p: card.topics, d: 3, ok: res.ok ? 1 : 0, m: 'l', got: res.got });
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
  const NEEDS = { skill: p => typeof p.phase === 'string' && Array.isArray(p.mixed), drill: p => Array.isArray(p.q) && p.q.every(Array.isArray), assess: p => p.id === 'maths' && Array.isArray(p.asked) && p.i >= 0 && Array.isArray(p.tries) && !!p.p };
  PM.half = key => {
    const p = PM.store.kv[key], kind = key.split('.')[0], id = key.slice(kind.length + 1), s = st(); if (!p || p.kind !== kind || !has({ skill: PM.skill, drill: PM.placeSet, assess: PM.assessment }[kind], id) || !NEEDS[kind](p)) return null;
    const end = ((kind === 'skill' ? s.skills[id] : kind === 'drill' ? s.lessons['D:' + id] : s.assessed[id]) || {}).t || 0; return (end >= p.begun && end !== p.ended) || (!p.report && PM.now() - (p.saved || p.begun) > 60 * 864e5) ? null : p;
  };
  const kept = (key, until) => { const old = PM.half(key); if (!old) return null; const p = JSON.parse(JSON.stringify(old)); for (const k of ['total', 'secs', 'plain', 'redo']) delete p[k]; /* these belong to the evening on which it was played */ p.until = until ? p.i + until : null; return p; };
  const keep = (key, p, over) => { p.saved = Math.max(PM.now(), (p.saved || 0) + 1); p.begun = Math.min(p.begun, PM.now()); if (over ? PM.store.kv[key] : true) PM.store.setKv(key, over ? undefined : p); };
  P.drill = {
    back: p => keep('drill.' + p.set, p),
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
    back: p => keep('skill.' + p.id, p),
    make: (id, until) => kept('skill.' + id, until) || { kind: 'skill', id, begun: PM.now(), seed: PM.cold(id), i: 0, until: until || null, phase: 'cold', right: 0, tried: 0, mixed: [], est: 9 },
    size: p => p.until ? Math.min(p.until, Math.max(p.est, p.i)) : Math.max(p.est, p.i + 1), at: p => p.i, title: p => PM.skill[p.id].name, plain: p => (P.skill.size(p) - p.i) * 1.4, minutes: p => whole('skill', P.skill.plain(p)),
    card: p => {
      const S = PM.skill[p.id], seed = p.seed + p.i * 104729;
      if (p.phase === 'done' || (p.until && p.i >= p.until)) return null;
      /* the last of the right answers that it takes is one about the meaning */
      if (p.phase === 'cold') return Object.assign(PM.card('s:' + p.id, seed, p.right ? 'idea' : 'plain'), { cold: true, tag: 'Try it cold' });
      if (p.phase === 'teach') return { t: 'teach', skill: p.id };
      if (p.phase === 'practice') return Object.assign(PM.card('s:' + p.id, seed, p.right > 1 ? 'idea' : 'plain'), { tag: `Practice: ${p.right} of 3` });
      if (p.phase === 'mix') { p.mixed = p.mixed.filter(x => PM.skill[x]); if (!p.mixed.length) p.phase = 'pass'; }
      if (p.phase === 'mix') return Object.assign(PM.card('s:' + p.mixed[0], seed), { tag: 'Mixed in' });
      return { t: 'verdict', skill: p.id, pass: p.phase === 'pass', cold: p.coldPass };
    },
    next: (p, res, card) => {
      const older = () => { const r = PM.rng(p.seed), pool = PM.skills.filter(s => s.id !== p.id && skillKnown(s.id)).map(s => s.id), near = PM.skill[p.id].needs.filter(skillKnown); const a = r.shuffle(pool), out = near.slice(0, 1).concat(a.filter(x => !near.slice(0, 1).includes(x)).slice(0, 2)); return r.shuffle(out.concat(p.id)); };
      if (p.phase === 'cold') { answer(card, res, 'a'); if (res.ok && res.c > 0) { p.right++; if (p.right >= 2) { p.coldPass = true; p.phase = 'pass'; } } else { p.phase = 'teach'; p.right = 0; } }
      else if (p.phase === 'teach') p.phase = 'practice';
      else if (p.phase === 'practice') { answer(card, res, 'l'); p.tried++; p.right = res.ok ? p.right + 1 : Math.max(0, p.right - 1); if (p.right >= 3) { p.mixed = older(); p.phase = p.mixed.length > 1 ? 'mix' : 'pass'; } else if (p.tried >= 9) p.phase = 'fail'; }
      else if (p.phase === 'mix') { answer(card, res, 'r'); p.mixed.shift(); if (!p.mixed.length) p.phase = 'pass'; }
      else { log('skill', { s: p.id, pass: p.phase === 'pass' ? 1 : 0 }); p.phase = 'done'; }
      p.i++; p.est = p.i + ({ cold: 2, teach: 6, practice: 3 - Math.min(3, p.right) + 5, mix: p.mixed.length + 1, pass: 1, fail: 1, done: 0 })[p.phase]; keep('skill.' + p.id, p, p.phase === 'done');
    }
  };

  /* The math test comes in parts, and its place is kept between them. The other six need no place of their own, because their questions come from the record (PM.sample). Any of them can also be taken as a whole, from the page of the program. */
  P.assess = {
    back: p => { if (p.id === 'maths') keep('assess.maths', p); },
    make: (id, until) => {
      const old = id === 'maths' && kept('assess.maths'), p = old && !(old.report && PM.yearOn(id)) ? old : { kind: 'assess', id, begun: PM.now(), i: 0, right: 0, asked: [], seed: PM.newSeed(), again: st().assessed[id] ? 1 : 0 }; if (id === 'maths' && !p.p) { p.tries = []; p.p = PM.mathsBelief([]); }
      if (!p.report && !PM.open(PM.assessment[id])) p.report = p.seen = true;      // it has been taken, and shows what it found
      p.until = until ? p.i + until : null; p.over = false; return p;
    },
    size: p => p.report ? 1 : p.id !== 'maths' ? PM.sizeOf(PM.assessment[p.id]) : p.until ? Math.min(p.until, PM.assessment.maths.size) : PM.assessment.maths.size, at: p => p.report ? 0 : p.id === 'maths' ? p.i : PM.asked(PM.assessment[p.id]), title: p => PM.assessment[p.id].name + ' assessment' + (p.again && !p.report ? PM.yearOn(p.id) ? ', a year on' : ', once more' : ''),
    plain: p => p.report ? 0.5 : Math.max(0, P.assess.size(p) - P.assess.at(p)) * PM.assessment[p.id].minutes / PM.assessment[p.id].size, minutes: p => whole('assess', P.assess.plain(p)),
    card: p => {
      if (p.over || (p.until && p.i >= p.until)) return null; const A = PM.assessment[p.id], maths = p.id === 'maths', r = PM.rng(p.seed + p.i * 6151);
      if (p.report) return { t: 'report', id: p.id, again: !!p.seen };
      /* what an update has taken away is forgotten, and what is new gets its place */
      if (maths) { const lost = id => !PM.skill[id]; if (!Array.isArray(p.cur) || lost(p.cur[0])) p.cur = null; if (p.missed && lost(p.missed)) p.missed = null; if (p.tries.some(t => lost(t[0])) || PM.skills.some(S => !(S.id in p.p))) { p.tries = p.tries.filter(t => !lost(t[0])); p.asked = p.asked.filter(id => !lost(id)); p.p = PM.mathsBelief(p.tries); } }
      if (!p.i && !p.opened) return { t: 'opening', id: p.id, again: !!p.again, anew: !!p.anew };
      if (!maths && p.cur && !PM.has(p.cur)) p.cur = null; if (!p.cur) p.cur = maths ? PM.mathsNext(p.p, p.tries, p.asked, p.missed, r) : PM.sample(1, r, [], A)[0] || null;
      if (!p.cur) { finish(p); return { t: 'report', id: p.id }; }
      const c = maths ? PM.card('s:' + p.cur[0], p.seed + p.i * 13, p.cur[1] ? 'idea' : 'plain') : PM.card(p.cur, p.seed + p.i * 13); c.assess = true; return c;
    },
    next: (p, res, card) => {
      const maths = p.id === 'maths';
      if (card.t === 'report') {
        if (res && res.again) { Object.assign(p, { report: false, opened: 0, anew: true, i: 0, right: 0, asked: [], begun: PM.now(), seed: PM.newSeed(), again: 1, cur: null, seen: false }, maths ? { tries: [], p: PM.mathsBelief([]), missed: null } : {}); delete p.ended; return; }
        p.over = true; if (maths) keep('assess.maths', p, true); return;
      }
      /* a test can be left out. Its field then goes on without one, and the test stays on the page of the program */
      if (card.t === 'opening' && p.anew) { p.opened = 1; p.anew = false; if (res && res.skip) p.over = true; else { log('set', { key: 'again.' + p.id, val: PM.now() }); p.begun = PM.now(); } return; }      // once more, because you want it
      if (card.t === 'opening') { p.opened = 1; if (res && res.skip) { p.over = true; log('set', { key: 'skip.' + p.id, val: 1 }); } else if (PM.store.setting('skip.' + p.id, 0)) log('set', { key: 'skip.' + p.id, val: 0 }); return; }
      if (PM.store.setting('skip.' + p.id, 0)) log('set', { key: 'skip.' + p.id, val: 0 });   // it was left out part way through, and is taken up again
      /* What was only picked as a guess counts as missed. What was typed and is right counts, even if you called it a guess, only for less. */
      const sure = res.c > 0, good = res.ok && (sure || card.kind !== 'mc'); answer(card, res, 'a'); if (res.ok) p.right++;
      if (maths) { const [id, idea] = p.cur; p.asked.push(id); p.tries.push([id, good ? 1 : 0, card.kind === 'mc' ? 0.25 : sure || !good ? 0.06 : 0.5, idea]); p.p = PM.mathsBelief(p.tries); if (!idea) p.missed = good ? null : id; }
      p.cur = null; p.i++; if (maths) keep('assess.maths', p);
    }
  };
  const finish = p => {
    if (p.report) return; p.report = true; if (p.id !== 'maths') return PM.settle(PM.assessment[p.id]);
    const ideas = {}; for (const id of PM.IDEAS) { const l = p.tries.filter(t => t[3] && t[0] === id); if (l.length) ideas[id] = l.every(t => t[1]) ? 1 : l.some(t => t[1]) ? 0.5 : 0; }
    p.ended = log('adone', { a: 'maths', right: p.right, of: p.i, skills: p.p, ideas, score: +(PM.skills.filter(S => p.p[S.id] >= 0.8).length / PM.skills.length).toFixed(3) }).t; keep('assess.maths', p);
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
    card: p => { const a = PM.aside[p.id]; if (p.i === 0) return { t: 'aside', id: p.id }; if (p.i === 1 && a.ask) { const all = PM.rng(PM.hash(p.id)).shuffle(a.ask.options); return { t: 'q', kind: 'mc', id: 'l:aside.' + p.id, prompt: a.ask.q, options: all, right: all.indexOf(a.ask.options[0]), why: a.ask.why, depth: 2, topics: [a.topic], shown: !!a.ask.shown }; } return null; },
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

  /* What you would not explain is left alone for a week. */
  const AWHILE = 7;
  /* What to put into your own words this evening. Mostly a topic that you have never explained: first those where you had the answers, then those of which you said that you could explain them, then any that you have met. Two times in five, an explanation that is due again, or the closing question of a lesson some months after it. When nothing is left, the one that would be due next. again: a second one that is due, as long as something remains for the evenings after this one. */
  PM.toExplain = (r, again) => {
    const s = st(), day = today(), field = id => (PM.findTopic(id[0] === 'x' ? id.slice(2) : (PM.closing(id.slice(2)) || {}).topic) || {}).subject, all = Object.keys(s.items).filter(id => /^[xe]/.test(id) && PM.has(id) && !flagged(id) && !off(field(id))), no = PM.store.kv.declined || {}, may = id => !(day - no[id] < AWHILE), due = all.filter(id => may(id) && s.items[id].due <= day).sort((a, b) => s.items[a].due - s.items[b].due), told = new Set(all.filter(id => s.items[id].n).map(id => id[0] === 'x' ? id.slice(2) : PM.closing(id.slice(2)).topic)), n = all.reduce((a, id) => a + s.items[id].n, 0);
    const open = PM.topics.filter(t => !told.has(t.id) && !off(t.subject) && !flagged('x:' + t.id) && may('x:' + t.id)).map(t => { const T = s.topics[t.id], l = PM.level(PM.height(s, t.id, day)); return [l >= 2 ? 3 : s.scan[t.id] === 2 && !(T && T.wrong > T.right) ? 2 : l === 1 && T && T.right > T.wrong ? 1 : 0, t.id]; }), top = Math.max(0, ...open.map(x => x[0])), fresh = top ? open.filter(x => x[0] === top).map(x => 'x:' + x[1]) : [];
    if (again) return fresh.length || due.length > 2 ? due.find(id => id !== again) || null : null; const soon = () => all.filter(id => may(id) && s.items[id].n && s.items[id].due > day && day - s.items[id].last >= AWHILE).sort((a, b) => s.items[a].due - s.items[b].due)[0] || null, short = n % 5 === 2 && due.find(id => s.items[id].n && !s.items[id].ok) /* one that was not enough the last time, while you still know what was missing */; return due.length && (!fresh.length || n % 5 === 2 || n % 5 === 4) ? short || due[0] : fresh.length ? r.pick(fresh) : soon();
  };

  /* ---------- building a session ---------- */
  const partFor = (ref, left) => {
    const id = ref.slice(2);
    if (ref[0] === 'L') { const p = P.lesson.make(id), all = P.lesson.steps(id).length; if (left < P.lesson.minutes(p) * 0.7) { const per = whole('lesson', PM.lesson[id].minutes) / all; p.until = Math.min(all, p.i + Math.max(3, Math.round(left / per))); if (all - p.until < 3) p.until = null; } return p; }
    const cut = (full, per, least) => { if (left >= full.minutes * 0.7) return null; const n = Math.max(least, Math.round(left / per)); return full.cards - n < 3 ? null : n; };
    if (ref[0] === 'D') { const p = P.drill.make(id), n = cut({ minutes: P.drill.minutes(p), cards: p.q.length - p.i }, 0.4 * PM.pace('drill'), 8); return n ? P.drill.make(id, n) : p; }
    if (ref[0] === 'A') { const A = PM.assessment[id], p = P.assess.make(id); if (id !== 'maths' || p.report) return p; const leftQ = A.size - p.i, can = Math.max(3, Math.round(left * A.size / A.minutes / PM.pace('assess'))); return leftQ - can > 3 ? P.assess.make(id, can) : p; }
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
  /* The math test, as long as it is waiting: at the beginning, and a year after each time. */
  PM.nextTest = () => !PM.store.setting('skip.maths', 0) && !off('maths') && ((h => h && !h.report)(PM.half('assess.maths')) || PM.open(PM.assessment.maths)) ? 'A:maths' : null;
  /* The question that something new begins with, for the last page of an evening. A few lessons begin with a page to read, or with a question that makes no sense without its answers. What is half done has asked its first question already. */
  const cold = PM.cold = id => PM.hash(`${id} ${(st().skills[id] || {}).t || 0}`);   // what its first problem is drawn with: the same one that was announced the evening before
  PM.opening = ref => {
    const id = ref.slice(2); if (/^[LDS]/.test(ref) && PM.entry(ref).status === 'started') return ''; if (ref[0] === 'L') { const s = PM.lesson[id].steps[0]; return s.shown || /^(Which of these|Imagine )/.test(s.q) ? '' : s.q || ''; }
    if (ref[0] === 'D') { const k = PM.placeSet[id].places[0], name = PM.the ? PM.the(k) : PM.place[k].name; return `Where on a blank map ${/^the .*(as|es|ps|ns)$/i.test(name) && !/(United States|Netherlands)$/.test(name) ? 'are' : 'is'} ${name}?`; }
    if (ref[0] === 'S') { const c = P.skill.card(P.skill.make(id)); return c.fig || c.shown || c.prompt.length > 160 ? '' : c.prompt; } return '';
  };
  /* When nothing new can be taught before the first test is done (only math is switched on, say), the evening goes to the test, and not to a study of your own. */
  const early = ref => { const t = ref[0] === 'O' && PM.nextTest(); return t && !st().assessed[t.slice(2)] ? t : null; };
  PM.announce = () => { const old = PM.store.kv.next, main = PM.nextMains(today() + 1)[0], ref = early(main) || main; if (!old || old.ref !== ref) PM.store.setKv('next', { ref, day: today() }); return ref; };
  PM.describe = ref => { const id = ref.slice(2); if (ref[0] === 'C') return { ref, title: 'A quick scan of everything', kind: 'What you have met', minutes: Math.round(PM.scanLeft() * 0.028) || 1 }; if (ref[0] === 'A') { const p = P.assess.make(id), maths = id === 'maths'; return { ref, title: PM.assessment[id].name + ' assessment', kind: p.report ? 'What it found' : (maths ? p.i : PM.asked(PM.assessment[id])) ? 'Part way through' : st().assessed[id] ? 'Once more' : 'Where you stand', minutes: P.assess.minutes(p) }; } if (ref[0] === 'O') return { ref, title: 'Your own study', kind: 'Anything you like', minutes: 15 }; if (ref[0] === 'V') return { ref, title: 'Prove what you claimed', kind: 'Quick questions', minutes: 6 }; const e = PM.entry(ref); return { ref, title: e.title, kind: PM.subject[e.subject].name, minutes: e.minutes, subject: e.subject }; };
  const oneOf = (list, seen, r, avoid) => { const open = list.filter(x => !(x.id in seen)); if (!open.length) return null; const other = open.filter(x => PM.topic[x.topic] && avoid !== PM.topic[x.topic].subject); return r.pick(other.length ? other : open).id; };

  /* An evening: a few quick questions, the new thing, a piece of the test that is waiting, and then the rest of the recall, together with what was missed at the start. One small treat, a surprise or a clue, at a changing place.
     first: what was picked. It opens at once, and the recall comes after it. */
  /* With ten minutes, nothing new left and a lot to recall, a study of your own gets every third evening, and the others are for recall. */
  PM.onlyRecall = (minutes, day) => minutes < 15 && Object.keys(st().days).filter(d => +d < day).length % 3 > 0 && PM.due(day).reduce((a, id) => a + PM.cost(id), 0) > 12;
  const QUICK = m => m < 15 ? 4 : m < 28 ? 6 : 8, SLICE = m => m < 15 ? 5 : m < 28 ? 6 : 12;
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
    const on = x => !PM.topic[x.topic] || !off(PM.topic[x.topic].subject), clues1 = PM.clues.filter(on), other1 = PM.asides.filter(on), clues = clues1.filter(c => !(c.id in s.clues)).length, asides = other1.filter(a => !(a.id in s.asides)).length, clue = clues && (minutes < 28 || r.next() < clues / (clues + asides)), treat = clue ? P.clue.make(oneOf(clues1, s.clues, r, subject(chosen))) : asides ? P.aside.make(oneOf(other1, s.asides, r, subject(chosen))) : once(), sweet = treat ? P[treat.kind].minutes(treat) : 0;
    /* The math test comes in parts. On an evening of ten or twenty minutes there is no room for one, so there it takes the place of the warm-up and of the explanation, every other time. */
    const test = !picked || prove ? PM.nextTest() : null, half = test && PM.half('assess.maths'), rest = half && half.saved ? day - PM.dayNumber(half.saved) : Object.keys(s.days).length, swap = minutes < 28 && !!test && !picked && !scan && rest > 1;
    /* One explanation in your own words on every study day, for which the new thing makes room on a short evening. When the lessons are used up and there is time for it, a second one that is due again. */
    const word = !(scan && left < 15) && !swap && PM.toExplain(r), twice = word && studying && !picked && minutes >= 28 && PM.toExplain(r, word), words = [word, twice].filter(Boolean), said = words.reduce((a, id) => a + PM.cost(id), 0), quick = QUICK(minutes);
    /* What is new in the recall: first the questions of the tests that are running, up to twelve an evening, and after them others that you have never seen, because only those can raise the map. */
    const probe = {}, some = (n, not) => { if (n < 1) return []; const a = PM.sample(n, r, not); for (const id of a) probe[id] = 1; return a.length < n ? a.concat(PM.unproven(n - a.length, r, null, not.concat(a))) : a; };
    let warm = []; if (prove) add(partFor(first, left)); else if (!picked && !scan && !swap) { warm = PM.pickRecall(quick * PM.cost('q:'), day, null, true).slice(0, quick - (minutes < 15 && PM.probing().length ? 1 : 0) /* ten minutes have no other place for the tests */); if (warm.length < quick) warm = PM.interleave(warm.concat(some(quick - warm.length, warm))); if (warm.length) add(Object.assign(P.recall.make(warm, 'Warm-up'), { later: 1, probe })); }
    const asked = prove && parts[0] ? parts[0].items : warm, spent = asked.reduce((a, id) => a + PM.cost(id), 0), begun = asked.filter(id => !(s.items[id] || {}).n).length;
    /* A fifth of the recall is kept for new questions. Room for the recall is kept only as far as something waits for it. */
    const fresh = begun < 12 && (PM.sample(1, r, asked).length > 0 || PM.unproven(1, r, null, asked).length > 0), waiting = PM.due(day).filter(id => !asked.includes(id)).reduce((a, id) => a + PM.cost(id), 0) + (fresh ? 10 * PM.cost('q:') : 0), room = () => Math.max(0, Math.min(PM.recallRoom(minutes, day) - spent, waiting));
    /* The new thing. Only a study of your own fills whatever the rest leaves free. On an evening of 20 minutes a lesson is cut in two as soon as five minutes of recall are waiting, or nothing but the warm-up would ever be recalled. */
    if (!only && !(studying && !picked && PM.onlyRecall(minutes, day)) /* ten minutes, nothing new left, and a lot to recall */) {
      const share = () => left - sweet - (studying ? said + room() + (test ? SLICE(minutes) : 0) : swap ? SLICE(minutes) : minutes < 15 ? said : minutes < 28 ? said + Math.min(5, waiting) : 3), begun = !studying && PM.entry(chosen).status === 'started', p = add(partFor(chosen, share()));
      /* a page or two that were left over from yesterday are too little for one evening */
      if (begun && p && !p.until && P[p.kind].minutes(p) < 3) { second = mains.find(m => m !== chosen && /^[LDS]/.test(m)); if (second && share() >= 3) add(partFor(second, share())); else second = null; }
    } const middle = parts.length;
    if (test && (minutes >= 15 || swap || only)) { const t = swap ? SLICE(minutes) : only ? Math.min(25, left - sweet - said - room()) : Math.min(SLICE(minutes), left - sweet); if (t >= 3) add(partFor(test, t)); }
    /* When the new thing was a short one, there is room for a second one from another field, if it fits as a whole. If a good quarter of an hour or a little less is left, it may also begin one that goes on the next day, and when no other field has anything left, it ends with a study of your own. */
    const spare = left - sweet - said - room(), other = !studying && spare > 7 ? mains.concat(drills(3)).filter(m => m !== chosen && m !== second && m[0] !== 'O' && subject(m) !== subject(chosen) && !(second && subject(m) === subject(second))) : [], fit = other.find(m => { const t = PM.entry(m).minutes; return t <= spare * 1.25 && t >= 3; }), more = fit ? partFor(fit, 99) : other.length && spare > 10 ? partFor(other[0], spare) : !other.length && !studying && spare >= 10 ? partFor('O:-', spare) : null; if (more) left -= P[more.kind].minutes(more);
    /* The rest of the recall. What nothing else needs goes to it as well. */
    const free = Math.max(0, Math.min(left - sweet - said, most(minutes) - spent)), due = PM.pickRecall(fresh ? free * 0.8 : free, day, asked), took = due.reduce((a, id) => a + PM.cost(id), 0), items = PM.interleave(due.concat(fresh ? some(Math.min(10, 12 - begun, Math.floor((free - took) / PM.cost('q:'))), asked.concat(due)) : []));
    if (items.length) add(Object.assign(P.recall.make(items), { first: warm, most: free * 1.3, probe })); else if (warm.length) delete parts.find(p => p.later).later;
    if (words.length) add(P.recall.make(words, 'In your own words'));
    if (more) parts.push(more); if (treat) add(treat, r.pick([middle, parts.length, parts.length])); return done();
  };
  /* What was done on the side since a session was planned does not come up in it again: finished parts go, and the others go on from where they now stand. */
  const catchUp = PM.catchUp = x => {
    const from = parseInt(x.id, 36) || 0, ev = PM.store.events, done = new Set(), asked = new Set();
    for (let i = ev.length - 1; i >= 0 && ev[i].t >= from; i--) { const e = ev[i]; if (PM.store.off.has(e.i)) continue; if (e.k === 'ans' && e.q) asked.add(e.q); else if (e.k === 'done') done.add(/^D:/.test(e.l) ? e.l : 'L:' + e.l); else if (e.k === 'skill') done.add('S:' + e.s); else if (e.k === 'adone') done.add('A:' + e.a); else if (e.k === 'aside' || e.k === 'clue') done.add(e.k + ':' + e.a); }
    /* the part whose last answer has not been read to the end yet stays, even if nothing more is left in it */
    const half = p => /^(skill|drill|assess)$/.test(p.kind) && PM.half(`${p.kind}.${p.id || p.set}`), ended = p => !half(p) && done.has(({ lesson: 'L', drill: 'D', skill: 'S', assess: 'A' }[p.kind] || p.kind) + ':' + (p.id || p.set)), left = p => {
      const id = p.id || p.set, k = half(p);
      if (p.kind === 'recall') { if (p.i < p.items.length) p.items = p.items.filter((q, i) => i < p.i || !asked.has(q)); return p.i < p.items.length + p.again.length || (p.told || 0) < (p.over || []).length || !!p.first && p.first.some(q => (st().items[q] || { ok: true }).ok === false); }
      if (ended(p)) return !p.over && (p.kind === 'lesson' ? !!p.test && p.got.length >= p.test.length : p.kind === 'assess' && !!p.report) /* the page that says so has not been read yet */; if (p.kind === 'assess' && !p.report && !x.trip && PM.store.setting('skip.' + id, 0)) return false; if (p.kind === 'lesson') p.i = Math.max(p.i, (st().lessons[id] || {}).at || 0);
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
