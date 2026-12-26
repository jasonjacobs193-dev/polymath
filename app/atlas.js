/* The knowledge map. Topics are fixed points; proven knowledge raises the ground around them.
   Below sea level: things you have not met, have heard of, or only claim to know. Above: things you have shown. */
(function () {
  const W = 1600, H = 1000, NAMED = 0.95 /* from here on topics have their names */, LAND = [128, 1560], MID = (LAND[0] + LAND[1]) / 2, CELL = 4, GW = W / CELL + 41, GH = H / CELL + 41, PAD = 20 * CELL, SPREAD = 17, NEAR = 10;
  PM.MAP = { W, H };

  /* The sea grows lighter toward the shore. On land every level has one color, and the higher the lighter, so that the order can be seen by eyes that confuse red and green, too:
     any two of the five are at least 9 apart in OKLab (times 100) for normal eyes and for both kinds of red-green blindness, and at least 7 for the rare kind that confuses blue and green. */
  const SEA = { light: [[-1, '#2a7396'], [-0.75, '#3380a1'], [-0.52, '#5aa3bb'], [-0.36, '#8cc6cf'], [-0.16, '#bfe3dd'], [-0.001, '#d9f0e6']], dark: [[-1, '#0c2b3d'], [-0.75, '#103549'], [-0.52, '#194d63'], [-0.36, '#246a7c'], [-0.16, '#35868f'], [-0.001, '#489c9c']] };
  PM.LAND = { light: ['#3f8263', '#86b163', '#e6c86c', '#f5dcc6', '#ffffff'], dark: ['#2b6650', '#588a55', '#b7a257', '#dcc4a4', '#fcf6ec'] };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), blend = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
  PM.EDGES = PM.STEPS.map(PM.rise).concat(1); PM.RAMP = {}; for (const k in SEA) { const L = PM.LAND[k], at = PM.EDGES; PM.RAMP[k] = SEA[k].concat(L.flatMap((c, i) => [[i ? at[i] + 0.008 : 0.001, i ? blend(c, L[i - 1], 0.12) : c], [i < 4 ? at[i + 1] - 0.008 : 1, i < 4 ? blend(c, L[i + 1], 0.12) : c]])); }
  PM.rampColor = (h, theme) => { const R = PM.RAMP[theme || 'light']; h = Math.max(-1, Math.min(1, h)); let i = 1; while (i < R.length - 1 && R[i][0] < h) i++; const [a, ca] = R[i - 1], [b, cb] = R[i], t = (h - a) / (b - a || 1), x = rgb(ca), y = rgb(cb); return x.map((v, k) => Math.round(v + (y[k] - v) * t)); };
  const css = c => `rgb(${c.join(',')})`;
  PM.levelColor = (l, theme) => l ? PM.LAND[theme || 'light'][l - 1] : css(PM.rampColor(-0.8, theme));

  /* Where a topic sits: built-in layout, or the place saved with a topic you added. */
  PM.spot = (id, st) => PM.layout[id] || (st.custom[id] ? [st.custom[id].x, st.custom[id].y] : null);
  PM.freeSpot = (cluster, st) => {
    const own = PM.clusters[cluster].topics.map(t => PM.layout[t]), cx = own.reduce((s, p) => s + p[0], 0) / own.length, cy = own.reduce((s, p) => s + p[1], 0) / own.length;
    const taken = PM.allTopics(st).map(t => PM.spot(t.id, st)); let best = [cx, cy], score = -1e9;
    for (let a = 0; a < 6.28; a += 0.26) for (let d = 10; d < 190; d += 9) { const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; if (x < 40 || y < 40 || x > W - 40 || y > H - 40) continue; const near = Math.min(...taken.map(p => Math.hypot(p[0] - x, p[1] - y))), s = Math.min(near, 46) * 3 - d; if (s > score) { score = s; best = [x, y]; } }
    return best.map(Math.round);
  };

  /* Smooth height of the ground on a coarse grid. Detail is added when drawing. `tint` is the height that decides the color. There every topic stands in the middle of its level and counts mostly for its own place, so that a low neighbor does not change its color. */
  PM.ground = (st, day) => {
    const g = new Float32Array(GW * GH), wsum = new Float32Array(GW * GH), tint = g.tint = new Float32Array(GW * GH), tsum = new Float32Array(GW * GH), trust = PM.claimTrust(st), k = 1 / (2 * SPREAD * SPREAD), kt = 1 / (2 * NEAR * NEAR), R = Math.ceil(SPREAD * 3.6 / CELL);
    for (const t of PM.allTopics(st)) {
      const p = PM.spot(t.id, st); if (!p) continue; const e = PM.elevation(st, t.id, day, trust), l = e > 0 ? PM.level(PM.height(st, t.id, day)) : 0, c = l ? (PM.EDGES[l - 1] + PM.EDGES[l]) / 2 : e, cx = (p[0] + PAD) / CELL, cy = (p[1] + PAD) / CELL;
      for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(GH - 1, cy + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(GW - 1, cx + R); i++) {
        const dx = (i - cx) * CELL, dy = (j - cy) * CELL, r2 = dx * dx + dy * dy, w = Math.exp(-r2 * k), v = Math.exp(-r2 * kt) + 1e-9, at = j * GW + i; g[at] += w * e; wsum[at] += w; tint[at] += v * c; tsum[at] += v;
      }
    }
    for (let i = 0; i < g.length; i++) { const w = wsum[i], cover = 1 - Math.exp(-w * 4.5); g[i] = w > 1e-6 ? (g[i] / w) * cover - 0.98 * (1 - cover) : -0.98; tint[i] = tsum[i] ? tint[i] / tsum[i] : -0.98; }
    return g;
  };

  /* ---------- noise shared by the software renderer ---------- */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
  const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.03, y * 2.03) * 0.25 + noise(x * 4.1, y * 4.1) * 0.13 + noise(x * 8.3, y * 8.3) * 0.07;

  const VERT = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const FRAG = `#version 300 es
  precision highp float; precision highp sampler2D;
  uniform sampler2D A, B, R; uniform float mixAB, cell, pad, unit, night; uniform vec2 origin, res, grid, turn; out vec4 col;
  float hash(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+vec2(7.1,3.7); a*=.5; } return s; }
  vec4 cub(float v){ vec4 n=vec4(1.,2.,3.,4.)-v, s=n*n*n; float x=s.x, y=s.y-4.*s.x, z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; }
  vec2 smoothAt(sampler2D t, vec2 c){ c-=.5; vec2 f=fract(c); c-=f; vec4 x=cub(f.x), y=cub(f.y); vec4 q=vec4(c.x-.5,c.x+1.5,c.y-.5,c.y+1.5); vec4 s=vec4(x.x+x.y,x.z+x.w,y.x+y.y,y.z+y.w); vec4 o=q+vec4(x.y,x.w,y.y,y.w)/s; o/=grid.xxyy;
    float sx=s.x/(s.x+s.y), sy=s.z/(s.z+s.w); return mix(mix(texture(t,o.yw).rg,texture(t,o.xw).rg,sx), mix(texture(t,o.yz).rg,texture(t,o.xz).rg,sx), sy); }      // x: the ground, y: the height that decides the color
  float fbm3(vec2 p){ return .54*noise(p)+.29*noise(p*2.03+vec2(7.1,3.7))+.17*noise(p*4.1+vec2(1.3,9.2)); }
  float level(vec2 w){ vec2 q = w + 9.*(vec2(fbm3(w/34.), fbm3(w/34.+31.7))-.5), c=(q+pad)/cell+.5; return mix(smoothAt(A,c).y, smoothAt(B,c).y, mixAB); }
  vec2 ground(vec2 w){                                     // x: the shape of the land, y: the same with fine relief for shading
    vec2 q = w + 26.*(vec2(fbm3(w/62.), fbm3(w/62.+31.7))-.5) + 8.*(vec2(fbm3(w/17.+5.), fbm3(w/17.+51.))-.5), c=(q+pad)/cell+.5;
    float h = mix(smoothAt(A,c).x, smoothAt(B,c).x, mixAB);
    h += (fbm3(w/26.+9.)-.5)*.24*smoothstep(-.8,-.05,h);
    float r = 1.-abs(2.*fbm3(w/30.+3.)-1.); h += (r*r-.62)*.20*smoothstep(.2,.85,h);
    float up = smoothstep(.02,.6,h); return vec2(h, h + ((1.-abs(2.*fbm(w/13.+17.)-.97))-.75)*.15*up); }
  vec2 back(vec2 v){ return vec2(v.x*turn.x+v.y*turn.y, v.y*turn.x-v.x*turn.y); }      // from the screen to the map. The light stays at the top left of the screen
  void main(){
    vec2 px = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y), w = origin + back(px)*unit; float e = max(1.1, unit*1.2);
    vec2 g = ground(w); float h = g.x, gx = (ground(w+back(vec2(e,0.))).y-g.y)/e, gy = (ground(w+back(vec2(0.,e))).y-g.y)/e;
    float land = step(0., h), aa = max(fwidth(h), 1e-4);
    float hh = clamp(h,-1.,1.), tint = h>0. ? clamp(level(w),.004,1.) : min(mix(hh,(floor(hh/.13)+.5)*.13,.5),-.004);
    vec3 c = texture(R, vec2((tint+1.)*.5, .5)).rgb;
    vec3 n = normalize(vec3(-gx, -gy, .040)), L = normalize(vec3(-.62,-.66,.78)); float s = dot(n,L)/L.z;
    c *= mix(1.02, clamp(s,.55,1.28), h>0. ? .54 : .10);
    float f = h/.115, line = 1.-smoothstep(0.,1.25,abs(fract(f-.5)-.5)/max(fwidth(f),1e-4)); c = mix(c, c*vec3(.62,.52,.44), land*line*.34*smoothstep(.05,.12,h)*(1.-smoothstep(.55,1.1,fwidth(f))));
    float k=0.; for(int i=1;i<5;i++){ float at=-.028*float(i)*(1.+.25*float(i)); k=max(k,(1.-smoothstep(0.,1.1,abs(h-at)/aa))*(.62-.13*float(i))); }
    c = mix(c, night>.5?vec3(.75,.92,.92):vec3(.10,.36,.45), (1.-land)*k*(1.-smoothstep(.03,.075,aa))*.55);
    float coast = 1.-smoothstep(.3,1.7,abs(h)/aa); c = mix(c, night>.5?vec3(.02,.08,.11):vec3(.07,.24,.29), coast*.85);
    vec2 gr = abs(fract(w/200.-.5)-.5)*200./unit; float gl = 1.-smoothstep(.2,1.1,min(gr.x,gr.y)); c = mix(c, vec3(1.), gl*(1.-land)*.13);
    col = vec4(c,1.); }`;

  const spin = (x, y, r) => { if (!r) return [x, y]; const c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };

  /* ---------- the interactive map ---------- */
  PM.Atlas = function (host, opts) {
    const o = Object.assign({ onpick: () => { }, controls: true }, opts), base = PM.el('canvas', { class: 'ground', 'aria-hidden': 'true' }), top = PM.el('canvas', { class: 'names', tabindex: o.controls ? 0 : null, role: 'img', 'aria-label': o.label || 'Map of your knowledge. The index below lists every topic in words.' });
    host.append(base, top); const ctx = top.getContext('2d');
    const A = { x: W / 2, y: H / 2, z: 1, r: 0, picked: null }, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches; let gl = null, U = {}, texA, texB, mix = 1, groundA, groundB, theme = 'light', cw = 0, ch = 0, dpr = 1, queued = false, st = PM.blankState(), day = 0, topics = [], minZ = 0.3, anim = null, alive = true, side = 0, fine = 1, moving = false, pace = 0;
    try { gl = !o.software && base.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true }); } catch (e) { gl = null; }
    if (gl) {
      const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      try {
        const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
        for (const n of ['A', 'B', 'R', 'mixAB', 'cell', 'pad', 'unit', 'night', 'origin', 'res', 'grid', 'turn']) U[n] = gl.getUniformLocation(pr, n);
        const tex = i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
        texA = tex(0); texB = tex(1); tex(2); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.R, 2); gl.uniform1f(U.cell, CELL); gl.uniform1f(U.pad, PAD); gl.uniform2f(U.grid, GW, GH);
      } catch (e) { console.warn('Map shader unavailable, drawing in software.', e.message); gl = null; }
      base.addEventListener('webglcontextlost', e => { e.preventDefault(); });
      base.addEventListener('webglcontextrestored', () => { if (o.onlost) o.onlost(); });
    }
    const upload = (slot, g) => { if (!gl) return; gl.activeTexture(gl.TEXTURE0 + slot); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const two = new Float32Array(GW * GH * 2); for (let i = 0; i < g.length; i++) { two[2 * i] = g[i]; two[2 * i + 1] = g.tint[i]; } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, GW, GH, 0, gl.RG, gl.FLOAT, two); };
    const ramp = () => { if (!gl) return; const d = new Uint8Array(1024 * 4); for (let i = 0; i < 1024; i++) { const c = PM.rampColor(i / 1023 * 2 - 1, theme); d.set([...c, 255], i * 4); } gl.activeTexture(gl.TEXTURE2); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.uniform1f(U.night, theme === 'dark' ? 1 : 0); };

    const soft = () => {                                             // no WebGL: a simpler picture of the same ground
      const c = base.getContext('2d'); if (!c) return; const w = Math.max(1, Math.round(cw / 2)), h = Math.max(1, Math.round(ch / 2)); base.width = w; base.height = h; const im = c.createImageData(w, h), [ox, oy] = toMap(0, 0), [ax, ay] = spin(2 / A.z, 0, -A.r), [bx, by] = spin(0, 2 / A.z, -A.r), [lx, ly] = spin(-1.5, -1.5, -A.r);
      const at = (x, y, flat) => { const a = Math.max(0, Math.min(GW - 2, (x + PAD) / CELL)), b = Math.max(0, Math.min(GH - 2, (y + PAD) / CELL)), i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j, [from, to] = flat ? [groundA.tint, groundB.tint] : [groundA, groundB], g = k => (from[k] * (1 - mix) + to[k] * mix), k = j * GW + i; const v = (g(k) * (1 - s) + g(k + 1) * s) * (1 - t) + (g(k + GW) * (1 - s) + g(k + GW + 1) * s) * t; return flat ? v : v + (fbm(x / 21, y / 21) - 0.47) * 0.2 * Math.min(1, Math.max(0, (v + 0.75) / 0.7)); };
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = ox + i * ax + j * bx, y = oy + i * ay + j * by, v = at(x, y), s = v > 0 ? 1 + (at(x + lx, y + ly) - v) * -2.2 : 1, p = PM.rampColor(v > 0 ? Math.max(0.004, at(x, y, true)) : v, theme), k = (j * w + i) * 4; im.data[k] = p[0] * s; im.data[k + 1] = p[1] * s; im.data[k + 2] = p[2] * s; im.data[k + 3] = 255; }
      c.putImageData(im, 0, 0);
    };

    /* The camera looks at (A.x, A.y), enlarged A.z times and turned by A.r. On a phone held upright the whole map hangs on its side, so that it fills the screen. */
    const toScreen = (x, y) => { const p = spin(x - A.x, y - A.y, A.r); return [p[0] * A.z + cw / 2, p[1] * A.z + ch / 2]; }, toMap = (x, y) => { const p = spin((x - cw / 2) / A.z, (y - ch / 2) / A.z, -A.r); return [A.x + p[0], A.y + p[1]]; };
    const names = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch); const night = theme === 'dark', boxes = [], z = A.z, keep = o.clear ? o.clear() : null; if (keep) boxes.push(keep);
      const fits = b => !boxes.some(a => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const put = (text, x, y, font, fill, halo, hw, pad, must, space) => { ctx.font = font; if ('letterSpacing' in ctx) ctx.letterSpacing = space || '0px'; const w = ctx.measureText(text).width, fs = parseFloat(font.match(/([\d.]+)px/)[1]), b = [x - w / 2 - pad, y - fs * 0.62 - pad, x + w / 2 + pad, y + fs * 0.62 + pad]; if (b[2] < 0 || b[0] > cw || b[3] < 0 || b[1] > ch) return false; if (!must && (!fits(b) || b[0] < 2 || b[2] > cw - 2)) return false; boxes.push(b); ctx.strokeStyle = halo; ctx.lineWidth = hw; ctx.strokeText(text, x, y); ctx.fillStyle = fill; ctx.fillText(text, x, y); return true; };
      const big = Math.max(0, Math.min(1, (3.1 - z) / 0.9)), size = Math.max(side ? 13 : 11.5, Math.min(30, 19 * Math.pow(z, 0.62)));
      if (A.picked) { const t = topics.find(x => x.id === A.picked); if (t) { const [x, y] = toScreen(t.x, t.y); ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.strokeStyle = night ? '#ff9bd2' : '#b0106f'; ctx.lineWidth = 3; ctx.stroke(); put(t.name, x, y - 25, '700 14px Franklin, sans-serif', night ? '#fff' : '#0b2a35', night ? '#0c2b3d' : '#fff', 4.5, 3, true); } }
      if (big > 0.02) {
        ctx.globalAlpha = big; const at = boxes.slice(keep ? 1 : 0).map(b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + 14, (b[2] - b[0]) / 2, (b[3] - b[1]) / 2 + 14]) /* the picked topic and its ring */; ctx.font = `600 ${size}px Besley, serif`;
        for (const s of PM.subjects) {
          const [x0, y0] = toScreen(s.cx, s.cy), name = z < 0.32 ? s.name.split(' and ')[0] : s.name, words = name.split(' '), long = words.length > 2 || name.length > 16, rows = long ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [name], w = Math.max(...rows.map(r => ctx.measureText(r).width)) / 2 + 5, h = rows.length * size * 0.55 + 3; let x = x0, y = y0;
          for (let k = 0; k < 24; k++) { const c = at.find(q => Math.abs(q[0] - x) < q[2] + w && Math.abs(q[1] - y) < q[3] + h); if (!c) break; y += (y0 >= c[1] ? 1 : -1) * 3; x += (x0 >= c[0] ? 1 : -1) * 1.5; }
          at.push([x, y, w, h]); rows.forEach((r, i) => put(r, x, y + (i - (rows.length - 1) / 2) * size * 1.1, `600 ${size}px Besley, serif`, night ? '#f3fbfa' : '#0a2c38', night ? 'rgba(8,32,44,.62)' : 'rgba(255,255,255,.72)', size * 0.2, 2, true, (size * 0.045).toFixed(2) + 'px'));
        } ctx.globalAlpha = 1;
      }
      const seen = z > NAMED ? topics.map(t => [t, ...toScreen(t.x, t.y)]).filter(q => q[1] > -80 && q[1] < cw + 80 && q[2] > -20 && q[2] < ch + 20).sort((a, b) => b[0].level - a[0].level) : [], few = seen.length < 110;
      for (const [t, x, y] of seen) {
        const lvl = t.level; if (t.id === A.picked || (!few && ((z < 1.35 && lvl < 3) || (z < 1.9 && lvl < 1)))) continue;
        const land = t.e > 0, fs = Math.min(15, 11 + z * 0.9), font = `${land ? '' : 'italic '}${lvl >= 3 ? 650 : 500} ${fs}px Franklin, sans-serif`;
        const ok = put(t.name, x, y + (land ? 12 : 0), font, land ? (night ? '#fffdf5' : '#14261c') : (night ? '#c9edf0' : '#0d4257'), land ? (night ? 'rgba(20,34,26,.75)' : 'rgba(255,255,250,.78)') : (night ? 'rgba(10,40,54,.7)' : 'rgba(225,244,243,.62)'), 3.2, 3, false);
        if (ok && land) { ctx.beginPath(); if (lvl >= 4) { ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y + 3); ctx.lineTo(x - 5, y + 3); ctx.closePath(); } else ctx.arc(x, y, 2.6, 0, 7); ctx.fillStyle = night ? '#fffdf5' : '#14261c'; ctx.fill(); }
      }
    };
    const draw = () => {
      queued = false; if (!alive || !cw || !groundB) return;
      if (gl) { const k = dpr * (moving ? fine : 1), w = Math.round(cw * k), h = Math.round(ch * k); if (base.width !== w || base.height !== h) { base.width = w; base.height = h; } gl.viewport(0, 0, w, h); gl.uniform1f(U.mixAB, mix); gl.uniform1f(U.unit, 1 / A.z / k); gl.uniform2f(U.origin, ...toMap(0, 0)); gl.uniform2f(U.turn, Math.cos(A.r), Math.sin(A.r)); gl.uniform2f(U.res, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); } else soft();
      names();
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    /* Runs f(now, step) before every frame until it says that it is done. */
    const play = (f, then) => { cancelAnimationFrame(anim); let last = 0; const go = n => { if (!alive) return; const dt = last ? n - last : 16; if (last) { pace = pace * 0.85 + dt * 0.15; if (pace > 30 && fine > 0.4) { fine *= 0.75; pace = 16; } } last = n; moving = true; const more = f(n, Math.min(50, dt)); if (!more) moving = false; draw(); if (more) anim = requestAnimationFrame(go); else if (then) then(); }; anim = requestAnimationFrame(go); };
    /* [left, bottom, top] pixels covered by the panel and the search box, and the shift that keeps the map centered in what is left */
    const cover = () => o.inset ? o.inset() : [0, 0, 0, 0], shift = (z, r) => { const c = cover(); return spin((c[3] - c[0]) / 2 / z, (c[1] - c[2]) / 2 / z, -(r == null ? A.r : r)); }, room = () => { const c = cover(); return [Math.max(120, cw - c[0] - c[3]), Math.max(120, ch - c[1] - c[2])]; };
    const limit = () => { A.z = Math.max(minZ, Math.min(7, A.z)); const [aw, ah] = room(), up = Math.abs(Math.sin(A.r)) > 0.7, s = shift(A.z), mx = Math.max(0, W / 2 + 60 - (up ? ah : aw) / 2 / A.z), my = Math.max(0, H / 2 + 60 - (up ? aw : ah) / 2 / A.z); A.x = Math.max(W / 2 + s[0] - mx, Math.min(W / 2 + s[0] + mx, A.x)); A.y = Math.max(H / 2 + s[1] - my, Math.min(H / 2 + s[1] + my, A.y)); };
    /* which way round the whole map goes, and how large it can be */
    const fit = () => { const [aw, ah] = room(), whole = (w, h) => Math.min(w / (LAND[1] - LAND[0] + 40), h / (H - 30)); side = o.turn && o.turn(aw, ah, whole(ah, aw) / whole(aw, ah)) ? Math.PI / 2 : 0; const [w, h] = side ? [ah, aw] : [aw, ah], all = whole(w, h); A.fitZ = o.cover ? Math.max(w / (W + 120), h / (H + 120)) : all; minZ = Math.min(A.fitZ, all); };
    const resize = () => {
      const r = host.getBoundingClientRect(); if (!r.width || !r.height) return; const firstTime = !cw; cw = r.width; ch = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [base, top]) { c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr); c.style.width = cw + 'px'; c.style.height = ch + 'px'; }
      fit(); if (firstTime || A.home) { A.r = side; A.z = A.fitZ; const s = shift(A.z); A.x = MID + s[0]; A.y = H / 2 + s[1]; A.home = true; } limit(); ask();
    };
    A.set = (state, when, how) => { st = state; day = when; const g = PM.ground(st, day), trust = PM.claimTrust(st); if (how && how.rise && groundB && !calm()) { groundA = groundB; groundB = g; upload(0, groundA); upload(1, groundB); const t0 = performance.now(), ms = how.rise; const step = n => { if (!alive || groundB !== g) return; const k = Math.max(0, Math.min(1, (n - t0) / ms)); mix = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; draw(); if (k < 1) requestAnimationFrame(step); }; mix = 0; requestAnimationFrame(step); } else { groundA = groundB = g; mix = 1; upload(0, g); upload(1, g); } topics = PM.allTopics(st).map(t => { const p = PM.spot(t.id, st), h = PM.height(st, t.id, day); return { id: t.id, name: t.name, x: p[0], y: p[1], level: PM.level(h), h, e: PM.elevation(st, t.id, day, trust) }; }).sort((a, b) => b.h - a.h || a.name.localeCompare(b.name)); ask(); };
    A.theme = t => { theme = t; ramp(); ask(); };
    A.fly = (x, y, z, ms, r, then) => { A.home = false; const s = [A.x, A.y, A.z, A.r], t0 = performance.now(), d = calm() ? 1 : ms || 700, turn = r == null ? 0 : r - A.r; play(n => { const k = Math.max(0, Math.min(1, (n - t0) / d)), e = 1 - Math.pow(1 - k, 3); A.x = s[0] + (x - s[0]) * e; A.y = s[1] + (y - s[1]) * e; A.z = s[2] * Math.pow(z / s[2], e); A.r = s[3] + turn * e; return k < 1; }, then); };
    A.show = (id, ms) => { const p = PM.spot(id, st), z = Math.max(o.near ? o.near() : 2.4, A.z), s = shift(z); A.picked = id; if (p) A.fly(p[0] + s[0], p[1] + s[1], z, ms); };
    A.zoom = f => { const z = Math.max(minZ, Math.min(7, A.z * f)), a = shift(A.z), b = shift(z); A.fly(A.x - a[0] + b[0], A.y - a[1] + b[1], z, 250); };
    /* the whole map */
    A.reset = ms => { fit(); const z = A.fitZ || minZ, s = shift(z, side); A.picked = null; A.fly(MID + s[0], H / 2 + s[1], z, ms || 500, side, () => { A.home = true; resize(); }); };
    /* one field, as large as it fits */
    A.field = (id, ms) => { const l = topics.filter(t => PM.findTopic(t.id).subject === id); if (!l.length) return; const xs = l.map(t => t.x), ys = l.map(t => t.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), [aw, ah] = room(), up = Math.abs(Math.sin(A.r)) > 0.7, w = (up ? y1 - y0 : x1 - x0) + 90, h = (up ? x1 - x0 : y1 - y0) + 60, z = Math.max(NAMED + 0.05, Math.min(2.4, aw / w, ah / h)), s = shift(z); A.picked = null; A.fly((x0 + x1) / 2 + s[0], (y0 + y1) / 2 + s[1], z, ms); };
    /* where the camera stands, and back to it */
    A.screen = toScreen; A.where = () => [A.x, A.y, A.z, A.r, A.home]; A.back = (v, ms) => v[4] ? A.reset(ms) : A.fly(v[0], v[1], v[2], ms, v[3]);
    A.redraw = ask; A.resize = resize; A.picture = () => { moving = false; draw(); const c = document.createElement('canvas'); c.width = base.width; c.height = base.height; const g = c.getContext('2d'); g.drawImage(base, 0, 0, c.width, c.height); g.drawImage(top, 0, 0); return c; };
    A.stop = () => { alive = false; ro.disconnect(); if (gl) { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } base.remove(); top.remove(); };

    if (o.controls) {
      const pts = new Map(); let moved = 0, start = null, last = 0, speed = [0, 0], then = 0, two = false;
      const local = e => { const r = top.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const zoomAt = (f, x, y) => { const p = toMap(x, y); A.z = Math.max(minZ, Math.min(7, A.z * f)); const q = toMap(x, y); A.x += p[0] - q[0]; A.y += p[1] - q[1]; A.home = false; limit(); ask(); };
      const pan = (dx, dy) => { const d = spin(dx / A.z, dy / A.z, -A.r); A.x -= d[0]; A.y -= d[1]; A.home = false; limit(); };
      /* a quick swipe carries on for a moment */
      const glide = () => { if (calm() || Math.hypot(speed[0], speed[1]) < 0.25) return; let [vx, vy] = speed; play((n, dt) => { const k = Math.exp(-dt / 260); pan(vx * dt, vy * dt); vx *= k; vy *= k; return Math.hypot(vx, vy) > 0.03; }); };
      top.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); top.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e)); if (pts.size === 1) { moved = 0; two = false; start = local(e); speed = [0, 0]; then = e.timeStamp; } else two = true; });
      top.addEventListener('pointermove', e => {
        if (!pts.has(e.pointerId)) return; const old = [...pts.values()], now = local(e), was = pts.get(e.pointerId), dx = now[0] - was[0], dy = now[1] - was[1]; pts.set(e.pointerId, now);
        if (pts.size === 1) { moved += Math.hypot(dx, dy); const dt = Math.max(1, e.timeStamp - then); then = e.timeStamp; speed = [speed[0] * 0.6 + dx / dt * 0.4, speed[1] * 0.6 + dy / dt * 0.4]; if (moved > (e.pointerType === 'touch' ? 9 : 5)) { moving = true; pan(dx, dy); ask(); } }
        else if (pts.size === 2) { const n = [...pts.values()], d0 = Math.hypot(old[0][0] - old[1][0], old[0][1] - old[1][1]), d1 = Math.hypot(n[0][0] - n[1][0], n[0][1] - n[1][1]), mx = (n[0][0] + n[1][0]) / 2, my = (n[0][1] + n[1][1]) / 2; moving = true; pan(mx - (old[0][0] + old[1][0]) / 2, my - (old[0][1] + old[1][1]) / 2); zoomAt(d1 / (d0 || 1), mx, my); }
      });
      const near = (px, py, far) => { let best = null, bd = far; for (const t of topics) { const [x, y] = toScreen(t.x, t.y), d = Math.hypot(x - px, y - py - 4); if (d < bd) { bd = d; best = t; } } return best; };
      let flew = null /* the field that the last tap went to */, spotted = [0, 0];
      const tap = (px, py, again) => {
        /* where topics have no names yet, a tap goes to the field, and a second tap does not stop the flight. Where they have, it picks a topic, and a second one enlarges the place. */
        if (again && flew) return A.field(flew); flew = null;
        if (A.z < NAMED) { if (again) return; const t = near(px, py, 70); if (t) A.field(flew = PM.findTopic(t.id).subject); else { A.picked = null; o.onpick(null); } return; }
        if (again) return zoomAt(1.8, px, py); const t = near(px, py, 34); A.picked = t ? t.id : null; o.onpick(t ? t.id : null); ask();
      };
      const up = e => { const one = pts.size === 1, went = two || moved > (e.pointerType === 'touch' ? 9 : 5); pts.delete(e.pointerId); if (!one) return; moving = false; if (went) { ask(); if (e.type === 'pointerup' && !two && e.timeStamp - then < 60) glide(); } else if (e.type === 'pointerup' && start) { const [px, py] = local(e), again = e.timeStamp - last < 300 && Math.hypot(px - spotted[0], py - spotted[1]) < 36; last = e.timeStamp; spotted = [px, py]; tap(px, py, again); } };
      top.addEventListener('pointerup', up); top.addEventListener('pointercancel', up);
      top.addEventListener('wheel', e => { e.preventDefault(); const p = local(e); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), p[0], p[1]); }, { passive: false });
      top.addEventListener('keydown', e => { const m = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key]; if (m) { pan(m[0], m[1]); ask(); e.preventDefault(); } else if (e.key === '+' || e.key === '=') A.zoom(1.4); else if (e.key === '-') A.zoom(1 / 1.4); else if (e.key === '0') A.reset(); });
    }
    const ro = new ResizeObserver(resize); ro.observe(host);
    for (const s of PM.subjects) if (!s.cx) { const l = PM.topics.filter(t => t.subject === s.id).map(t => PM.layout[t.id]); s.cx = l.reduce((a, p) => a + p[0], 0) / l.length; s.cy = l.reduce((a, p) => a + p[1], 0) / l.length; }
    ramp(); resize(); return A;
  };
})();
