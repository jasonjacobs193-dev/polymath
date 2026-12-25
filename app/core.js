/* Polymath: shared helpers and content registries.
   Every file adds to one global object, PM. There is no build step and nothing is downloaded at run time,
   so the app keeps working from a plain folder for as long as browsers can run JavaScript. */
globalThis.PM = {
  subjects: [], subject: {}, topics: [], topic: {}, clusters: {},
  questions: [], question: {}, byTopic: {},
  lessons: [], lesson: {}, skills: [], skill: {}, asides: [], aside: {}, clues: [], clue: {},
  placeSets: [], placeSet: {}, place: {}, programs: {}, books: {}, layout: {}, foils: [], widgets: {}, world: null
};

(function () {
  /* ---------- content registries ---------- */
  const lines = s => s.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  const put = (list, map, x) => { if (map[x.id]) throw new Error('Duplicate id: ' + x.id); map[x.id] = x; list.push(x); return x; };

  PM.addSubject = s => put(PM.subjects, PM.subject, s);

  /* rows: "id | name | one line about it" */
  PM.addTopics = (subject, cluster, rows) => {
    const c = { id: subject + '/' + cluster, name: cluster, subject, topics: [] };
    PM.clusters[c.id] = c;
    for (const l of lines(rows)) {
      const [id, name, blurb] = l.split('|').map(x => x.trim());
      const t = put(PM.topics, PM.topic, { id, name, blurb: blurb || '', subject, cluster: c.id });
      c.topics.push(t.id); PM.byTopic[id] = [];
    }
  };

  /* rows: "topic.n | depth 1-5 | question | right answer | wrong | wrong | wrong | why" */
  PM.addQuestions = rows => {
    for (const l of lines(rows)) {
      const p = l.split('|').map(x => x.trim());
      const topic = p[0].slice(0, p[0].lastIndexOf('.'));
      const q = put(PM.questions, PM.question, { id: p[0], topic, depth: +p[1], q: p[2], options: p.slice(3, -1), why: p[p.length - 1] });
      (PM.byTopic[topic] = PM.byTopic[topic] || []).push(q.id);
    }
  };

  PM.addLesson = l => put(PM.lessons, PM.lesson, l);
  /* Every math question is a fresh problem, so solving even an easy one is more than recognizing it: 1 and 2 count as depth 3, 3 and 4 as depth 4. */
  PM.addSkill = s => put(PM.skills, PM.skill, Object.assign(s, { depth: [0, 3, 3, 4, 4, 5][s.depth] }));
  PM.addAside = a => put(PM.asides, PM.aside, a);

  /* rows: "id | topic | clue | answer; other accepted answers | how you could have worked it out" */
  PM.addClues = rows => {
    for (const l of lines(rows)) {
      const [id, topic, clue, answers, how] = l.split('|').map(x => x.trim());
      put(PM.clues, PM.clue, { id, topic, clue, answers: answers.split(';').map(x => x.trim()), how });
    }
  };

  PM.addPlaces = set => {
    set.places = [];
    for (const l of lines(set.rows)) {
      const [code, names, capitals, hook, zoom, at] = l.split('|').map(x => x.trim());
      const nm = names.split(';').map(x => x.trim()), cp = (capitals || '').split(';').map(x => x.trim()).filter(Boolean);
      const key = (set.layer === 'states' ? 'US-' : '') + code;
      PM.place[key] = { key, code, set: set.id, name: nm[0], names: nm, capital: cp[0] || '', capitals: cp, hook, zoom: zoom || '', at: at ? at.split(',').map(Number) : null };
      set.places.push(key);
    }
    delete set.rows; put(PM.placeSets, PM.placeSet, set);
  };

  /* ---------- randomness that can be replayed from a seed ---------- */
  PM.hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  PM.rng = seed => {
    let a = (typeof seed === 'string' ? PM.hash(seed) : seed) >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    return {
      next, int, bool: () => next() < 0.5,
      pick: list => list[int(0, list.length - 1)],
      nonzero: (lo, hi) => { let v = 0; while (!v) v = int(lo, hi); return v; },
      shuffle: list => { const a2 = list.slice(); for (let i = a2.length - 1; i > 0; i--) { const j = int(0, i);[a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; }
    };
  };
  PM.newSeed = () => (Math.random() * 4294967296) >>> 0;

  /* ---------- days are the user's own calendar days, not UTC ---------- */
  PM.now = () => Date.now();
  PM.dayNumber = t => { const d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * 60000) / 86400000); };
  PM.weekStart = n => n - ((n + 3) % 7);                       // Monday (day 0, 1 Jan 1970, was a Thursday)
  PM.dayLabel = n => new Date(n * 86400000).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

  /* ---------- text ---------- */
  PM.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Content text allows *italic*, **bold** and $math$. Everything else is escaped. A formula has no space just inside its dollar signs and no digit right after them, so "$15 million, about $18 an acre" stays money. */
  PM.formulas = s => String(s == null ? '' : s).split(/(\$[^\s$](?:[^$]*[^\s$])?\$(?!\d))/);
  /* a formula that nobody can draw, because thousands of brackets stand inside each other, is shown as it was written */
  const formula = part => { try { return PM.tex(part.slice(1, -1)); } catch (e) { return PM.esc(part.slice(0, 200)); } };
  PM.rich = s => PM.formulas(s).map((part, i) => i % 2
    ? formula(part)
    : PM.esc(part.replace(/(\p{L})'(?=\p{L})/gu, '$1’')).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')).join('');
  PM.plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));

  /* ---------- typed words ---------- */
  const COUNT = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' '), NTH = 'zeroth first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth'.split(' '), ROMAN = 'i ii iii iv v vi vii viii ix x xi xii xiii xiv xv xvi xvii xviii xix xx xxi'.split(' ');
  const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), DIGITS = Object.create(null); COUNT.forEach((w, i) => { DIGITS[w] = String(i); }); NTH.forEach((w, i) => { DIGITS[w] = nth(i); }); TENS.forEach((w, i) => { DIGITS[w] = String(20 + 10 * i); DIGITS[w.replace(/y$/, 'ieth')] = nth(20 + 10 * i); });
  const UNDER10 = COUNT.slice(1, 10).concat(NTH.slice(1, 10)).join('|'), COMBINED = new RegExp(`\\b(${TENS.join('|')})[ -]+(${UNDER10})\\b`, 'g'), COUNTED = new RegExp(`\\b(${Object.keys(DIGITS).join('|')})\\b`, 'g'), LETTERS = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ð: 'd', þ: 'th', ł: 'l', ı: 'i', ə: 'e', ħ: 'h' };
  /* One spelling for everything that says the same: "The Twenty-first Amendment" and "21st amendment", "World War II" and "world war two", "CO₂" and "co2", "1,000" and "a thousand". */
  const strip = s => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[ßæœøđðþłıəħ]/g, c => LETTERS[c]).replace(/&/g, ' and ').replace(/%/g, ' percent ').replace(/[’‘`ʻʼ'^]/g, '').replace(/\bno[ -]one\b/g, 'noone').replace(/\b(vs|versus)\b/g, 'v').replace(/\bww ?(i{1,2}|[12])\b/g, 'world war $1')
    .replace(COMBINED, (m, t, o) => { const n = +DIGITS[t] + parseInt(DIGITS[o], 10); return /\D/.test(DIGITS[o]) ? nth(n) : String(n); }).replace(COUNTED, w => DIGITS[w]).replace(/\ba (?=(hundred|thousand|million|billion)\b)/g, '1 ').replace(/([\d.,]*\d) (hundred|thousand|million|billion)\b/g, (m, n, u) => String(Math.round(+n.replace(/,/g, '') * { hundred: 100, thousand: 1e3, million: 1e6, billion: 1e9 }[u]) || m))
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(^|[\s(])[-−–](?=[\d.])/g, '$1minus ').replace(/[^a-z0-9]+/g, ' ').replace(/\b(minus|negative) (?=\d)/g, 'neg').replace(/\b(the|a|an|of)\b/g, ' ').replace(/\s+/g, ' ').trim().replace(/ ([ivx]+)\b/g, (m, r) => ROMAN.includes(r) ? ' ' + (ROMAN.indexOf(r) + 1) : m);
  PM.normal = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[’‘`']/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|a|an|of)\b/g, ' ').replace(/\s+/g, ' ').trim();      // for searching, where half a word must be enough
  /* How many slips turn one word into the other. Two letters the wrong way round are one slip. */
  const slips = (a, b) => {
    const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9; const d = [Array.from({ length: n + 1 }, (_, j) => j)];
    for (let i = 1; i <= m; i++) { d[i] = [i]; for (let j = 1; j <= n; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } }
    return d[m][n];
  };
  const COMPASS = new Set('north south east west northeast northwest southeast southwest northern southern eastern western'.split(' ')), room = n => n < 5 ? 0 : n < 8 ? 1 : n < 12 ? 2 : 3;
  const kin = (a, b) => { const [s, l] = a.length < b.length ? [a, b] : [b, a]; return s.length > 2 && l.startsWith(s) && /^(s|es|n|an|ian|d|ed|ic|al)$/.test(l.slice(s.length)); };      // glacier and glaciers, India and Indian
  /* Words that look like slips of each other and mean something else, often the opposite. */
  const APART = new Set('conduction convection induction deduction inductive deductive endothermic exothermic ectothermic endotherm exotherm ectotherm hypertonic hypotonic isotonic hypothermia hyperthermia hypothesis hyperbola hyperbole parabola parable biotic abiotic mitosis meiosis stalactite stalactites stalagmite stalagmites sulfide sulfite sulfate nitride nitrite nitrate chloride chlorite chlorate phosphide phosphite phosphate anion cation cathode anode proton photon neutron neuron electron fission fusion alkane alkene alkyne ethane ethene ethyne ethanol methane methanol propane butane glucose glycogen glucagon glycerol ureter urethra genotype phenotype prokaryote eukaryote prokaryotic eukaryotic haploid diploid transcription translation troposphere stratosphere epicenter hypocenter aphelion perihelion apogee perigee meteor meteorite meteoroid refraction reflection diffraction concave convex centripetal centrifugal absorption adsorption latitude longitude altitude organic inorganic aerobic anaerobic autotroph heterotroph autotrophic heterotrophic afferent efferent ellipse ellipsis eclipse numerator denominator radius radium radian sine cosine tangent secant cosecant cotangent integer integral interstate intrastate emigration immigration emigrant immigrant progressive regressive unicameral bicameral monogamy polygamy paleolithic neolithic mesolithic matriarchy patriarchy patrician plebeian secession succession prosecution persecution inflation deflation import export imports exports majority minority plurality nationalism rationalism imperialism empiricism taoism maoism fascism racism monet manet assonance consonance sonnet sonata neurosis psychosis psychology psychiatry anterograde retrograde ontology deontology etymology entomology epistemology astronomy astrology aesthetic ascetic prologue epilogue protagonist antagonist capital capitol'.split(' '));
  /* Everything that is an answer or a choice somewhere in the app. Whoever types one of these for something else is mistaken and has not mistyped. */
  let names = null; PM.newNames = () => { names = null; };
  const known = () => {
    if (names) return names; names = new Set(); const add = x => { if (typeof x === 'string' && x.length < 60) names.add(strip(x)); }, all = l => { if (Array.isArray(l)) l.forEach(add); };
    for (const P of Object.values(PM.place)) { all(P.names); all(P.capitals); } PM.topics.forEach(T => add(T.name)); PM.questions.forEach(q => all(q.options)); PM.clues.forEach(c => all(c.answers));
    for (const L of PM.lessons) { (L.steps || []).forEach(s => { all(s.options); if (s.t === 'type') all(s.a); }); (L.cards || []).forEach(c => { if (typeof c.a === 'string') all(c.a.split(';')); all(c.o); }); } return names;
  };
  const wordsOf = x => typeof x === 'string' ? strip(x).split(' ') : x && typeof x === 'object' ? Object.values(x).flatMap(wordsOf) : [], lessonWords = new WeakMap();
  const around = card => { const m = card && /^[cl]:(.+)\.\d+$/.exec(card.id || ''), L = m && PM.lesson[m[1]]; if (!L) return null; if (!lessonWords.has(L)) lessonWords.set(L, new Set(wordsOf(L))); return lessonWords.get(L); };
  /* Typed answers: forgiving about accents, "the", the way numbers are written and small slips of spelling. Strict about short words, numbers and directions, and about any word that would be another answer:
     Zambia for Gambia, or, in a lesson that speaks of both, exothermic for endothermic. */
  PM.textMatch = (typed, accepted, card) => {
    const t = strip(typed), want = accepted.map(strip).filter(Boolean), raw = PM.normal(typed), exact = s => String(s).trim().toLowerCase(); if (!t) return !!exact(typed) && accepted.some(a => exact(a) === exact(typed)); if (want.includes(t)) return true;      // π, or a word in Greek letters, has to be the same
    if (/^\d+$/.test(t) && accepted.some(a => { const m = /^\s*([\d,]+) +([a-z]+)( [a-z]+)*\s*$/.exec(a); return !!m && !/^(bce?|ce|ad)$/.test(m[2]) && strip(m[1]) === t; })) return true;      // 300, where 300 miles is meant
    if (/\d/.test(t) && PM.checkMaths && !/\bbce?\b/.test(t) && accepted.some(a => /^\s*[-−]?([\d,]*\.?\d+\s*%?|\d+\/\d+)\s*$/.test(a) && PM.checkMaths(typed, PM.plainAnswer(a)) === true)) return true;
    if (known().has(t)) return false; const nearby = around(card), solid = s => s.replace(/ /g, '');
    const near = (a, b) => a === b || kin(a, b) || (!/\d/.test(a + b) && !(a in DIGITS) && !APART.has(a) && !(COMPASS.has(a) && COMPASS.has(b)) && !(nearby && nearby.has(a)) && slips(a, b) <= room(b.length));
    const close = (x, y) => { const a = x.split(' '), b = y.split(' '); return a.length === b.length ? b.every((w, i) => near(a[i], w)) : !/\d/.test(x + y) && near(solid(x), solid(y)); };
    if (want.some(w => close(t, w))) return true;
    return accepted.map(PM.normal).some(a => { const l = a.split(' '); return l.some(w => w in DIGITS) && l.length === raw.split(' ').length && close(raw, a); });      // a slip inside a number word: fourteeth
  };

  /* ---------- tiny DOM builder (strings become text, never markup) ---------- */
  PM.el = (tag, attrs, ...kids) => {
    const svg = ['svg', 'g', 'path', 'circle', 'line', 'rect', 'polyline', 'polygon', 'text', 'defs', 'clipPath', 'ellipse', 'tspan', 'marker'].includes(tag);
    const n = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'html') n.innerHTML = v; else if (k === 'class') n.setAttribute('class', v);
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (k === 'value' && 'value' in n) n.value = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    const add = c => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(add); else n.append(c.nodeType ? c : String(c)); };
    kids.forEach(add); return n;
  };
})();
