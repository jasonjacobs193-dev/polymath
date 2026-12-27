/* Things to move on the pages of the math program. Each one is a function (host, options) that fills a box, as in widgets.js. */
(function () {
  const el = PM.el, W = PM.widgets, R = Math.PI / 180, { slider, line, text, named, narrow, seg, drag, num } = PM.draw;

  /* ---------- numbers ---------- */
  /* A step on the number line: a take away b. Let b shrink through 0, and the step to the left turns into one to the right. */
  W.numline = host => {
    const w = 520, h = 124, y = 78, X = v => w / 2 + v * 27, say = v => String(v).replace('-', '−'), inside = v => v < 0 ? `(${say(v)})` : say(v), bold = (c, size) => ({ 'text-anchor': 'middle', style: `font-size:${size}px;font-weight:700;fill:var(${c})` }); let a = 2, b = 3;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A number line with a step from a first number to the result of taking away a second one' }), read = el('p', { class: 'read' });
    const paint = () => {
      const c = a - b, col = b < 0 ? '--accent' : '--bar', up = y - 34, way = c > a ? 1 : -1, apart = Math.abs(b) === 1 ? 4 * way : 0, kids = [seg(6, y, w - 6, y, '--ink2', 1.5)];
      for (let v = -9; v <= 9; v++) { kids.push(seg(X(v), y - (v % 3 ? 5 : 8), X(v), y + (v % 3 ? 5 : 8), '--ink2', v ? 1.3 : 3)); if (v % 3 === 0 && v !== a && v !== c && (!v || Math.abs(v - a) > 1 && Math.abs(v - c) > 1)) kids.push(text(X(v), y + 31, say(v), { 'text-anchor': 'middle', style: 'font-size:13px;fill:var(--ink2)' })); }
      if (b) kids.push(seg(X(a), y, X(a), up, '--ink2', 1.3, '3 4'), seg(X(c), y, X(c), up, '--ink2', 1.3, '3 4'), seg(X(a), up, X(c) - way * 9, up, col, 4), el('path', { d: `M${X(c)} ${up}l${-way * 13} -8v16Z`, style: `fill:var(${col})` }), text((X(a) + X(c)) / 2, up - 13, `− ${inside(b)}`, bold(col, 16)));
      kids.push(el('circle', { cx: X(a), cy: y, r: 6, style: 'fill:var(--ink)' }), el('circle', { cx: X(c), cy: y, r: 8, style: `fill:var(${b ? col : '--ink'})` }), text(X(a) - apart, y + 32, b ? say(a) : '', bold('--ink', 15)), text(X(c) + apart, y + 32, say(c), bold(b ? col : '--ink', 15))); svg.replaceChildren(...kids);
      read.replaceChildren(el('output', {}, `${say(a)} − ${inside(b)} = ${say(c)}`), b ? `. Taking away ${say(b)} is a step of ${Math.abs(b)} to the ${b < 0 ? 'right' : 'left'}.` : '. Taking away 0 changes nothing. Below 0 the step turns around.');
    };
    host.append(svg, slider('Start at:', -4, 4, 1, a, say, v => { a = v; paint(); }), slider('Take away:', -5, 5, 1, b, say, v => { b = v; paint(); }), read); paint();
  };

  /* 1/2 and 1/3, each cut into n equal pieces of the whole. They can be counted together only when both end at a cut. */
  W.numpieces = host => {
    const w = 520, h = 190, L = 4, B = 366, H = 36, rows = [10, 62, 114], css = 'font-size:14px;font-weight:650', slim = narrow(host); let n = 5;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'Three bars: one half, one third, and both together, cut into equal pieces' }), read = el('p', { class: 'read' });
    const paint = () => {
      const half = n % 2 === 0, third = n % 3 === 0, both = half && third, fill = (x, y, wide, c) => el('rect', { x: L + x * B, y, width: wide * B, height: H, style: `fill:var(${c});fill-opacity:.42` }), kids = [fill(0, rows[0], 1 / 2, '--bar'), fill(0, rows[1], 1 / 3, '--good'), fill(0, rows[2], 1 / 2, '--bar'), fill(1 / 2, rows[2], 1 / 3, '--good')];
      for (const y of rows) { for (let i = 1; i < n; i++) kids.push(seg(L + B * i / n, y, L + B * i / n, y + H, '--ink2', 1.2)); kids.push(el('rect', { x: L, y, width: B, height: H, style: 'fill:none;stroke:var(--ink);stroke-width:2' })); }
      const end = (x, y, fits) => fits || kids.push(seg(L + B * x, y - 4, L + B * x, y + H + 4, '--bad', 3)); end(1 / 2, rows[0], half); end(1 / 3, rows[1], third); end(5 / 6, rows[2], both);
      const name = (y, s, c) => kids.push(text(L + B + 12, y + H / 2 + (slim ? 7 : 5), s, { style: `${css};fill:var(${c})` })); name(rows[0], half && n > 2 ? `1/2 = ${n / 2}/${n}` : '1/2', '--bar'); name(rows[1], third && n > 3 ? `1/3 = ${n / 3}/${n}` : '1/3', '--good'); name(rows[2], both ? `${n * 5 / 6}/${n}` : 'together', '--ink');
      if (n === 5) kids.push(seg(L + B * 2 / 5, rows[2] + H + 3, L + B * 2 / 5, rows[2] + H + 13, '--bad', 2), text(L + B * 2 / 5, rows[2] + H + (slim ? 31 : 27), '2/5', { 'text-anchor': 'middle', style: css + ';fill:var(--bad)' })); svg.replaceChildren(...kids);
      const cut = `With ${n} equal pieces, `; read.replaceChildren(...(both ? [cut + 'both end at a cut, so you can count them: ', el('output', {}, `${n / 2} + ${n / 3} = ${n * 5 / 6}`), ` pieces, or ${n * 5 / 6}/${n}.${n === 12 ? ' That is the same as 5/6.' : ''}`] : [cut + (half ? `the half is ${n / 2} of them, but the third ends between two cuts.` : third ? `the third is ${n / 3} of them, but the half ends between two cuts.` : 'both end between two cuts.') + (n === 5 ? ' And 2/5, from adding straight across, is less than the half alone.' : '')]));
    };
    host.append(svg, slider('Equal pieces in the whole:', 2, 12, 1, n, String, v => { n = v; paint(); }), read); paint();
  };


  /* ---------- algebra ---------- */

  /* |x - c| = d as a distance: a center, one point on each side of it, closer numbers between them and farther ones outside. */
  W.howfar = host => {
    const w = 520, k = narrow(host) ? 1.4 : 1, axis = 74 + 8 * k, h = axis + 14 + 18 * k, X = v => 260 + v * 30, minus = v => String(v).replace('-', '−'), size = 'font-size:13px', x = () => el('i', {}, 'x'); let c = 3, d = 4;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A number line with a center and two points at the same distance from it' }), read = el('p', { class: 'read' });
    const head = (x, y, to) => el('path', { d: `M${x} ${y}l${-9 * to} -5l0 10Z`, style: 'fill:var(--ink2)' }), dot = (v, r, tone) => el('circle', { cx: X(v), cy: axis, r, style: `fill:var(${tone});stroke:var(--paper);stroke-width:2` });
    const bars = () => c ? ['|', x(), ` ${c > 0 ? '−' : '+'} ${Math.abs(c)}|`] : ['|', x(), '|'];
    const paint = () => {
      const a = c - d, b = c + d, up = 40 + 4 * k, kids = [seg(6, axis, 514, axis, '--accent', 5)]; for (let v = -8; v <= 8; v++) { const on = v === a || v === b || v === c; kids.push(seg(X(v), axis + 4, X(v), axis + 10, '--line2', 1.5), text(X(v), axis + 12 + 13 * k, minus(v), { 'text-anchor': 'middle', style: `${size};fill:var(${on ? '--ink' : '--ink2'});font-weight:${on ? 700 : 400}` })); }
      kids.push(seg(X(a), axis, X(b), axis, '--good', 5)); if (d) for (const [e, to] of [[a, -1], [b, 1]]) kids.push(seg(X(e), up - 6, X(e), axis, '--line2', 1.5, '4 4'), seg(X(c), up, X(e) - 8 * to, up, '--ink2', 2), head(X(e), up, to), text((X(c) + X(e)) / 2, up - 9, String(d), { 'text-anchor': 'middle', style: size + ';font-weight:600' }));
      if (d) kids.push(seg(X(c), up - 6, X(c), axis, '--line2', 1.5, '4 4')); kids.push(dot(a, 7, '--ink'), dot(b, 7, '--ink'), el('circle', { cx: X(c), cy: axis, r: 6, style: 'fill:var(--paper);stroke:var(--ink);stroke-width:2.5' })); svg.replaceChildren(...kids);
      read.replaceChildren(...(d ? [el('output', {}, ...bars(), ` = ${d}`), ' for ', x(), ' = ', el('output', {}, minus(a)), ' and for ', x(), ' = ', el('output', {}, minus(b)), `. Between them the distance from ${minus(c)} is less than ${d}, and outside it is more.`] : [el('output', {}, ...bars(), ' = 0'), ' only for ', x(), ' = ', el('output', {}, minus(c)), '. Every other number has some distance from it.']));
    };
    const s = slider('Center:', -4, 4, 1, c, minus, v => { c = v; paint(); }); drag(svg, x => { c = Math.max(-4, Math.min(4, Math.round((x - 260) / 30))); s.input.value = c; s.querySelector('output').textContent = minus(c); paint(); }); host.append(svg, s, slider('Distance:', 0, 4, 1, d, String, v => { d = v; paint(); }), read); paint();
  };


  /* (x + a)(x + b) as a rectangle of four tiles. Pull at its corner. */
  W.fourtiles = host => {
    const w = 520, u = 21, x = 5.5 * u, k = narrow(host) ? 1.4 : 1, L = 150, T = 12 + 14 * k, h = T + x + 6 * u + 17, size = 'font-size:14px;font-weight:600', it = () => el('i', {}, 'x'), lim = v => Math.max(1, Math.min(6, Math.round(v))), co = n => n === 1 ? '' : String(n); let a = 3, b = 5;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A rectangle cut into four tiles' }), read = el('p', { class: 'read' });
    const tile = (x0, y0, wide, tall, tone, label) => [el('rect', { x: x0, y: y0, width: wide, height: tall, style: `fill:var(${tone});fill-opacity:.24;stroke:var(${tone});stroke-width:2` }), named(x0 + wide / 2, y0 + tall / 2 + 5 * k, label, { 'text-anchor': 'middle', style: size })];
    const paint = () => {
      const A = a * u, D = b * u, soft = size + ';fill:var(--ink2)'; svg.replaceChildren(...tile(L, T, x, x, '--accent', '*x*²'), ...tile(L + x, T, A, x, '--bar', co(a) + '*x*'), ...tile(L, T + x, x, D, '--bar', co(b) + '*x*'), ...tile(L + x, T + x, A, D, '--good', String(a * b)),
        named(L + x / 2, T - 7, '*x*', { 'text-anchor': 'middle', style: soft }), text(L + x + A / 2, T - 7, String(a), { 'text-anchor': 'middle', style: soft }), named(L - 9, T + x / 2 + 5 * k, '*x*', { 'text-anchor': 'end', style: soft }), text(L - 9, T + x + D / 2 + 5 * k, String(b), { 'text-anchor': 'end', style: soft }), el('circle', { cx: L + x + A + 5, cy: T + x + D + 5, r: 8, style: 'fill:var(--ink);stroke:var(--paper);stroke-width:2' }));
      read.replaceChildren('(', it(), ` + ${a})(`, it(), ` + ${b}) = `, it(), `² + ${co(b)}`, it(), ` + ${co(a)}`, it(), ` + ${a * b}. The two middle tiles`, a === b ? ' are equal, and they' : '', ' make ', el('output', {}, String(a + b), it()), ' together.');
    };
    const box = (label, first, f) => slider(label, 1, 6, 1, first, String, v => { f(v); paint(); }), s = box('Extra width:', a, v => { a = v; }), t = box('Extra height:', b, v => { b = v; }), set = (s, v) => { s.input.value = v; s.querySelector('output').textContent = v; };
    drag(svg, (px, py) => { a = lim((px - L - x) / u); b = lim((py - T - x) / u); set(s, a); set(t, b); paint(); }); host.append(svg, s, t, read); paint();
  };


  /* ---------- functions ---------- */
  { /* these braces keep the helpers of this section to themselves */
  const signed = (v, d) => num(v, d).replace('-', '−'), small = 'font-size:13px;fill:var(--ink2)', bold = 'font-weight:600;paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round', board = (w, h, label) => el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': label }), dot = (cx, cy, c, open) => el('circle', { cx, cy, r: 6, style: open ? `fill:var(--paper);stroke:var(${c});stroke-width:2.5` : `fill:var(${c});stroke:var(--paper);stroke-width:2` });
  /* Squared paper between two corners, and the numbers at its axes, every `n` squares. The numbers are drawn last, so that no curve hides them. */
  const paper = (X, Y, [x0, x1], [y0, y1]) => { const out = []; for (let x = Math.ceil(x0); x <= x1; x++) if (x) out.push(seg(X(x), Y(y0), X(x), Y(y1), '--line', 1)); for (let y = Math.ceil(y0); y <= y1; y++) if (y) out.push(seg(X(x0), Y(y), X(x1), Y(y), '--line', 1)); return out.concat(seg(X(0), Y(y0), X(0), Y(y1), '--line2'), seg(X(x0), Y(0), X(x1), Y(0), '--line2')); };
  const numbers = (X, Y, [x0, x1], [y0, y1], n) => { const out = [], css = 'font-size:13px;fill:var(--ink2);paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round'; for (let x = Math.ceil(x0); x < x1; x++) if (x && !(x % n)) out.push(text(X(x), Y(0) + 21, signed(x), { 'text-anchor': 'middle', style: css })); for (let y = Math.ceil(y0); y < y1; y++) if (y && !(y % n)) out.push(text(X(0) - 10, Y(y) + 6, signed(y), { 'text-anchor': 'end', style: css })); return out; };
  /* A name beside a curve. Its outline is drawn first and by itself, so that the outline of one letter does not eat the next one. */
  const tag = (x, y, s, style, anchor = 'start') => ['paint-order:stroke;stroke:var(--paper);stroke-width:5px;stroke-linejoin:round;', ''].map(halo => named(x, y, s, { 'text-anchor': anchor, style: halo + style }));
  const curve = (f, a, b, X, Y) => Array.from({ length: 161 }, (_, i) => { const x = a + (b - a) * i / 160; return [X(x), Y(f(x))]; });

  /* One bike ride and two questions: how high is the curve, and how steep is it? */
  W.highsteep = host => {
    const K = [[0, 0, 0.1], [10, 1.9, 0.3], [22, 4, 0], [30, 4, 0], [37, 4.6, 0.13], [44, 5.1, 0], [60, 2.9, -0.2]];      // minute, miles from home, miles per minute
    const at = t => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [a, p, m] = K[i], [b, q, n] = K[i + 1], d = b - a, u = (t - a) / d; return [(1 + 2 * u) * (1 - u) ** 2 * p + u * (1 - u) ** 2 * d * m + u * u * (3 - 2 * u) * q + u * u * (u - 1) * d * n, 6 * u * (1 - u) * (q - p) / d + (3 * u * u - 4 * u + 1) * m + (3 * u * u - 2 * u) * n]; };
    const w = 520, h = 330, X = t => 30 + t * 7.9, Y = y => h - 50 - y * 44, svg = board(w, h, 'The distance of a cyclist from home during one hour, with its highest, its steepest and a level place'), read = el('p', { class: 'read' }); let t = 5;
    const paint = () => {
      const [y, m] = at(t), px = X(t), py = Y(y), g = -m * 44 / 7.9, r = 52 / Math.hypot(1, g), mph = Math.round(m * 60), name = (t, dx, dy, s, side) => [dot(X(t), Y(at(t)[0]), '--ink', true), text(X(t) + dx, Y(at(t)[0]) + dy, s, { 'text-anchor': side, style: bold })];
      svg.replaceChildren(...[1, 2, 3, 4, 5].flatMap(v => [seg(X(0), Y(v), X(60), Y(v), '--line', 1), text(X(0) - 8, Y(v) + 6, v, { 'text-anchor': 'end', style: small })]), ...[0, 10, 20, 30, 40, 50, 60].map(v => text(X(v), Y(0) + 21, v, { 'text-anchor': 'middle', style: small })), seg(X(0), Y(0), X(60), Y(0), '--line2'), text(X(60), h - 5, 'minutes', { 'text-anchor': 'end', style: small }), text(2, 16, 'miles from home', { style: small }), seg(px, py, px, Y(0), '--good', 4), line(Array.from({ length: 121 }, (_, i) => [X(i / 2), Y(at(i / 2)[0])]), '--ink', 2.5),
        ...name(10, 14, 16, 'steepest', 'start'), ...name(26, 0, -14, 'level', 'middle'), ...name(44, 0, -14, 'highest', 'middle'), seg(px - r, py - r * g, px + r, py + r * g, '--accent', 4), dot(px, py, '--accent'));
      read.replaceChildren('After ', el('output', {}, t), ' minutes she is ', el('output', {}, num(y, 1)), ' miles from home. That is how high the curve is. ', ...(mph ? [mph > 0 ? 'It climbs: she is riding away at ' : 'It falls: she is coming back at ', el('output', {}, Math.abs(mph)), ' miles per hour.'] : ['It is level: her distance is not changing.']));
    };
    const s = slider('Minute:', 0, 60, 1, t, String, v => { t = v; paint(); }); drag(svg, x => { t = Math.max(0, Math.min(60, Math.round((x - 30) / 7.9))); s.input.value = t; s.querySelector('output').textContent = t; paint(); }); host.append(svg, s, read, el('p', { class: 'soft' }, 'Green shows how high the curve is, and pink shows how steep. Go from one named place to the next.')); paint();
  };

  /* Steps under a line. However long they are, rise divided by run is always the same. */
  W.slopesteps = host => {
    const w = 520, h = 346, X = x => 34 + x * 42, Y = y => h - 38 - y * 42, svg = board(w, h, 'A straight line with a staircase under it'), read = el('p', { class: 'read' }); let m = 0.5, run = 2;
    const paint = () => {
      const f = x => 3.5 + m * (x - 5), reach = m ? Math.min(5, 3 / Math.abs(m)) : 5, kids = [], rise = m * run; let x = Math.ceil(5 - reach); for (; x + run <= 5 + reach + 1e-9; x += run) kids.push(seg(X(x), Y(f(x)), X(x + run), Y(f(x)), '--good', 4), seg(X(x + run), Y(f(x)), X(x + run), Y(f(x + run)), '--accent', 4));
      kids.push(text(X(x - run / 2), Y(f(x - run)) + (m < 0 || f(x - run) < 0.9 ? -9 : 22), run, { 'text-anchor': 'middle', style: bold + ';fill:var(--good)' })); if (rise) kids.push(text(X(x) + 8, Y(f(x - run) + rise / 2) + 7, signed(rise), { style: bold + ';fill:var(--accent)' }));
      svg.replaceChildren(...paper(X, Y, [0, 10], [0, 7]), ...numbers(X, Y, [0, 10], [0, 7], 2), seg(X(5 - reach), Y(f(5 - reach)), X(5 + reach), Y(f(5 + reach)), '--ink', 2.5), ...kids);
      read.replaceChildren('Each step goes ', el('output', {}, run), ' to the right and ', el('output', {}, num(Math.abs(rise))), rise < 0 ? ' down. ' : ' up. ', el('span', { class: 'bound' }, `${signed(rise)} ÷ ${run} = `, el('output', {}, signed(m))), m ? ', and that is the slope. Make the step longer or shorter: the slope stays the same.' : ', and that is the slope: the line is level.');
    };
    host.append(svg, slider('Slope:', -1.5, 1.5, 0.25, m, v => signed(v), v => { m = v; paint(); }), slider('Step to the right:', 1, 4, 1, run, String, v => { run = v; paint(); }), read); paint();
  };

  /* y = a f(x - h) + k beside the old curve. */
  W.shiftcurve = host => {
    const w = 520, h = 350, X = x => w / 2 + x * 39, Y = y => h / 2 - y * 26, f = x => 2 * Math.exp(-x * x / 1.3), svg = board(w, h, 'A curve, and the same curve after it has been moved and stretched'), read = el('p', { class: 'read' }), v = { a: 1, h: 2, k: 1 };
    const paint = () => {
      const { a, h: dx, k } = v, top = 2 * a + k, moved = [dx && `${Math.abs(dx)} to the ${dx > 0 ? 'right' : 'left'}`, k && `${Math.abs(k)} ${k > 0 ? 'up' : 'down'}`].filter(Boolean).join(' and '), tall = a === 1 ? '' : a === 0 ? 'pressed flat' : [a < 0 && 'turned upside down', Math.abs(a) !== 1 && `made ${{ 0.5: 'half', 2: 'twice' }[Math.abs(a)] || Math.abs(a) + ' times'} as tall`].filter(Boolean).join(' and ');
      const old = line(curve(f, -6.5, 6.5, X, Y), '--ink2', 2.5); old.style.strokeDasharray = '6 5'; svg.replaceChildren(...paper(X, Y, [-6.5, 6.5], [-6.5, 6.5]), old, line(curve(x => a * f(x - dx) + k, -6.5, 6.5, X, Y), '--accent', 3), ...numbers(X, Y, [-6.5, 6.5], [-6.5, 6.5], 2), dot(X(0), Y(2), '--ink2', true), dot(X(dx), Y(top), '--accent'));
      read.replaceChildren(el('i', {}, 'y'), ' = ', a === 1 ? '' : a === -1 ? '−' : signed(a) + ' · ', el('i', {}, 'f'), '(', el('i', {}, 'x'), dx ? ` ${dx > 0 ? '−' : '+'} ${Math.abs(dx)}` : '', ')', k ? ` ${k > 0 ? '+' : '−'} ${Math.abs(k)}` : '', '. ', moved || tall ? `The curve is ${[tall, moved && 'moved ' + moved].filter(Boolean).join(', then ')}. Its top was at (0, 2). It is now at ` : 'This is the old curve. Its top is at ', el('output', { class: 'bound' }, `(${signed(dx)}, ${signed(top)})`), '.');
    };
    host.append(svg, ...[['h', 'Inside, h:', -4, 4, 1], ['k', 'At the end, k:', -2, 2, 1], ['a', 'In front, a:', -2, 2, 0.5]].map(([n, label, lo, hi, step]) => slider(label, lo, hi, step, v[n], x => signed(x), x => { v[n] = x; paint(); })), read); paint();
  };

  /* A function, its inverse, and the mirror between them. */
  W.inversemirror = host => {
    const w = 520, h = 440, X = x => 70 + x * 46, Y = y => h - 38 - y * 46, f = x => x * x / 4 + 2, g = x => 2 * Math.sqrt(Math.max(0, x - 2)), svg = board(w, h, 'A curve and its mirror image across the diagonal'), read = el('p', { class: 'read' }), it = s => el('i', {}, s); let x = 4;
    const paint = () => {
      const y = f(x); svg.replaceChildren(...paper(X, Y, [0, 8.5], [0, 8.5]), ...numbers(X, Y, [0, 8.5], [0, 8.5], 1), seg(X(0), Y(0), X(8.5), Y(8.5), '--ink2', 1.5, '6 5'), line(curve(f, 0, 5.05, X, Y), '--ink', 3), line(curve(g, 2, 8.4, X, Y), '--accent', 3), seg(X(x), Y(y), X(y), Y(x), '--ink2', 1.5), ...tag(X(4.4), Y(7.25), '*f*', 'font-weight:600', 'end'), ...tag(X(7.55), Y(4.2), '*f*⁻¹', 'font-weight:600;fill:var(--accent)'), ...tag(X(7.75), Y(8.13), '*y* = *x*', small, 'end'), dot(X(x), Y(y), '--ink'), dot(X(y), Y(x), '--accent'));
      read.replaceChildren(it('f'), ` turns ${num(x)} into `, el('output', {}, num(y)), '. So ', it('f'), `⁻¹ turns ${num(y)} back into `, el('output', {}, num(x)), '. The two points, ', el('span', { class: 'bound' }, `(${num(x)}, ${num(y)})`), ' and ', el('span', { class: 'bound' }, `(${num(y)}, ${num(x)}),`), ' are mirror images.');
    };
    const s = slider('Input for f:', 0, 5, 0.5, x, v => num(v), v => { x = v; paint(); }); host.append(svg, s, read); paint();
  };

  /* The same start, the same first step: adding against doubling. */
  W.addvstimes = host => {
    const w = 520, h = 300, svg = board(w, h, 'Two curves from the same start: one adds 10 at every step, the other doubles'), read = el('p', { class: 'read' }); let n = 2;
    const paint = () => {
      const top = 10 * 2 ** n, X = i => 74 + i * (w - 96) / n, Y = v => h - 34 - v / top * (h - 62), A = [], D = []; for (let i = 0; i <= n; i++) { A.push([X(i), Y(10 + 10 * i)]); D.push([X(i), Y(10 * 2 ** i)]); }
      svg.replaceChildren(...[0, 0.5, 1].flatMap(k => [seg(74, Y(k * top), w - 10, Y(k * top), k ? '--line' : '--line2', k ? 1 : 1.5), text(66, Y(k * top) + 6, num(k * top), { 'text-anchor': 'end', style: small })]), ...A.map((p, i) => n < 9 || !(i % 2) ? text(p[0], h - 10, i, { 'text-anchor': 'middle', style: small }) : null).filter(Boolean), line(A, '--good', 3), line(D, '--accent', 3), ...A.map(p => dot(...p, '--good')), ...D.map(p => dot(...p, '--accent')));
      const a = 10 + 10 * n, d = 10 * 2 ** n, times = num(d / a, d / a < 10 ? 1 : 0); read.replaceChildren('Both begin at 10. After ', el('output', {}, n), ` ${n === 1 ? 'step' : 'steps'}, adding 10 each time gives `, el('output', {}, num(a)), ' (green). Doubling each time gives ', el('output', {}, num(d)), n < 2 ? ' (pink). So far they are the same.' : ` (pink). That is ${+times === d / a ? '' : 'about '}${times} times as much.`);
    };
    host.append(svg, slider('Steps:', 1, 12, 1, n, String, v => { n = v; paint(); }), read); paint();
  };

  /* A staircase and its copy, turned over: together a rectangle. */
  W.stairsum = host => {
    const w = 520, h = 330, svg = board(w, h, 'A staircase of squares and a second one, turned over'), read = el('p', { class: 'read' }); let n = 6, p = 0;
    const paint = () => {
      const c = Math.min(44, (h - 12) / (n + 2.4)), off = (1 - p) * c, x0 = (w - n * c + 2 * off) / 2, y0 = h - 6, cells = []; for (let i = 0; i < n; i++) for (let j = 0; j <= n; j++) { const own = j <= i; cells.push(el('rect', { x: (x0 + i * c - (own ? 0 : 2 * off)).toFixed(1), y: (y0 - (j + 1) * c - (own ? 0 : 1.3 * off)).toFixed(1), width: c, height: c, style: `fill:var(${own ? '--accent' : '--good'});fill-opacity:.55;stroke:var(--paper);stroke-width:2` })); }
      svg.replaceChildren(...cells); const sum = n * (n + 1) / 2, terms = n < 5 ? Array.from({ length: n }, (_, i) => i + 1).join(' + ') : `1 + 2 + 3 + … + ${n}`;
      read.replaceChildren(...(p < 1 ? [`The pink staircase has ${terms} squares. The green one is the same, turned over. Push them together.`] : [`Every column now has ${n + 1} squares: ${n} × ${n + 1} = ${n * (n + 1)} in all. One staircase is half of that: `, el('span', { class: 'bound' }, `${terms} = `, el('output', {}, sum), '.')]));
    };
    host.append(svg, slider('Push the green one into place:', 0, 100, 1, 0, v => v === 100 ? 'done' : '', v => { p = v / 100; paint(); }), slider('Steps:', 2, 12, 1, n, String, v => { n = v; paint(); }), read); paint();
  };

  /* Two machines in a row, in both orders. */
  W.twomachines = host => {
    const w = 520, h = 236, svg = board(w, h, 'Two rows of machines: double and then square, square and then double'), read = el('p', { class: 'read' }), it = s => el('i', {}, s); let x = 3;
    const paint = () => {
      const row = (y, names, vals, c) => { const cx = [32, 252, 478], bx = [142, 364], mid = { 'text-anchor': 'middle' }, out = [seg(56, y, 470, y, '--line2', 2)]; bx.forEach((b, i) => out.push(el('path', { d: `M${b + 62} ${y - 6}l11 6l-11 6Z`, style: 'fill:var(--line2)' }), el('rect', { x: b - 52, y: y - 27, width: 104, height: 54, rx: 5, style: 'fill:var(--paper);stroke:var(--ink);stroke-width:2' }), named(b, y - 5, `*${names[i][0]}*`, Object.assign({ style: 'font-weight:600' }, mid)), text(b, y + 16, names[i][1], Object.assign({ style: small }, mid)))); cx.forEach((a, i) => out.push(el('circle', { cx: a, cy: y, r: 27, style: `fill:var(--paper);stroke:var(${i === 2 ? c : '--line2'});stroke-width:${i === 2 ? 3 : 2}` }), text(a, y + 7, signed(vals[i]), Object.assign({ style: 'font-weight:600' }, mid)))); return out; };
      const g = ['g', 'doubles'], f = ['f', 'squares'], one = 4 * x * x, two = 2 * x * x; svg.replaceChildren(...row(58, [g, f], [x, 2 * x, one], '--accent'), ...row(172, [f, g], [x, x * x, two], '--good'));
      read.replaceChildren('Above: ', it('f'), '(', it('g'), `(${signed(x)})) = `, el('output', {}, one), ', because ', it('g'), ' is inside and comes first. Below: ', it('g'), '(', it('f'), `(${signed(x)})) = `, el('output', {}, two), x ? '. The order matters.' : '. For 0 the order makes no difference.');
    };
    host.append(svg, slider('What goes in:', -5, 6, 1, x, v => signed(v), v => { x = v; paint(); }), read); paint();
  };
  }


  /* ---------- shape and angle ---------- */
  /* Why the squares on the legs are together as large as the square on the hypotenuse: four triangles in a frame, slid together. */
  W.pythagproof = host => {
    const w = 520, h = 350, s = 7, u = 43, X = x => 110 + x * u, Y = y => 314 - y * u, big = { 'text-anchor': 'middle', style: 'font-size:19px;font-weight:600' }; let a = 3, t = 0;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'Four copies of a right triangle in a square frame' }), read = el('p', { class: 'read' });
    const path = (pts, style) => el('path', { d: 'M' + pts.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L') + 'Z', style });
    const paint = () => {
      const b = s - a, go = i => Math.max(0, Math.min(1, t - i)), c2 = a * a + b * b, kids = [path([[0, 0], [s, 0], [s, s], [0, s]], 'fill:var(--accent);fill-opacity:.22')];
      for (let i = 1; i < s; i++) kids.push(seg(X(i), Y(0), X(i), Y(s), '--paper', 1.2), seg(X(0), Y(i), X(s), Y(i), '--paper', 1.2));
      for (const [pts, dx, dy] of [[[[0, 0], [a, 0], [0, b]], 0, 0], [[[a, 0], [s, 0], [s, a]], 0, b * go(1)], [[[s, a], [s, s], [b, s]], -b * go(0), -a * go(0)], [[[b, s], [0, s], [0, b]], a * go(2), 0]]) { const q = pts.map(([x, y]) => [x + dx, y + dy]); kids.push(path(q, 'fill:var(--paper)'), path(q, 'fill:var(--bar);fill-opacity:.32;stroke:var(--bar);stroke-width:2;stroke-linejoin:round')); }
      kids.push(path([[0, 0], [s, 0], [s, s], [0, s]], 'fill:none;stroke:var(--ink2);stroke-width:2'), named(X(a / 2), Y(0) + 23, '*a*', big), named(X(a + b / 2), Y(0) + 23, '*b*', big), named(X(0) - 15, Y(b / 2) + 6, '*b*', big), named(X(0) - 15, Y(b + a / 2) + 6, '*a*', big));
      if (t < 0.1) kids.push(named(X(s / 2), Y(s / 2) + 7, '*c*\u200a²', big)); if (t > 2.9) kids.push(named(X(a / 2), Y(b + a / 2) + 7, '*a*\u200a²', big), named(X(a + b / 2), Y(b / 2) + 7, '*b*\u200a²', big)); svg.replaceChildren(...kids);
      read.replaceChildren(...(t < 0.1 ? ['The tilted square that is left free has an area of ', named2('c²'), ' = ', el('output', {}, num(c2)), '.'] : t > 2.9 ? ['The free space is two squares now: ', named2('a² + b²'), ` = ${num(a * a)}\u00a0+\u00a0${num(b * b)} = `, el('output', {}, num(c2)), '.'] : ['The triangles only slide, so the free space is still ', el('output', {}, num(c2)), '.']));
    };
    const named2 = x => el('em', {}, x);
    host.append(svg, el('div', { class: 'controls' }, slider('Slide the triangles together:', 0, 3, 0.05, t, v => v < 0.1 ? 'not yet' : v > 2.9 ? 'done' : `${Math.round(v / 3 * 100)}%`, v => { t = v; paint(); }), slider('Short side of the triangle:', 1, 3.5, 0.5, a, v => num(v), v => { a = v; paint(); })), read); paint();
  };

  /* A person and a flagpole whose shadows end at the same point: two similar triangles, one inside the other. */
  W.shadowpair = host => {
    const w = 520, h = 332, u = 6, L = 74, G = 258, size = 'font-size:15px;font-weight:600'; let s = 4, H = 33;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A flagpole and a person with their shadows' }), read = el('p', { class: 'read' });
    const paint = () => {
      const f = H / 6, S = s * f, tip = L + S * u, top = G - H * u, x = tip - s * u, d = Math.hypot(S, H), sun = [L - S / d * 44, top - H / d * 44];
      const mid = (a, b, t) => Math.max(34, Math.min(w - 34, (a + b) / 2));
      svg.replaceChildren(el('path', { d: `M${L} ${G}L${tip} ${G}L${L} ${top}Z`, style: 'fill:var(--bar);fill-opacity:.2' }), el('path', { d: `M${x} ${G}L${tip} ${G}L${x} ${G - 6 * u}Z`, style: 'fill:var(--accent);fill-opacity:.35' }), seg(...sun, tip, G, '--ink2', 1.5, '5 5'), el('circle', { cx: sun[0], cy: sun[1], r: 11, style: 'fill:var(--geo-shape)' }), seg(8, G, w - 8, G, '--line2', 1.5), seg(L, G, L, top, '--bar', 5), seg(x, G, x, G - 6 * u, '--accent', 5),
        seg(x, G + 9, tip, G + 9, '--accent', 5), text(mid(x, tip), G + 32, `${num(s)} ft`, { 'text-anchor': 'middle', style: size }), seg(L, G + 45, tip, G + 45, '--bar', 5), text(mid(L, tip), G + 68, `${num(S)} ft`, { 'text-anchor': 'middle', style: size }), text(L - 10, (G + top) / 2 + 6, `${H} ft`, { 'text-anchor': 'end', style: size }), text(x - L < 64 ? tip + 9 : x - 9, G - 3 * u + 6, '6 ft', { 'text-anchor': x - L < 64 ? 'start' : 'end', style: size + ';paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round' }));
      read.replaceChildren('The pole is ', el('output', {}, num(f)), ' times as tall as the person, and its shadow is ', el('output', {}, num(f)), ` times as long: ${num(S)} feet and ${num(s)} feet.`);
    };
    const a = slider('Shadow of the person:', 2, 12, 0.5, s, v => `${num(v)} feet`, v => { s = v; paint(); }); drag(svg, x => { s = Math.max(2, Math.min(12, Math.round((x - L) / u / (H / 6) * 2) / 2)); a.input.value = s; a.querySelector('output').textContent = `${num(s)} feet`; paint(); });
    host.append(svg, el('div', { class: 'controls' }, a, slider('Height of the pole:', 12, 33, 3, H, v => `${v} feet`, v => { H = v; paint(); })), read); paint();
  };

  /* A cube and one that is k times as long in every direction, made of small ones that can be pulled apart and counted. */
  W.cubegrowth = host => {
    const w = 520, h = 312, u = 40, G = 278, size = { 'text-anchor': 'middle', style: 'font-size:15px;font-weight:600' }; let k = 2, g = 0;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A small cube beside a large one that is made of small cubes' }), read = el('p', { class: 'read' });
    const face = (pts, shade) => [el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', style: 'fill:var(--paper)' }), el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', style: `fill:var(--accent);fill-opacity:${shade};stroke:var(--accent);stroke-width:1.5;stroke-linejoin:round` })];
    const cube = (x, y) => { const a = u * 0.5, b = u * 0.36, X = x + u, Y = y - u; return [...face([[x, y], [X, y], [X, Y], [x, Y]], 0.28), ...face([[x, Y], [X, Y], [X + a, Y - b], [x + a, Y - b]], 0.12), ...face([[X, y], [X + a, y - b], [X + a, Y - b], [X, Y]], 0.5)]; };
    const paint = () => {
      const s = u * (1 + g), kids = cube(28, G), x0 = 168; for (let d = k - 1; d >= 0; d--) for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) kids.push(...cube(x0 + i * s + d * s * 0.5, G - j * s - d * s * 0.36));
      svg.replaceChildren(...kids, text(28 + u / 2, G + 24, '1', size), text(x0 + (k * s - g * u) / 2, G + 24, k === 1 ? '1' : `${k} times as long`, k === 1 ? size : { style: size.style, x: x0, 'text-anchor': 'start' }));
      read.replaceChildren(...(k === 1 ? ['One small cube beside another. Make it longer.'] : ['Each face shows ', el('output', {}, `${k} × ${k} = ${k * k}`), ` small squares, so the surface is ${k * k} times as large. The cube holds `, el('output', {}, `${k} × ${k} × ${k} = ${k ** 3}`), ` small cubes, so its volume is ${k ** 3} times as large.`]));
    };
    host.append(svg, el('div', { class: 'controls' }, slider('Length of the large cube:', 1, 4, 1, k, v => v === 1 ? 'the same' : `${v} times`, v => { k = v; paint(); }), slider('Pull the small cubes apart:', 0, 0.32, 0.02, g, v => v ? `${Math.round(v / 0.32 * 100)}%` : 'no', v => { g = v; paint(); })), read); paint();
  };

  /* A right triangle whose sides have names only as seen from one of its angles. */
  W.righttriangle = host => {
    const w = 520, h = 330, u = 25, A = [132, 270]; let q = 35, c = 9, up = false;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A right triangle with its sides named from one angle' }), read = el('p', { class: 'read' }), bold = (tone, side) => ({ 'text-anchor': side, style: `font-size:15px;font-weight:600;fill:var(${tone})` }), two = v => v.toFixed(2);
    const paint = () => {
      const t = up ? 90 - q : q, L = c * u, C = [A[0] + L * Math.cos(t * R), A[1]], B = [C[0], A[1] - L * Math.sin(t * R)], opp = c * Math.sin(q * R), adj = c * Math.cos(q * R), [low, side] = up ? [['opposite', opp, '--accent'], ['adjacent', adj, '--good']] : [['adjacent', adj, '--good'], ['opposite', opp, '--accent']], S = up ? B : A, m = [(A[0] + B[0]) / 2 - 12 * Math.sin(t * R), (A[1] + B[1]) / 2 - 12 * Math.cos(t * R)], from = up ? 270 - (90 - t) : 0, arc = Array.from({ length: 16 }, (_, i) => { const a = (from + q * i / 15) * R; return [S[0] + 34 * Math.cos(a), S[1] - 34 * Math.sin(a)]; });
      svg.replaceChildren(el('path', { d: `M${A}L${C}L${B}Z`, style: 'fill:var(--bar);fill-opacity:.16' }), line([[C[0] - 14, C[1]], [C[0] - 14, C[1] - 14], [C[0], C[1] - 14]], '--ink2', 1.5), line(arc, '--ink', 2), seg(...A, ...B, '--ink', 3.5), seg(...A, ...C, low[2], 4.5), seg(...C, ...B, side[2], 4.5), el('circle', { cx: S[0], cy: S[1], r: 7, style: 'fill:var(--ink)' }),
        text(up ? S[0] + 12 : S[0] - 14, up ? S[1] - 11 : S[1] + 5, `${q}°`, bold('--ink', up ? 'start' : 'end')), text((A[0] + C[0]) / 2, A[1] + 26, low[0], bold(low[2], 'middle')), text((A[0] + C[0]) / 2, A[1] + 48, two(low[1]), bold(low[2], 'middle')), text(C[0] + 12, (B[1] + C[1]) / 2 - 3, side[0], bold(side[2], 'start')), text(C[0] + 12, (B[1] + C[1]) / 2 + 19, two(side[1]), bold(side[2], 'start')), text(m[0], m[1] - 18, 'hypotenuse', bold('--ink', 'end')), text(m[0], m[1] + 4, two(c), bold('--ink', 'end')));
      const say = (n, a, b, v) => [`${n} ${q}° = ${two(a)} ÷ ${two(b)} = `, el('output', {}, two(v))];
      read.replaceChildren(...say('sin', opp, c, opp / c), el('br'), ...say('cos', adj, c, adj / c), el('br'), ...say('tan', opp, adj, opp / adj));
    };
    const a = slider('Angle where you stand:', 15, 75, 1, q, v => v + '°', v => { q = v; paint(); }), set = v => { q = Math.max(15, Math.min(75, Math.round(v))); a.input.value = q; a.querySelector('output').textContent = q + '°'; paint(); };
    drag(svg, (x, y) => { const t = Math.atan2(A[1] - y, x - A[0]) / R; if (Math.hypot(x - A[0], y - A[1]) > 40) set(up ? 90 - t : t); });
    host.append(svg, el('div', { class: 'controls' }, a, slider('Size of the triangle:', 5, 10, 0.5, c, v => num(v), v => { c = v; paint(); }), el('button', { type: 'button', class: 'plain', onclick: () => { up = !up; set(90 - q); } }, 'Stand at the other angle')), read); paint();
  };

  /* The radius laid along the edge of its circle, again and again. An angle in radians says how many times it fits. */
  W.radiuslaid = host => {
    const w = 520, h = 312, cx = 260, cy = 106, x0 = 24, y0 = 262, bold = { 'text-anchor': 'middle', style: 'font-size:14px;font-weight:600' }, pale = { 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--ink2)' }; let t = 2.5, k = 4;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A circle with its radius laid along the edge, and the same distance as a straight line' }), read = el('p', { class: 'read' }), many = v => `${num(v)} radius ${v === 1 ? 'length' : 'lengths'}`;
    const paint = () => {
      const r = k * 19, on = (a, d) => [cx + d * Math.cos(a), cy - d * Math.sin(a)], arc = (a, b, d) => Array.from({ length: 33 }, (_, i) => on(a + (b - a) * i / 32, d)), kids = [el('path', { d: `M${cx} ${cy}L${arc(0, t, r).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z`, style: 'fill:var(--bar);fill-opacity:.14' }), el('circle', { cx, cy, r, style: 'fill:none;stroke:var(--line2);stroke-width:2' }), seg(x0, y0, x0 + 2 * Math.PI * r, y0, '--line2', 2), seg(cx, cy, ...on(t, r), '--ink2', 2), seg(cx, cy, cx + r, cy, '--bar', 5), text(cx + (k < 3 ? 13 : r / 2 - 1), cy + (t > Math.PI ? -10 : 21), `${k} in`, bold)];
      for (let i = 0; i < t; i++) { const b = Math.min(i + 1, t), c = i % 2 ? '--accent' : '--bar'; kids.push(line(arc(i, b, r), c, 7), seg(x0 + i * r, y0, x0 + b * r, y0, c, 7)); }
      for (let i = 1; i <= 6; i++) { const [x, y] = on(i, r + 20); kids.push(seg(...on(i, r - 5), ...on(i, r + 5), '--ink', 1.5), text(x, y + 6, i, i <= t ? bold : pale), seg(x0 + i * r, y0 - 6, x0 + i * r, y0 + 6, '--ink', 1.5), text(x0 + i * r, y0 + 28, i, i <= t ? bold : pale)); }
      kids.push(text(x0, y0 - 16, 'the same distance, laid out straight', { style: 'font-size:13px;fill:var(--ink2)' }), el('circle', { cx: on(t, r)[0], cy: on(t, r)[1], r: 6, style: 'fill:var(--ink)' })); svg.replaceChildren(...kids);
      read.replaceChildren('The distance along the edge is ', el('output', {}, many(t)), '. So the angle is ', el('output', {}, `${num(t)} ${t === 1 ? 'radian' : 'radians'}`), t > 6.27 ? ', a full turn: 2π, or 360°.' : `, or ${Math.round(t / R)}°.`, ` With a radius of ${num(k)} inches, the distance is ${num(t)}\u00a0×\u00a0${num(k)} = ${num(t * k)} inches.`);
    };
    const s = slider('Distance along the edge:', 0.1, 6.28, 0.02, t, many, v => { t = v; paint(); }); drag(svg, (x, y) => { t = +Math.max(0.1, Math.min(6.28, y > y0 - 45 ? (x - x0) / (k * 19) : (Math.atan2(cy - y, x - cx) + 2 * Math.PI) % (2 * Math.PI))).toFixed(2); s.input.value = t; s.querySelector('output').textContent = many(t); paint(); });
    host.append(svg, el('div', { class: 'controls' }, s, slider('Radius:', 2, 4, 1, k, v => `${v} inches`, v => { k = v; paint(); })), read); paint();
  };

  /* A level line across the circle and across the wave of its heights. Where it cuts them, sin x has that value. */
  W.sinelevel = host => {
    const w = 520, h = 240, cx = 90, cy = 112, r = 72, x0 = 192, x1 = 506; let c = 0.5, n = 1;
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A level line across a circle and across a sine wave' }), read = el('p', { class: 'read' }), show = v => num(v).replace('-', '−'), dot = (x, y) => el('circle', { cx: x, cy: y, r: 6, style: 'fill:var(--accent);stroke:var(--paper);stroke-width:1.5' });
    const paint = () => {
      const X = d => x0 + d / (360 * n) * (x1 - x0), Y = v => cy - r * v, wave = Array.from({ length: 181 }, (_, i) => [X(360 * n * i / 180), Y(Math.sin(2 * n * i * R))]), a = Math.abs(c) > 1 ? null : Math.asin(c) / R, list = a == null ? [] : [...new Set([(a + 360) % 360, 180 - a].map(v => +v.toFixed(6)))].sort((p, q) => p - q), kids = [el('circle', { cx, cy, r, style: 'fill:none;stroke:var(--line2);stroke-width:1.5' }), seg(cx - r - 10, cy, cx + r + 10, cy, '--line2', 1), seg(x0, cy, x1, cy, '--line2', 1), line(wave, '--ink', 2), seg(4, Y(c), w - 4, Y(c), '--accent', 2, '7 5')];
      for (const d of list) { const x = cx + r * Math.cos(d * R), y = Y(c); kids.push(seg(cx, cy, x, y, '--ink', 2), dot(x, y)); for (let i = 0; i < n; i++) kids.push(seg(X(d + 360 * i), y, X(d + 360 * i), cy, '--accent', 1.5), dot(X(d + 360 * i), y)); }
      for (let i = 0; i <= n; i++) kids.push(seg(X(360 * i), cy - 5, X(360 * i), cy + 5, '--line2', 1.5), text(X(360 * i), h - 6, `${360 * i}°`, { 'text-anchor': i === n ? 'end' : 'middle', style: 'font-size:14px' })); svg.replaceChildren(...kids);
      const whole = list.every(d => Math.abs(d - Math.round(d)) < 1e-4), name = list.map(d => `${Math.round(d)}°`).join(' and ');
      read.replaceChildren(`sin x = ${show(c)} has `, el('output', {}, ['no solution', 'one solution', 'two solutions'][list.length]), list.length ? ` in ${n === 1 ? 'one turn' : 'each turn'}: ${whole ? '' : 'about '}` : c > 0 ? '. The line runs above the circle.' : '. The line runs below the circle.', ...(list.length ? [el('output', {}, name), n > 1 ? `. In ${n} turns that makes ${n * list.length}.` : '.'] : []));
    };
    const s = slider('Height of the line:', -1.2, 1.2, 0.05, c, show, v => { c = +v.toFixed(2); paint(); }); drag(svg, (x, y) => { c = +(Math.round(Math.max(-1.2, Math.min(1.2, (cy - y) / r)) * 20) / 20).toFixed(2); s.input.value = c; s.querySelector('output').textContent = show(c); paint(); });
    host.append(svg, el('div', { class: 'controls' }, s, slider('Turns:', 1, 3, 1, n, v => v, v => { n = v; paint(); })), read); paint();
  };

  /* One wave with three dials: its swing, its middle level and the length of a cycle. The formula above it changes with them. */
  W.wavedials = host => {
    const w = 520, h = 312, x0 = 42, x1 = 510, u = 17, X = v => x0 + v / (4 * Math.PI) * (x1 - x0), Y = v => 148 - u * v, size = 'font-size:14px', minus = v => num(v).replace('-', '−'); let a = 3, d = 2, i = 2;
    /* the lengths: a name, the length in units of π, b as a word, and what stands inside the sine */
    const all = [['π/2', 0.5, '4', '(4x)'], ['2π/3', 2 / 3, '3', '(3x)'], ['π', 1, '2', '(2x)'], ['4π/3', 4 / 3, '3/2', '\\left(\\frac{3x}{2}\\right)'], ['2π', 2, '1', ' x'], ['4π', 4, '1/2', '\\left(\\frac{x}{2}\\right)']];
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'A wave with its middle level, its swing and the length of one cycle' }), top = el('p', { class: 'read', style: 'font-size:20px;text-align:center;min-height:2.2em;display:grid;place-items:center' }), read = el('p', { class: 'read' });
    const paint = () => {
      const [name, L, b, inside] = all[i], P = L * Math.PI, wave = Array.from({ length: 401 }, (_, j) => { const x = 4 * Math.PI * j / 400; return [X(x), Y(d + a * Math.sin(2 * Math.PI * x / P))]; });
      top.replaceChildren(el('span', { html: PM.rich(`$y = ${a === 1 ? '' : a}\\sin${inside}${d ? (d < 0 ? ' - ' : ' + ') + Math.abs(d) : ''}$`) }));
      svg.replaceChildren(...[-4, 0, 4, 8].flatMap(v => [seg(x0, Y(v), x1, Y(v), v ? '--line' : '--line2', v ? 1 : 1.5), text(x0 - 8, Y(v) + 5, minus(v), { 'text-anchor': 'end', style: size })]), ...[1, 2, 3, 4].flatMap(v => [seg(X(v * Math.PI), Y(0) - 4, X(v * Math.PI), Y(0) + 4, '--line2', 1.5), text(X(v * Math.PI), h - 6, `${v === 1 ? '' : v}π`, { 'text-anchor': v === 4 ? 'end' : 'middle', style: size })]),
        seg(x0, Y(d), x1, Y(d), '--good', 2, '7 5'), line(wave, '--ink', 2.5), seg(X(P / 4), Y(d), X(P / 4), Y(d + a), '--accent', 4), seg(X(0), Y(-6) + 14, X(P), Y(-6) + 14, '--bar', 4), seg(X(0), Y(-6) + 8, X(0), Y(-6) + 20, '--bar', 2), seg(X(P), Y(-6) + 8, X(P), Y(-6) + 20, '--bar', 2));
      read.replaceChildren('The wave runs from ', el('output', {}, minus(d - a)), ' to ', el('output', {}, minus(d + a)), `. One cycle is ${name} long, so `, el('em', {}, 'b'), ` = 2π ÷ ${name.includes('/') ? `(${name})` : name} = `, el('output', {}, b), '.');
    };
    /* the number of each dial has the color of its mark in the drawing */
    const dial = (color, ...o) => { const s = slider(...o); s.querySelector('output').style.color = `var(${color})`; return s; };
    host.append(top, svg, el('div', { class: 'controls' }, dial('--accent', 'Swing:', 0.5, 4, 0.5, a, v => num(v), v => { a = v; paint(); }), dial('--good', 'Middle level:', -2, 4, 1, d, minus, v => { d = v; paint(); }), dial('--bar', 'Length of one cycle:', 0, 5, 1, i, v => all[v][0], v => { i = v; paint(); })), read); paint();
  };


  /* ---------- calculus: derivatives ---------- */
  (() => {
    /* a number with a fixed count of places and a true minus sign; the words under a figure; dots and curves */
    const fix = (v, d) => { const s = v.toFixed(d == null ? 2 : d); return /^-0(\.0*)?$/.test(s) ? s.slice(1) : s.replace('-', '−'); }, out = (...x) => el('output', {}, ...x), it = s => el('i', { style: "font-family:STIX,'STIX Two Math',serif;font-size:1.08em;margin-right:.07em" }, s), read = () => el('p', { class: 'read' }), say = (...x) => el('p', { class: 'soft' }, ...x);
    const draw = (h, label) => el('svg', { viewBox: `0 0 520 ${h}`, role: 'img', 'aria-label': label }), dot = (x, y, r, c, open) => el('circle', { cx: x, cy: y, r, style: open ? `fill:var(--paper);stroke:var(${c});stroke-width:2.5` : `fill:var(${c});stroke:var(--paper);stroke-width:1.5` }), curve = (f, a, b, X, Y, n) => Array.from({ length: (n || 120) + 1 }, (_, i) => { const x = a + (b - a) * i / (n || 120); return [X(x), Y(f(x))]; });
    const soft = 'font-size:13px;fill:var(--ink2)', bold = 'font-size:13px;font-weight:650', tag = (x, y, s, c, o) => el('g', {}, named(x, y, s, { ...o, style: bold + ';fill:var(--paper);stroke:var(--paper);stroke-width:5px;stroke-linejoin:round' }), named(x, y, s, { ...o, style: `${bold};fill:var(${c})` })), hold = (v, a, b) => Math.max(a, Math.min(b, v)), set = (s, v, words) => { s.input.value = v; s.querySelector('output').textContent = words; }, mid = { 'text-anchor': 'middle' }, end = { 'text-anchor': 'end' }, two = v => v.toFixed(2), one = v => v.toFixed(1);
    const area = (pts, c, o) => el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', style: `fill:var(${c});fill-opacity:${o == null ? 1 : o};stroke:var(--ink);stroke-width:1.5;stroke-linejoin:round` });

    /* limits: a curve with a hole. Two points come closer to it from both sides, and a dot of its own can stand anywhere above or below the hole. */
    W.calHole = host => {
      const h = 300, k = narrow(host) ? 1.4 : 1, X = x => 44 + (x + 0.2) * 104, Y = y => h - 34 - y * 36, f = x => 4 + (x - 2) + 0.2 * (x - 2) ** 2, svg = draw(h, 'A curve with a hole at x = 2, and a point on each side of it'), p = read(); let d = 1.5, own = 1;
      const paint = () => {
        const a = f(2 - d), b = f(2 + d), g = [seg(X(-0.2), Y(0), 512, Y(0), '--line2'), seg(X(0), 8, X(0), Y(0) + 6, '--line2')]; for (const x of [1, 2, 3, 4]) g.push(seg(X(x), Y(0), X(x), Y(0) + 5, '--line2'), text(X(x), Y(0) + 6 + 13 * k, String(x), { ...mid, style: soft })); for (const y of [2, 4, 6]) g.push(seg(X(0) - 5, Y(y), X(0), Y(y), '--line2'), text(X(0) - 9, Y(y) + 4.5 * k, String(y), { ...end, style: soft }));
        svg.replaceChildren(...g, seg(X(2 - d), Y(a), X(0), Y(a), '--accent', 1.5, '4 4'), seg(X(2 + d), Y(b), X(0), Y(b), '--accent', 1.5, '4 4'), seg(X(2 - d), Y(a), X(2 - d), Y(0), '--line2', 1.2, '3 4'), seg(X(2 + d), Y(b), X(2 + d), Y(0), '--line2', 1.2, '3 4'), line(curve(f, -0.2, 4.5, X, Y), '--ink', 2.5), dot(X(2), Y(4), 6, '--ink', true), dot(X(2), Y(own), 6, '--ink'), dot(X(2 - d), Y(a), 7, '--accent'), dot(X(2 + d), Y(b), 7, '--accent'));
        p.replaceChildren('Height on the left: ', out(two(a)), '. On the right: ', out(two(b)), d > 0.05 ? '. Both sides head for 4.' : '. Both come as close to 4 as you like, so the limit is 4.', own === 4 ? ' The single dot now fills the hole, and that changes nothing.' : ` The single dot at 2 has the height ${num(own, 1)}, and that changes nothing.`);
      };
      const near = slider('Distance from 2:', 0.01, 2, 0.01, d, two, v => { d = v; paint(); }); drag(svg, x => { d = hold(Math.round(Math.abs((x - X(2)) / 104) * 100) / 100, 0.01, 2); set(near, d, two(d)); paint(); });
      host.append(svg, near, slider('Height of the single dot at 2:', 0, 7, 0.5, own, v => num(v, 1), v => { own = v; paint(); }), p); paint();
    };

    /* limitfail: three ways to have no limit at 0, side by side, looked at from the same distance. */
    W.calFail = host => {
      const k = narrow(host) ? 1.4 : 1, top = 12 + 14 * k, H = 150, h = top + H + 8, wide = 160, at = i => 86 + i * 174, svg = draw(h, 'Three curves near 0: one jumps, one shoots off, one wobbles'), p = read(); let d = 0.8;
      const X = (i, x) => at(i) + x * wide / 2.4, F = [[x => x < 0 ? 1 - 0.5 * x : 3 - 0.4 * x, 0, 4, 'Jumps'], [x => 1 / (x * x), 0, 14, 'Shoots off'], [x => Math.sin(4 / x), -1.35, 1.35, 'Wobbles']], Y = (i, y) => top + H - (y - F[i][1]) / (F[i][2] - F[i][1]) * H, wave = s => { const l = []; for (let u = 4 / 1.2; u <= 80; u += 0.12) l.push([X(2, s * 4 / u), Y(2, s * Math.sin(u))]); return l; };
      const paint = () => {
        const g = []; F.forEach(([, , , name], i) => g.push(el('rect', { x: at(i) - wide / 2, y: top, width: wide, height: H, style: 'fill:none;stroke:var(--line);stroke-width:1' }), seg(X(i, 0), top, X(i, 0), top + H, '--line2', 1.2), text(at(i), top - 7, name, { ...mid, style: bold })));
        const part = (i, a, b, n) => line(curve(F[i][0], a, b, x => X(i, x), y => Y(i, y), n), '--ink', 2.5); g.push(part(0, -1.2, -1e-9, 2), part(0, 1e-9, 1.2, 2), dot(X(0, 0), Y(0, 1), 5, '--ink', true), dot(X(0, 0), Y(0, 3), 5, '--ink'));
        for (const s of [-1, 1]) g.push(part(1, s * 1.2, s / Math.sqrt(14)), line(wave(s), '--ink', 1.6)); g.push(el('rect', { x: X(2, -0.05), y: Y(2, 1), width: X(2, 0.05) - X(2, -0.05), height: Y(2, -1) - Y(2, 1), style: 'fill:var(--ink)' }));
        const v = F.map(([f]) => [f(-d), f(d)]); v.forEach((both, i) => both.forEach((y, j) => { const x = X(i, j ? d : -d); g.push(y > F[i][2] ? el('path', { d: `M${x - 7} ${top + 13}L${x} ${top + 1}L${x + 7} ${top + 13}Z`, style: 'fill:var(--accent)' }) : dot(x, Y(i, y), 6, '--accent')); })); svg.replaceChildren(...g);
        const big = y => y < 10 ? two(y) : num(y, 0); p.replaceChildren('Heights on the left and on the right. The jump: ', out(`${two(v[0][0])} and ${two(v[0][1])}`), '. Shooting off: ', out(`${big(v[1][0])} and ${big(v[1][1])}`), '. The wobble: ', out(`${fix(v[2][0])} and ${fix(v[2][1])}`), '.');
      };
      host.append(svg, slider('Distance from 0:', 0.01, 1, 0.01, d, two, v => { d = v; paint(); }), p, say('Bring the points closer to 0. No pair of heights settles on one common number.')); paint();
    };

    /* derivhand: two points of the curve y = x², a step h apart. The rise between them has two parts, and only one of them survives when h shrinks. */
    W.calHand = host => {
      const h = 310, k = narrow(host) ? 1.4 : 1, X = x => 40 + x * 134, Y = y => h - 34 - y * 27, svg = draw(h, 'The curve y = x² with two of its points, a step h apart'), p = read(); let x0 = 1.5, s = 1;
      const paint = () => {
        const y0 = x0 * x0, x1 = x0 + s, y1 = x1 * x1, m = 2 * x0, t = y0 + m * s, g = [seg(X(0), Y(0), 512, Y(0), '--line2'), seg(X(0), 8, X(0), Y(0) + 6, '--line2')], L = (a, b) => [X(a), Y(y0 + b * (a - x0))], tall = (a, b) => Math.abs(Y(a) - Y(b)); for (const x of [1, 2, 3]) g.push(seg(X(x), Y(0), X(x), Y(0) + 5, '--line2'), text(X(x), Y(0) + 6 + 13 * k, String(x), { ...mid, style: soft }));
        const lo = Math.max(0, x0 - y0 / m), hi = 3.16; svg.replaceChildren(...g, seg(...L(lo, m), ...L(hi, m), '--line2', 1.8, '6 5'), line(curve(x => x * x, 0, 3.16, X, Y), '--ink', 2.5), seg(X(x0), Y(y0), X(x1), Y(y0), '--ink2', 1.6, '4 4'), seg(X(x1), Y(y0), X(x1), Y(t), '--accent', 5), seg(X(x1), Y(t), X(x1), Y(y1), '--bar', 5), seg(X(x0), Y(y0), X(x1), Y(y1), '--ink', 1.6), dot(X(x0), Y(y0), 7, '--ink'), dot(X(x1), Y(y1), 6, '--ink', true),
          ...(s * 134 > 22 * k ? [tag((X(x0) + X(x1)) / 2, Y(y0) + 15 * k, '*h*', '--ink2', mid)] : []), ...(tall(y0, t) > 15 * k ? [tag(X(x1) + 9, (Y(y0) + Y(t)) / 2 + 4.5 * k, '2*xh*', '--accent')] : []), ...(tall(t, y1) > 5 && tall(y0, y1) / 2 > 17 * k ? [tag(X(x1) + 9, (Y(t) + Y(y1)) / 2 + 4.5 * k, '*h*²', '--bar')] : []), tag(X(3.16) - 14, 13 * k, '*y* = *x*²', '--ink', end));
        p.replaceChildren('The rise is ', '2', it('xh'), ' + ', it('h'), '²', ` = ${num(m * s, 3)} + ${num(s * s, 4)}. Divided by `, it('h'), ', it gives the slope ', '2', it('x'), ' + ', it('h'), ' = ', out(`${num(m)} + ${num(s)} = ${num(m + s)}`), ...(s > 0.05 ? ['.'] : [', and only ', '2', it('x'), ` = ${num(m)} is left when `, it('h'), ' goes to 0.']));
      };
      const step = slider('The step h:', 0.01, 1, 0.01, s, two, v => { s = v; paint(); }); drag(svg, x => { s = hold(Math.round(((x - 40) / 134 - x0) * 100) / 100, 0.01, 1); set(step, s, two(s)); paint(); });
      host.append(svg, slider('The place x:', 1, 2.1, 0.1, x0, one, v => { x0 = v; paint(); }), step, p, say('The dashed line has the slope ', '2', it('x'), ' and climbs by ', '2', it('xh'), '. The curve climbs by ', it('h'), '²', ' more.')); paint();
    };

    /* powerrule ('square') and product ('rect'): a shape whose sides grow. It gains two strips and a tiny corner. */
    W.calGrow = (host, o) => {
      const sq = (o && o.args && o.args[0]) !== 'rect', k = narrow(host) ? 1.4 : 1, u = sq ? 5 : 7, v = sq ? 5 : 4, z = sq ? 38 : 40, x0 = sq ? 142 : 74, h = sq ? 300 : 268, y0 = h - 34, svg = draw(h, sq ? 'A square with side x whose sides grow by dx' : 'A rectangle with sides u and v that both grow'), p = read(); let a = sq ? 0.6 : 0.8, b = sq ? 0.6 : 0.6;
      const box = (x, y, w, t, c, op) => area([[x, y], [x + w, y], [x + w, y - t], [x, y - t]], c, op), paint = () => {
        const w = u * z, t = v * z, da = a * z, db = b * z, X = x0 + w, Y = y0 - t, A = u * b, B = v * a, c = a * b, gain = A + B + c;
        svg.replaceChildren(box(x0, y0, w, t, '--wash'), box(x0, Y, w, db, '--accent', 0.45), box(X, y0, da, t, '--accent', 0.45), box(X, Y, da, db, '--bar', 0.9), named(x0 + w / 2, y0 - t / 2 + 5 * k, sq ? '*x*²' : '*u* · *v*', { ...mid, style: 'font-size:17px' }),
          named(x0 + w / 2, y0 + 5 + 13 * k, (sq ? '*x*' : '*u*') + ' = ' + u, { ...mid, style: soft }), named(x0 - 8, y0 - t / 2 + 4.5 * k, (sq ? '*x*' : '*v*') + ' = ' + v, { ...end, style: soft }), named(X + da / 2, y0 + 5 + 13 * k, sq ? '*dx*' : '*du*', { ...mid, style: soft }), named(x0 - 8, Y - db / 2 + 4.5 * k, sq ? '*dx*' : '*dv*', { ...end, style: soft }),
          tag(x0 + w / 2, Y - db - 8, two(A), '--accent', mid), tag(X + da + 9, y0 - t / 2 + 4.5 * k, two(B), '--accent'), tag(X + da + 9, Y - db / 2 + 4.5 * k - (db < 14 * k ? 6 * k : 0), c < 0.01 ? c.toFixed(4) : two(c), '--bar'), dot(X + da, Y - db, 6, '--ink'));
        p.replaceChildren(...(sq ? ['Two strips of 5 × ', two(a), ' give ', out(two(2 * A)), '. The corner gives ', out(c < 0.01 ? c.toFixed(4) : two(c)), `, which is ${num(c / gain * 100, 1)}% of the gain. Gain\u00a0÷\u00a0`, it('dx'), ' = ', out(two(gain / a)), ...(a > 0.05 ? ['.'] : [', next to ', '2', it('x'), '\u00a0=\u00a010.'])] : ['The strip on top is ', it('u'), ' · ', it('dv'), ' = ', out(two(A)), '. The strip at the side is ', it('v'), ' · ', it('du'), ' = ', out(two(B)), '. The corner is ', out(c < 0.01 ? c.toFixed(4) : two(c)), `, which is ${num(c / gain * 100, 1)}% of the gain.`]));
      };
      const g = v => hold(Math.round(v / z * 100) / 100, 0.01, 1), S = sq ? [slider('Growth of each side, dx:', 0.01, 1, 0.01, a, two, v => { a = b = v; paint(); })] : [slider('Growth of the width, du:', 0.01, 1, 0.01, a, two, v => { a = v; paint(); }), slider('Growth of the height, dv:', 0.01, 1, 0.01, b, two, v => { b = v; paint(); })];
      drag(svg, (x, y) => { a = g(x - x0 - u * z); b = g(y0 - v * z - y); if (sq) { a = b = Math.max(a, b); set(S[0], a, two(a)); } else { set(S[0], a, two(a)); set(S[1], b, two(b)); } paint(); }); host.append(svg, ...S, p, say(sq ? 'Drag the corner, or use the slider. Then make the growth tiny and watch the corner.' : 'Drag the corner, or use the sliders. Then make both growths tiny and watch the corner.')); paint();
    };

    /* extrema ('hills') and transderiv ('sine'): a curve above, and its slope at every place below. */
    W.calSlope = (host, o) => {
      const sine = (o && o.args && o.args[0]) === 'sine', k = narrow(host) ? 1.4 : 1, z = sine ? 76 : 80, x0 = 34, X = x => x0 + x * z, svg = draw(368, sine ? 'The curve of sine above, and its slope below' : 'A curve with a peak, a valley and a level step above, and its slope below'), p = read(); let x = sine ? 0.8 : 0.4;
      const g = x => (x - 1) * (x - 3) * (x - 5) ** 2 / ((1 + 0.45 * (x - 5) ** 2) * (1 + 0.55 * (x - 2.2) ** 2)), sum = [0]; for (let i = 0; i < 120; i++) { const a = i / 20, b = a + 0.05; sum.push(sum[i] + (g(a) + 4 * g((a + b) / 2) + g(b)) / 120); }
      const b = sine ? 2 * Math.PI : 6, f = sine ? Math.sin : x => { const i = Math.min(119, Math.floor(x * 20 + 1e-9)), t = x * 20 - i; return sum[i] * (1 - t) + sum[i + 1] * t; }, d = sine ? Math.cos : g, y1 = sine ? 92 : 98, y2 = sine ? 262 : 274, zd = sine ? 76 : 38, Y = v => y1 - v * z, Z = v => y2 - v * zd, up = '--accent', down = '--bar';
      const cuts = sine ? [0, Math.PI / 2, 3 * Math.PI / 2, b] : [0, 1, 3, b], tone = i => i % 2 ? down : up;
      const paint = () => {
        const m = d(x), flat = Math.abs(m) < 0.005, r = 0.62 / Math.hypot(1, m), lo = Math.max(0, x - r), hi = Math.min(b, x + r), c = flat ? '--ink' : m > 0 ? up : down, l = [seg(x0, Z(0), 512, Z(0), '--line2')], seen = sine ? x : b; if (sine) l.push(seg(x0, Y(0), 512, Y(0), '--line2'));
        for (const [v, s] of sine ? [[Math.PI / 2, 'π/2'], [Math.PI, 'π'], [3 * Math.PI / 2, '3π/2'], [2 * Math.PI, '2π']] : [1, 2, 3, 4, 5, 6].map(v => [v, String(v)])) l.push(seg(X(v), Z(0) - 3, X(v), Z(0) + 3, '--line2'), text(X(v), 362, s, { 'text-anchor': v > 6 ? 'end' : 'middle', style: soft }));
        cuts.slice(0, -1).forEach((a, i) => { l.push(line(curve(f, a, cuts[i + 1], X, Y, 60), tone(i), 3)); if (a < seen) l.push(line(curve(d, a, Math.min(seen, cuts[i + 1]), X, Z, 60), tone(i), 3)); });
        svg.replaceChildren(...l, seg(X(x), Y(f(x)), X(x), Z(m), '--line2', 1.3, '4 4'), seg(X(lo), Y(f(x) + (lo - x) * m), X(hi), Y(f(x) + (hi - x) * m), '--ink', 3), dot(X(x), Y(f(x)), 7, c), dot(X(x), Z(m), 7, c), ...(sine ? [tag(512, 13 * k, 'the curve sin *x*', '--ink', end), tag(X(Math.PI), 200, 'its slope', '--ink', mid)] : [tag(512, 13 * k, 'the curve *f*', '--ink', end), tag(X(4), 213, 'its slope *f* ′', '--ink', mid)]));
        const near = v => Math.abs(x - v) < 0.026; p.replaceChildren(...(sine ? ['At ', it('x'), ' = ', out(two(x)), ' the height is ', out(fix(Math.sin(x))), ' and the slope is ', out(fix(m)), x > 6.27 ? '. The slopes have drawn the curve of cosine.' : '.'] : flat ? ['Level: the slope is ', out('0'), near(1) ? '. It goes from plus to minus, so this is a peak.' : near(3) ? '. It goes from minus to plus, so this is a valley.' : '. But it is positive on both sides, so this is neither a peak nor a valley.'] : [m > 0 ? 'Uphill: the slope is ' : 'Downhill: the slope is ', out(fix(m)), '.']));
      };
      const s = slider('The place x:', 0, sine ? 6.28 : 6, sine ? 0.01 : 0.05, x, two, v => { x = v; paint(); }); drag(svg, q => { x = sine ? hold(Math.round((q - x0) / z * 100) / 100, 0, 6.28) : hold(Math.round((q - x0) / z * 20) / 20, 0, 6); set(s, x, two(x)); paint(); });
      host.append(svg, s, p, say(sine ? 'Walk along the sine curve. Each slope becomes a height below.' : 'Stop where the slope below is 0: at 1, at 3 and at 5.')); paint();
    };

    /* optimize: the open box of the example. Its shape above, and the material it takes as a curve below. */
    W.calBox = host => {
      const k = narrow(host) ? 1.4 : 1, h = 400, z = 20, M = x => x * x + 128 / x, x0 = 52, X = x => x0 + (x - 2) * 76, Y = v => h - 30 - (v - 40) * 4, svg = draw(h, 'An open box with a square base, and a curve of the material it takes'), p = read(); let x = 2.5;
      const paint = () => {
        const t = 32 / (x * x), a = x * z, b = t * z, dx = a * 0.62, dy = a * 0.34, cx = 262 - (a + dx) / 2, by = 176, q = (i, j, u) => [cx + i * a + j * dx, by - j * dy - u * b], g = [seg(x0, Y(40), 512, Y(40), '--line2'), seg(x0, Y(70) - 6, x0, Y(40), '--line2')];
        for (const v of [2, 3, 4, 5, 6, 7, 8]) g.push(seg(X(v), Y(40), X(v), Y(40) + 5, '--line2'), text(X(v), Y(40) + 6 + 13 * k, String(v), { ...mid, style: soft })); for (const v of [40, 50, 60, 70]) g.push(seg(x0 - 5, Y(v), x0, Y(v), '--line2'), text(x0 - 9, Y(v) + 4.5 * k, String(v), { ...end, style: soft }));
        svg.replaceChildren(area([q(0, 0, 0), q(1, 0, 0), q(1, 1, 0), q(0, 1, 0)], '--accent', 0.35), area([q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1)], '--bar', 0.3), area([q(0, 0, 0), q(0, 1, 0), q(0, 1, 1), q(0, 0, 1)], '--bar', 0.3), area([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], '--bar', 0.3), area([q(0, 0, 0), q(1, 0, 0), q(1, 0, 1), q(0, 0, 1)], '--bar', 0.3), tag(cx + a / 2, by + 4 + 13 * k, '*x*', '--ink', mid), tag(cx - 8, by - b / 2 + 4.5 * k, '*h*', '--ink', end), ...g, line(curve(M, 2.06, 8, X, Y), '--ink', 2.5), seg(X(x), Y(M(x)), X(x), Y(40), '--accent', 1.5, '4 4'), dot(X(x), Y(M(x)), 7, '--accent'), tag(X(4.4), Y(66), 'material *M*, in square feet', '--ink', mid));
        p.replaceChildren('Base ', out(`${one(x)} by ${one(x)}`), ' feet, height ', out(two(t)), ' feet. The bottom takes ', out(two(x * x)), ' and the four sides take ', out(two(128 / x)), ', together ', out(two(M(x))), ' square feet.');
      };
      const s = slider('Side of the base, x:', 2.1, 8, 0.1, x, v => one(v) + ' feet', v => { x = v; paint(); }); drag(svg, q => { x = hold(Math.round((q - x0) / 76 * 10) / 10 + 2, 2.1, 8); set(s, x, one(x) + ' feet'); paint(); }); host.append(svg, s, p, say('Every one of these boxes holds 32 cubic feet. Look for the one that takes the least.')); paint();
    };

    /* chain: sin x, squeezed until it runs several times as fast. The same climb now takes a fraction of the way, so every slope is that many times as steep. */
    W.calChain = host => {
      const k = narrow(host) ? 1.4 : 1, h = 254, z = 76, x0 = 26, X = x => x0 + x * z, Y = y => 116 - y * 86, svg = draw(h, 'The curve of sine, and the same curve squeezed'), p = read(); let n = 3, u = 0.6;
      const paint = () => {
        const m = Math.abs(Math.cos(u)) < 0.002 ? 0 : Math.cos(u), r = 0.42, y = Math.sin(u), a = Math.max(0, u - r), b = Math.min(2 * Math.PI, u + r), c = Math.abs(m) < 0.005 ? '--ink' : '--accent', tri = (q, w, co) => { const l = [X(q - w), Y(y - r * m)], t = [X(q + w), Y(y + r * m)]; return [seg(l[0], l[1], t[0], l[1], co, 1.6), seg(t[0], l[1], t[0], t[1], co, 1.6), seg(...l, ...t, co, 3)]; }, g = [seg(x0, Y(0), 512, Y(0), '--line2')];
        for (const [v, s] of [[Math.PI, 'π'], [2 * Math.PI, '2π']]) g.push(seg(X(v), Y(0) - 3, X(v), Y(0) + 3, '--line2'), text(X(v), h - 6, s, { ...(v > 6 ? end : mid), style: soft }));
        svg.replaceChildren(...g, line(curve(Math.sin, 0, 2 * Math.PI, X, Y), '--bar', 2.5), line(curve(x => Math.sin(n * x), 0, 2 * Math.PI, X, Y, 400), '--accent', 2), seg(X(u / n), Y(y), X(u), Y(y), '--line2', 1.3, '4 4'), ...tri(u, r, '--bar'), ...tri(u / n, r / n, '--accent'), dot(X(u), Y(y), 6, '--bar'), dot(X(u / n), Y(y), 6, '--accent'), tag(512 - 68 * k, 15, 'sin *x*', '--bar', end), tag(512, 15, `sin(${n}*x* )`, '--accent', end));
        p.replaceChildren('At the place ', two(u), ', sin ', it('x'), ' has the slope ', out(fix(m, 3)), `. sin(${n}`, it('x'), `) is just as high at ${two(u / n)}, and there its slope is ${n} × ${fix(m, 3)[0] === '−' ? `(${fix(m, 3)})` : fix(m, 3)} = `, out(fix(n * +m.toFixed(3), 3)), '.');
      };
      host.append(svg, slider('How many times as fast:', 2, 5, 1, n, v => String(v), v => { n = v; paint(); }), slider('The place on sin x:', 0.42, 5.86, 0.01, u, two, v => { u = v; paint(); }), p, say('Look at the two triangles: the same climb takes a fraction of the way, so it is that many times as steep.')); paint();
    };
  })();

  /* ---------- calculus: integrals ---------- */

  { /* these braces keep the helpers of this section to themselves */
  const halo = 'paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round', small = 'font-size:13px;fill:var(--ink2);' + halo, bold = 'font-size:14px;font-weight:600;' + halo, minus = s => String(s).replace('-', '−'), out = v => el('output', {}, minus(v)), board = (h, label) => el('svg', { viewBox: `0 0 520 ${h}`, role: 'img', 'aria-label': label });
  const curve = (f, a, b, X, Y) => Array.from({ length: 201 }, (_, i) => { const x = a + (b - a) * i / 200; return [X(x), Y(f(x))]; }), dot = (cx, cy, c) => el('circle', { cx, cy, r: 6, style: `fill:var(${c});stroke:var(--paper);stroke-width:2` }), rect = (x, y, width, height, c, opacity) => el('rect', { x, y, width: Math.max(0.5, width), height: Math.max(0, height), style: `fill:var(${c});opacity:${opacity}` });
  const arrow = (x1, y1, x2, y2, c) => { const d = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / d, v = (y2 - y1) / d, r = Math.min(15, d); return d < 1 ? [] : [seg(x1, y1, x2 - r * 0.8 * u, y2 - r * 0.8 * v, c, 5), el('path', { d: `M${x2} ${y2}L${x2 - r * u - r * 0.55 * v} ${y2 - r * v + r * 0.55 * u}L${x2 - r * u + r * 0.55 * v} ${y2 - r * v - r * 0.55 * u}Z`, style: `fill:var(${c})` })]; };
  const within = (x, y, width, height, ...parts) => { const id = 'c' + Math.random().toString(36).slice(2, 8); return [el('clipPath', { id }, el('rect', { x, y, width, height })), el('g', { 'clip-path': `url(#${id})` }, ...parts)]; }, set = (s, v, words) => { s.input.value = v; s.querySelector('output').textContent = words; };

  /* A ladder whose foot slides away from the wall at a steady speed. The marks show both ends second by second. */
  W.slidingladder = host => {
    const X = v => 100 + v * 32, Y = v => 332 - v * 32, top = x => Math.sqrt(100 - x * x), all = Array.from({ length: 11 }, (_, i) => i), say = v => `${v} feet from the wall`, svg = board(374, 'A ladder leaning against a wall, with an arrow for the speed of its foot and one for the speed of its top'), read = el('p', { class: 'read' }); let x = 6;
    const paint = () => {
      const y = top(x), v = x / y;
      svg.replaceChildren(...all.map(i => seg(X(0), Y(top(i)), X(i), Y(0), '--line2', 0.8)), seg(X(0), 8, X(0), Y(0), '--ink2', 3), seg(X(0) - 1.5, Y(0), 512, Y(0), '--ink2', 3), ...all.flatMap(i => [seg(X(0) - 13, Y(top(i)), X(0), Y(top(i)), '--accent', 2), seg(X(i), Y(0), X(i), Y(0) + 13, '--geo-river', 2)]),
        seg(X(0), Y(y), X(x), Y(0), '--ink', 6), dot(X(0), Y(y), '--accent'), dot(X(x), Y(0), '--geo-river'), ...arrow(X(0) - 25, Y(y), X(0) - 25, Y(y) + 28 * v, '--accent'), ...arrow(X(x), Y(0) + 25, X(x) + 28, Y(0) + 25, '--geo-river'), text(X(0) - 38, Y(y) + 14 * v + 5, v.toFixed(2), { 'text-anchor': 'end', style: bold }), text(X(x) + 36, Y(0) + 31, '1.00', { style: bold }));
      read.replaceChildren('The ladder is 10 feet long, and its foot slides at a steady 1 foot per second. The top is now ', out(y.toFixed(1)), ' feet up and falls at ', out(v.toFixed(2)), ' feet per second.');
    };
    const s = slider('Foot:', 0, 9.5, 0.5, x, say, v => { x = v; paint(); }); drag(svg, px => { x = Math.max(0, Math.min(9.5, Math.round((px - 100) / 16) / 2)); set(s, x, say(x)); paint(); }); host.append(svg, s, read); paint();
  };

  /* Curves that differ by a constant: at the same x they all have the same slope. */
  W.constantfamily = host => {
    const X = x => 260 + x * 96, Y = y => 232 - y * 30, svg = board(344, 'Seven parabolas, one above the other, with the slope of each drawn in at the same x'), read = el('p', { class: 'read' }), all = [-3, -2, -1, 0, 1, 2, 3]; let x = 1, c = 1;
    const paint = () => {
      const g = -2 * x * 30 / 96, r = 36 / Math.hypot(1, g), at = x === 0 ? -0.6 : x === -0.5 ? 0.2 : -0.2 /* where the constants stand on their curves, clear of the short pieces that show the slope */, piece = (c, w) => { const y = Y(x * x + c); return seg(X(x) - r, y - r * g, X(x) + r, y + r * g, '--good', w); };
      svg.replaceChildren(seg(6, Y(0), 514, Y(0), '--line2'), seg(X(0), 6, X(0), 324, '--line2'), ...within(6, 6, 508, 318, ...all.map(c => line(curve(x => x * x + c, -2.65, 2.65, X, Y), '--bar', 1.5)), line(curve(x => x * x + c, -2.65, 2.65, X, Y), '--accent', 4), seg(X(x), 6, X(x), 324, '--ink2', 1.3, '4 4'), ...all.map(c => piece(c, 4)), piece(c, 6)),
        ...all.flatMap(c => [rect(X(at) - 15, Y(at * at + c) - 8, 30, 16, '--paper'), text(X(at), Y(at * at + c) + 5, minus(c), { 'text-anchor': 'middle', style: small })]), ...[-2, -1, 1, 2].map(v => text(X(v), 339, minus(v), { 'text-anchor': 'middle', style: small })), named(508, Y(0) - 8, '*x*', { 'text-anchor': 'end', style: bold }));
      read.replaceChildren(el('span', { html: PM.rich(`At $x = ${x}$ every curve $x^2 + C$ has the slope `) }), out(2 * x), el('span', { html: PM.rich(`: the derivative is $2x$, whatever $C$ is. $C$ only moves the curve up or down.`) }));
    };
    const s = slider('Place x:', -2, 2, 0.5, x, minus, v => { x = v; paint(); }); drag(svg, px => { x = Math.max(-2, Math.min(2, Math.round((px - 260) / 48) / 2)); set(s, x, minus(x)); paint(); }); host.append(svg, s, slider('Constant C:', -3, 3, 0.5, c, minus, v => { c = v; paint(); }), read); paint();
  };

  /* Strips between two curves, from 0 to an end that can be moved past the place where the curves cross. */
  W.betweencurves = host => {
    const X = x => 26 + x * 104, Y = y => 196 - y * 36, top = x => 4 * x - x * x, F = x => 1.5 * x * x - x * x * x / 3, say = v => v.toFixed(1), svg = board(296, 'A parabola and a line, with strips between them'), read = el('p', { class: 'read' }); let b = 2;
    const paint = () => {
      const strips = []; for (let i = 0; i < Math.round(b * 10); i++) { const m = (i + 0.5) / 10, hi = Math.max(top(m), m), lo = Math.min(top(m), m); strips.push(rect(X(i / 10) + 0.7, Y(hi), 9, Y(lo) - Y(hi), top(m) > m ? '--geo-river' : '--bad', 0.6)); }
      svg.replaceChildren(seg(X(0), Y(0), 514, Y(0), '--line2'), seg(X(0), 8, X(0), 290, '--line2'), ...strips, line(curve(top, 0, 4.6, X, Y), '--ink', 2.5), line([[X(0), Y(0)], [X(4.65), Y(4.65)]], '--ink', 2.5), seg(X(b), Y(b), X(b), Y(top(b)), '--accent', 4), seg(X(b), Y(0), X(b), Y(Math.min(b, top(b))), '--accent', 1.3, '4 4'), ...[1, 2, 3, 4].map(v => text(X(v) - (v === 4 ? 8 : 0) /* clear of the parabola */, Y(0) + 20, v, { 'text-anchor': 'middle', style: small })), dot(X(3), Y(3), '--ink'), dot(X(b), Y(0), '--accent'),
        named(X(2), Y(4) - 13, '*y* = 4*x* − *x*²', { 'text-anchor': 'middle', style: bold }), named(X(4), Y(4.35), '*y* = *x*', { 'text-anchor': 'end', style: bold }));
      if (b <= 3) read.replaceChildren('From 0 to ', out(say(b)), ' the parabola is on top. The strips add up to ', out(F(b).toFixed(2)), ', and that is the area.');
      else read.replaceChildren('Up to 3 the strips add up to 4.50. After that the line is on top, and they count as ', out((F(b) - 4.5).toFixed(2)), '. Together that is ', out(F(b).toFixed(2).replace('-0.00', '0.00')), '. But the area of both regions is ', out((9 - F(b)).toFixed(2)), '.');
    };
    const s = slider('Right-hand end:', 0.5, 4.5, 0.1, b, say, v => { b = v; paint(); }); drag(svg, px => { b = Math.max(0.5, Math.min(4.5, Math.round((px - 26) / 10.4) / 10)); set(s, b, say(b)); paint(); }); host.append(svg, s, read); paint();
  };

  /* What substitution does to the strips under a curve: each becomes 2x times as wide and as many times lower, and its area stays. */
  W.stretchedstrips = host => {
    const X = x => 20 + x * 72, U = u => 212 + (u - 1) * 72, Y = y => 186 - y * 136, f = x => 2 * x / (x * x + 1), svg = board(238, 'Two areas cut into ten strips each. Every strip on the left has a partner on the right with the same area'), read = el('p', { class: 'read' }); let n = 7;
    const paint = () => {
      const strips = []; for (let i = 0; i < 10; i++) { const a = i / 5, b = a + 0.2, m = a + 0.1, c = i === n - 1 ? '--accent' : '--geo-river', o = i === n - 1 ? 0.9 : 0.45, u = a * a + 1, v = b * b + 1; strips.push(rect(X(a) + 0.6, Y(f(m)), X(b) - X(a) - 1.2, Y(0) - Y(f(m)), c, o), rect(U(u) + 0.6, Y(1 / (m * m + 1)), U(v) - U(u) - 1.2, Y(0) - Y(1 / (m * m + 1)), c, o)); }
      const m = n / 5 - 0.1, wide = 0.4 * m, high = 1 / (m * m + 1);
      svg.replaceChildren(...strips, seg(X(0) - 8, Y(0), X(2) + 8, Y(0), '--line2'), seg(U(1) - 8, Y(0), U(5) + 8, Y(0), '--line2'), line(curve(f, 0, 2, X, Y), '--ink', 2.5), line(curve(u => 1 / u, 1, 5, U, Y), '--ink', 2.5), ...[0, 1, 2].map(v => text(X(v), Y(0) + 20, v, { 'text-anchor': 'middle', style: small })), ...[1, 2, 3, 4, 5].map(v => text(U(v), Y(0) + 20, v, { 'text-anchor': 'middle', style: small })),
        named(X(1), 24, '2*x* / (*x*² + 1)', { 'text-anchor': 'middle', style: bold }), named(U(3), 24, '1 / *u*', { 'text-anchor': 'middle', style: bold }), named(X(1), 232, '*x*', { 'text-anchor': 'middle', style: bold }), named(U(3), 232, '*u* = *x*² + 1', { 'text-anchor': 'middle', style: bold }));
      read.replaceChildren('The strip on the left is 0.20 wide and ', out(f(m).toFixed(2)), ' high. Its partner on the right is ', out(wide.toFixed(2)), ' wide and ', out(high.toFixed(2)), ' high. Both have the area ', out((wide * high).toFixed(2)), '.');
    };
    host.append(svg, slider('Strip number:', 1, 10, 1, n, String, v => { n = v; paint(); }), read); paint();
  };

  /* A curve whose slope is k times its height, with the slope drawn in at one height and at twice that height. */
  W.twicesteep = host => {
    const X = t => 40 + t * 47, Y = y => 296 - y * 44, svg = board(322, 'A curve of growth or decay with its slope at two heights'), read = el('p', { class: 'read' }); let k = 0.3, y = 1.5;
    const paint = () => {
      const late = k ? 1 + Math.LN2 / Math.abs(k) : 5, at = k < 0 ? [late, 1] : [1, late], f = t => y * Math.exp(k * (t - at[0])), high = k ? [0, 1] : [0], bent = i => { const h = y * (i + 1), t = at[i], g = k * h, e = k > 0 ? 0.35 : 0.2; return [seg(X(0), Y(h), X(t), Y(h), '--ink2', 1.3, '4 4'), seg(X(t), Y(h), X(t + 1), Y(h), '--ink2', 2.5), seg(X(t + 1), Y(h), X(t + 1), Y(h + g), '--good', 6), seg(X(t - e), Y(h - e * g), X(t + 1 + e), Y(h + g + e * g), '--accent', 3), dot(X(t), Y(h), '--ink')]; };
      svg.replaceChildren(seg(X(0), 8, X(0), Y(0), '--line2'), seg(X(0), Y(0), 514, Y(0), '--line2'), ...within(X(0), 4, 480, 292, line(curve(f, 0, 10.2, X, Y), '--ink', 2.5), ...high.flatMap(bent)), ...high.flatMap(i => [text(X(0) - 7, Y(y * (i + 1)) + 5, num(y * (i + 1), 1), { 'text-anchor': 'end', style: bold }), k ? text(X(at[i] + 1) + 9, Y(y * (i + 1)) + (Math.abs(k * y * (i + 1)) > 0.75 ? 5 - 22 * k * y * (i + 1) : k > 0 ? 17 : -1), minus((k * y * (i + 1)).toFixed(2)), { style: bold }) : '']), named(510, Y(0) + 19, '*t*', { 'text-anchor': 'end', style: bold }), named(X(0) - 9, 18, '*y*', { 'text-anchor': 'end', style: bold }));
      if (k) read.replaceChildren('At height ', out(num(y, 1)), ' the slope is ', out((k * y).toFixed(2)), '. At height ', out(num(2 * y, 1)), ' it is ', out((2 * k * y).toFixed(2)), ': twice as high, twice as steep.'); else read.replaceChildren('The slope is ', out(0), ' at every height. Nothing changes.');
    };
    host.append(svg, slider('k:', -4, 4, 1, 2, v => minus(num(v / 10 + Math.sign(v) / 10, 1)), v => { k = v / 10 + Math.sign(v) / 10; paint(); }), slider('Lower height:', 0.5, 2, 0.1, y, v => num(v, 1), v => { y = v; paint(); }), read); paint();
  };

  /* The sine curve and the polynomial that is built from its derivatives at 0, one term after another. */
  W.moreterms = host => {
    const X = x => 260 + x * 33, Y = y => 140 - y * 60, svg = board(300, 'The sine curve and a polynomial that follows it for a while'), read = el('p', { class: 'read' }), formula = el('p', {}); let n = 2;
    const p = x => { let s = 0, t = x; for (let i = 1; i <= n; i++) { s += t; t *= -x * x / (2 * i * (2 * i + 1)); } return s; };
    const paint = () => {
      let r = 0; while (Math.abs(p(r) - Math.sin(r)) <= 0.1 && r < 7.6) r += 0.01; r = Math.floor(r * 10) / 10;
      svg.replaceChildren(rect(X(-r), 6, X(r) - X(-r), 268, '--good', 0.16), seg(8, Y(0), 512, Y(0), '--line2'), seg(X(0), 6, X(0), 274, '--line2'), ...[-6, -4, -2, 2, 4, 6].map(v => seg(X(v), 6, X(v), 278, '--line', 1)), line(curve(Math.sin, -7.6, 7.6, X, Y), '--ink', 2.5), ...within(8, 6, 504, 268, line(curve(p, -7.6, 7.6, X, Y), '--accent', 3.5)), ...[-6, -4, -2, 0, 2, 4, 6].map(v => text(X(v), 294, minus(v), { 'text-anchor': 'middle', style: small })));
      formula.innerHTML = PM.rich(Array.from({ length: n }, (_, i) => i ? `$${i % 2 ? '-' : '+'}\\,\\frac{x^{${2 * i + 1}}}{${2 * i + 1}!}$` : '$x$').join(' ')); read.replaceChildren('With ', out(n), n === 1 ? ' term' : ' terms', ', the polynomial stays within 0.1 of the sine curve from ', out(minus((-r).toFixed(1))), ' to ', out(r.toFixed(1)), '.');
    };
    host.append(svg, slider('Terms:', 1, 8, 1, n, String, v => { n = v; paint(); }), formula, read); paint();
  };
  }


  /* ---------- logic, chance and further topics ---------- */
  {
    const frame = (h, name) => el('svg', { viewBox: `0 0 520 ${h}`, role: 'img', 'aria-label': name }), says = () => el('p', { class: 'read' }), hint = s => el('p', { class: 'soft' }, s), out = s => el('output', {}, String(s).replace(/-/g, '−'));
    const box = (x, y, w, h, style) => el('rect', { x, y, width: w, height: h, style }), ball = (x, y, r, c, open) => el('circle', { cx: x, cy: y, r, style: open ? `fill:var(--paper);stroke:var(${c});stroke-width:2` : `fill:var(${c})` }), bold = 'font-weight:600;paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round';
    const arrow = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), d = Math.hypot(x2 - x1, y2 - y1), r = Math.min(9 + 1.6 * w, d * 0.7), side = q => `${(x2 - r * Math.cos(a + q)).toFixed(1)} ${(y2 - r * Math.sin(a + q)).toFixed(1)}`; return el('g', {}, seg(x1, y1, x2 - r * 0.7 * Math.cos(a), y2 - r * 0.7 * Math.sin(a), c, w), el('path', { d: `M${x2.toFixed(1)} ${y2.toFixed(1)}L${side(-0.42)}L${side(0.42)}Z`, style: `fill:var(${c})` })); };
    /* puts a slider where a finger on the drawing has moved it */
    const set = (s, v, words) => { s.input.value = v; s.querySelector('output').textContent = words; };

    /* 1,000 people take a test. The bar at the bottom holds only those with a positive result. */
    W.positives = host => {
      const k = narrow(host) ? 1.4 : 1, low = 214, h = Math.round(low + 108 * k + 22), svg = frame(h, '1,000 people as dots: sick or healthy, flagged by the test or not'), read = says(); let rare = 1, hit = 90, alarm = 9;
      const dots = (from, n, r, style) => { let d = ''; for (let i = from; i < from + n; i++) d += `M${15 + 10 * Math.floor(i / 20) - r} ${15 + 10 * (i % 20)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; return el('path', { d: d || 'M0 0', style }); };
      const paint = () => {
        const ill = rare * 10, tp = Math.round(ill * hit / 100), fn = ill - tp, fp = Math.round((1000 - ill) * alarm / 100), tn = 1000 - ill - fp, all = tp + fp, share = tp / all, cut = 10 + 500 * share, y = low + 73 * k;
        const key = (col, row, mark, words) => [mark(col ? 285 : 16, low + 20 * k * (row + 0.75)), text(col ? 298 : 29, low + 20 * k * (row + 0.75) + 5 * k, words)];
        svg.replaceChildren(dots(0, tp, 4.2, 'fill:var(--bad)'), dots(tp, fn, 3.4, 'fill:none;stroke:var(--bad);stroke-width:1.6'), dots(ill, fp, 4.2, 'fill:var(--bar)'), dots(ill + fp, tn, 1.7, 'fill:var(--line2)'),
          ...key(0, 0, (x, y) => ball(x, y, 5.5, '--bad'), `sick, flagged: ${tp}`), ...key(1, 0, (x, y) => ball(x, y, 4.6, '--bad', true), `sick, missed: ${fn}`), ...key(0, 1, (x, y) => ball(x, y, 5.5, '--bar'), `healthy, flagged: ${fp}`), ...key(1, 1, (x, y) => ball(x, y, 2.6, '--line2'), `healthy, cleared: ${tn}`),
          text(10, y - 7, 'All who are flagged:'), box(10, y, cut - 10, 22, 'fill:var(--bad)'), box(cut, y, 510 - cut, 22, 'fill:var(--bar)'), seg(cut, y, cut, y + 22, '--paper', 2), text(10, y + 23 + 16 * k, `sick ${Math.round(100 * share)}%`, { style: 'font-weight:600' }), text(510, y + 23 + 16 * k, `healthy ${100 - Math.round(100 * share)}%`, { 'text-anchor': 'end' }));
        read.replaceChildren('Of 1,000 people, ', out(all), ' are flagged, and ', out(tp), ' of those are sick. If you are flagged, your chance of being sick is ', out(Math.round(100 * share) + '%'), '.');
      };
      host.append(svg, slider('Have the condition:', 1, 50, 1, rare, v => v + '%', v => { rare = v; paint(); }), slider('Of the sick, the test flags:', 50, 100, 5, hit, v => v + '%', v => { hit = v; paint(); }), slider('Of the healthy, it wrongly flags:', 0, 50, 1, alarm, v => v + '%', v => { alarm = v; paint(); }), read, hint('Keep the test as it is and make the condition more common. The same result then means much more.')); paint();
    };

    /* The average of n rolls, worked out exactly: every possible average with its chance, and the bell curve with the same spread. */
    W.averages = host => {
      const KINDS = [['a fair die', [1, 1, 1, 1, 1, 1]], ['a die that likes to show 6', [1, 1, 1, 1, 1, 5]], ['a die that likes 1 and 6', [5, 1, 1, 1, 1, 5]]].map(([name, w]) => { const s = w.reduce((a, b) => a + b), p = w.map(x => x / s), m = p.reduce((a, x, i) => a + x * (i + 1), 0); return { name, p, m, sd: Math.sqrt(p.reduce((a, x, i) => a + x * (i + 1 - m) ** 2, 0)) }; });
      const k = narrow(host) ? 1.4 : 1, h = Math.round(222 + 20 * k), low = 212, svg = frame(h, 'How often each average comes up'), read = says(), X = v => 10 + (v - 0.5) * 500 / 6; let n = 1, kind = 0;
      const paint = () => {
        const { p, m, sd } = KINDS[kind], s = sd / Math.sqrt(n), step = 1 / n; let d = [1]; for (let i = 0; i < n; i++) { const e = Array(d.length + 5).fill(0); d.forEach((x, j) => p.forEach((q, i) => { e[j + i] += x * q; })); d = e; }
        const bell = v => Math.exp(-((v - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)), top = Math.max(bell(m), Math.max(...d) / step), Y = q => low - q / top * 196, wide = Math.max(1.2, step * 500 / 6 * 0.86), within = [0, 0], bars = [];
        d.forEach((x, j) => { if (!x) return; const v = 1 + j / n, far = Math.abs(v - m) / s, zone = far <= 1 + 1e-9 ? 0 : far <= 2 + 1e-9 ? 1 : 2; if (zone < 1) within[0] += x; if (zone < 2) within[1] += x; const t = Y(x / step); if (low - t > 0.15) bars.push(box(X(v) - wide / 2, t, wide, low - t, ['fill:var(--accent)', 'fill:var(--accent);opacity:.45', 'fill:var(--line2)'][zone])); });
        svg.replaceChildren(...bars, line(Array.from({ length: 201 }, (_, i) => [X(0.5 + i * 0.03), Y(bell(0.5 + i * 0.03))]), '--ink', 2), seg(10, low, 510, low, '--line2'), ...[1, 2, 3, 4, 5, 6].map(v => text(X(v), low + 6 + 14 * k, String(v), { 'text-anchor': 'middle' })));
        read.replaceChildren(n === 1 ? 'The rolls have a standard deviation of ' : `The averages have a standard deviation of ${sd.toFixed(2)} ÷ √${n} = `, out(s.toFixed(2)), '. Of all results, ', out(Math.round(100 * within[0]) + '%'), ' lie within one standard deviation of the mean, and ', out(Math.round(100 * within[1]) + '%'), ' within two.');
      };
      host.append(svg, slider('Rolls in each average:', 1, 36, 1, n, String, v => { n = v; paint(); }), slider('What is rolled:', 0, 2, 1, kind, v => KINDS[v].name, v => { kind = v; paint(); }), read, hint('Bars in full color lie within one standard deviation, pale ones within two. The line is the bell curve.')); paint();
    };

    /* Every hour of a clock is multiplied by the same number. The thick arrows start at 1 and follow the powers. */
    W.timesclock = host => {
      const k = narrow(host) ? 1.4 : 1, r = 116, cy = r + 14 + 20 * k, h = Math.round(2 * cy), svg = frame(h, 'A clock with an arrow from every hour to its multiple'), read = says(); let m = 10, by = 7;
      const at = (i, q) => { const a = 2 * Math.PI * i / m; return [260 + q * Math.sin(a), cy - q * Math.cos(a)]; };
      const paint = () => {
        const to = i => i * by % m, way = [1]; let back = to(1); while (!way.includes(back)) { way.push(back); back = to(back); }
        const hits = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => j).filter(j => to(j) === i)), clash = [3, 1, 0].map(from => hits.findIndex(x => x.length > 1 && x[0] >= from)).find(i => i >= 0) ?? -1;
        const go = (i, c, w) => { const j = to(i), [x1, y1] = at(i, r), [x2, y2] = at(j, r), d = Math.hypot(x2 - x1, y2 - y1); if (i === j) return el('circle', { cx: x1, cy: y1, r: 11, style: `fill:none;stroke:var(${c});stroke-width:${w}` }); return arrow(x1 + (x2 - x1) * 8 / d, y1 + (y2 - y1) * 8 / d, x2 - (x2 - x1) * 9 / d, y2 - (y2 - y1) * 9 / d, c, w); };
        svg.replaceChildren(el('circle', { cx: 260, cy, r, style: 'fill:none;stroke:var(--line);stroke-width:1.5' }), ...hits.map((_, i) => way.includes(i) ? '' : go(i, '--line2', 1.4)).filter(Boolean), ...way.map(i => go(i, '--accent', 3)), ...hits.map((x, i) => ball(...at(i, r), 6, x.length > 1 ? '--bad' : x.length ? '--ink' : '--line2', !x.length)), ...hits.map((_, i) => { const [x, y] = at(i, r + 8 + 12 * k); return text(x, y + 5 * k, String(i), { 'text-anchor': 'middle', style: way.includes(i) ? 'font-weight:700' : 'fill:var(--ink2)' }); }));
        read.replaceChildren(`Start at 1 and keep multiplying by ${by}: `, out(way.join(', ')), `, and then ${back} again. `, clash < 0 ? `Every hour is reached exactly once, so on this clock you can divide by ${by}.` : `${hits[clash][0]} and ${hits[clash][1]} both land on ${clash}, so ${clash}\u00A0÷\u00A0${by} has more than one answer. On this clock you cannot divide by ${by}.`);
      };
      host.append(svg, slider('Hours on the clock:', 3, 13, 1, m, String, v => { m = v; paint(); }), slider('Multiply by:', 2, 12, 1, by, String, v => { by = v; paint(); }), read, hint('With 10 hours, the thick arrows run through the last digits of the powers. Red hours are reached more than once, open ones never.')); paint();
    };

    /* Two arrows of fixed length, head to tail. The second one can be turned. */
    W.headtotail = host => {
      const k = narrow(host) ? 1.4 : 1, u = 48, ox = 92, h = 330, oy = h / 2, svg = frame(h, 'Two arrows head to tail, and the arrow they add up to'), read = says(); let a = 60;
      const paint = () => {
        const c = Math.cos(a * R), s = Math.sin(a * R), jx = ox + 4 * u, px = jx + 3 * u * c, py = oy - 3 * u * s, long = Math.hypot(4 + 3 * c, 3 * s), dot = 12 * c, up = a <= 180 ? 1 : -1, f = Math.atan2(3 * s, 4 + 3 * c), off = 15 * k;
        const tag = (x, y, words, c) => text(x, y + 5 * k, words, { 'text-anchor': 'middle', style: `${bold};fill:var(${c})` });
        const spot = t => [ox + t * (px - ox) - up * Math.sin(f) * (off + 4), oy + t * (py - oy) - up * Math.cos(f) * (off + 4)], clear = ([x, y]) => Math.abs(Math.hypot(x - jx, y - oy) - 3 * u) > 15 * k;
        svg.replaceChildren(el('circle', { cx: jx, cy: oy, r: 3 * u, style: 'fill:none;stroke:var(--line2);stroke-width:1.3;stroke-dasharray:4 5' }), arrow(ox, oy, px, py, '--accent', 6), arrow(ox, oy, jx, oy, '--ink', 2.6), arrow(jx, oy, px, py, '--good', 2.6), ball(ox, oy, 4, '--ink'),
          tag(ox + 2 * u, oy + up * off, '4', '--ink'), tag(jx + 1.5 * u * c + up * s * off, oy - 1.5 * u * s + up * c * off, '3', '--good'), tag(...([0.5, 0.58, 0.42, 0.66, 0.34, 0.26].map(spot).find(clear) || spot(0.5)), num(long, 1), '--accent'));
        read.replaceChildren('Together they make an arrow of length ', out(num(long, 1)), Math.abs(c - 1) < 1e-9 ? ', which is 4 + 3, because both point the same way. ' : ', not 7. ', 'Dot product: ', out(num(Math.abs(dot) < 1e-9 ? 0 : dot, 1)), Math.abs(dot) < 1e-9 ? '. They are at right angles.' : `. ${dot > 0 ? 'Positive' : 'Negative'}: they pull ${Math.abs(dot) > 12 - 1e-9 ? '' : 'partly '}${dot > 0 ? 'the same way' : 'against each other'}.`);
      };
      const s = slider('Turn the second arrow:', 0, 360, 5, a, v => v + '°', v => { a = v; paint(); }); drag(svg, (x, y) => { a = (Math.round(Math.atan2(oy - y, x - ox - 4 * u) / R / 5) * 5 + 360) % 360; set(s, a, a + '°'); paint(); });
      host.append(svg, s, read, hint('Where is the sum longest, where is it shortest, and where is the dot product 0?')); paint();
    };

    /* What a matrix does to the plane: to its grid, to the first square with a letter F in it, and to the arrows (1, 0) and (0, 1). */
    W.planemove = host => {
      const MOVES = [['nothing', 1, 0, 0, 1], ['twice as wide', 2, 0, 0, 1], ['a quarter turn', 0, -1, 1, 0], ['a shear', 1, 1, 0, 1], ['a mirror', -1, 0, 0, 1], ['twice as large', 2, 0, 0, 2], ['flattened', 2, 1, 1, 0.5]], F = [[[0.3, 0.14], [0.3, 0.86], [0.76, 0.86]], [[0.3, 0.52], [0.64, 0.52]]], SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]];
      const k = narrow(host) ? 1.4 : 1, u = 66, h = 322, cy = 170, X = x => 260 + x * u, Y = y => cy - y * u, svg = frame(h, 'A square with a letter in it, and the shape it becomes'), read = says(), clip = 'm' + Math.random().toString(36).slice(2, 8); let M = MOVES[2].slice(1), held = null;
      const paint = () => {
        const [a, b, c, d] = M, to = ([x, y]) => [X(a * x + b * y), Y(c * x + d * y)], own = ([x, y]) => [X(x), Y(y)], shape = (pts, style) => el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', style }), det = a * d - b * c, size = Math.abs(det), wires = [], say = v => String(v).replace('-', '−'), pair = (x, y) => `(${x},\u00A0${y})`, cw = 42 * k, rh = 21 * k;
        for (let i = -8; i <= 8; i++) wires.push(line([[i, -8], [i, 8]].map(to), '--accent', i ? 1 : 1.8), line([[-8, i], [8, i]].map(to), '--good', i ? 1 : 1.8)); wires.forEach(x => { x.style.opacity = 0.45; });
        const cell = (v, col, row) => text(20 + cw * (col + 0.5), 12 + rh * (row + 0.78), say(v), { 'text-anchor': 'middle', style: `font-weight:650;fill:var(${col ? '--good' : '--accent'})` }), hook = (x, t) => el('path', { d: `M${x + t} 11Q${x - t * 0.6} ${11 + rh} ${x + t} ${11 + 2 * rh}`, style: 'fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round' });
        svg.replaceChildren(el('clipPath', { id: clip }, box(0, 0, 520, h)), ...[-3, -2, -1, 0, 1, 2, 3].map(i => seg(X(i), 0, X(i), h, i ? '--line' : '--line2', i ? 1 : 1.4)), ...[-2, -1, 0, 1, 2].map(i => seg(0, Y(i), 520, Y(i), i ? '--line' : '--line2', i ? 1 : 1.4)), el('g', { 'clip-path': `url(#${clip})` }, wires),
          shape(SQUARE.map(own), 'fill:none;stroke:var(--ink2);stroke-width:1.6;stroke-dasharray:5 4'), ...F.map(p => line(p.map(own), '--line2', 3)), shape(SQUARE.map(to), 'fill:var(--accent);fill-opacity:.2;stroke:var(--ink);stroke-width:1.5;stroke-linejoin:round'), ...F.map(p => line(p.map(to), '--ink', 4)),
          arrow(...own([0, 0]), ...to([1, 0]), '--accent', 3.4), arrow(...own([0, 0]), ...to([0, 1]), '--good', 3.4), box(4, 4, 34 + 2 * cw, 16 + 2 * rh, 'fill:var(--paper);opacity:.88'), hook(16, 7), hook(24 + 2 * cw, -7), cell(a, 0, 0), cell(c, 0, 1), cell(b, 1, 0), cell(d, 1, 1));
        read.replaceChildren('(1, 0) lands on ', out(pair(a, c)), ', and (0, 1) lands on ', out(pair(b, d)), '. Those are the columns. The determinant is ', out(num(det)), size ? `: areas ${size === 1 ? 'keep their size' : `become ${size === 2 ? 'twice' : num(size) + ' times'} as large`}${det < 0 ? ', and the plane is flipped over' : ''}.` : ': the plane is flattened, and there is no way back.');
      };
      const s = slider('Move:', 0, MOVES.length - 1, 1, 2, v => MOVES[v][0], v => { M = MOVES[v].slice(1); paint(); });
      svg.addEventListener('pointerdown', () => { held = null; });      // before the listener of drag: a new grip
      drag(svg, (px, py) => { const x = (px - 260) / u, y = (cy - py) / u, far = i => Math.hypot(M[i] - x, M[i + 2] - y); if (held == null) held = far(0) <= far(1) ? 0 : 1; M = [...M]; M[held] = Math.max(-3.5, Math.min(3.5, Math.round(x * 2) / 2)); M[held + 2] = Math.max(-2, Math.min(2.5, Math.round(y * 2) / 2)); const known = MOVES.findIndex(m => m.slice(1).every((v, i) => v === M[i])); if (known >= 0) set(s, known, MOVES[known][0]); else s.querySelector('output').textContent = 'your own'; paint(); });
      host.append(svg, s, read, hint('Slide through some moves, or put the tips of the two arrows where you like.')); paint();
    };

    /* Multiplying by a complex number turns and stretches. At 90° and no stretch, that number is i. */
    W.quarterturn = host => {
      const k = narrow(host) ? 1.4 : 1, u = 46, h = 336, cy = h / 2, X = x => 260 + x * u, Y = y => cy - y * u, svg = frame(h, 'A flag from 0 to 2 + i, and where it lands after a multiplication'), read = says(), FLAG = [[2, 1], [1.24, 0.62], [1.3, 1.35]], away = Math.sqrt(5); let a = 90, r = 1;
      const neat = (x, y) => { const c = v => { const t = Math.abs(+v.toFixed(2)); return String(t); }, p = +x.toFixed(2), q = +y.toFixed(2), i = Math.abs(q) === 1 ? 'i' : c(q) + 'i'; return !q ? `${p < 0 ? '−' : ''}${c(p)}` : !p ? `${q < 0 ? '−' : ''}${i}` : `${p < 0 ? '−' : ''}${c(p)}\u00A0${q < 0 ? '−' : '+'}\u00A0${i}`; };
      const paint = () => {
        const p = r * Math.cos(a * R), q = r * Math.sin(a * R), by = ([x, y]) => [p * x - q * y, p * y + q * x], put = ([x, y]) => [X(x), Y(y)], poly = (pts, c, o) => el('path', { d: 'M' + pts.map(put).map(v => v.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z', style: `fill:var(${c});fill-opacity:${o};stroke:var(${c});stroke-width:1.5;stroke-linejoin:round` }), z = by([2, 1]), start = Math.atan2(1, 2) / R, arc = Array.from({ length: 61 }, (_, i) => { const t = (start + a * i / 60) * R; return put([away * Math.cos(t), away * Math.sin(t)]); }), tick = (x, y, s, dx, dy, side) => text(X(x) + dx, Y(y) + dy, s, { 'text-anchor': side, style: bold + ';font-weight:500;fill:var(--ink2)' }), tm = (start + a / 2) * R;
        svg.replaceChildren(seg(8, cy, 512, cy, '--line2'), seg(260, 6, 260, h - 6, '--line2'), ...[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map(i => seg(X(i), cy - 4, X(i), cy + 4, '--line2')), ...[-3, -2, -1, 1, 2, 3].map(i => seg(256, Y(i), 264, Y(i), '--line2')), el('circle', { cx: 260, cy, r: u, style: 'fill:none;stroke:var(--line2);stroke-width:1.2;stroke-dasharray:4 4' }),
          seg(260, cy, X(2), Y(1), '--line2', 3), poly(FLAG, '--line2', 0.35), line(arc, '--ink2', 1.4), seg(260, cy, ...put(z), '--accent', 3.4), poly(FLAG.map(by), '--accent', 0.35), arrow(260, cy, ...put([p, q]), '--good', 3), ball(...put([2, 1]), 4.5, '--line2'), ball(...put(z), 5.5, '--accent'), tick(1, 0, '1', 7, 6 + 13 * k, 'start'), tick(-1, 0, '−1', -7, 6 + 13 * k, 'end'), tick(0, 1, 'i', -9, -5, 'end'), tick(0, -1, '−i', -9, 5 + 12 * k, 'end'),
          a > 20 ? text(260 + (away * u + 17 * k) * Math.cos(tm), cy - (away * u + 13 * k) * Math.sin(tm) + 5 * k, a + '°', { 'text-anchor': 'middle', style: bold + ';font-weight:500' }) : '');
        read.replaceChildren('Multiply by ', out(neat(p, q)), ' (the green arrow). That turns everything by ', out(a + '°'), r === 1 ? ' and changes no length. ' : ` and makes it ${num(r, 1)} times as long. `, 'So 2\u00A0+\u00A0i lands on ', out(neat(...z)), '.');
      };
      const turn = slider('Turn:', 0, 360, 15, a, v => v + '°', v => { a = v; paint(); }), grow = slider('Length of the multiplier:', 0.5, 1.5, 0.1, r, v => num(v, 1), v => { r = +v.toFixed(1); paint(); });
      drag(svg, (x, y) => { const p = (x - 260) / u, q = (cy - y) / u; a = (Math.round(Math.atan2(q, p) / R / 15) * 15 + 360) % 360; r = Math.max(0.5, Math.min(1.5, Math.round(Math.hypot(p, q) * 10) / 10)); set(turn, a, a + '°'); set(grow, r, num(r, 1)); paint(); });
      host.append(svg, turn, grow, read, hint('At 180° you have multiplied by i twice. That is −1.')); paint();
    };
  }

})();
