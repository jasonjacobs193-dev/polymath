/* What you know, worked out from the log of everything you have ever answered.
   1. Item memory: FSRS-6, the open spaced-repetition model, with its published default parameters.
   2. Topic height: how deep your proven knowledge of a topic goes, 0 to 5, and how fresh it is. */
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
  const KEEP = { q: 0.85, p: 0.85, x: 0.85, w: 0.85, c: 0.9, s: 0.9, u: 0.9 };

  PM.LEVELS = ['Unexplored', 'Recognize', 'Recall', 'Explain', 'Apply', 'Teach'];
  /* What you may say about a topic before anything is proven: the number in the record (it never changes), the answer in the scan, the name on the map, and the height in the key of the map. */
  PM.CLAIMS = [[0, 'New to me', 'Unexplored', -0.85], [1, 'Heard of it', 'Heard of', -0.5], [1.5, 'Know some of it', 'Know some of it', -0.33], [2, 'Could explain it', 'Claimed, not proven', -0.16]];
  PM.claim = r => PM.CLAIMS.find(c => c[0] === r) || PM.CLAIMS[0];
  PM.LEVEL_NOTES = ['Nothing proven yet', 'You know it when you see it', 'You can bring it to mind unprompted', 'You can say how and why', 'You can use it on a problem you have not seen', 'You have proven it at depth, at least a month apart'];
  PM.STEPS = [0.4, 1.5, 2.5, 3.4, 4.3];                          // where each level begins
  PM.level = h => PM.STEPS.filter(x => h >= x).length;
  PM.rise = h => 0.06 + 0.94 * Math.pow(h / 5, 0.95);              // from a height of 0 to 5 to a height on the map, where the sea ends at 0

  PM.blankState = () => ({ gone: {},
    topics: {}, items: {}, lessons: {}, scan: {}, foils: {}, skills: {}, assessed: {}, days: {}, minutes: {}, asides: {}, clues: {}, flags: {}, settings: {},
    custom: {}, cards: {}, meant: {}, notes: [], said: [], mains: [], sureness: [[0, 0], [0, 0], [0, 0]], answers: 0, first: 0, last: 0
  });
  /* The recall cards of a finished lesson. One that was added to the lesson since then comes along. It has not been read yet (late), so until it is asked, nothing of it can have been kept or forgotten. */
  const later = ev => { const pool = ev.pool || [], L = pool.length && PM.lesson && PM.lesson[ev.l]; return L ? pool.concat((L.cards || []).map((c, i) => ({ q: `c:${ev.l}.${i}`, p: [c.p || L.topics[0]], late: 1 })).filter(c => !pool.some(x => x.q === c.q))) : pool; };
  const topicState = (st, id) => st.topics[id] || (st.topics[id] = { h: 0, first: 0, last: 0, right: 0, wrong: 0, items: {}, inferred: 0 });

  /* Turn one answer into evidence about a topic. `seen` is how long the memory of this very question lasts, if it was asked before:
     getting the same question right again shows that you remember it, not that you could answer a new one at that depth.
     Math problems (s:) are new every time. Explaining a topic from memory (x:) counts as the greatest depth once you can still do it a month later. */
  const learn = (T, ev, day, seen) => {
    const kind = (ev.q || '')[0], own = ev.d || 2, d = !seen || kind === 's' ? own : kind === 'x' ? (seen > 30 ? 5 : own) : Math.min(own, seen > 60 ? 3.2 : 2.4), sure = ev.c == null ? 1 : ev.c, lesson = ev.m === 'l';
    if (ev.ok) {
      T.right++;
      if (sure > 0) {                                             // a lucky guess proves nothing
        const target = lesson ? Math.min(d, 2) : d, pull = lesson ? 0.5 : sure === 2 ? 0.8 : 0.55;
        if (!T.first && !lesson) T.first = day;
        if (target > T.h) T.h += pull * (target - T.h); else T.h = Math.min(Math.max(T.h, d + 0.3), T.h + 0.08);
        if (T.h > 4.2 && !(T.first && day - T.first >= 30)) T.h = 4.2;   // the summit needs proof a month apart
        T.last = day;
      }
    } else {
      T.wrong++;
      if (d <= T.h + 0.75) T.h = Math.max(0, T.h - (sure === 2 ? 0.5 : 0.35) * Math.max(0, T.h - Math.max(0, d - 1)));
      T.last = T.last || day;
    }
  };

  /* Apply one logged event to the state. Replaying the whole log always gives the same result. */
  PM.apply = (st, ev) => {
    const day = PM.dayNumber(ev.t); let active = false;
    if (!st.first) st.first = day; st.last = Math.max(st.last, day);
    switch (ev.k) {
      case 'ans': {
        active = true; st.answers++;
        if (ev.c != null) { st.sureness[ev.c][0]++; if (ev.ok) st.sureness[ev.c][1]++; }
        /* "Fairly sure" makes a difference only the first time a question comes up: it may then have been known for years, or worked out just now. After that, right is right, and caution costs nothing. Your own questions have their own answer for it: "Got it, just." */
        const id = ev.m === 'c' && ev.ok && ev.c > 0 ? '' : ev.q || '' /* a clue comes back only if it was missed or guessed */, old = id && st.items[id], kind = id[0], unsure = ev.c === 1 && (kind === 'u' || (kind !== 'c' && !(old && old.n))), grade = !ev.ok || ev.c === 0 ? 1 : unsure ? 2 : 3;
        if (id) {
          let mem; const run = grade > 1 ? (old && old.run || 0) + 1 : 0;
          if (!old && ev.m === 'a' && grade > 1) mem = { S: grade === 3 ? 45 : 14, D: grade === 3 ? 3 : 5 };  // already known from before the app
          else if (!old && ev.m === 'd' && grade > 1) mem = { S: grade === 3 ? 45 : 14, D: grade === 3 ? 3 : 5 };
          else if (!old && kind === 'x' && grade > 1) mem = { S: 16, D: 5 };                                     // a whole topic explained: come back in a month
          else mem = next(old && !old.n && grade === 1 ? null /* missed the first time it was asked: nothing to forget yet */ : old, grade, !old ? 0 : old.late ? 1 : day - old.last);
          /* A card that was hard at first and has been right three times in a row since is not that hard any more. */
          if (run > 2 && mem.D > 5) mem.D = Math.max(5, mem.D - 0.7);
          const wrongAssess = !old && ev.m === 'a' && grade === 1;
          st.items[id] = { S: mem.S, D: mem.D, last: day, due: day + (wrongAssess ? 2 + PM.hash(id) % 20 : Math.max(kind === 'x' ? 7 : 1, gap(mem.S, KEEP[kind]))), d: Math.max(ev.d || 2, old && old.d || 0), n: (old ? old.n : 0) + 1, run, slips: (old ? old.slips : 0) + (grade === 1 ? 1 : 0), ok: !!ev.ok, c: ev.c == null ? 1 : ev.c, p: ev.p || [] };
        }
        const before = id && st.items[id].n > 1 ? st.items[id].S : 0;
        for (const t of ev.p || []) {
          const T = topicState(st, t); if (id) T.items[id] = 1;
          if (kind === 'p') { ev.ok ? T.right++ : T.wrong++; T.last = day; T.first = T.first || day; } else learn(T, ev, day, before);
        }
        if (kind === 's') { const k = st.skills[id.slice(2)] = st.skills[id.slice(2)] || { p: null, right: 0, wrong: 0, passed: 0 }; ev.ok ? k.right++ : k.wrong++; }
        break;
      }
      case 'scan': active = true; if (ev.f) st.foils[ev.p] = ev.r; else st.scan[ev.p] = ev.r; break;
      case 'step': active = true; { const L = st.lessons[ev.l] = st.lessons[ev.l] || { at: 0, done: 0 }; L.at = ev.at || 0; L.on = ev.t; } break;
      case 'done': active = true; { const L = st.lessons[ev.l] = st.lessons[ev.l] || { at: 0, done: 0 }; L.done = day; L.at = 0; L.t = ev.t; L.by = ev.by || ''; if (ev.s && !ev.by && !/^D:/.test(ev.l)) st.mains.push([ev.s, day]); /* a map drill has a rhythm of its own, and a lesson that you knew already was nobody's turn */ for (const c of later(ev)) if (!st.items[c.q]) { st.items[c.q] = { S: 1.5, D: 5, last: day, due: day + 1 + (PM.hash(c.q) % 2), n: 0, slips: 0, ok: true, c: 1, p: c.p || [], ...(c.late ? { late: 1 } : {}) }; } } break;
      case 'skill': { const k = st.skills[ev.s] = st.skills[ev.s] || { p: null, right: 0, wrong: 0, passed: 0 }; k.t = ev.t; if (ev.pass) { k.passed = day; k.p = Math.max(k.p || 0, 0.9); k.miss = 0; } else { k.tried = day; k.miss = (k.miss || 0) + 1; } st.mains.push(['maths', day]); } break;
      case 'adone': { const old = st.assessed[ev.a]; st.assessed[ev.a] = { day, t: ev.t, right: ev.right, of: ev.of, all: (old ? old.all : []).concat([[day, ev.score == null ? ev.right / Math.max(1, ev.of) : ev.score]]) }; }
        /* A skill passed long ago that a new assessment finds missing is taught again. */
        if (ev.skills) for (const [id, p] of Object.entries(ev.skills)) { const k = st.skills[id] = st.skills[id] || { p: null, right: 0, wrong: 0, passed: 0 }; k.p = p; if (p < 0.4 && k.passed && day - k.passed > 180) k.passed = 0; }
        if (ev.raise) for (const [id, h] of Object.entries(ev.raise)) { const T = topicState(st, id); T.guess = Math.min(3.3, h); T.guessed = day; T.last = T.last || day; }
        break;
      case 'aside': active = true; st.asides[ev.a] = day; break;
      case 'clue': active = true; st.clues[ev.a] = ev.ok ? 1 : 0; break;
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

  /* Freshness: average chance you would still get this topic's questions right today. */
  PM.fresh = (st, id, day) => {
    const T = st.topics[id]; if (!T) return 1; let sum = 0, n = 0;
    for (const q in T.items) { const m = st.items[q]; if (m && m.n && m.ok && m.c > 0 && !q.startsWith('p:')) { sum += recall(day - m.last, m.S); n++; } }
    return n ? sum / n : T.guess ? recall(day - T.guessed, 60) : 0.8;
  };
  /* Topics made of places (countries, rivers) count how many you can place and how many capitals you know. */
  PM.coverage = (st, id, day) => {
    const sets = PM.placeSets.filter(s => s.topic === id); if (!sets.length) return null;
    let total = 0, tested = 0, known = 0;
    for (const set of sets) for (const k of set.places) {
      const P = PM.place[k], f = st.items['p:' + k + ':find'], c = st.items['p:' + k + ':cap'], share = P.capital ? 0.6 : 1; total++;
      if (f && f.n || c && c.n) tested++;
      if (f && f.n && f.ok && f.c > 0) known += share * recall(day - f.last, f.S);
      if (c && c.n && c.ok && c.c > 0) known += (1 - share) * recall(day - c.last, c.S);
    }
    return { total, tested, known, share: known / Math.min(total, tested + 4) };
  };
  /* One good answer cannot make a mountain. How high a topic may stand depends on how many different things about it you have proven,
     with deep questions counting for more, and an explanation from memory that has lasted counting for most. */
  const CAP = [[0, 0], [1, 2], [2, 2.8], [3, 3.4], [4, 3.9], [5, 4.35], [7, 5]];
  PM.proof = (st, id) => { const T = st.topics[id]; let w = 0; if (T) for (const q in T.items) { const m = st.items[q]; if (m && m.n && m.ok && m.c > 0 && q[0] !== 'p') w += q[0] === 'x' ? (m.S > 30 ? 2.5 : 1.4) : 0.6 + 0.2 * (m.d || 2); } return w; };
  PM.ceiling = w => { for (let i = 1; i < CAP.length; i++) if (w <= CAP[i][0]) { const [a, b] = [CAP[i - 1], CAP[i]]; return a[1] + (b[1] - a[1]) * (w - a[0]) / (b[0] - a[0]); } return 5; };
  /* Proven depth after fading, 0 to 5. What an assessment only worked out from other answers (T.guess) counts until there is something better. */
  PM.height = (st, id, day) => {
    const T = st.topics[id]; if (!T) return 0;
    const fade = f => 0.55 + 0.45 * Math.min(1, f / 0.97), own = Math.min(T.h, Math.max(PM.ceiling(PM.proof(st, id)), 1.2)), h = Math.max(own > 0 ? own * fade(PM.fresh(st, id, day)) : 0, T.guess ? T.guess * fade(recall(day - T.guessed, 60)) : 0), cov = PM.coverage(st, id, day);
    return cov ? Math.min(5, cov.share * 2.45 + h * 0.51) : h;
  };
  /* The invented topics that you have judged: [name, what you said]. A few of the first ones came too close to something real. They have been replaced, and what was said about them counts for nothing. */
  PM.judged = st => PM.foils.map(([name]) => [name, st.foils['foil:' + name]]).filter(x => x[1] != null);
  /* How far to believe untested claims, from invented topics claimed and from claims later tested. */
  PM.claimTrust = st => {
    const f = PM.judged(st).map(x => x[1]); const fooled = f.length ? f.reduce((s, r) => s + (r === 2 ? 1 : r === 1.5 ? 0.7 : r === 1 ? 0.4 : 0), 0) / f.length : 0;
    let right = 0, n = 0; for (const id in st.scan) if (st.scan[id] === 2 && st.topics[id] && st.topics[id].right + st.topics[id].wrong) { n++; if (PM.level(st.topics[id].h) >= 2) right++; }
    const tested = (right + 3) / (n + 4);
    return clamp((1 - fooled) * tested, 0, 1);
  };
  /* Elevation for the map: below 0 is sea, above 0 is land. */
  PM.elevation = (st, id, day, trust) => {
    const h = PM.height(st, id, day); if (h >= PM.STEPS[0]) return PM.rise(h);
    const c = st.scan[id]; if (c === 2 || c === 1.5) { const sure = -0.34 + 0.24 * (trust == null ? PM.claimTrust(st) : trust); return c === 2 ? sure : (sure - 0.5) / 2; } if (c === 1) return -0.5;
    if (h > 0 || st.lessons && Object.keys((st.topics[id] || { items: {} }).items).length) return -0.12;
    return -0.8;
  };
  PM.standing = (st, id, day) => { const h = PM.height(st, id, day), l = PM.level(h); return l ? PM.LEVELS[l] : PM.claim(st.scan[id])[2]; };
})();
