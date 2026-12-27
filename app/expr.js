/* Reads math the way people type it, checks answers by value, and turns TeX into MathML for display. */
(function () {
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x), arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan, ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, root: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs };
  const NAMES = Object.keys(FN).concat('pi').sort((a, b) => b.length - a.length), TRIG = /^(a|arc)?(sin|cos|tan|sec|csc|cot)$/;

  /* ---------- what people type, in one spelling ---------- */
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣ', LOW = '0123456789+-nx', RAISED = new RegExp(`[${SUP}]+`, 'g');
  const plain = s => String(s).replace(/[º˚]/g, '°').replace(/[¼-¾⅐-⅞]/g, c => ` ${c.normalize('NFKC').replace('⁄', '/')} `).replace(RAISED, m => `^(${[...m].map(c => LOW[SUP.indexOf(c)]).join('')})`)
    .replace(/[\u2010-\u2015\u2212\uFE63\uFF0D]/g, '-').replace(/[×·⋅∙•∗]/g, '*').replace(/[÷⁄∕]/g, '/').replace(/[’‘′´`]/g, "'").replace(/[≈≅~]/g, '=').replace(/√/g, 'sqrt').replace(/∛/g, 'cbrt').replace(/π/gi, 'pi')
    .replace(/\*\*/g, '^').replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/\s+/g, ' ').replace(/[\s.,;:!]+$/, '').trim();

  const E = { t: 'n', v: Math.E, name: 'e' };
  /* `letter` decides what a letter that is not part of a name stands for. */
  const tokens = (s, how) => {
    const out = []; let i = 0, m;
    while (i < s.length) {
      const c = s[i], rest = s.slice(i), last = out[out.length - 1];
      if (c === ' ') { i++; continue; }
      if ((m = /^(\d+) (\d+) ?\/ ?(\d+)(?![\d.^])/.exec(rest)) && +m[2] < +m[3] && !(last && /[\^/]/.test(last.t))) { out.push({ t: 'n', v: +m[1] + m[2] / m[3], as: `${m[1]}\\frac{${m[2]}}{${m[3]}}` }); i += m[0].length; continue; }      // a mixed number: 1 7/24
      if ((m = /^(\d+\.?\d*|\.\d+)/.exec(rest))) { out.push({ t: 'n', v: parseFloat(m[0]), as: m[0] }); i += m[0].length; continue; }
      if (/[a-z]/i.test(c)) {
        const low = rest.toLowerCase(), name = NAMES.find(n => low.startsWith(n));
        if (!name) { out.push(how.letter ? how.letter(c) : c === 'e' ? E : { t: 'v', v: c }); i++; continue; }
        i += name.length; if (name === 'pi') { out.push({ t: 'n', v: Math.PI, name }); continue; }
        const f = { t: 'f', v: name === 'log' && how.ln ? 'ln' : name }; out.push(f);
        if (name === 'log' && (m = /^ ?_ ?(?:\(([^()]+)\)|(\d+\.?\d*|[a-z]))|^(\d+)(?= ?\(| [\w(])/i.exec(s.slice(i)))) { f.v = 'log'; f.base = parse(m[1] || m[2] || m[3], how); i += m[0].length; }      // log_2(8), log2(8)
        continue;
      }
      if ('+-*/^()|'.includes(c)) { out.push({ t: c }); i++; continue; }
      throw new Error('Unexpected "' + c + '"');
    }
    return out;
  };

  /* The text as a tree. Some things that people type can be read in two ways. The options read them the other way, to find out what was meant:
     exp: an exponent takes in what follows it (e^-2t), and with 2 also a division (x^1/2). den: the bottom of a fraction takes in what follows it (1/2x), and with 2 a whole sum (1/x+3). */
  const parse = (text, how) => {
    how = how || {}; const tk = tokens(text, how); let p = 0; if (!tk.length) throw new Error('Empty');
    const peek = t => tk[p] && tk[p].t === t, take = t => peek(t) ? tk[p++] : null, starts = () => tk[p] && ['n', 'v', 'f', '('].includes(tk[p].t);
    const two = (op, a, b) => ({ op, a, b }), beside = a => { while (starts()) a = two('*', a, power()); return a; };
    const sum = () => { let a = product(); for (;;) { const o = take('+') || take('-'); if (!o) return a; a = two(o.t, a, product()); } };
    const product = () => { let a = signed(); for (;;) { if (take('*')) a = two('*', a, signed()); else if (take('/')) a = two('/', a, how.den === 2 ? sum() : how.den ? beside(signed()) : signed()); else if (starts()) a = two('*', a, power()); else return a; } };
    const signed = () => take('-') ? { op: 'neg', a: signed() } : take('+') ? signed() : power();
    const power = () => { const a = base(); if (!take('^')) return a; let b = how.exp ? beside(signed()) : signed(); if (how.exp === 2 && take('/')) b = two('/', b, signed()); return two('^', a, b); };
    const base = () => {
      const k = tk[p++]; if (!k) throw new Error('Incomplete'); if (k.t === 'n') return { op: 'n', v: k.v, name: k.name, as: k.as }; if (k.t === 'v') return { op: 'v', v: k.v };
      if (k.t === '(') { const a = sum(); if (!take(')')) throw new Error('Missing )'); return a; } if (k.t === '|') { const a = sum(); if (!take('|')) throw new Error('Missing |'); return { op: 'f', f: 'abs', a }; }
      if (k.t !== 'f') throw new Error('Unexpected ' + k.t);
      const f = { op: 'f', f: k.v, base: k.base }; if (take('^')) f.pow = signed(); if (peek('(')) f.a = base(); else { f.a = power(); while (tk[p] && (tk[p].t === 'n' || tk[p].t === 'v')) f.a = two('*', f.a, power()); }
      if (f.pow && f.pow.op === 'neg' && f.pow.a.v === 1 && /^(sin|cos|tan)$/.test(f.f)) { f.f = 'arc' + f.f; f.pow = null; } return f;
    };
    const tree = sum(); if (p < tk.length) throw new Error('Extra text'); return tree;
  };
  const val = (n, e) => {
    switch (n.op) {
      case 'n': return n.v; case 'neg': return -val(n.a, e); case 'v': if (!(n.v in e)) throw new Error('Unknown ' + n.v); return e[n.v];
      case '+': return val(n.a, e) + val(n.b, e); case '-': return val(n.a, e) - val(n.b, e); case '*': return val(n.a, e) * val(n.b, e); case '/': return val(n.a, e) / val(n.b, e); case '^': return Math.pow(val(n.a, e), val(n.b, e));
      default: { const a = val(n.a, e), v = n.base ? Math.log(a) / Math.log(val(n.base, e)) : FN[n.f](a); return n.pow ? Math.pow(v, val(n.pow, e)) : v; }
    }
  };
  /* Returns a function of {x: 2, ...}. Throws if the text is not a complete expression. */
  PM.parseExpr = (src, how) => { const tree = parse(plain(src), how), f = e => val(tree, e || {}); f.tree = tree; return f; };

  /* ---------- is it finished? ---------- */
  const any = (n, f) => f(n) || ['a', 'b', 'pow', 'base'].some(k => n[k] && any(n[k], f)), bare = n => n.op === 'neg' ? bare(n.a) : n;
  const digits = n => { const k = bare(n); return k.op === 'n' && !k.name; }, sums = n => '+-'.includes(bare(n).op), terms = n => sums(n) ? terms(bare(n).a).concat(terms(bare(n).b)) : [n];
  const factors = n => { const k = bare(n); return k.op === '*' ? factors(k.a).concat(factors(k.b)) : k.op === '/' ? factors(k.a) : [k]; };
  const ratio = n => { const k = bare(n); return digits(k) || (k.op === '/' && digits(k.a) && digits(k.b)); }, ten = n => { const k = bare(n); return k.op === '^' && k.a.op === 'n' && k.a.v === 10 && digits(k.b); };
  const single = (n, whole) => { const k = bare(n), one = whole ? digits : ratio; return one(k) || ten(k) || (k.op === '*' && one(k.a) && ten(k.b)) || (!whole && mixed(k)); };      // one number: 12, 3/4, 1 1/2, 1+1/2, 0.75, 3*10^5. For a whole number, 24/2 is not finished
  /* 1+3/8 or -1-3/8: a mixed number, written as a sum. On the app's own keys there is no space. */
  const mixed = k => { const part = k.b && bare(k.b); return ((k.op === '+' && k.a.op === 'n') || (k.op === '-' && k.a.op === 'neg' && k.a.a.op === 'n')) && k.b.op !== 'neg' && Number.isInteger(bare(k.a).v) && part.op === '/' && digits(part.a) && digits(part.b) && part.a.v < part.b.v; };
  const rational = v => { if (Math.abs(v - +v.toPrecision(11)) <= 1e-15 * Math.abs(v)) return true; for (let d = 1; d <= 1300; d++) { const k = v * d; if (Math.abs(k - Math.round(k)) < 1e-14 * Math.max(1, Math.abs(k))) return true; } return false; };
  const fixed = n => !any(n, x => x.op === 'v' || x.op === 'f' || !!x.name);
  /* Arithmetic between plain numbers that somebody could still do: 4*16pi, 3^2, 5+2. */
  const undone = n => any(n, x => (x.op === '*' && factors(x).filter(digits).length > 1) || ('+-^'.includes(x.op) && fixed(x.a) && fixed(x.b) && rational(val(x, {}))));
  const SPOTS = [0.7, 1.3, 2.1], at = i => new Proxy({}, { has: () => true, get: (o, k) => SPOTS[i] + (String(k).charCodeAt(0) % 7) * 0.13 });
  const alike = (a, b) => { const r = SPOTS.map((s, i) => val(a, at(i)) / val(b, at(i))); return r.every(x => isFinite(x) && Math.abs(x - r[0]) < 1e-9 * (1 + Math.abs(r[0]))); };
  const uncombined = n => any(n, x => { if (!'+-'.includes(x.op)) return false; const l = terms(x); return l.some((a, i) => l.slice(i + 1).some(b => alike(a, b))); });      // 21x - 14x
  const grouped = n => any(n, x => '*/^'.includes(x.op) && (sums(x.a) || sums(x.b)));      // a sum in parentheses that is still multiplied, divided or raised
  const count = (n, f) => (f(n) ? 1 : 0) + ['a', 'b', 'pow', 'base'].reduce((k, x) => k + (n[x] ? count(n[x], f) : 0), 0);

  /* ---------- hints: the answer is neither right nor wrong, but should be typed differently ---------- */
  function Hint(text) { this.hint = text; }
  const SAY = {
    num: 'I cannot read that yet. Type a number, such as 12, -0.75, 3/4, 1 1/2, sqrt(3)/2 or 2pi.', expr: 'I cannot read that yet. Try something like -2x^2 + 5, 3/(x + 1), sqrt(x) or e^(2x).', list: 'I cannot read that yet. Type the numbers with a comma between them, such as 3, -4.',
    finish: 'Right so far, but not finished. Work it out to one number or fraction.', simplify: 'Right so far, but not finished. Simplify it as far as you can.', expand: 'Right so far, but not finished. Multiply out the parentheses and combine like terms.', single: 'Right so far, but not finished. Write it as one fraction, as simple as you can.', trig: 'Right so far, but not finished. Give its value, without the trig function.',
    exp: 'I read that differently from what you may mean. Put the whole exponent in parentheses, as in e^(2x).', den: 'I read that differently from what you may mean. Put the whole bottom of the fraction in parentheses, as in 1/(2x).', top: 'I read that differently from what you may mean. Put the whole top of the fraction in parentheses, as in (x + 1)/2.', mixed: 'For a mixed number, type a space between the whole number and the fraction, as in 1 1/2.', ln: 'Here, log has base 10. Type ln for the natural logarithm, or give the base, as in log_2(8).',
    percent: 'The question asks for a percent, so multiply by 100.', radians: 'The question asks for radians. A full turn is 2pi of them.', nopercent: 'The question does not ask for a percent, so leave out the percent sign.', more: 'Close, but give one more decimal place, or a fraction.', round: 'Close, but check how you rounded the last digit. You can also type a fraction.', letters: 'The answer is a number, with no letters in it.', plusminus: 'Type one number, without the plus or minus.', pair: 'This needs two numbers, with a comma between them.', comma: 'Put a comma between the numbers.', equation: 'Type only the answer, without the rest of the equation.', open: 'A parenthesis is still open. Close it where it should end.', other: x => `That says what ${x} is. The question asks for something else.`, uses: v => `The answer uses ${v}, and no other letters.`
  };
  /* The same hints for somebody who types with the app's own keys. Those have √, π and no space. */
  const KEYS = {
    [SAY.num]: 'I cannot read that yet. Type a number, such as 12, −0.75, 3/4, 1+1/2, √3/2 or 2π.', [SAY.expr]: 'I cannot read that yet. Try something like −2x^2+5, 3/(x+1), √(x) or e^(2x).', [SAY.mixed]: 'For a mixed number, type a plus between the whole number and the fraction, as in 1+1/2. One fraction, such as 3/2, is fine too.',
    [SAY.ln]: 'Here, log has base 10. Use ln for the natural logarithm. For any other base, divide, as in ln(8)/ln(2).', [SAY.radians]: 'The question asks for radians. A full turn is 2π of them.'
  };
  PM.onKeys = text => KEYS[text] || String(text).replace(/sqrt\((\w+)\)/g, '√$1');
  const LABEL = /^(d?[a-z]{1,2}(_?\d)?'*(\([a-z]([+-][a-z])?\))?|d[a-z]?\/d[a-z]([a-z](\([a-z]\))?)?|f\([a-z]\+h\)-f\([a-z]\)|[a-z]{3,})?$/i;
  /* "x = 5" or "f'(x) = 5": what is before the equals sign, and what is after it. */
  const unlabel = s => {
    const i = s.lastIndexOf('='); if (i < 0) return ['', s]; let left = s.slice(0, i).replace(/[= ]+/g, ''), right = s.slice(i + 1).trim(); if (/^[a-z]$/i.test(right) && !/[a-z]/i.test(left)) [left, right] = [right, left];
    if (!LABEL.test(left.replace(/\^\(?-1\)?/, '')) && /[a-z]/i.test(left)) throw new Hint(SAY.equation); return [left, right];
  };

  /* ---------- numbers ---------- */
  const KNOWN = new RegExp(`^(${NAMES.join('|')}|e)+$`, 'i'), CONSTANT = /^(pi|e)+$/i;
  /* Takes off what may stand around a number: $, commas in thousands, and units. */
  const strip = s => {
    s = s.replace(/[$£€¢°]/g, ' ').replace(/%|\bper ?cent\b/gi, ' ').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(\d)e([+-]?\d+)/gi, '$1*10^($2)').replace(/(\d) ?x ?(?=10\b)/gi, '$1*').replace(/(\d) and (?=\d+ ?\/)/i, '$1 ').replace(/^(\d+) ?(?:in|out of|:) ?(\d+)$/i, '$1/$2').replace(/^(?:about|around|roughly|approximately|approx\.?|it is|in|the) /i, '').replace(/\s+/g, ' ').trim();
    for (const m of s.matchAll(/[a-z]+/gi)) {
      const w = m[0], before = s.slice(0, m.index), after = s.slice(m.index + w.length); if (CONSTANT.test(w) || (KNOWN.test(w) && /[\w(|]/.test(after))) continue;
      if (/\d|pi/i.test(before) && !/\d/.test(after.replace(/\^ ?\(?-?\d\)?/g, '')) && (w.length > 1 || /^[mshgLlWJNVAKCF]$/.test(w))) return before.trim(); throw new Hint(/\d/.test(before + after) && w.length === 1 ? SAY.letters : SAY.num);
    }
    return s;
  };
  const closed = s => { let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')' && d) d--; } return s + ')'.repeat(d); };
  const near = (a, b, tol) => Math.abs(a - b) <= (tol != null ? tol : Math.max(1e-9, Math.abs(b) * 1e-9)), num = (s, how) => { const tree = parse(s, how), v = val(tree, {}); if (!isFinite(v)) throw new Error('Not a number'); return { tree, v }; };
  /* Other ways to read something ambiguous, each with the hint that settles it. */
  const top = s => { let d = 0, k = -1; [...s].forEach((c, i) => { if (c === '(') d++; if (c === ')') d--; if (c === '/' && !d) k = i; }); if (k < 0 || !/[+-]/.test(s.slice(1, k))) throw new Error('No'); return `(${s.slice(0, k)})/(${s.slice(k + 1)})`; };
  const WAYS = [[{ exp: 1 }, 'exp'], [{ exp: 2 }, 'exp'], [{ den: 1 }, 'den'], [{ den: 2 }, 'den'], [{ exp: 1, den: 1 }, 'exp'], [{ exp: 1, den: 2 }, 'exp'], [{ exp: 2, den: 1 }, 'exp'], [{ ln: true }, 'ln'], [{}, 'top', top], [{}, 'mixed', s => { if (!/^-?\d+ ?- ?\d+ ?\/ ?\d+$/.test(s)) throw new Error('No'); return s.replace(/(\d) ?- ?/, '$1 '); }]];
  const meant = (s, right) => { for (const [how, hint, change] of WAYS) { try { if (right(change ? change(s) : s, how)) return SAY[hint]; } catch (e) { /* cannot be read that way */ } } return false; };

  const number = (typed, a) => {
    if (/±|\+ ?\/ ?-/.test(typed)) throw new Hint(SAY.plusminus); const pc = /%|per ?cent/i.test(typed), s = strip(unlabel(typed)[1]), { tree, v } = num(s), k = pc && !a.pct ? 100 : 1, want = a.value * k, tol = a.tol != null ? a.tol * k : undefined;
    const d = /^-?(\d*)(?:\.(\d*))?$/.exec(s.replace(/[\s()+]/g, '')), places = d ? (d[2] || '').length : 0, unit = Math.pow(10, -places);
    const done = () => a.open ? true : rational(a.value) ? single(tree, Math.abs(a.value - Math.round(a.value)) < 1e-9) || SAY.finish : any(tree, x => x.op === 'f' && TRIG.test(x.f)) ? SAY.trig : undone(tree) ? SAY.finish : true;
    if (near(v, want, tol)) return done(); if (/°|\bdeg/i.test(typed) && near(v * Math.PI / 180, want, tol)) return SAY.radians; if (pc && !a.pct && near(v, a.value, a.tol)) return SAY.nopercent;
    if (d && (places || k > 1)) { const off = Math.abs(v - want), sure = s.replace(/\D/g, '').replace(/^0+/, '').length; if (off <= unit / 2 + 1e-9) return places + (k > 1 ? 2 : 0) >= 2 && sure >= 2 ? true : SAY.more; if (off < unit && places >= 2) return SAY.round; }      // a decimal rounded to two or more places is fine
    if (a.pct && !pc && (near(v * 100, want, tol) || (d && Math.abs(v * 100 - want) <= unit * 50 && places > 1))) return SAY.percent;
    return single(tree) && !/-.*\d-|\d ?-/.test(s) ? false : meant(s, (t, how) => near(num(t, how).v, want, tol));
  };
  PM.value = s => num(strip(unlabel(plain(s))[1])).v;

  /* Lessons give an answer as text: "-2", "3/4", "2.7" or "2x^2 - 5". A decimal also accepts whatever rounds to it, and `tol` says how far off a rounded answer may be. */
  PM.plainAnswer = (a, tol) => {
    if (a && typeof a === 'object') return a; const s = String(a), d = /^\s*-?[\d,]*\.(\d+)\s*$/.exec(s); let v = NaN; try { v = PM.value(s); } catch (e) { /* an expression, then */ }
    if (isFinite(v)) return { kind: 'num', value: v, tol: tol != null ? tol : d ? 0.5 * Math.pow(10, -d[1].length) + 1e-9 : undefined, pct: /%|per ?cent/i.test(s) || undefined };
    if (/[a-z]{3}/i.test(s.replace(new RegExp(NAMES.join('|'), 'gi'), ' '))) throw new Error('Words in an answer: ' + s); const vars = new Set(); any(PM.parseExpr(s).tree, n => { if (n.op === 'v') vars.add(n.v); return false; }); return { kind: 'expr', expr: s, vars: [...vars] };
  };

  /* ---------- several numbers ---------- */
  const unwrap = s => { for (;;) { if (s[0] !== '(' || !s.endsWith(')')) return s; let d = 0, i = 0; for (; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && !--d) break; } if (i < s.length - 1) return s; s = s.slice(1, -1).trim(); } };
  const several = (typed, a) => {
    typed = typed.replace(/\+ ?\/ ?-|\+-/g, '±'); const want = a.values, pair = a.kind === 'pair'; let bits = unwrap(typed).split(/[,;]|\bor\b|\band\b/i).map(x => x.trim()).filter(Boolean);
    const names = bits.map(b => (/^([a-z]) ?=/i.exec(b) || [])[1]); if (pair && names.every(Boolean) && new Set(names).size === names.length) bits = names.map((n, i) => [n.toLowerCase(), bits[i]]).sort((p, q) => p[0] < q[0] ? -1 : 1).map(x => x[1]);
    bits = bits.map(b => unlabel(b)[1]).flatMap(x => x.includes('±') ? ['+', '-'].map(o => { const [l, r] = x.split('±'); return `${l || 0}${o}(${r})`; }) : [x]); if (!bits.length) throw new Error('Empty');
    if (bits.length === 1 && want.length > 1) { if (bits[0].replace(/ ?([*/^]) ?/g, '$1').replace(/(^| )- /g, '$1-').split(' ').filter(x => /\d/.test(x)).length >= want.length) throw new Hint(SAY.comma); if (pair) throw new Hint(SAY.pair); }
    const mark = (b, v) => number(b, { value: v, open: bits.length === 2 && typed.includes('±') }); if (bits.length !== want.length) { bits.forEach(b => mark(b, 0)); return false; }
    const all = order => { const r = bits.map((b, i) => mark(b, want[order[i]])); return r.every(x => x === true) ? true : r.includes(false) ? false : r.find(x => x !== true); };
    if (pair) return all(want.map((x, i) => i)); let best = false; const orders = (left, done) => left.length ? left.flatMap(i => orders(left.filter(j => j !== i), done.concat(i))) : [done];
    for (const o of orders(want.map((x, i) => i), [])) { const r = all(o); if (r === true) return true; best = best || r; } return best;
  };

  /* ---------- expressions ---------- */
  const same = (f, g, vars, upToConstant) => {
    const r = PM.rng(7); let n = 0, shift = null;
    for (let i = 0; i < 60 && n < 12; i++) {
      const e = {}; for (const v of vars) e[v] = 0.3 + r.next() * 2.4;
      const a = f(e), b = g(e); if (!isFinite(b)) continue; if (!isFinite(a)) return false;
      if (upToConstant) { if (shift === null) shift = a - b; if (Math.abs(a - b - shift) > 1e-6 * (1 + Math.abs(b))) return false; }
      else if (Math.abs(a - b) > 1e-6 * (1 + Math.abs(b))) return false;
      n++;
    }
    return n >= 6;
  };
  const expression = (typed, a) => {
    const vars = a.vars || ['x'], goal = PM.parseExpr(a.expr), euler = any(goal.tree, n => n.name === 'e'), [name, s] = unlabel(a.constant ? typed.replace(/(\b(a|some) )?\bconst(ant)?\b/i, 'C') : typed); if (vars.includes(name)) throw new Hint(SAY.other(name));
    /* X for x is fine, and so is e for E when the answer has an E in it. C is the constant of an integral. */
    const letter = c => { const o = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase(); if (vars.includes(c)) return { t: 'v', v: c }; if (/e/i.test(c) && (euler || !vars.includes(o))) return E; if (vars.includes(o)) return { t: 'v', v: o }; if (a.constant && /[ck]/i.test(c)) return { t: 'n', v: 0, name: 'C' }; throw new Hint(SAY.uses(vars.join(' and ') + (a.constant ? ', C for the constant' : ''))); };
    const right = (t, how) => { const tree = parse(t, Object.assign({ letter }, how)); return same(e => val(tree, e), goal, vars, a.constant) && tree; }, tree = right(s); if (!tree) return meant(s, right);
    if (a.flat && (grouped(tree) || uncombined(tree) || undone(tree))) return a.flat === 'multiply' ? SAY.expand : SAY.simplify; if (a.single && (sums(tree) || uncombined(tree))) return SAY.single;
    if (a.one && (count(tree, n => n.op === 'v') > 1 || count(tree, n => n.op === 'n') > 2 || grouped(tree))) return SAY.simplify; if (a.short && s.replace(/\^\((-?\w+)\)/g, '^$1').replace(/[ *]/g, '').length > a.short) return SAY.simplify; return true;
  };

  /* answer: {kind:'num',value,tol,pct,open} {kind:'set',values} {kind:'pair',values} {kind:'expr',expr,vars,constant, and what counts as finished: flat, single, one, short}
     Returns true, false, or a hint (text) when the answer cannot be read, could mean two things, or is right but not finished. So a slip in typing is never marked wrong. */
  PM.checkMaths = (typed, a) => {
    /* A parenthesis that was never closed reaches to the end, if that makes the answer right. Otherwise it may belong somewhere else. */
    const s = plain(typed), open = closed(s) !== s; try { const v = a.kind === 'num' ? number(closed(s), a) : a.kind === 'expr' ? expression(closed(s), a) : several(closed(s), a); return open && v === false ? SAY.open : v; } catch (e) { return e.hint || SAY[a.kind === 'num' ? 'num' : a.kind === 'expr' ? 'expr' : 'list']; }
  };

  /* ---------- how the app reads what was typed, as TeX ---------- */
  const show = n => {
    const put = (x, wrap) => wrap ? `(${show(x)})` : show(x), low = x => sums(x) || x.op === 'neg';
    switch (n.op) {
      case 'n': return n.name === 'pi' ? '\\pi ' : n.name || n.as || String(n.v); case 'v': return n.v; case 'neg': return '-' + put(n.a, low(n.a));
      case '+': return `${show(n.a)} + ${put(n.b, n.b.op === 'neg')}`; case '-': return `${show(n.a)} - ${put(n.b, low(n.b))}`; case '/': return `\\frac{${show(n.a)}}{${show(n.b)}}`;
      case '*': { const b = put(n.b, low(n.b)); return `${put(n.a, sums(n.a))}${/^(\d|\\frac)/.test(b) ? ' \\cdot ' : ' '}${b}`; }
      case '^': return `${put(n.a, !(n.a.op === 'v' || (n.a.op === 'n' && !/frac/.test(n.a.as))))}^{${show(n.b)}}`;
      default: { const a = show(n.a), name = n.f.replace(/^a(?=(sin|cos|tan)$)/, 'arc'), up = n.pow ? `^{${show(n.pow)}}` : ''; if (/^(sqrt|root|cbrt)$/.test(n.f)) return up ? `(\\sqrt${n.f === 'cbrt' ? '[3]' : ''}{${a}})${up}` : `\\sqrt${n.f === 'cbrt' ? '[3]' : ''}{${a}}`; return n.f === 'abs' ? `|${a}|${up}` : `\\${name}${n.base ? `_{${show(n.base)}}` : ''}${up}(${a})`; }
    }
  };
  /* Empty when there is nothing to show: for a plain number, and for what cannot be read yet. */
  PM.reads = (typed, a) => {
    const s = closed(plain(typed)); if (!/[a-z^/(]/i.test(s)) return ''; const one = x => { const t = a.kind === 'expr' ? unlabel(x)[1] : strip(unlabel(x)[1]); return show(parse(t)); };
    try { return a.kind === 'set' || a.kind === 'pair' ? unwrap(s).split(/[,;]|\bor\b|\band\b/i).map(x => x.trim()).filter(Boolean).map(one).join(',\\ ') : one(s); } catch (e) { return ''; }
  };

  /* ---------- TeX subset -> MathML ---------- */
  const SYM = { cdot: '·', times: '×', div: '÷', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', lt: '<', gt: '>', ne: '≠', neq: '≠', ll: '≪', gg: '≫', approx: '≈', sim: '∼', simeq: '≃', cong: '≅', equiv: '≡', propto: '∝', to: '→', rightarrow: '→', longrightarrow: '⟶', leftarrow: '←', gets: '←', leftrightarrow: '↔', rightleftharpoons: '⇌', uparrow: '↑', downarrow: '↓', mapsto: '↦', Rightarrow: '⇒', implies: '⇒', Leftrightarrow: '⇔', iff: '⇔', infty: '∞', prime: '′', cdots: '⋯', ldots: '…', dots: '…', vdots: '⋮', in: '∈', notin: '∉', cup: '∪', cap: '∩', subset: '⊂', subseteq: '⊆', emptyset: '∅', partial: '∂', nabla: '∇', forall: '∀', exists: '∃', neg: '¬', land: '∧', wedge: '∧', lor: '∨', vee: '∨', perp: '⊥', parallel: '∥', angle: '∠', star: '⋆', ast: '∗', bullet: '•', langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', mid: '|', '|': '|', '{': '{', '}': '}', '%': '%', '$': '$', '&': '&', '#': '#', '_': '_' };
  const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω', hbar: 'ℏ', ell: 'ℓ' };
  const WORDS = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'exp', 'max', 'min', 'arctan', 'arcsin', 'arccos', 'det', 'gcd'], BIG = { int: '∫', oint: '∮', sum: '∑', prod: '∏' }, OVER = { vec: '→', bar: '¯', overline: '¯', hat: '^', dot: '˙', ddot: '¨', tilde: '~' }, SPACE = { quad: 1, qquad: 2, ',': 0.2, ':': 0.2, ' ': 0.2, ';': 0.3, '!': 0 }, FACE = { mathbf: 'bold', mathrm: '', mathit: '', mathsf: '', operatorname: '', textbf: 'bold', mathbb: '' }, SETS = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' };
  const DEGREE = '<mo form="postfix" lspace="0" rspace="0">°</mo>', known = w => [SYM, GREEK, BIG, OVER, SPACE, FACE].some(o => Object.prototype.hasOwnProperty.call(o, w)) || WORDS.includes(w) || ['frac', 'dfrac', 'tfrac', 'binom', 'sqrt', 'text', 'left', 'right', 'begin', 'end', 'lim', 'circ', 'degree', 'displaystyle'].includes(w);
  PM.texKnows = known;
  /* `say` hears about everything that the text gets wrong, so that a pack can be refused with a reason. */
  PM.tex = (src, say) => {
    src = String(src == null ? '' : src); say = say || (() => {}); let i = 0;
    const ws = () => { while (/\s/.test(src[i] || '')) i++; };
    const close = () => { if (i >= src.length) say('a { without its }'); i++; };
    const group = () => { ws(); if (src[i] === '{') { i++; const r = row('}'); close(); return r; } return atom() || '<mrow></mrow>'; };
    const raw = () => { ws(); let d = 0, s = ''; if (src[i] !== '{') { say('a command without its {'); return ''; } i++; for (;;) { if (i >= src.length) { say('a { without its }'); return s; } const c = src[i++]; if (c === '{') d++; if (c === '}') { if (!d) return s; d--; } s += c; } };
    const mo = (c, extra) => `<mo${extra || ''}>${PM.esc(c)}</mo>`;
    /* A minus after an opening bracket, a comma or another sign belongs to the number behind it, as in (-5, -8) = -2, and stands close to it. */
    const sign = at => { const s = src.slice(0, at).trimEnd(); return !s || /[([{,;:=<>+*\/&-]$/.test(s) || /\\(le|leq|ge|geq|lt|gt|ne|neq|approx|equiv|sim|times|cdot|div|pm|mp|to|in)$/.test(s) || s.endsWith('|') && s.split('|').length % 2 === 0; };
    const scripts = (b, big) => {
      let sub, sup;
      for (;;) { ws(); if (src[i] === '_') { i++; sub = group(); } else if (src[i] === '^') { i++; sup = (sup || '') + group(); } else if (src[i] === "'" || src[i] === '’') { i++; sup = (sup || '') + '<mo>′</mo>'; } else break; }
      if (sub == null && sup == null) return b; if (sup === DEGREE && sub == null) return `<mrow>${b}${sup}</mrow>`;      // the sign stands high by itself, so it is not raised once more
      const under = big === 'under'; if (sup) sup = `<mrow>${sup}</mrow>`; if (sub) sub = `<mrow>${sub}</mrow>`;
      if (sub != null && sup != null) return under ? `<munderover>${b}${sub}${sup}</munderover>` : `<msubsup>${b}${sub}${sup}</msubsup>`;
      if (sub != null) return under ? `<munder>${b}${sub}</munder>` : `<msub>${b}${sub}</msub>`;
      return under ? `<mover>${b}${sup}</mover>` : `<msup>${b}${sup}</msup>`;
    };
    const matrix = () => {
      const kind = raw(), end = src.indexOf('\\end', i), body = src.slice(i, end < 0 ? src.length : end); if (end < 0) { say('\\begin without \\end'); i = src.length; } else { i = end + 4; raw(); }
      const wrap = { pmatrix: '()', bmatrix: '[]', vmatrix: '||', matrix: '', cases: '{', array: '', aligned: '' }[kind]; if (wrap === undefined) say(`the environment “${kind}”, which the app does not know`); const edge = c => c ? mo(c, ' stretchy="true"') : '';
      return `<mrow>${edge((wrap || '')[0])}<mtable>${body.split('\\\\').filter((r, k, l) => r.trim() || k < l.length - 1).map(r => `<mtr>${r.split('&').map(x => `<mtd>${inner(x)}</mtd>`).join('')}</mtr>`).join('')}</mtable>${edge((wrap || '')[1])}</mrow>`;
    };
    const atom = () => {
      ws(); const c = src[i]; if (c === undefined) return '';
      if (c === '{') { i++; const r = row('}'); close(); return `<mrow>${r}</mrow>`; }
      if (c === '\\') {
        i++; const m = /^([a-zA-Z]+|[,;:! |{}%$&#_])/.exec(src.slice(i)); if (!m) { say('a \\ with nothing after it'); return ''; } const w = m[1]; i += w.length;
        if (w === 'frac' || w === 'dfrac' || w === 'tfrac') { const a = group(), b = group(); return `<mfrac${w === 'dfrac' ? ' displaystyle="true"' : ''}><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`; }
        if (w === 'binom') { const a = group(), b = group(); return `<mrow>${mo('(', ' stretchy="true"')}<mfrac linethickness="0"><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>${mo(')', ' stretchy="true"')}</mrow>`; }
        if (w === 'sqrt') { ws(); if (src[i] === '[') { let j = src.indexOf(']', i); if (j < 0) { say('a [ without its ]'); j = src.length; } const idx = src.slice(i + 1, j); i = j + 1; return `<mroot><mrow>${group()}</mrow><mn>${PM.esc(idx)}</mn></mroot>`; } return `<msqrt>${group()}</msqrt>`; }
        if (w === 'text') return `<mtext>${PM.esc(raw().replace(/\\([$%&#_{}])/g, '$1'))}</mtext>`; if (w === 'displaystyle') return '';
        if (w === 'mathbb') { const s = raw(); return `<mi>${PM.esc(SETS[s] || s)}</mi>`; } if (w in FACE) { const s = raw(); return /[\\^_]/.test(s) ? `<mrow>${inner(s)}</mrow>` : `<mi mathvariant="normal"${FACE[w] ? ' style="font-weight:bold"' : ''}>${PM.esc(s)}</mi>`; }
        if (w in OVER) return `<mover accent="true"><mrow>${group()}</mrow><mo stretchy="${w === 'overline'}">${OVER[w]}</mo></mover>`;
        if (w === 'left' || w === 'right') {
          const edge = () => { ws(); let d = src[i++]; if (d === '\\') { const k = /^([a-zA-Z]+|.)/.exec(src.slice(i)) || ['']; i += k[0].length; d = SYM[k[0]] || k[0]; } return d === '.' || d === undefined ? '' : mo(d, ' stretchy="true"' + (d === '|' ? ' lspace="0" rspace="0"' : '')); }, a = edge(); if (w === 'right') return a;
          /* the two brackets and what stands between them are one piece, so that both have the same height when an exponent follows */
          const next = /\\(left|right)(?![a-zA-Z])/g; let deep = 1, m; next.lastIndex = i; while (deep && (m = next.exec(src))) deep += m[1] === 'left' ? 1 : -1; if (!m) return a;
          const body = src.slice(i, m.index); i = m.index + m[0].length; const all = inner(body); return `<mrow>${a}${all}${edge()}</mrow>`;
        }
        if (w === 'begin') return matrix(); if (w === 'end') { raw(); say('\\end without \\begin'); return ''; }
        if (BIG[w]) return scripts(mo(BIG[w], ' largeop="true"'), w === 'int' || w === 'oint' ? '' : 'under');
        if (w === 'lim') return scripts('<mo movablelimits="false">lim</mo>', 'under') + '<mspace width="0.17em"/>';
        if (WORDS.includes(w)) return (/((^|[^\\a-zA-Z])[a-zA-Z]|[\d)}\]])\s*$/.test(src.slice(0, i - w.length - 1)) ? '<mspace width="0.17em"/>' : '') + scripts(`<mi mathvariant="normal">${w}</mi>`) + '<mspace width="0.12em"/>';      // the space comes after the exponent or the base, as in log_2 8
        if (GREEK[w]) return `<mi>${GREEK[w]}</mi>`; if (w in SPACE) return SPACE[w] ? `<mspace width="${SPACE[w]}em"/>` : '';
        if (w === 'circ' || w === 'degree') return DEGREE;
        if (!known(w)) say(`\\${w}, which the app does not know`); return mo(SYM[w] || w);
      }
      const n = /^\d+(?:[.,]\d+)*/.exec(src.slice(i)); if (n) { i += n[0].length; return `<mn>${n[0]}</mn>`; }
      i++; if (c === '}') say('a } without its {'); if (c === '$') say('a $ inside a formula');
      if (/[a-zA-Z]/.test(c)) return `<mi>${c}</mi>`;
      if (c === '-') return mo('−', sign(i - 1) ? ' form="prefix"' : ''); if (c === '*') return mo('·');
      if ('()[]'.includes(c)) return mo(c, ' stretchy="false"'); if (c === '|') return mo('|', ' stretchy="false" lspace="0" rspace="0"');
      return mo(c);
    };
    const row = stop => { let out = ''; for (;;) { ws(); if (i >= src.length || src[i] === stop) return out; const isOp = src[i] === '\\' && /^\\(o?int|sum|prod|lim)(?![a-zA-Z])/.test(src.slice(i)); const a = atom(); out += isOp ? a : scripts(a || '<mrow></mrow>'); } };
    const inner = s => { const save = [src, i]; src = s; i = 0; const r = row(null);[src, i] = save; return r; };
    return `<math>${row(null)}</math>`;
  };
})();
