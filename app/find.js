/* Finding a topic by whatever somebody calls it: its name, another name for it (content/names.js), a place on its maps, or, if nothing else fits, a word in its lessons and questions.
   Every word that was typed has to begin a word of the topic. A slip of the finger is forgiven only in longer words, and only when nothing fits without it. */
(function () {
  /* The words of a text, in any alphabet. Accents, capitals and the endings of plurals do not count. */
  const words = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[’‘`']s(?!\p{L})/gu, '').replace(/[’‘`']/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const SMALL = new Set(['the', 'a', 'an', 'of', 'and', 'in', 'to', 'for', 'on', 'is', 'what', 'how']), big = w => { const l = w.filter(x => !SMALL.has(x)); return l.length ? l : w; };
  const root = w => w.length < 4 ? w : w.replace(/ies$/, 'y').replace(/(s|x|z|ch|sh)es$/, '$1').replace(/([^siu])s$/, '$1');
  const form = s => { const w = big(words(s)), r = w.map(root); return { w, r, one: r.join('') }; };
  /* Two forms of each text: as it is, and with numbers in one spelling, for "World War II", "world war two" and "WW2". */
  const COUNTED = /\d|\bww|\b[ivx]+\b|(ne|wo|ree|our|ve|ix|en|ght|ty|een|rst|ond|rd|th|red|and|ion)\b|\bst\b|\bmt\b/i, forms = s => { const a = form(s); if (!COUNTED.test(s)) return [a]; const b = form(PM.plain(s)); return b.w.length && b.one !== a.one ? [a, b] : [a]; };
  /* 0: the same; 1: its words in this order; 1.4: its words; 1.6 and 1.8: it, or one of its words, begins like this; 2: every word begins one of its words; 9: no */
  const fit = (q, t) => {
    if (t.one === q.one) return 0; const n = t.r.length; let at = 9;
    for (let i = 0; i < n; i++) { let j = ''; for (let k = i; k < n && j.length < q.one.length; k++) { j += t.r[k]; if (j === q.one) return 1; } if (t.w.slice(i).join('').startsWith(q.w.join(''))) at = Math.min(at, i ? 1.8 : 1.6); }
    return q.r.every(x => t.r.includes(x)) ? Math.min(at, 1.4) : at < 9 ? at : q.w.every((x, i) => t.w.some(w => w.startsWith(x)) || t.r.includes(q.r[i])) ? 2 : 9;
  };
  const best = (Q, T) => { let b = 9; for (const q of Q) for (const t of T) { b = Math.min(b, fit(q, t)); if (!b) return b; } return b; };

  /* What comes with the app is cut into words only once. */
  let KNOWN = null, DEEP = null; const own = t => ({ name: forms(t.name), line: forms(t.blurb || ''), names: (PM.names[t.id] || []).map(n => [n, forms(n)]), places: [] });
  const known = () => { if (KNOWN) return KNOWN; KNOWN = {}; for (const t of PM.topics) KNOWN[t.id] = own(t); for (const p of Object.values(PM.place)) { const k = KNOWN[(PM.placeSet[p.set] || {}).topic]; if (k) for (const n of p.names.concat(p.capitals)) k.places.push([n, forms(n)]); } return KNOWN; };
  const deep = () => {
    if (DEEP) return DEEP; DEEP = {}; const add = (id, ...texts) => { const s = DEEP[id] || (DEEP[id] = new Set()); for (const t of texts.flat(9)) if (typeof t === 'string') for (const w of words(t)) s.add(w); };
    PM.questions.forEach(q => add(q.topic, q.q, q.options, q.why)); PM.clues.forEach(c => add(c.topic, c.clue, c.answers, c.how)); PM.asides.forEach(a => add(a.topic, a.title, a.text, a.q, a.why)); PM.skills.forEach(s => add(s.topic, s.name, s.about));
    PM.lessons.forEach(l => l.topics.forEach(id => add(id, l.title, l.cards.map(c => [c.q, c.a]), l.steps.map(s => [s.title, s.text, s.q, s.why])))); for (const k in DEEP) DEEP[k] = [...DEEP[k]]; return DEEP;
  };
  const near = (x, w) => { const may = x.length > 8 ? 2 : x.length > 4 ? 1 : 0; let b = 9; if (!may) return w.startsWith(x) ? 0 : 9; for (let l = x.length - may; l <= x.length + may; l++) if (l <= w.length) b = Math.min(b, PM.slips(x, w.slice(0, l)) + (l < w.length ? 0.1 : 0)); return b <= may + 0.1 ? b : 9; };

  /* [{ t: the topic, by: the other name that fits, how }], the best first.
     how: 0 its name, 1 another name, 2 a place on its maps, 3 the line about it or its subject, 4 only a word in its lessons and questions, 5 only something similar */
  PM.find = (text, state) => {
    const Q = forms(text), all = PM.allTopics(state), K = known(), out = []; if (!Q[0].w.length) { const k = String(text).trim(); return k ? all.filter(t => t.name.includes(k)).map(t => ({ t, by: '', how: 0, at: 1 })) : []; }
    const hits = Q => { const out = []; let n = 0; for (const t of all) {
      const k = !t.custom && K[t.id] || own(t), a = best(Q, k.name); let at = a, by = '', how = a < 9 ? 0 : 9;
      for (const [name, f] of k.names) { const b = best(Q, f) + 0.5; if (b < at) { at = b; by = name; how = 1; } }
      if (how > 1) for (const [name, f] of k.places) { const b = best(Q, f) + 3; if (b < at) { at = b; by = name; how = 2; } }
      if (how > 3) { const S = forms(PM.subject[t.subject].name), F = [...k.name, ...k.line, ...S, ...k.names.flatMap(x => x[1])]; if (best(Q, k.line) < 9) { at = 6; how = 3; } else if (best(Q, S) < 9) { at = 6.5; how = 3; } else if (Q.some(q => q.w.length > 1 && q.w.every((x, i) => F.some(f => f.r.includes(q.r[i]) || f.w.some(w => w.startsWith(x)))))) { at = 7; how = 3; } }
      if (how < 9) out.push({ t, by, how, at, n: n++ });
    } return out; };
    out.push(...hits(Q)); const few = Q[0].w;
    if (!out.length && few.every(x => x.length > 2)) for (const t of all) { const d = deep()[t.id]; if (d && few.every(x => d.some(w => w.startsWith(x) || root(w) === root(x)))) out.push({ t, by: '', how: 4, at: 8, n: out.length }); }
    if (!out.length && few.length > 1) { const some = few.filter(x => x.length > 3 && hits([{ w: [x], r: [root(x)], one: root(x) }]).length); if (some.length && some.length < few.length) out.push(...hits([{ w: some, r: some.map(root), one: some.map(root).join('') }]).map(x => Object.assign(x, { how: 5 }))); }
    if (!out.length) {
      for (const t of all) { const k = !t.custom && K[t.id] || own(t); let at = 9, by = ''; for (const [name, f, mine] of [[t.name, k.name, 1], ...k.names, ...k.places]) for (const q of Q) for (const x of f) { const b = q.w.reduce((s, y) => s + Math.min(...x.w.map(w => near(y, w))), 0); if (b < at) { at = b; by = mine ? '' : name; } } if (at < 9) out.push({ t, by, how: 5, at, n: out.length }); }
      const top = Math.min(...out.map(x => x.at)); out.splice(0, out.length, ...out.filter(x => x.at < top + 0.5));
    }
    out.sort((a, b) => a.at - b.at || a.n - b.n); return out.length && out[0].at <= 2.5 ? out.filter(x => x.at < 7) : out;
  };
  /* What has to be said above the topics that were found. */
  PM.foundBy = (text, hits) => !hits.length ? `Nothing on the map fits “${text}.”` : hits[0].how === 4 ? `No topic is called “${text}.” The word comes up in:` : hits[0].how === 5 ? `Nothing on the map is called “${text}.” Perhaps you mean:` : '';
  /* Topics that are probably meant by this name, before somebody puts it on the map a second time. */
  PM.alike = (name, state, but) => PM.find(name, state).filter(x => x.how < 2 && x.at <= 1.5 && x.t.id !== but).slice(0, 3);
  /* Two names for the same thing, in any alphabet. */
  PM.sameName = (a, b) => { const x = words(a).join(''), y = words(b).join(''), s = z => form(z).one; return x || y ? x === y || s(a) === s(b) : String(a).trim() === String(b).trim(); };
})();
