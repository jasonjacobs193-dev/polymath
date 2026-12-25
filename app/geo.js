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

  const EXTRA = { GRL: 'Greenland (part of Denmark)', SAH: 'Western Sahara', ATA: 'Antarctica', PRI: 'Puerto Rico (US)', NCL: 'New Caledonia (France)', SOL: 'Somaliland', CYN: 'Northern Cyprus', HKG: 'Hong Kong', MAC: 'Macau', FLK: 'the Falkland Islands (UK)', GUF: 'French Guiana', PYF: 'French Polynesia', FRO: 'the Faroe Islands (Denmark)' };
  PM.placeName = key => PM.place[key] ? PM.place[key].name : EXTRA[key] || '';

  /* opts: view, layer, items (tappable keys), pick(key, or a list of keys when a finger covers more than one), fill {key: tone or css color}, marks [{key | at, label, tone}], lines [{pts, label, tone, dash, arrow}], rivers, still */
  PM.GeoMap = function (host, o) {
    const cv = PM.el('canvas', { class: 'geo', role: 'img', 'aria-label': o.label || 'Map', tabindex: o.pick ? 0 : null }), tools = PM.el('div', { class: 'geo-tools' }); host.append(cv, tools); const ctx = cv.getContext('2d'), probe = document.createElement('canvas').getContext('2d');
    const sc = scene(o.view), layer = o.layer || 'countries', prefix = layer === 'states' ? 'US-' : '', G = { k: 1, x: 0, y: 0, chosen: null, tones: {}, names: {} }; let cw = 0, ch = 0, dpr = 1, base = 1, queued = false, C = {}, corner = [0, 0, 0, 0];
    const colors = () => { const s = getComputedStyle(host); for (const n of ['sea', 'land', 'land2', 'border', 'river', 'accent', 'good', 'bad', 'ink', 'paper', 'shape']) C[n] = s.getPropertyValue('--geo-' + n).trim() || '#888'; C.font = getComputedStyle(document.body).fontFamily; };
    const at = key => { const P = PM.place[key]; if (P && P.at) return sc.pr.to(P.at[0], P.at[1]); const w = PM.world.points[key]; return w ? sc.pr.to(w[0], w[1]) : null; };
    const shapeOf = key => { const L = sc.layer(layer === 'points' ? 'countries' : layer); return L[prefix ? key.replace(prefix, '') : key] || (layer !== 'countries' && sc.layer('countries')[key]) || null; };
    const middle = key => { if (layer === 'countries' || layer === 'states' || layer === 'points') { const p = at(key); if (p) return p; } const s = shapeOf(key); if (!s) return at(key); if (!s.area) { const l = s.lines.reduce((a, b) => b.length > a.length ? b : a, []); return l[l.length >> 1]; } return [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2]; };
    const px = p => [(p[0] - G.x) * base * G.k + cw / 2, (p[1] - G.y) * base * G.k + ch / 2], un = (x, y) => [(x - cw / 2) / base / G.k + G.x, (y - ch / 2) / base / G.k + G.y];
    const tiny = key => { if (layer === 'points') return true; if (layer !== 'countries' && layer !== 'states') return false; const s = shapeOf(key); if (!s) return !!at(key); const w = (s.box[2] - s.box[0]) * base * G.k, h = (s.box[3] - s.box[1]) * base * G.k; if (Math.max(w, h) > 60) return false; let big = 0; for (const l of s.lines) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of l) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } big = Math.max(big, Math.min(c - a, d - b) * base * G.k); } return big < 13; };
    const items = o.items || [];
    const halo = (text, x, y, bold) => { ctx.font = `${bold ? 700 : 600} 14px ${C.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width / 2 + 6; x = Math.max(w, Math.min(cw - w, x)); y = Math.max(12, Math.min(ch - 12, y)); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = C.paper; ctx.strokeText(text, x, y); ctx.fillStyle = C.ink; ctx.fillText(text, x, y); };
    /* Every label tries the place its author wanted, then the places around it, and takes the first that is free. */
    const labels = () => {
      ctx.font = `600 14px ${C.font}`; const inside = ([x, y]) => x > -4 && x < cw + 4 && y > -4 && y < ch + 4, dots = [], taken = o.still ? [] : [corner], todo = [];
      for (const m of o.marks || []) { const p = m.at ? sc.pr.to(m.at[0], m.at[1]) : middle(m.key); if (!p) continue; const q = px(p); if (!inside(q)) continue; if (m.at) dots.push(q); if (!m.label) continue; const [x, y] = q, w = ctx.measureText(m.label).width / 2, dx = m.dx || 0, dy = m.dy || 0; todo.push([m.label, m.at ? [[x + dx, y + (m.below ? 16 : -15) + dy], [x, y - 15], [x, y + 16], [x + w + 11, y], [x - w - 11, y], [x + w * 0.7, y - 15], [x - w * 0.7, y - 15], [x + w * 0.7, y + 16], [x - w * 0.7, y + 16], [x, y - 33], [x, y + 34]] : [[x + dx, y + dy], [x, y - 16], [x, y + 16]]]); }
      for (const l of o.lines || []) if (l.label) { const s = smooth(l.pts), w0 = l.where == null ? 0.5 : l.where, c = []; for (const f of [0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36]) { if (w0 + f < 0.04 || w0 + f > 0.96) continue; const p = s[Math.min(s.length - 1, Math.floor(s.length * (w0 + f)))], q = px(sc.pr.to(p[0], p[1])); if (inside(q)) c.push([q[0] + (f ? 0 : l.dx || 0), q[1] - 14 + (f ? 0 : l.dy || 0)], [q[0], q[1] + 15]); } if (c.length) todo.push([l.label, c]); }
      for (const [t, spots] of todo) {
        const w = ctx.measureText(t).width / 2 + 3; let best = null, cost = 1e9;
        spots.forEach(([x, y], i) => { x = Math.max(w + 3, Math.min(cw - w - 3, x)); y = Math.max(12, Math.min(ch - 12, y)); let c = i * 5; for (const u of taken) { const a = Math.min(x + w, u[2]) - Math.max(x - w, u[0]), b = Math.min(y + 9, u[3]) - Math.max(y - 9, u[1]); if (a > 0 && b > 0) c += 60 + a * b; } for (const [u, v] of dots) if (Math.abs(u - x) < w + 5 && Math.abs(v - y) < 13) c += 80; if (c < cost) { cost = c; best = [x, y]; } });
        taken.push([best[0] - w, best[1] - 9, best[0] + w, best[1] + 9]); halo(t, best[0], best[1]);
      }
    };
    const draw = () => {
      queued = false; if (!cw) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.sea; ctx.fillRect(0, 0, cw, ch); const K = base * G.k, lw = w => w / K;
      ctx.save(); ctx.translate(cw / 2, ch / 2); ctx.scale(K, K); ctx.translate(-G.x, -G.y);
      const inView = b => { const a = un(0, 0), z = un(cw, ch); return b[2] > a[0] && b[0] < z[0] && b[3] > a[1] && b[1] < z[1]; };
      const cs = sc.layer('countries'); ctx.lineJoin = 'round';
      for (const id in cs) if (inView(cs[id].box) || sc.wide) { ctx.fillStyle = layer === 'states' && id !== 'USA' ? C.land2 : C.land; ctx.fill(cs[id].path, 'evenodd'); const f = o.fill && o.fill[id]; if (f) { ctx.save(); ctx.globalAlpha = C[f] ? 0.45 : 1; ctx.fillStyle = C[f] || f; ctx.fill(cs[id].path, 'evenodd'); ctx.restore(); } }
      if (o.rivers !== false && layer !== 'rivers') { ctx.strokeStyle = C.river; ctx.lineWidth = lw(0.8); const rv = sc.layer('rivers'); for (const id in rv) ctx.stroke(rv[id].path); }
      const lk = sc.layer('lakes'); ctx.fillStyle = C.sea; for (const id in lk) if ((lk[id].box[2] - lk[id].box[0]) * K > 3) ctx.fill(lk[id].path, 'evenodd');
      ctx.strokeStyle = C.border; ctx.lineWidth = lw(0.9); for (const id in cs) if (inView(cs[id].box) || sc.wide) ctx.stroke(cs[id].path);
      if (layer === 'states') { const S = sc.layer('states'); ctx.lineWidth = lw(1); for (const id in S) { const f = o.fill && o.fill['US-' + id]; if (f) { ctx.save(); ctx.globalAlpha = C[f] ? 0.45 : 1; ctx.fillStyle = C[f] || f; ctx.fill(S[id].path, 'evenodd'); ctx.restore(); } ctx.stroke(S[id].path); } }
      if (layer === 'regions' || layer === 'seas') for (const k of items) { const s = shapeOf(k); if (!s) continue; ctx.save(); ctx.fillStyle = C.shape; ctx.globalAlpha = 0.3; ctx.fill(s.path, 'evenodd'); ctx.restore(); ctx.strokeStyle = C.shape; ctx.setLineDash([lw(5), lw(3)]); ctx.lineWidth = lw(1.3); ctx.stroke(s.path); ctx.setLineDash([]); }
      if (layer === 'rivers') { ctx.lineCap = 'round'; for (const k of items) { const s = shapeOf(k); if (!s) continue; ctx.strokeStyle = C.river; ctx.lineWidth = lw(2.6); ctx.stroke(s.path); } }
      for (const l of o.lines || []) { ctx.beginPath(); smooth(l.pts).forEach((p, i) => { const q = sc.pr.to(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.strokeStyle = C[l.tone || 'accent'] || l.tone; ctx.lineWidth = lw(l.w || 2.6); ctx.lineCap = 'round'; if (l.dash) ctx.setLineDash([lw(2), lw(6)]); ctx.stroke(); ctx.setLineDash([]); if (l.arrow) { const q = smooth(l.pts), b = sc.pr.to(...q[q.length - 1]), a = sc.pr.to(...q[Math.max(0, q.length - 4)]), t = Math.atan2(b[1] - a[1], b[0] - a[0]), h = lw(11); ctx.beginPath(); for (const d of [2.6, -2.6]) { ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + h * Math.cos(t + d), b[1] + h * Math.sin(t + d)); } ctx.stroke(); } }
      const tone = Object.assign(Object.fromEntries((G.chosen || []).map(k => [k, 'accent'])), G.tones);
      for (const k of Object.keys(tone).sort((a, b) => (tone[a] === 'good') - (tone[b] === 'good'))) { const s = shapeOf(k); if (!s || layer === 'points') continue; const c = C[tone[k]] || tone[k]; if (s.area) { ctx.save(); ctx.fillStyle = c; ctx.globalAlpha = 0.62; ctx.fill(s.path, 'evenodd'); ctx.restore(); ctx.strokeStyle = c; ctx.lineWidth = lw(2); ctx.stroke(s.path); } else { ctx.strokeStyle = C.paper; ctx.lineWidth = lw(8); ctx.stroke(s.path); ctx.strokeStyle = c; ctx.lineWidth = lw(5); ctx.stroke(s.path); } }
      ctx.restore();
      for (const k of new Set(items.concat(Object.keys(tone)))) { if (!tiny(k)) continue; const p = middle(k); if (!p) continue; const [x, y] = px(p); ctx.beginPath(); ctx.arc(x, y, tone[k] ? 11 : 8, 0, 7); ctx.fillStyle = tone[k] ? (C[tone[k]] || tone[k]) : 'transparent'; ctx.globalAlpha = 0.55; if (tone[k]) ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = tone[k] ? (C[tone[k]] || tone[k]) : C.ink; ctx.lineWidth = tone[k] ? 2.5 : 1.3; ctx.stroke(); }
      for (const m of o.marks || []) { const p = m.at ? sc.pr.to(m.at[0], m.at[1]) : middle(m.key); if (!p) continue; const [x, y] = px(p); if (m.at) { ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = C[m.tone || 'accent'] || m.tone; ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.stroke(); } }
      labels();
      const used = []; for (const k in G.names) { const p = middle(k); if (!p) continue; let [x, y] = px(p); y -= tiny(k) ? 22 : 0; ctx.font = `700 14px ${C.font}`; const w = ctx.measureText(G.names[k]).width / 2 + 5; for (const u of used) if (Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - y) < 18) y = u[1] + (y >= u[1] ? 20 : -20); used.push([x, y, w]); halo(G.names[k], x, y, true); }
    };
    const smooth = pts => { if (pts.length < 3) return pts; const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let t = 0; t < 1; t += 0.1) { const f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push([f(0), f(1)]); } } out.push(pts[pts.length - 1]); return out; };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    /* On a blank map every gesture belongs to the map. On a map in the text one finger scrolls the page, until the map has been enlarged. */
    const limit = () => { G.k = Math.max(1, Math.min(14, G.k)); if (!o.still) cv.style.touchAction = (o.pick && !G.locked) || G.k > 1.01 ? 'none' : 'pan-y'; const [a, b, c, d] = sc.box, mx = Math.max(0, (c - a) / 2 - cw / 2 / base / G.k + 0.02), my = Math.max(0, (d - b) / 2 - ch / 2 / base / G.k + 0.02), X = (a + c) / 2, Y = (b + d) / 2; G.x = Math.max(X - mx, Math.min(X + mx, G.x)); G.y = Math.max(Y - my, Math.min(Y + my, G.y)); };
    const size = () => { const r = host.getBoundingClientRect(); if (!r.width) return; const first = !cw; cw = r.width; ch = r.height; dpr = Math.min(2.5, window.devicePixelRatio || 1); cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; const [a, b, c, d] = sc.box; base = Math.min(cw / (c - a), ch / (d - b)); if (first) { G.x = (a + c) / 2; G.y = (b + d) / 2; } limit(); if (!o.still) aside(); ask(); };
    /* The buttons go into the first corner where they cover none of the places that are asked about or marked. */
    const aside = () => {
      if (G.k > 1.01) return; const b = PM.small() ? 44 : 40, w = 10 + b, h = 10 + 2 * b, dots = items.filter(tiny).map(middle).concat((o.marks || []).map(m => m.at ? sc.pr.to(m.at[0], m.at[1]) : middle(m.key))).filter(Boolean).map(px);
      const spots = [['', [cw - w, 0, cw, h]], [' left', [0, 0, w, h]], [' low', [cw - w, ch - h, cw, ch]], [' low left', [0, ch - h, w, ch]]], best = spots.find(([, r]) => !dots.some(([x, y]) => x > r[0] - 9 && x < r[2] + 9 && y > r[1] - 9 && y < r[3] + 9)) || spots[0]; tools.className = 'geo-tools' + best[0]; corner = best[1];
    };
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
    G.reveal = (right, chosen) => { G.chosen = null; G.tones = { [right]: 'good' }; G.names = { [right]: PM.placeName(right) }; if (chosen && chosen !== right) { G.tones[chosen] = 'bad'; if (PM.placeName(chosen)) G.names[chosen] = PM.placeName(chosen); } G.locked = true; include(Object.keys(G.tones)); limit(); ask(); };
    G.highlight = (key, tone, name) => { G.tones = { [key]: tone || 'accent' }; G.names = name ? { [key]: name } : {}; ask(); };
    G.redraw = () => { colors(); ask(); }; G.canvas = cv; G.stop = () => ro.disconnect();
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
    const ro = new ResizeObserver(size); ro.observe(host); colors(); size(); return G;
  };
  /* The right starting view for a place question: close enough to tap, wide enough to give nothing away. */
  PM.placeView = key => { const P = PM.place[key], S = PM.placeSet[P.set]; if (S.zoomBy && P.zoom && S.zoomBy[P.zoom]) return S.zoomBy[P.zoom]; const near = S.zoomFor && S.zoomFor[P.code]; return !near ? S.view : Array.isArray(near) ? near : S.zoomView; };
  PM.placeItems = key => { const P = PM.place[key], S = PM.placeSet[P.set]; if (S.zoomBy && P.zoom) return S.places.filter(k => PM.place[k].zoom === P.zoom); const v = PM.placeView(key); return v === S.view ? S.places : S.places.filter(k => { const w = PM.place[k].at || PM.world.points[k]; return k === key || !w || (w[0] > v[0] && w[0] < v[2] && w[1] > v[1] && w[1] < v[3]); }); };
})();
