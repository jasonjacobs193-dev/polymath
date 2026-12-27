/* What you know, worked out from the log of everything you have ever answered.
   1. Item memory: FSRS-6, the open spaced-repetition model, with its published default parameters.
   2. Topic height: what kind of proof you have given on a topic, 0 to 5, and how fresh it still is. */
(function () {
  const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
  const DECAY = -W[20], FACTOR = Math.pow(0.9, 1 / DECAY) - 1, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const recall = (days, S) => Math.pow(1 + FACTOR * Math.max(0, days) / S, DECAY);
  const gap = (S, keep) => Math.max(1, Math.round(S / FACTOR * (Math.pow(keep || 0.9, 1 / DECAY) - 1)));
  const d0 = g => W[4] - Math.exp((g - 1) * W[5]) + 1;
  /* grade: 1 forgot, 2 right but unsure, 3 right */
  const next = (m, grade, days) => {
    if (!m) return { S: Math.max(W[grade - 1], 0.1), D: clamp(d0(grade), 1, 10) };
    const { S, D } = m, R = recall(days, S);
    const nd = D + (-W[6] * (grade - 3)) * (10 - D) / 9, D2 = clamp(W[7] * d0(4) + (1 - W[7]) * nd, 1, 10);
    const S2 = grade === 1
      ? Math.min(S, W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp((1 - R) * W[14]))
      : S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp((1 - R) * W[10]) - 1) * (grade === 2 ? W[15] : 1));
    return { S: clamp(S2, 0.1, 36500), D: D2 };
  };
  PM.fsrs = { recall, gap, next };
  /* Ask again when the chance of still knowing it has dropped to this. The heart of a lesson is kept fresher than one place among hundreds. */
  const KEEP = { q: 0.85, p: 0.85, x: 0.85, e: 0.85, w: 0.85, c: 0.9, s: 0.9, u: 0.9 };

  PM.LEVELS = ['Unexplored', 'Recognize', 'Recall', 'Explain', 'Apply', 'Teach'];
  /* What you may say about a topic before anything is proven: the number in the record (it never changes), the answer in the scan, the name on the map, and the height in the key of the map. */
  PM.CLAIMS = [[0, 'New to me', 'Unexplored', -0.85], [1, 'Heard of it', 'Heard of', -0.5], [1.5, 'Know some of it', 'Know some of it', -0.33], [2, 'Could explain it', 'Claimed, not proven', -0.16]];
  PM.claim = r => PM.CLAIMS.find(c => c[0] === r) || PM.CLAIMS[0];
  /* Each level has a proof of its own. */
  PM.LEVEL_NOTES = ['Nothing shown yet', 'You picked the right answer when you saw it', 'You had the answer before you saw any choices', 'You put the main points into your own words', 'You solved something new with it', 'You explained it twice, at least a month apart, and solved something new'];
  PM.STEPS = [0.4, 1.5, 2.5, 3.4, 4.3];                          // where each level begins
  PM.level = h => PM.STEPS.filter(x => h >= x).length;
  PM.rise = h => 0.06 + 0.94 * Math.pow(h / 5, 0.95);              // from a height of 0 to 5 to a height on the map, where the sea ends at 0

  PM.blankState = () => ({ gone: {},
    topics: {}, items: {}, lessons: {}, scan: {}, foils: {}, skills: {}, assessed: {}, days: {}, minutes: {}, asides: {}, clues: {}, flags: {}, settings: {},
    custom: {}, cards: {}, meant: {}, notes: [], said: [], mains: [], probe: {}, sureness: [[0, 0], [0, 0], [0, 0]], sureAgain: [[0, 0], [0, 0], [0, 0]], answers: 0, first: 0, last: 0
  });
  /* The recall cards of a finished lesson. One that was added to the lesson since then comes along. It has not been read yet (late), so until it is asked, nothing of it can have been kept or forgotten. */
  const later = ev => { const pool = ev.pool || [], L = pool.length && PM.lesson && PM.lesson[ev.l]; return L ? pool.concat((L.cards || []).map((c, i) => ({ q: `c:${ev.l}.${i}`, p: [c.p || L.topics[0]], late: 1 })).filter(c => !pool.some(x => x.q === c.q))) : pool; };
  const topicState = (st, id) => st.topics[id] || (st.topics[id] = { first: 0, last: 0, on: 0, days: 0, right: 0, wrong: 0, met: 0, items: {} });
  const skillState = (st, id) => st.skills[id] || (st.skills[id] = { p: null, right: 0, wrong: 0, passed: 0, days: 0, on: 0, since: 0, miss: 0, fails: 0 });

  /* Did you have the answer before you saw any choices? New entries say so (b). In older ones only the kind of question tells: what was typed, found on a blank map or judged by yourself was there without choices, and a pick from a list counts as a pick. */
  const noChoices = q => { if (q[0] === 'c') { const cut = q.lastIndexOf('.'), L = PM.lesson[q.slice(2, cut)], c = L && L.cards[+q.slice(cut + 1)]; return !!c && !c.o; } return q[0] === 'p' ? /:find$/.test(q) : q[0] !== 'q'; };
  const hadIt = ev => ev.b != null ? ev.b === 1 : !!ev.q && noChoices(ev.q) && !(ev.c === 0 && ev.q[0] === 'p');
  /* One answer about a topic. met: right answers on the pages of a lesson, minutes after reading. days: on how many different days something was right. */
  /* eve: the day to which an evening belongs that runs past midnight. It ends at four in the morning. */
  const learn = (T, ev, day, eve) => {
    T.first = T.first || day; T.eve = T.eve || eve; if (!ev.ok) { T.wrong++; T.last = T.last || day; return; }
    T.right++; T.last = day; if (!ev.q && ev.m === 'l') T.met++; if (T.on !== eve) { T.on = eve; T.days++; }
  };

  /* Apply one logged event to the state. Replaying the whole log always gives the same result. */
  PM.apply = (st, ev) => {
    const day = PM.dayNumber(ev.t), eve = PM.dayNumber(ev.t - 4 * 36e5); let active = false;
    if (!st.first) st.first = day; st.last = Math.max(st.last, day);
    switch (ev.k) {
      case 'ans': {
        active = true; st.answers++;
        /* "Fairly sure" makes a difference only the first time a question comes up: it may then have been known for years, or worked out just now. After that, right is right, and caution costs nothing. Your own questions have their own answer for it: "Got it, just." */
        const id = ev.q || '', old = id && st.items[id], kind = id[0], had = hadIt(ev), good = !!ev.ok && (ev.c == null || ev.c > 0), unsure = ev.c === 1 && (kind === 'u' || (kind !== 'c' && !(old && old.n))), grade = !ev.ok || ev.c === 0 ? 1 : unsure ? 2 : 3;
        /* When you say that you are sure, are you? Questions that were new count apart from those that you had met. Your own are not in it, nor is what a lesson asks right after you have read it. */
        if (ev.c != null && ev.m !== 'l' && !/^[uxe]/.test(kind || '')) { const row = (old && old.n && kind !== 's' /* new numbers every time */ ? st.sureAgain : st.sureness)[ev.c]; row[0]++; if (ev.ok) row[1]++; }
        /* The first answers in a region are a sample of it: they tell where you stand before anything was learned here. A test that comes back after years may have to ask some questions once more (m: 'a'). */
        if ((!(old && old.n) || ev.m === 'a') && ev.m !== 'l' && ev.m !== 'd' && (kind === 'q' || /^p:.*:find$/.test(id))) { const t = PM.topic[(ev.p || [])[0]], k = kind === 'p' ? 'places' : t && t.cluster; if (k) (st.probe[k] = st.probe[k] || []).push([good ? 1 : 0, ev.d || 2, ev.t, ev.ok && !good ? 1 : 0]); }
        if (id) {
          let mem; const run = grade > 1 ? (old && old.run || 0) + 1 : 0;
          if (!old && ev.m === 'a' && grade > 1) mem = { S: grade === 3 ? 45 : 14, D: grade === 3 ? 3 : 5 };  // already known from before the app
          else if (!old && ev.m === 'd' && grade > 1) mem = { S: grade === 3 ? 45 : 14, D: grade === 3 ? 3 : 5 };
          else if (kind === 'x' && !(old && old.ok) && grade > 1) mem = { S: 16, D: 5 };                         // a whole topic explained: come back in a month
          else if (kind === 'e') mem = grade > 1 ? { S: old && old.good ? 420 : 190, D: 5 } : { S: 8, D: 5 };   // the closing question of a lesson: again after a year, then after more than two
          else mem = next(old && !old.n && grade === 1 ? null /* missed the first time it was asked: nothing to forget yet */ : old, grade, !old ? 0 : old.late ? 1 : day - old.last);
          /* A card that was hard at first and has been right three times in a row since is not that hard any more. */
          if (run > 2 && mem.D > 5) mem.D = Math.max(5, mem.D - 0.7);
          const wrongAssess = !old && ev.m === 'a' && grade === 1 && kind !== 'x' /* an explanation comes back soon, while you know what was missing */;
          st.items[id] = { S: mem.S, D: mem.D, last: day, due: day + (wrongAssess ? 2 + PM.hash(id) % 20 : Math.max(kind === 'x' ? 7 : 1, gap(mem.S, KEEP[kind]))), eve, d: Math.max(ev.d || 2, old && old.d || 0), n: (old ? old.n : 0) + 1, run, slips: (old ? old.slips : 0) + (grade === 1 ? 1 : 0), ok: !!ev.ok, c: ev.c == null ? 1 : ev.c, p: ev.p || [],
            had: !!ev.ok && had /* before the choices */, once: old && old.n ? !!old.once : good && had /* right the very first time */, good: old && old.good || (good ? day : 0) /* the first day it was right */, twice: !!(old && old.twice || (good && old && old.good && day - old.good >= 30)) };
          /* A clue that was worked out has done its work. It does not come back. */
          if (ev.m === 'c' && good) st.items[id].due = 1e7;
        }
        for (const t of ev.p || []) { const T = topicState(st, t); if (id) T.items[id] = 1; learn(T, ev, day, eve); }
        /* A math skill: the different days on which it was right, and the misses since. After two misses in a row it is taught again, and one is enough where it was only worked out from other answers. */
        if (kind === 's') {
          const k = skillState(st, id.slice(2)); if (ev.ok) { if (good || had) { k.right++; k.miss = 0; if (k.on !== eve) { if (!k.days) k.since = eve; k.on = eve; k.days++; } } /* a lucky guess is neither */ }
          else { k.wrong++; k.miss++; if (ev.m !== 'l' && (k.passed || k.p >= 0.8) && (k.miss > 1 || !k.right)) { k.passed = k.days = 0; k.p = 0.3; k.back = day; } }
        }
        break;
      }
      case 'scan': active = true; if (ev.f) st.foils[ev.p] = ev.r; else st.scan[ev.p] = ev.r; break;
      case 'step': active = true; { const L = st.lessons[ev.l] = st.lessons[ev.l] || { at: 0, done: 0 }; L.at = ev.at || 0; L.on = ev.t; } break;
      case 'done': active = true; { const L = st.lessons[ev.l] = st.lessons[ev.l] || { at: 0, done: 0 }; L.done = day; L.at = 0; L.t = ev.t; L.by = ev.by || ''; if (ev.s && !ev.by && !/^D:/.test(ev.l)) st.mains.push([ev.s, day]); /* a map drill has a rhythm of its own, and a lesson that you knew already was nobody's turn */ for (const c of later(ev)) if (!st.items[c.q]) { st.items[c.q] = { S: 1.5, D: 5, last: day, due: day + 1 + (PM.hash(c.q) % 2), n: 0, slips: 0, ok: true, c: 1, p: c.p || [], ...(c.late ? { late: 1 } : {}) }; }
        /* Its closing question needs the whole argument. It comes back after two months or a little more. */
        const X = PM.closing(ev.l); if (X && !st.items['e:' + ev.l]) st.items['e:' + ev.l] = { S: 30, D: 5, last: day, due: day + 60 + PM.hash(ev.l) % 20, n: 0, slips: 0, ok: true, c: 1, p: [X.topic] }; } break;
      case 'skill': { const k = skillState(st, ev.s); k.t = ev.t; if (ev.pass) { k.passed = day; k.p = Math.max(k.p || 0, 0.9); k.miss = k.fails = 0; } else { k.tried = day; k.passed = k.days = k.on = 0; k.p = Math.min(k.p || 0, 0.3); k.fails++; } st.mains.push(['maths', day]); } break;
      case 'adone': {
        const old = st.assessed[ev.a], A = PM.assessment && PM.assessment[ev.a], since = ev.since != null ? ev.since : old ? old.t : 0, rows = A && ev.a !== 'maths' ? PM.regions(A).map(k => [k, (st.probe[k] || []).filter(x => x[2] >= since && x[2] <= ev.t)]).filter(x => x[1].length) : [], all = rows.flatMap(x => x[1]);
        /* The share of what could be shown: everything right is 1. Older results, which were counted on another scale, are worked out anew from the answers. */
        const score = rows.length ? rows.reduce((a, [k, l]) => a + PM.gauge(k, l), 0) / rows.length : ev.a === 'maths' && ev.score != null ? ev.score : ev.right / Math.max(1, ev.of);
        st.assessed[ev.a] = { day, t: ev.t, since, right: all.length ? all.filter(x => x[0]).length : ev.right, of: all.length || ev.of, skills: ev.skills, ideas: ev.ideas, all: (old ? old.all : []).concat([[day, score]]) };
        /* What the math test found. A skill passed long ago that a new test finds missing is taught again, but never one that is solid: a guess from other answers does not overrule right answers on three days. What was only worked out from other answers is asked once within two months. */
        if (ev.skills) for (const [id, p] of Object.entries(ev.skills)) { const k = skillState(st, id), solid = PM.skillSolid(k); k.p = solid ? Math.max(p, 0.8) : k.wrong && !k.right ? Math.min(p, 0.79) /* asked, missed, and never right */ : p; k.guessed = day; if (!solid && p < 0.4 && k.passed && day - k.passed > 180) k.passed = k.days = 0; if (p >= 0.8 && !st.items['s:' + id] && PM.skill[id]) st.items['s:' + id] = { S: 1.5, D: 5, last: day, due: day + 3 + PM.hash(id) % 50, n: 0, slips: 0, ok: true, c: 1, p: [PM.skill[id].topic] }; }
        break; }
      case 'aside': active = true; st.asides[ev.a] = day; break;
      case 'clue': active = true; st.clues[ev.a] = ev.ok ? 1 : 0; if (ev.ok && PM.clue[ev.a] && !st.items['w:' + ev.a]) { const t = PM.clue[ev.a].topic; st.items['w:' + ev.a] = { S: 45, D: 5, last: day, due: 1e7 /* it has done its work and does not come back */, d: 3, n: 1, run: 1, slips: 0, ok: true, c: 1, p: [t], had: true, once: true, good: day, twice: false }; topicState(st, t).items['w:' + ev.a] = 1; } break;
      /* "I meant the same": the answer itself has been counted as right already (S.use). From now on this wording is accepted for that question. */
      case 'same': if (ev.q && ev.text) (st.meant[ev.q] = st.meant[ev.q] || []).push(ev.text); if (/^l:clue\./.test(ev.q || '')) st.clues[ev.q.slice(7)] = 1; break;
      case 'time': st.minutes[day] = (st.minutes[day] || 0) + ev.min; break;
      case 'set': st.settings[ev.key] = ev.val; break;
      case 'flag': st.flags[ev.q] = { note: ev.note || '', t: ev.t, where: ev.where || '', text: ev.text || '' }; break;
      case 'unflag': delete st.flags[ev.q]; break;
      case 'topic': st.custom[ev.id] = { id: ev.id, name: ev.name, blurb: ev.blurb || '', cluster: ev.cluster, x: ev.x, y: ev.y }; break;
      case 'untopic': delete st.custom[ev.id]; break;
      case 'card': if (st.gone['u:' + ev.id]) break; st.cards[ev.id] = { id: ev.id, topic: ev.topic, q: ev.q, a: ev.a, day }; st.items['u:' + ev.id] = st.items['u:' + ev.id] || { S: 1.5, D: 5, last: day, due: day + 1, n: 0, slips: 0, ok: true, c: 1, p: [ev.topic] }; topicState(st, ev.topic).items['u:' + ev.id] = 1; break;
      case 'uncard': st.gone['u:' + ev.id] = 1; delete st.cards[ev.id]; delete st.items['u:' + ev.id]; break;
      /* An explanation is not a note. A note says that you have studied a topic from somewhere else, so the program goes on to another one. (Earlier versions kept explanations as notes.) */
      /* gone: what has been removed. The clock of the device that removed something may be behind the one that wrote it, so the removal can stand earlier in the record. */
      case 'note': active = true; if (st.gone[ev.i]) break; if (ev.source === 'My explanation') st.said.push({ topic: ev.topic, q: '', text: ev.text, t: ev.t, i: ev.i }); else st.notes.push({ topic: ev.topic, text: ev.text, source: ev.source || '', t: ev.t, i: ev.i }); break;
      case 'unnote': st.gone[ev.id] = 1; st.notes = st.notes.filter(n => n.i !== ev.id); st.said = st.said.filter(n => n.i !== ev.id); break;
      /* old: this is the same explanation, improved after comparing it */
      case 'said': active = true; if (st.gone[ev.i]) { st.said = st.said.filter(n => n.i !== ev.old); break; } { const x = ev.old && st.said.find(n => n.i === ev.old); if (x) { x.text = ev.text; x.i = ev.i; } else st.said.push({ topic: ev.topic, q: ev.q, text: ev.text, t: ev.t, i: ev.i }); } break;
      case 'unsaid': st.gone[ev.id] = 1; st.said = st.said.filter(n => n.i !== ev.id); break;
    }
    if (active) st.days[day] = (st.days[day] || 0) + 1;
  };

  /* ---------- how high a topic stands ---------- */
  /* Something you have shown counts in full until its review is due, and from then on it fades as you forget it. */
  const fades = (m, kind, day) => Math.min(1, recall(day - m.last, m.S) / KEEP[kind]), more = (x, half) => 1 - Math.pow(2, -Math.max(0, x) / half) /* from 0 toward 1, half of it at `half` */;
  let sets = null, skills = null; const of = (id, all) => { const by = {}; for (const x of all) (by[x.topic] = by[x.topic] || []).push(x); return by; }, setsOf = id => (sets || (sets = of(id, PM.placeSets)))[id] || [], skillsOf = id => (skills || (skills = of(id, PM.skills)))[id] || [];
  /* A closing question of a lesson, with the topic it stands for. */
  PM.closing = id => { const L = PM.lesson[id], s = L && L.steps.filter(x => x.t === 'explain').pop(); return s ? Object.assign({ topic: (s.topics || [s.topic || L.topics[0]])[0] }, s) : null; };
  /* A question that shows its choices at once can never tell whether you had the answer before them. */
  const open = q => q[0] !== 'q' || !(PM.question[q.slice(2)] || {}).shown;
  /* A case that is new: outside math, one of these is what Apply asks for. It counts only the first time, so nobody meets it before the topic has been explained. */
  PM.isNew = q => { const Q = PM.question[q]; return !!Q && !!Q.fresh && !skillsOf(Q.topic).length; };
  PM.tooSoon = (st, q) => { if (!PM.isNew(q)) return false; const T = st.topics[PM.question[q].topic]; return !(T && Object.keys(T.items).some(k => /^[xe]:/.test(k) && (st.items[k] || {}).n)); };
  /* Everything you have shown on a topic, by the kind of proof.
     had: you had the answer before you saw any choices. seen: you picked it. missed: wrong when last asked. told: in your own words. cases: something new that you solved the very first time. full: as if no time had passed since. */
  PM.shown = (st, id, day, full) => {
    const T = st.topics[id], places = setsOf(id).flatMap(s => s.places), own = skillsOf(id), e = { had: 0, seen: 0, missed: 0, asked: 0, right: 0, sure: 0, cases: 0, told: 0, twice: false, days: T ? T.days : 0, met: T ? T.met : 0, last: T ? T.last : 0, begun: T ? T.first : 0, things: 0 }, kept = PM.keptBack ? PM.keptBack(st, true) : new Set(), still = full ? () => 1 : fades;
    if (T) for (const q in T.items) {
      const m = st.items[q], kind = q[0]; if (!m || !m.n || st.flags[q] || (kind === 'p' && places.length)) continue; const words = kind === 'x' || kind === 'e';
      if (!words) { e.asked++; if (open(q)) e.things++; } if (!m.ok) { if (kind !== 'u' && !words) e.missed++; continue; }
      const f = still(m, kind, day); if (words) { e.told = Math.max(e.told, f * (m.c === 2 ? 1 : 0.95)); e.twice = e.twice || m.twice; if (m.good) e.since = Math.min(e.since || m.good, m.good); e.had += f; e.said = Math.max(e.said || 0, m.last); e.eve = Math.max(e.eve || 0, m.eve || 0); continue; }
      e.right++; e.sure += recall(day - m.last, m.S) * (m.had || m.c > 0 ? 1 : 0.5) /* recognized, or guessed */; if (m.had) { e.had += f; e.known = (e.known || 0) + 1; if (m.once && kind === 'q' && (PM.question[q.slice(2)] || {}).fresh) e.cases += f; } else e.seen += m.c > 0 ? f : f / 2;
    }
    for (const q of PM.byTopic[id] || []) if (!(T && T.items['q:' + q]) && !kept.has(q) && !st.flags['q:' + q] && open('q:' + q) && !PM.isNew(q)) e.things++;
    /* A topic and the closing question of a lesson on it are both explanations of it. */
    if (e.since && e.said - e.since >= 30) e.twice = true;
    /* put into your own words on a later day than the one on which you met it */
    e.later = e.days > 1 || !!e.begun && (e.eve || 0) > (T.eve || 0);
    if (places.length) {
      Object.assign(e, { total: places.length, found: 0, capitals: 0, tried: 0, share: 0, cities: 0 }); let any = 0;
      for (const k of places) { const f = st.items['p:' + k + ':find'], c = st.items['p:' + k + ':cap']; if (f && f.n || c && c.n) e.tried++; if (PM.place[k].capital) any++; if (f && f.n) { e.asked++; if (f.ok) { e.right++; e.sure += recall(day - f.last, f.S) * (f.had ? 1 : 0.5); if (f.had) { e.found++; e.share += still(f, 'p', day) / places.length; } else e.seen += 0.5; } } if (c && c.n) { e.asked++; if (c.ok) { e.right++; e.sure += recall(day - c.last, c.S); e.capitals++; e.cities += still(c, 'p', day); } } }
      e.cities = any ? e.cities / any : 1; e.any = any;
    }
    if (own.length) {
      const S = own.map(s => [s, st.skills[s.id] || {}, st.items['s:' + s.id]]); e.skills = own.length; e.things = Math.max(e.things, own.length);
      e.solid = S.filter(([s, k]) => PM.skillSolid(k)).length; e.firm = S.reduce((a, [s, k, m]) => a + (PM.skillSolid(k) && m ? still(m, 's', day) : 0), 0) / own.length;
      /* worked out from the answers to harder questions, and not asked yet */
      const thought = S.filter(([s, k]) => k.p >= 0.8 && !k.right && !k.wrong); e.likely = thought.length; e.guess = S.reduce((a, [s, k]) => a + (k.p >= 0.8 || k.passed ? full ? 1 : Math.min(1, recall(day - (Math.max(k.guessed || 0, k.passed || 0) || day), 60) / 0.85) : 0), 0) / own.length;
    }
    return e;
  };
  /* A math skill is solid after right answers on three different days, with no miss since. One that was never missed at all needs only two, a month apart: it was there from the beginning. */
  PM.skillSolid = k => !!k && !k.miss && (k.days >= 3 || (k.days === 2 && !k.wrong && k.on - k.since >= 30));
  /* The height, 0 to 5. The kind of proof decides the level, and how much of it there is, and how fresh it is, the place within the level. */
  PM.height = (st, id, day, full) => {
    const T = st.topics[id], e = PM.shown(st, id, day, full), [S1, S2, S3, S4, S5] = PM.STEPS; if (!T && !e.guess) return 0; let h = 0, top = 5;
    /* questions: two that you had before the choices make Recall, or one if there is no more than one to ask, as long as you did not miss more than that */
    const need = Math.min(2, Math.max(1, e.things)), x = Math.max(0.2, e.had + 0.35 * (e.seen + Math.min(e.met, 3)) - 0.25 * e.missed);
    if (e.right || e.met || e.told) h = e.had >= need - 0.3 && e.had >= e.missed ? S2 + 0.95 * more(x - need + 0.3, 2.5) : S1 + 1.05 * more(x, 0.8);
    /* a field of places: Recognize until a third of them is found, and Recall until two thirds are */
    if (e.total) { const u = e.share + 1e-9; top = u < 1 / 3 ? S2 - 0.01 : u < 2 / 3 ? S3 - 0.01 : 5; h = Math.min(h, top); if (e.share) h = Math.max(h, u < 1 / 3 ? S1 + 3.15 * u : S2 + 1.05 * (u - 1 / 3) + 0.2 * e.cities); }
    /* what the math test worked out from other answers: no higher than Recall */
    if (e.guess) h = Math.max(h, S1 + 1.9 * e.guess);
    /* in your own words, and not on the evening on which you met it */
    const words = 2.9 * e.told, told = words >= S3 && e.later && top === 5; h = Math.max(h, told ? words + 0.35 * more(e.had, 5) : Math.min(words, S3 - 0.05, top));
    /* something new: a case that you had not met, once you have explained the topic. In math, every one of its skills on three different days */
    if (top === 5 && (e.skills ? e.firm >= 0.9 : told && e.cases >= 0.5)) h = Math.max(h, S4 + 0.05 + 0.4 * more(e.skills ? e.had : e.cases, 2) + (told ? 0.2 : 0) + (told && e.twice ? S5 - S4 : 0));
    return Math.min(5, h);
  };
  /* What the level rests on, in a few words, and what would raise it. */
  const count = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], word = n => count[n] || String(n), upper = s => s.charAt(0).toUpperCase() + s.slice(1);
  PM.basis = (st, id, day) => {
    const e = PM.shown(st, id, day), T = st.topics[id], out = [], q = { n: 0, ok: 0 }; if (T) for (const k in T.items) { const m = st.items[k]; if (m && m.n && !st.flags[k] && /^[qcuw]/.test(k)) { q.n++; if (m.ok) q.ok++; } }
    if (e.total) out.push(`${e.found} of ${e.total} found on the map${e.any ? `, ${e.capitals ? e.capitals : 'no'} ${e.capitals === 1 ? 'capital' : 'capitals'} known` : ''}`);
    if (e.skills) { if (e.solid || !e.likely) out.push(e.skills === 1 ? e.solid ? 'its one skill is solid' : 'its one skill is not solid yet' : `${e.solid || 'none'} of its ${e.skills} skills ${e.solid === 1 ? 'is' : 'are'} solid${e.solid ? '' : ' yet'}`); if (e.likely) out.push(`${word(e.likely)} probably known, judging by harder questions, but not asked yet`); }
    if (q.n) out.push(q.n === 1 ? `only one question so far${q.ok ? '' : ', and you missed it'}` : `${q.n < 4 ? 'only ' : ''}${word(q.n)} questions so far, ${q.ok === q.n ? q.n === 2 ? 'both right' : 'all right' : q.ok ? `${word(q.ok)} right when last asked` : 'none right when last asked'}`);
    else if (e.met && !e.skills) out.push('so far only what a lesson or a surprise asked right after telling it');
    if (e.told) out.push(!e.later ? 'explained on the day you met it' : e.twice ? 'explained more than once, at least a month apart' : 'explained once');
    else if (out.length) { const tries = Object.keys(T ? T.items : {}).filter(k => /^[xe]/.test(k) && st.items[k] && st.items[k].n), wrote = st.said.some(x => x.topic === id); out.push(tries.some(k => st.items[k].good) ? 'explained before, but not the last time' : tries.length ? 'explained, but with too few of the points' : wrote ? 'explained only in the lesson so far, where it does not count yet' : 'not explained yet'); }
    return out.map(x => upper(x) + '.').join(' ');
  };
  /* New cases of a topic. One that was asked before cannot be new again, and some are kept for the test a year on. */
  PM.newCases = id => (PM.byTopic[id] || []).filter(q => PM.question[q].fresh && open('q:' + q));
  const next3 = (st, id) => {
    const all = PM.newCases(id), left = all.filter(q => !(st.items['q:' + q] || {}).n), kept = PM.keptBack ? PM.keptBack() : new Set();
    return !all.length ? 'There is no new case for this topic yet, so it cannot go higher for now.' : !left.length ? 'Its new case has been asked already, so it cannot go higher until there is another.' : left.every(q => kept.has(q)) ? 'Its new case is kept for the test a year on, so it cannot go higher until then.' : 'For Apply, solve a new case the first time you see it.';
  };
  PM.higher = (st, id, day) => {
    const e = PM.shown(st, id, day), l = PM.level(PM.height(st, id, day)), T = PM.findTopic(id), all = e.skills === 1 ? 'its problems' : 'the problems of all its skills', apply = `For Apply, solve ${all} on three different days.`; if (!T || l > 4) return '';
    /* what was there and has only faded is not asked for as if it had never been given */
    const back = 'Find some of them again, and that level comes back.'; if (e.total && l < 3 && ((e.share < 1 / 3 && e.found / e.total >= 1 / 3) || (e.share < 2 / 3 && e.found / e.total >= 2 / 3))) return `Some of its places have faded. ${back}`;
    if (e.total && e.share < 2 / 3 && l < 3) return e.share < 1 / 3 ? 'For Recall, find a third of its places on a blank map.' : 'For Explain, find two thirds of its places, and put the topic into your own words.';
    if (l < 2 && !e.told && e.known >= Math.min(2, Math.max(1, e.things)) && e.known >= e.missed) return 'What you knew here has faded. Answer its questions once more, and Recall comes back.';
    if (l < 2) return e.things > 1 ? 'For Recall, have the answer to two of its questions before you see the choices.' : e.things ? 'For Recall, have the answer before you see the choices.' : '';
    if (l === 2 && e.told && e.later) return `Your explanation has faded. Put it into your own words once more, and Explain comes back.${e.skills ? ' ' + apply : ''}`;
    if (l === 2) return `For Explain, put it into your own words${e.begun >= day ? ' on another day' : ''}.${e.skills ? ' ' + apply : ''}`;
    if (l === 3) return e.skills ? apply : next3(st, id);
    return e.told ? 'For Teach, explain it once more, a month or more after the first time.' : 'For Teach, explain it twice, at least a month apart.';
  };
  /* Land that stands lower than what you have shown would give it, because its reviews are overdue. */
  PM.sinks = (st, id, day) => { const h = PM.height(st, id, day, true); return h >= PM.STEPS[0] && h - PM.height(st, id, day) > 0.12; };
  /* What the level means here, said only if it is what happened. The rest follows from what it rests on. */
  PM.proof = (st, id, day) => {
    const e = PM.shown(st, id, day), l = PM.level(PM.height(st, id, day)), down = PM.sinks(st, id, day) ? 'It has sunk since you last showed it. ' : '';
    if (l > 2) return `${PM.LEVEL_NOTES[l]}. ` + down;
    if (e.total && l) return down;
    if (l === 2) return (e.right && e.had ? `${PM.LEVEL_NOTES[2]}. ` : e.guess && !e.right ? 'Worked out from your answers to harder questions. ' : '') + down;
    if (l === 1) return (e.had && e.right ? 'You had an answer before you saw any choices, but that is not enough for Recall yet. ' : e.seen ? `${PM.LEVEL_NOTES[1]}. ` : e.guess && !e.right ? 'Worked out from your answers to other questions. ' : '') + down;
    return '';
  };
  /* The chance that you would still get right today what you have been asked here. What you missed last counts as not known. */
  PM.chance = (st, id, day) => { const e = PM.shown(st, id, day); return e.asked ? e.sure / e.asked : null; };

  /* The invented topics that you have judged: [name, what you said]. A few of the first ones came too close to something real. They have been replaced, and what was said about them counts for nothing. */
  PM.judged = st => PM.foils.map(([name]) => [name, st.foils['foil:' + name]]).filter(x => x[1] != null);
  /* How far to believe untested claims, from invented topics claimed and from claims later tested. */
  PM.claimTrust = st => {
    const f = PM.judged(st).map(x => x[1]); const fooled = f.length ? f.reduce((s, r) => s + (r === 2 ? 1 : r === 1.5 ? 0.7 : r === 1 ? 0.4 : 0), 0) / f.length : 0;
    let right = 0, n = 0; for (const id in st.scan) if (st.scan[id] === 2 && st.topics[id] && st.topics[id].right + st.topics[id].wrong) { n++; if (st.topics[id].right > st.topics[id].wrong) right++; }
    const tested = (right + 3) / (n + 4);
    return clamp((1 - fooled) * tested, 0, 1);
  };
  /* Elevation for the map: below 0 is sea, above 0 is land. */
  PM.elevation = (st, id, day, trust) => {
    const h = PM.height(st, id, day); if (h >= PM.STEPS[0]) return PM.rise(h);
    const c = st.scan[id]; if (c === 2 || c === 1.5) { const sure = -0.34 + 0.24 * (trust == null ? PM.claimTrust(st) : trust); return c === 2 ? sure : (sure - 0.5) / 2; } if (c === 1) return -0.5;
    if (h > 0 || st.lessons && Object.keys((st.topics[id] || { items: {} }).items).length) return -0.5;      // asked and missed. That is no claim
    return -0.8;
  };
  PM.standing = (st, id, day) => { const h = PM.height(st, id, day), l = PM.level(h); return l ? PM.LEVELS[l] : PM.claim(st.scan[id])[2]; };
})();
