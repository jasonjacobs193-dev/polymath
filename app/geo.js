/* The real world map, used for geography questions and as a figure in lessons. Works offline from data/world.js.
   Region maps use Lambert's azimuthal equal-area projection and wide maps use Equal Earth, so sizes are always honest. */
(function () {
  const R = Math.PI / 180; let arcs = null; const shapes = {}, cache = new Map();
  const decode = () => { const w = PM.world, [sx, sy] = w.scale, [tx, ty] = w.translate; arcs = w.arcs.map(a => { let x = 0, y = 0; return a.map(p => { x += p[0]; y += p[1]; return [x * sx + tx, y * sy + ty]; }); }); };
  const line = ids => { const out = []; for (const i of ids) { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; for (let k = out.length ? 1 : 0; k < a.length; k++) out.push(a[k]); } return out; };
  /* {id: {rings: [[lon, lat]...], area: true|false}} for a layer */
  PM.geoLayer = name => {
    if (shapes[name]) return shapes[name]; if (!arcs) decode(); const out = shapes[name] = {};
    for (const [id, type, a] of PM.world.objects[name] || []) { if (!a) continue; const rings = type === 'Polygon' ? a.map(line) : type === 'MultiPolygon' ? a.flat().map(line) : type === 'LineString' ? [line(a)] : a.map(line); (out[id] = out[id] || { rings: [], area: /Polygon/.test(type) }).rings.push(...rings); }
    return out;
  };

  const azimuthal = (lon0, lat0) => { const s0 = Math.sin(lat0 * R), c0 = Math.cos(lat0 * R); return { near: true, to: (lon, lat) => { const l = (lon - lon0) * R, p = lat * R, sp = Math.sin(p), cp = Math.cos(p), cl = Math.cos(l), d = 1 + s0 * sp + c0 * cp * cl, k = Math.sqrt(2 / Math.max(d, 1e-6)); return [k * cp * Math.sin(l), -k * (c0 * sp - s0 * cp * cl)]; }, cos: (lon, lat) => s0 * Math.sin(lat * R) + c0 * Math.cos(lat * R) * Math.cos((lon - lon0) * R) }; };
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  const equalEarth = lon0 => ({ near: false, lon0, to: (lon, lat) => { const t = Math.asin(M * Math.sin(lat * R)), t2 = t * t, t6 = t2 * t2 * t2; return [(lon - lon0) * R * Math.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2))), -t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))]; } });
  PM.projections = { azimuthal, equalEarth };

  const unwrap = (ring, lon0) => { let last = null; const out = ring.map(([x, y]) => { if (last == null) { while (x - lon0 > 180) x -= 360; while (x - lon0 < -180) x += 360; } else { while (x - last > 180) x -= 360; while (x - last < -180) x += 360; } last = x; return [x, y]; }); return out; };
  /* Project a layer for one view, as Path2D objects plus boxes for hit tests. */
  const project = (name, pr) => {
    const out = {}, L = PM.geoLayer(name);
    for (const id in L) {
      const s = L[id], path = new Path2D(), box = [1e9, 1e9, -1e9, -1e9], lines = []; let any = false;
      for (const ring of s.rings) {
        if (pr.near) { let best = -1; for (let i = 0; i < ring.length; i += Math.max(1, ring.length >> 4)) best = Math.max(best, pr.cos(ring[i][0], ring[i][1])); if (best < 0) continue; }
        const pts = pr.near ? ring : unwrap(ring, pr.lon0), wide = !pr.near, copies = wide ? (() => { const xs = pts.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs), c = [0]; if (hi > pr.lon0 + 180) c.push(-360); if (lo < pr.lon0 - 180) c.push(360); return c; })() : [0];
        for (const shift of copies) { const q = pts.map(p => pr.to(p[0] + shift, p[1])); any = true; q.forEach((p, i) => { i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]); if (!shift) { box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); } }); if (s.area) path.closePath(); lines.push(q); }
      }
      if (any) out[id] = { path, box, lines, area: s.area };
    }
    return out;
  };
  const scene = view => {
    const key = view.join(); if (cache.has(key)) return cache.get(key);
    const [w, s, e, n] = view, wide = e - w > 150, pr = wide ? equalEarth((w + e) / 2) : azimuthal((w + e) / 2, (s + n) / 2), box = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i <= 24; i++) for (const p of [[w + (e - w) * i / 24, s], [w + (e - w) * i / 24, n], [w, s + (n - s) * i / 24], [e, s + (n - s) * i / 24]]) { const q = pr.to(p[0], p[1]); box[0] = Math.min(box[0], q[0]); box[1] = Math.min(box[1], q[1]); box[2] = Math.max(box[2], q[0]); box[3] = Math.max(box[3], q[1]); }
    const layers = {}, sc = { pr, box, wide, layer: name => layers[name] || (layers[name] = project(name, pr)) }; cache.set(key, sc); if (cache.size > 8) cache.delete(cache.keys().next().value); return sc;
  };

  const EXTRA = { GRL: 'Greenland (part of Denmark)', SAH: 'Western Sahara', ATA: 'Antarctica', PRI: 'Puerto Rico (US)', NCL: 'New Caledonia (France)', HKG: 'Hong Kong', MAC: 'Macau', FLK: 'the Falkland Islands (UK)', GUF: 'French Guiana', PYF: 'French Polynesia', FRO: 'the Faroe Islands (Denmark)' };
  PM.placeName = key => PM.place[key] ? PM.place[key].name : EXTRA[key] || '';

  /* opts: view, layer, items (tappable keys), pick(key, or a list of keys when a finger covers more than one), fill {key: tone or css color}, marks [{key | at, label, tone}], lines [{pts, label, tone, dash, arrow}], rivers, inset {view, corner}, disputed (false on a map of the past), still */
  PM.GeoMap = function (host, o) {
    const cv = PM.el('canvas', { class: 'geo', role: 'img', 'aria-label': o.label || 'Map', tabindex: o.pick ? 0 : null }), tools = PM.el('div', { class: 'geo-tools' }); host.append(cv, tools); const ctx = cv.getContext('2d'), probe = document.createElement('canvas').getContext('2d');
    const sc = o.scene || scene(o.view), layer = o.layer || 'countries', prefix = layer === 'states' ? 'US-' : '', G = { k: 1, x: 0, y: 0, chosen: null, tones: {}, names: {} }; let cw = 0, ch = 0, dpr = 1, base = 1, queued = false, C = {}, full = [], held = [], spot = 0;
    const colors = () => { const s = getComputedStyle(host); for (const n of ['sea', 'land', 'land2', 'border', 'river', 'accent', 'good', 'bad', 'ink', 'paper', 'shape']) C[n] = s.getPropertyValue('--geo-' + n).trim() || '#888'; C.font = getComputedStyle(document.body).fontFamily; };
    const at = key => { const P = PM.place[key]; if (P && P.at) return sc.pr.to(P.at[0], P.at[1]); const w = PM.world.points[key]; return w ? sc.pr.to(w[0], w[1]) : null; };
    const shapeOf = key => { const L = sc.layer(layer === 'points' ? 'countries' : layer); return L[prefix ? key.replace(prefix, '') : key] || (layer !== 'countries' && sc.layer('countries')[key]) || null; };
    const middle = key => { if (layer === 'countries' || layer === 'states' || layer === 'points') { const p = at(key); if (p) return p; } const s = shapeOf(key); if (!s) return at(key); if (!s.area) { const l = s.lines.reduce((a, b) => b.length > a.length ? b : a, []); return l[l.length >> 1]; } return [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2]; };
    const px = p => [(p[0] - G.x) * base * G.k + cw / 2, (p[1] - G.y) * base * G.k + ch / 2], un = (x, y) => [(x - cw / 2) / base / G.k + G.x, (y - ch / 2) / base / G.k + G.y];
    const tiny = key => { if (layer === 'points') return true; if (layer !== 'countries' && layer !== 'states') return false; const s = shapeOf(key); if (!s) return !!at(key); const w = (s.box[2] - s.box[0]) * base * G.k, h = (s.box[3] - s.box[1]) * base * G.k; if (Math.max(w, h) > 60) return false; let big = 0; for (const l of s.lines) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of l) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } big = Math.max(big, Math.min(c - a, d - b) * base * G.k); } return big < 13; };
    const items = o.items || [];
    const write = (text, x, y, color) => { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = C.paper; ctx.strokeText(text, x, y, cw - 10); ctx.fillStyle = color; ctx.fillText(text, x, y, cw - 10); };
    const halo = (text, x, y, bold) => { ctx.font = `${bold ? 700 : 600} 14px ${C.font}`; const w = ctx.measureText(text).width / 2 + 6; write(text, Math.max(w, Math.min(cw - w, x)), Math.max(12, Math.min(ch - 12, y)), C.ink); };
    /* ---------- marks and lines, their names, and the close-up ---------- */
    const smooth = pts => { if (pts.length < 3) return pts; const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let t = 0; t < 1; t += 0.1) { const f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push([f(0), f(1)]); } } out.push(pts[pts.length - 1]); return out; };
    const marks = (o.marks || []).map(m => ({ m, p: m.at ? sc.pr.to(m.at[0], m.at[1]) : middle(m.key) })).filter(x => x.p), lines = (o.lines || []).map(l => ({ l, q: smooth(l.pts).map(p => sc.pr.to(p[0], p[1])) }));
    /* o.inset {view, corner: tl, tr, bl or br} is a close-up: a second little map in a corner, for places that are too close together to tell apart. The large map shows its frame. */
    const near = o.inset && (() => { const [w, s, e, n] = o.inset.view, q = [[w, s], [w, n], [e, s], [e, n]].map(p => sc.pr.to(p[0], p[1])), x = q.map(p => p[0]), y = q.map(p => p[1]); return { box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)], host: PM.el('div', { class: 'geo-inset' }) }; })();
    const framed = p => near && p[0] > near.box[0] && p[0] < near.box[2] && p[1] > near.box[1] && p[1] < near.box[3], frame = () => px(near.box).concat(px(near.box.slice(2))), apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    /* A line as it stands on the screen. An arrow that ends at a dot points at its middle and stops 10 pixels before it, so that the whole head can be seen. Between two dots that almost touch there is no room for a head. */
    const course = ({ l, q, goal }) => {
      const p = q.map(px), g = goal && px(goal); if (g) { while (p.length && apart(p[p.length - 1], g) <= 10) p.pop(); if (!p.length) return { p: q.map(px), head: null }; const a = p[p.length - 1], f = 10 / apart(a, g); p.push([g[0] + (a[0] - g[0]) * f, g[1] + (a[1] - g[1]) * f]); }
      const n = p.length - 1, tip = p[n], from = p[g ? n - 1 : Math.max(0, n - 3)], to = g || tip, t = Math.atan2(to[1] - from[1], to[0] - from[0]), barb = a => [tip[0] + 11 * Math.cos(t + a), tip[1] + 11 * Math.sin(t + a)]; return { p, head: l.arrow && [barb(2.6), tip, barb(-2.6)] };
    };
    /* Does a color have a contrast of 4.5 to 1 against the land and the sea below a word? One point of 22 may miss it. */
    const light = c => { ctx.fillStyle = c; const h = ctx.fillStyle, [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05; };
    const stands = (c, b) => {
      const hit = (l, u, v) => Object.keys(l).find(k => { const r = l[k].box; return u > r[0] && u < r[2] && v > r[1] && v < r[3] && probe.isPointInPath(l[k].path, u, v, 'evenodd'); }), a = light(c), fine = {}; for (const k of ['sea', 'land', 'land2']) fine[k] = Math.max(a, light(C[k])) / Math.min(a, light(C[k])) >= 4.5; if (!o.fill && fine.sea && fine.land && fine.land2) return true; let bad = 0;
      for (let i = 0.5; i < 11; i++) for (const y of [b[1] + 2, b[3] - 2]) { const [u, v] = un(b[0] + (b[2] - b[0]) * i / 11, y), id = hit(sc.layer('countries'), u, v); if (o.fill && (o.fill[id] || layer === 'states' && o.fill['US-' + hit(sc.layer('states'), u, v)]) || !fine[!id ? 'sea' : layer === 'states' && id !== 'USA' ? 'land2' : 'land']) bad++; } return bad < 2;
    };
    /* All that a name must keep away from is a box on the screen: [left, top, right, bottom]. A dot is a box without size, and a line is a row of them, 4 pixels apart or less. */
    const dot = p => [p[0], p[1], p[0], p[1]], beads = q => q.flatMap((b, i) => { const a = q[i - 1] || b, n = Math.ceil(apart(a, b) / 4) || 1; return Array.from({ length: n }, (x, k) => dot([b[0] + (a[0] - b[0]) * k / n, b[1] + (a[1] - b[1]) * k / n])); });
    const gap = (a, b) => { const x = Math.max(0, a[0] - b[2], b[0] - a[2]), y = Math.max(0, a[1] - b[3], b[1] - a[3]); return Math.sqrt(x * x + y * y); }, far = (a, list) => { let m = 1e9; for (const b of list) m = Math.min(m, gap(a, b)); return m; };
    /* Where the names stand is settled once for every size of the map, in the view in which it opens, and is kept as a distance in pixels from a point on the map. So no name jumps while somebody enlarges or moves the map, and as things only move apart then, a name that stands clear stays clear.
       A name first tries the place that its author asked for, then those around it. Every place has a price: a little for the way from the wish and for whatever comes too close, a thousand for a broken rule, and several thousand if something would be hidden. A wish that breaks no rule is free, unless it leaves a doubt about its dot or lies across a line. The rules: a name stands clear of all dots and nearer to its own than to any other; a word stands beside its line and nearer to it than to any other; and none lies on another, or on the walls, which are arrowheads, buttons, the close-up, and its frame. */
    const price = (d, must, nice, rate, grave = 1) => d < must ? 1000 * grave + 50 * (must - d) : d < nice ? rate * (nice - d) : 0; let names = [];
    const place = walls => {
      ctx.font = `600 14px ${C.font}`; const D = marks.filter(x => x.m.at).map(x => ({ p: x.p, b: dot(px(x.p)) })), todo = []; for (const x of lines) { const e = dot(px(x.q[x.q.length - 1])), d = D.slice().sort((a, b) => gap(a.b, e) - gap(b.b, e))[0]; x.goal = x.l.arrow && d && gap(d.b, e) < 10 ? d.p : null; }
      walls = walls.map(w => [w]); const L = lines.map(x => { const { p, head } = course(x), h = head ? beads(head) : []; if (head) walls.push(h); return beads(p).concat(h); });
      const add = (text, line, ends, wish, asked, around, rules) => {
        const w = Math.min(cw - 10, ctx.measureText(text).width) / 2, keep = ([x, y, at]) => { x = Math.max(w + 4, Math.min(cw - w - 6, x)); y = Math.max(11, Math.min(ch - 13, y)); const b = [x - w, y - 7, x + w, y + 7]; return { x, y, at, b, cost: walls.reduce((c, r) => c + price(far(b, r), 2.5, 6, 8, 3), 0) }; };
        const first = keep(wish), hard = first.cost + rules(first.b, true), own = asked && hard < 1000, nudges = asked ? [[0, 4], [0, -4], [0, 8], [0, -8], [6, 0], [-6, 0], [12, 0], [-12, 0]].map(([a, b]) => [wish[0] + a, wish[1] + b, wish[2]]) : [];
        const rest = nudges.concat(around(w)).map(s => { const k = keep(s); k.cost += rules(k.b) + apart([k.x, k.y], [first.x, first.y]) / 5 + (own ? 30 : 0); return k; }); first.cost = own ? hard : first.cost + rules(first.b); todo.push({ text, line, ends, spots: [first].concat(rest) });
      };
      for (const { m, p } of marks) {
        const [x, y] = px(p), me = dot([x, y]); if (!m.label || framed(p) || x < 0 || y < 0 || x > cw || y > ch) continue; const beside = w => m.at ? [0, 0.35, -0.35, 0.7, -0.7, 1, -1].flatMap(s => [[x + s * w, y - 15, p], [x + s * w, y + 16, p]]).concat([0, -8, 8].flatMap(s => [[x + w + 11, y + s, p], [x - w - 11, y + s, p]])) : [[x, y - 16, p], [x, y + 16, p]];
        add(m.label, null, [me], [x + (m.dx || 0), y + (m.dy || 0) + (!m.at ? 0 : m.below ? 16 : -15), p], m.dx || m.dy || m.below, beside, (b, wish) => { const own = m.at ? gap(b, me) : 0; let c = m.at ? price(own, 7, 7, 0, 3) : 0; for (const d of D) if (d.p !== p) { const g = gap(b, d.b); c += price(g, 7, 7, 0, 3) + price(g, Math.max(8, own + 1), own + (wish ? 6 : 8), wish ? 20 : 2); } for (const l of L) { const n = l.filter(q => gap(b, q) < 2).length; if (n) c += (15 + 2 * n) * (wish ? 2 : 1); } return c; });
      }
      lines.forEach(({ l, q }, i) => {
        if (!l.label) return; const p = q.map(px), n = p.length - 1, f = l.where == null ? 0.5 : l.where, at = f => Math.min(n, Math.floor((n + 1) * f)), k = at(f);
        const along = w => { const out = []; for (let s = -0.4; s < 0.41; s += 0.05) { if (f + s < 0.04 || f + s > 0.96) continue; const k = at(f + s), a = p[Math.max(0, k - 1)], b = p[Math.min(n, k + 1)], d = apart(a, b) || 1, u = (a[1] - b[1]) / d, v = (b[0] - a[0]) / d; for (const r of [5, -5, 9, -9]) { const g = r + Math.sign(r) * (Math.abs(u) * w + Math.abs(v) * 7); out.push([p[k][0] + u * g, p[k][1] + v * g, q[k]]); } } return out; };
        const ends = [dot(p[0]), dot(p[n])]; add(l.label, l, ends, [p[k][0] + (l.dx || 0), p[k][1] - 14 + (l.dy || 0), q[k]], true, along, (b, wish) => { const own = far(b, L[i]); let c = own > 12 ? 1000 + 50 * (own - 12) : wish ? price(own, 3) : price(own, 3, 4, 5) + 6 * Math.max(0, own - 8); L.forEach((o, j) => { if (j !== i) c += price(far(b, o), own + 1, own + (wish ? 4 : 5), wish ? 20 : 5); }); for (const d of D) { const g = gap(b, d.b); c += price(g, 7, 7, 0, 3) + (wish ? price(g, 8) : price(g, 8, far(d.b, ends) < 12 ? 12 : 18, 5)); } return c; });
      });
      /* Two names. The worst is one on another. Side by side with less than 10 pixels between them they read like one, and so does a word right above or below the name of a place: “threatens” over “Sarajevo.” That is wrong if the line of the word neither begins nor ends there. */
      const both = (t, a, u, b) => {
        const x = Math.max(a[0] - b[2], b[0] - a[2]), y = Math.max(a[1] - b[3], b[1] - a[3]), v = Math.max(0, y); if (x > 12 || y > 12) return 0; const odd = !t.line !== !u.line && !t.ends.some(e => far(e, u.ends) < 12);
        return price(gap(a, b), 2.5, 2.5, 0, 4) + (x < 0 && y < 0 ? 100 * Math.min(-x, -y) : 0) + (y < -5 && x < 10 ? 60 : 0) + 2 * Math.max(0, 12 - Math.max(0, x) - 4 * v) + (x < -9 ? (odd ? 5 : 2) * Math.max(0, 9 - v) : 0);
      };
      /* The cheapest set of places for all of them, those with little choice first. With every name that has got a place, the places left for the others can become dearer. A branch is given up as soon as even the cheapest of them would cost more than the best set so far. */
      const clean = t => t.spots.filter(s => s.cost < 1000).length; for (const t of todo) t.spots = t.spots.sort((a, b) => a.cost - b.cost).filter((s, i, l) => !l.slice(0, i).some(u => apart([u.x, u.y], [s.x, s.y]) < 4)).slice(0, 16); todo.sort((a, b) => clean(a) - clean(b));
      let best = todo.map(t => t.spots[0]), low = 1e9, steps = 0; const least = t => Math.min(...t.map(s => s[0])), sum = list => list.reduce((a, b) => a + b, 0);
      const seek = (got, cost, left) => {
        if (!left.length) { low = cost; best = got; return; } const i = got.length, [now, ...rest] = left, more = sum(rest.map(least));
        for (const [c, s] of now.slice().sort((a, b) => a[0] - b[0])) { if (cost + c + more > low - 1 || ++steps > 400) return; const then = rest.map((t, j) => t.map(([d, u]) => [d + both(todo[i], s.b, todo[i + 1 + j], u.b), u])); if (cost + c + sum(then.map(least)) < low - 1) seek(got.concat(s), cost + c, then); }
      }; seek([], 0, todo.map(t => t.spots.map(s => [s.cost, s])));
      /* A word has the color of its line if that stands out from the ground, and the color of the text if not. Words for lines of the same color look alike. */
      const tone = t => C[t.line.tone || 'accent'] || t.line.tone, dull = todo.filter((t, i) => t.line && !stands(tone(t), best[i].b)).map(tone);
      names = best.map((s, i) => { const t = todo[i], [x, y] = px(s.at); return { text: t.text, at: s.at, dx: s.x - x, dy: s.y - y, w: (s.b[2] - s.b[0]) / 2 + 3, color: t.line && !dull.includes(tone(t)) ? tone(t) : C.ink }; }); return low < 1000;
    };
    const notes = () => {
      const trace = q => { ctx.beginPath(); q.forEach(([x, y], i) => { i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }; for (const x of lines) { const { p, head } = course(x), l = x.l; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = C[l.tone || 'accent'] || l.tone; ctx.lineWidth = l.w || 2.6; if (l.dash) ctx.setLineDash([2, 6]); trace(p); ctx.setLineDash([]); if (head) trace(head); }
      /* The close-up goes away when the large map has been enlarged so far that it shows almost as much. */
      const f = near && frame(), open = near && f[2] - f[0] < 0.6 * near.w; for (const { m, p } of marks) if (m.at) { const [x, y] = px(p), little = open && framed(p); ctx.beginPath(); ctx.arc(x, y, little ? 2 : 5, 0, 7); ctx.fillStyle = C[m.tone || 'accent'] || m.tone; ctx.fill(); if (!little) { ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.stroke(); } }
      if (near) near.host.hidden = !open; if (open) for (const [w, c] of [[4, C.paper], [1.5, C.ink]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.strokeRect(f[0], f[1], f[2] - f[0], f[3] - f[1]); }
      full = held.slice(); ctx.font = `600 14px ${C.font}`; for (const n of near && !open ? names.concat(near.map.labels()) : names) { const [x, y] = px(n.at), u = x + n.dx, v = y + n.dy; write(n.text, u, v, n.color); full.push([u - n.w, v - 9, u + n.w, v + 9]); }
    };
    /* Disputed land carries quiet stripes, as soon as at least one piece of it in view is large enough to be seen well. (Which land that is stands in tools/world/build.mjs.) The stripes are always equally far apart on the screen, and they move with the land. */
    const disputed = () => {
      if (o.disputed === false || layer === 'states') return []; const seen = Object.values(sc.layer('disputed')).map(s => {
        s.size = s.size || Math.abs(s.lines.reduce((t, l) => l.reduce((t, p, i) => { const q = l[(i + 1) % l.length]; return t + p[0] * q[1] - q[0] * p[1]; }, t), 0)) / 2; const [x0, y0] = px(s.box), [x1, y1] = px([s.box[2], s.box[3]]), w = Math.max(0, Math.min(x1, cw) - Math.max(x0, 0)), h = Math.max(0, Math.min(y1, ch) - Math.max(y0, 0)); return [s, s.size * (base * G.k) ** 2 * w / (x1 - x0) * h / (y1 - y0), Math.min(w, h)];
      }); return seen.some(d => d[1] > 300 && d[2] > 9) ? seen.filter(d => d[1] > 40).map(d => d[0]) : [];
    };
    const hatch = (x0, y0, x1, y1, step, from) => { ctx.beginPath(); for (let c = from + Math.ceil((x0 + y0 - from) / step) * step; c < x1 + y1; c += step) { ctx.moveTo(c - y1, y1); ctx.lineTo(c - y0, y0); } ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.lineCap = 'butt'; ctx.stroke(); };
    const stripes = () => {
      const l = disputed(); if (!l.length) return; const all = new Path2D(), [x, y] = px([0, 0]); for (const s of l) all.addPath(s.path);
      ctx.save(); ctx.clip(all, 'evenodd'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = layer === 'countries' ? 0.34 : 0.22; hatch(0, 0, cw, ch, 7, (x + y) % 7); ctx.restore();
    };
    /* A small sign explains them. It covers no button, no name and no circle, and it takes the place at the edge where it touches the fewest of the places that can be asked about. There it stays as long as it can. */
    const sign = names => {
      const l = o.scene ? [] : disputed(); if (!l.length) return; ctx.font = `400 14px ${C.font}`; const w = ctx.measureText('disputed').width + 31, h = 24, X = [6, cw - 6 - w, (cw - w) / 2], Y = [ch - 6 - h, 6, (ch - h) / 2], spots = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1], [0, 2], [1, 2]], asked = [...new Set(items.concat(Object.keys(G.tones)))], shown = l.concat(asked.map(shapeOf).filter(Boolean));
      const no = full.concat(names, asked.filter(tiny).map(middle).concat((o.marks || []).map(m => m.at && sc.pr.to(m.at[0], m.at[1]))).filter(Boolean).map(px).map(([x, y]) => [x - 11, y - 11, x + 11, y + 11]));
      const cost = ([i, j]) => { const x = X[i], y = Y[j], [a, b] = un(x, y), [c, d] = un(x + w, y + h); if (no.some(u => u[0] < x + w && u[2] > x && u[1] < y + h && u[3] > y)) return 99; return shown.filter(s => s.box[0] < c && s.box[2] > a && s.box[1] < d && s.box[3] > b && (s.area ? [0, 1, 2, 3, 4].some(p => [0, 1, 2].some(q => probe.isPointInPath(s.path, a + (c - a) * p / 4, b + (d - b) * q / 2, 'evenodd'))) : s.lines.some(m => m.some(p => p[0] > a && p[0] < c && p[1] > b && p[1] < d)))).length; };
      let least = cost(spots[spot]); if (least) spots.forEach((s, i) => { const c = cost(s); if (c < least) { least = c; spot = i; } }); if (least === 99) return; const x = X[spots[spot][0]], y = Y[spots[spot][1]];
      ctx.save(); ctx.fillStyle = C.paper; ctx.globalAlpha = 0.86; ctx.fillRect(x, y, w, h); ctx.beginPath(); ctx.rect(x + 6, y + 5, 14, 14); ctx.fillStyle = C.land; ctx.globalAlpha = 1; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke(); ctx.clip(); ctx.globalAlpha = 0.5; hatch(x + 6, y + 5, x + 20, y + 19, 5, x + y + 13); ctx.restore(); ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('disputed', x + 25, y + h / 2 + 0.5);
    };
    const draw = () => {
      queued = false; if (!cw) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.sea; ctx.fillRect(0, 0, cw, ch); const K = base * G.k, lw = w => w / K;
      ctx.save(); ctx.translate(cw / 2, ch / 2); ctx.scale(K, K); ctx.translate(-G.x, -G.y);
      const inView = b => { const a = un(0, 0), z = un(cw, ch); return b[2] > a[0] && b[0] < z[0] && b[3] > a[1] && b[1] < z[1]; };
      const cs = sc.layer('countries'); ctx.lineJoin = 'round';
      const US = layer === 'states' && sc.layer('states'); /* the states bring their own coast, which is not quite the one of the whole country */ for (const id in cs) if ((inView(cs[id].box) || sc.wide) && !(US && id === 'USA')) { ctx.fillStyle = US ? C.land2 : C.land; ctx.fill(cs[id].path, 'evenodd'); const f = o.fill && o.fill[id]; if (f) { ctx.save(); ctx.globalAlpha = C[f] ? 0.45 : 1; ctx.fillStyle = C[f] || f; ctx.fill(cs[id].path, 'evenodd'); ctx.restore(); } }
      if (US) { ctx.fillStyle = C.land; for (const id in US) ctx.fill(US[id].path, 'evenodd'); }
      if (o.rivers !== false && layer !== 'rivers') { ctx.strokeStyle = C.river; ctx.lineWidth = lw(0.8); const rv = sc.layer('rivers'); for (const id in rv) ctx.stroke(rv[id].path); }
      const lk = sc.layer('lakes'); ctx.fillStyle = C.sea; for (const id in lk) if ((lk[id].box[2] - lk[id].box[0]) * K > 3) ctx.fill(lk[id].path, 'evenodd');
      ctx.strokeStyle = C.border; ctx.lineWidth = lw(0.9); for (const id in cs) if ((inView(cs[id].box) || sc.wide) && !(US && id === 'USA')) ctx.stroke(cs[id].path);
      const over = layer === 'countries' && !o.lines; if (!over) stripes();   // under the rivers, regions and routes that a map is about, but over the color of an answer
      if (US) { ctx.lineWidth = lw(1); for (const id in US) { const f = o.fill && o.fill['US-' + id]; if (f) { ctx.save(); ctx.globalAlpha = C[f] ? 0.45 : 1; ctx.fillStyle = C[f] || f; ctx.fill(US[id].path, 'evenodd'); ctx.restore(); } ctx.stroke(US[id].path); } }
      if (layer === 'regions' || layer === 'seas') for (const k of items) { const s = shapeOf(k); if (!s) continue; ctx.save(); ctx.fillStyle = C.shape; ctx.globalAlpha = 0.3; ctx.fill(s.path, 'evenodd'); ctx.restore(); ctx.strokeStyle = C.shape; ctx.setLineDash([lw(5), lw(3)]); ctx.lineWidth = lw(1.3); ctx.stroke(s.path); ctx.setLineDash([]); }
      if (layer === 'rivers') { ctx.lineCap = 'round'; for (const k of items) { const s = shapeOf(k); if (!s) continue; ctx.strokeStyle = C.river; ctx.lineWidth = lw(2.6); ctx.stroke(s.path); } }
      const tone = Object.assign(Object.fromEntries((G.chosen || []).map(k => [k, 'accent'])), G.tones);
      for (const k of Object.keys(tone).sort((a, b) => (tone[a] === 'good') - (tone[b] === 'good'))) { const s = shapeOf(k); if (!s || layer === 'points') continue; const c = C[tone[k]] || tone[k]; if (s.area) { ctx.save(); ctx.fillStyle = c; ctx.globalAlpha = 0.62; ctx.fill(s.path, 'evenodd'); ctx.restore(); ctx.strokeStyle = c; ctx.lineWidth = lw(2); ctx.stroke(s.path); } else { ctx.strokeStyle = C.paper; ctx.lineWidth = lw(8); ctx.stroke(s.path); ctx.strokeStyle = c; ctx.lineWidth = lw(5); ctx.stroke(s.path); } }
      if (over) stripes(); ctx.restore();
      for (const k of new Set(items.concat(Object.keys(tone)))) { if (!tiny(k)) continue; const p = middle(k); if (!p) continue; const [x, y] = px(p); ctx.beginPath(); ctx.arc(x, y, tone[k] ? 11 : 8, 0, 7); ctx.fillStyle = tone[k] ? (C[tone[k]] || tone[k]) : 'transparent'; ctx.globalAlpha = 0.55; if (tone[k]) ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = tone[k] ? (C[tone[k]] || tone[k]) : C.ink; ctx.lineWidth = tone[k] ? 2.5 : 1.3; ctx.stroke(); }
      notes();
      const used = []; for (const k in G.names) { const p = middle(k); if (!p) continue; let [x, y] = px(p); y -= tiny(k) ? 22 : 0; ctx.font = `700 14px ${C.font}`; const w = ctx.measureText(G.names[k]).width / 2 + 5; for (const u of used) if (Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - y) < 18) y = u[1] + (y >= u[1] ? 20 : -20); used.push([x, y, w]); halo(G.names[k], x, y, true); }
      sign(used.map(([x, y, w]) => { x = Math.max(w + 1, Math.min(cw - w - 1, x)); y = Math.max(12, Math.min(ch - 12, y)); return [x - w, y - 10, x + w, y + 10]; }));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    /* On a blank map every gesture belongs to the map. On a map in the text one finger scrolls the page, until the map has been enlarged. */
    const limit = () => { G.k = Math.max(1, Math.min(14, G.k)); if (!o.still) cv.style.touchAction = (o.pick && !G.locked) || G.k > 1.01 ? 'none' : 'pan-y'; const [a, b, c, d] = sc.box, mx = Math.max(0, (c - a) / 2 - cw / 2 / base / G.k + 0.02), my = Math.max(0, (d - b) / 2 - ch / 2 / base / G.k + 0.02), X = (a + c) / 2, Y = (b + d) / 2; G.x = Math.max(X - mx, Math.min(X + mx, G.x)); G.y = Math.max(Y - my, Math.min(Y + my, G.y)); };
    const size = () => {
      const r = host.getBoundingClientRect(); if (!r.width || r.width === cw && r.height === ch) return; const first = !cw; cw = r.width; ch = r.height; dpr = Math.min(2.5, window.devicePixelRatio || 1); cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; const [a, b, c, d] = sc.box; base = Math.min(cw / (c - a), ch / (d - b)); if (first) { G.x = (a + c) / 2; G.y = (b + d) / 2; } limit(); settle(); ask();
    };
    /* The buttons go into the first corner where they cover none of the places that are asked about or marked, and where all names find room. If there is a place in every corner, they go to the middle of a side. The close-up goes into the corner that its author asked for, if no place lies there. */
    const aside = () => {
      const b = PM.small() ? 44 : 40, dots = items.filter(tiny).map(middle).concat(marks.map(x => x.p)).filter(Boolean).map(px);
      const corners = (w, h, taken, more) => {
        const t = (ch - h) / 2, hides = ([, , r]) => dots.filter(([x, y]) => x > r[0] - 9 && x < r[2] + 9 && y > r[1] - 9 && y < r[3] + 9).length; let all = [['tr', '', [cw - w, 0, cw, h]], ['tl', ' left', [0, 0, w, h]], ['br', ' low', [cw - w, ch - h, cw, ch]], ['bl', ' low left', [0, ch - h, w, ch]]].filter(s => s[0] !== taken);
        if (more && all.every(hides)) all = all.concat([['r', ' mid', [cw - w, t, cw, t + h]], ['l', ' mid left', [0, t, w, t + h]]].filter(s => !taken || s[0] !== taken[1])); const least = Math.min(...all.map(hides)); return all.filter(s => hides(s) === least);
      };
      let own = null; const walls = []; if (near) { const [x, y, r, d] = near.box, f = 0.42 * Math.min(cw / (r - x), ch / (d - y)), h = f * (d - y); near.w = f * (r - x); const all = corners(near.w + 10, h + 10); own = all.find(s => s[0] === o.inset.corner) || all[0]; walls.push(own[2], frame()); near.host.className = 'geo-inset' + own[1]; near.host.style.width = near.w + 'px'; near.host.style.height = h + 'px'; }
      const all = corners(10 + b, 10 + 2 * b, own && own[0], true); let best = all.find(s => place(walls.concat([s[2]]))); if (!best) { best = all[0]; place(walls.concat([best[2]])); } tools.className = 'geo-tools' + best[1]; held = [best[2]].concat(own ? [own[2]] : []);
    };
    /* What is settled once for every size, with the map as it stands when it opens. */
    const settle = () => { if (!cw) return; const at = [G.k, G.x, G.y], [a, b, c, d] = sc.box; G.k = 1; G.x = (a + c) / 2; G.y = (b + d) / 2; if (o.still) place([]); else aside(); [G.k, G.x, G.y] = at; };
    const zoomAt = (f, x, y) => { const p = un(x, y); G.k = Math.max(1, Math.min(14, G.k * f)); G.x = p[0] - (x - cw / 2) / base / G.k; G.y = p[1] - (y - ch / 2) / base / G.k; limit(); ask(); };
    /* Moves and widens the view until all of these places are in it. */
    const include = keys => {
      const p = keys.map(middle).filter(Boolean), q = p.map(px), m = 34; if (!p.length || q.every(([x, y]) => x > m && x < cw - m && y > m && y < ch - m)) return; const xs = p.map(a => a[0]), ys = p.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      G.k = Math.min(G.k, (cw - 2 * m) / base / (x1 - x0 || 1e-9), (ch - 2 * m) / base / (y1 - y0 || 1e-9)); G.x = (x0 + x1) / 2; G.y = (y0 + y1) / 2;
    };
    /* What lies under a finger or a mouse: the land there, and the nearest circle in reach, with any other that is almost as near. A tap between two places counts for both of them. */
    const hit = (x, y, far) => {
      const near = (list, slack) => list.sort((a, b) => a[0] - b[0]).filter((d, i, l) => d[0] - l[0][0] < slack).map(d => d[1]), out = near(items.filter(tiny).map(k => { const p = middle(k), q = p && px(p); return q && [Math.hypot(q[0] - x, q[1] - y), k]; }).filter(d => d && d[0] < (far || 20)), 7); if (layer === 'points') return out;
      const [u, v] = un(x, y), L = sc.layer(layer);
      if (layer === 'rivers') return near(items.map(k => { let bd = 1e9; for (const l of (shapeOf(k) || { lines: [] }).lines) for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1))); bd = Math.min(bd, Math.hypot(ax + t * dx - u, ay + t * dy - v)); } return [bd * base * G.k, k]; }).filter(d => d[0] < Math.max(18, far || 0)), 6);
      let best = null, area = 1e9; const keys = layer === 'countries' || layer === 'states' ? Object.keys(L) : items; for (const id of keys) { const s = L[id]; if (!s || !probe.isPointInPath(s.path, u, v, 'evenodd')) continue; const a = (s.box[2] - s.box[0]) * (s.box[3] - s.box[1]); if (a < area) { area = a; best = prefix + id; } } return best && !out.includes(best) ? out.concat(best) : out;
    };
    const take = list => { if (!list.length) return; G.chosen = list; ask(); o.pick(list.length > 1 ? list : list[0]); };
    G.where = key => { const p = middle(key); return p && px(p); };   // where a place stands on the canvas now
    G.reveal = (right, chosen) => { G.chosen = null; G.tones = { [right]: 'good' }; G.names = { [right]: PM.placeName(right) }; if (chosen && chosen !== right) { G.tones[chosen] = 'bad'; if (PM.placeName(chosen)) G.names[chosen] = PM.placeName(chosen); } G.locked = true; include(Object.keys(G.tones)); limit(); ask(); };
    G.highlight = (key, tone, name) => { G.tones = { [key]: tone || 'accent' }; G.names = name ? { [key]: name } : {}; ask(); };
    G.redraw = () => { colors(); settle(); ask(); }; G.labels = () => names; G.canvas = cv; G.stop = () => { ro.disconnect(); if (near) near.map.stop(); };
    const btn = (t, l, f) => PM.el('button', { type: 'button', class: 'geo-btn', 'aria-label': l, onclick: f }, t); if (!o.still) tools.append(btn('+', 'Zoom in', () => zoomAt(1.7, cw / 2, ch / 2)), btn('−', 'Zoom out', () => zoomAt(1 / 1.7, cw / 2, ch / 2)));
    if (!o.still) {
      const pts = new Map(); let moved = 0, last = null; const loc = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, loc(e)); if (pts.size === 1) moved = 0; });
      cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const old = [...pts.values()], was = pts.get(e.pointerId), now = loc(e); pts.set(e.pointerId, now); if (pts.size === 1) { moved += Math.hypot(now[0] - was[0], now[1] - was[1]); if (moved > (e.pointerType === 'touch' ? 10 : 6) && G.k > 1) { G.x -= (now[0] - was[0]) / base / G.k; G.y -= (now[1] - was[1]) / base / G.k; limit(); ask(); } } else if (pts.size === 2) { const n = [...pts.values()], mx = (n[0][0] + n[1][0]) / 2, my = (n[0][1] + n[1][1]) / 2; moved = 99; G.x -= (mx - (old[0][0] + old[1][0]) / 2) / base / G.k; G.y -= (my - (old[0][1] + old[1][1]) / 2) / base / G.k; zoomAt(Math.hypot(n[0][0] - n[1][0], n[0][1] - n[1][1]) / (Math.hypot(old[0][0] - old[1][0], old[0][1] - old[1][1]) || 1), mx, my); } });
      /* a finger covers more than a mouse, and two quick taps with it enlarge the map */
      const up = e => {
        const finger = e.pointerType === 'touch', one = e.type === 'pointerup' && pts.size === 1 && moved <= (finger ? 10 : 6); pts.delete(e.pointerId); if (!one) return; const [x, y] = loc(e);
        if (finger && last && e.timeStamp - last[0] < 320 && Math.hypot(x - last[1], y - last[2]) < 34) { last = null; return zoomAt(2, x, y); } last = [e.timeStamp, x, y]; if (!o.pick || G.locked) return; take(hit(x, y, finger ? 28 : 20));
      }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('wheel', e => { if (!e.ctrlKey && G.k === 1 && e.deltaY > 0) return; e.preventDefault(); const p = loc(e); zoomAt(Math.exp(-e.deltaY * 0.002), p[0], p[1]); }, { passive: false });
      /* keyboard: arrow keys step through the choices, Enter keeps one */
      let i = -1; cv.addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') zoomAt(1.5, cw / 2, ch / 2); else if (e.key === '-') zoomAt(1 / 1.5, cw / 2, ch / 2); else if (o.pick && !G.locked && /^Arrow/.test(e.key) && items.length) { const order = items.map(k => [k, middle(k)]).filter(x => x[1]).sort((a, b) => a[1][0] - b[1][0]); i = (i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + order.length) % order.length; take([order[i][0]]); e.preventDefault(); } });
    }
    const ro = new ResizeObserver(size); ro.observe(host); colors(); size();
    /* On a slow line the font can come after the map. Then the names are as long as they will be, and find their places once more. */
    const said = marks.map(x => x.m.label).concat(lines.map(x => x.l.label)).filter(Boolean).join(''), face = `600 14px ${C.font}`; if (said && document.fonts && !document.fonts.check(face, said)) document.fonts.load(face, said).then(G.redraw, () => { /* the system's font will do */ });
    if (near) { host.append(near.host); near.map = new PM.GeoMap(near.host, Object.assign({}, o, { scene: Object.assign({}, sc, { box: near.box }), inset: null, pick: null, still: true, label: 'Close-up of the part in the frame', lines: (o.lines || []).map(l => Object.assign({}, l, { label: '' })) })); }
    return G;
  };
  /* The right starting view for a place question: close enough to tap, wide enough to give nothing away. */
  PM.placeView = key => { const P = PM.place[key], S = PM.placeSet[P.set]; if (S.zoomBy && P.zoom && S.zoomBy[P.zoom]) return S.zoomBy[P.zoom]; const near = S.zoomFor && S.zoomFor[P.code]; return !near ? S.view : Array.isArray(near) ? near : S.zoomView; };
  PM.placeItems = key => { const P = PM.place[key], S = PM.placeSet[P.set]; if (S.zoomBy && P.zoom) return S.places.filter(k => PM.place[k].zoom === P.zoom); const v = PM.placeView(key); return v === S.view ? S.places : S.places.filter(k => { const w = PM.place[k].at || PM.world.points[k]; return k === key || !w || (w[0] > v[0] && w[0] < v[2] && w[1] > v[1] && w[1] < v[3]); }); };
})();
