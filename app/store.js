/* Saving. Everything you do is one small event in a list that only ever grows.
   Each event is written the moment it happens, so you can close the app at any point.
   Two copies of the log can always be merged, because events never change and each has its own id. */
(function () {
  const S = PM.store = { events: [], ids: new Set(), state: PM.blankState(), kv: {}, ready: false, trouble: '', rescue: false, changed: false, listeners: [] };
  let db = null, chan = null, seq = 0;
  const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }), byTime = (a, b) => a.t - b.t || (a.i < b.i ? -1 : a.i > b.i ? 1 : 0);
  /* Whoever listens is told how many entries have come in from elsewhere. 0 means that something else has changed. */
  S.listen = f => { S.listeners.push(f); return () => { S.listeners = S.listeners.filter(x => x !== f); }; };
  S.tell = n => S.listeners.forEach(f => f(n || 0));
  const trouble = (why, rescue) => { if (S.trouble === why) return; S.trouble = why; S.rescue = !!rescue; S.tell(); };

  /* ---------- entries ----------
     One entry that a damaged file has spoiled could stop the app every time it starts, so only sound ones come in.
     A kind that this version does not know comes from a newer one, and is passed on as it is. */
  const num = x => typeof x === 'number' && isFinite(x), str = x => typeof x === 'string', id = x => str(x) && !(x in {}), may = f => x => x == null || f(x), each = f => x => Array.isArray(x) && x.every(f), table = x => !!x && typeof x === 'object' && Object.entries(x).every(([k, v]) => id(k) && num(v));
  const SHAPE = {
    ans: { p: may(each(id)), q: may(id), d: may(num), c: may(x => x === 0 || x === 1 || x === 2) }, scan: { p: id, r: num }, step: { l: id, at: may(num) }, done: { l: id, s: may(id), pool: may(each(c => !!c && id(c.q) && may(each(id))(c.p))) }, skill: { s: id },
    adone: { a: id, right: num, of: num, score: may(num), skills: may(table), raise: may(table) }, aside: { a: id }, clue: { a: id }, time: { min: x => num(x) && x >= 0 }, set: { key: id }, flag: { q: id, note: may(str), where: may(str), text: may(str) }, unflag: { q: id },
    topic: { id, name: str, blurb: may(str), cluster: id, x: num, y: num }, untopic: { id }, card: { id, topic: id, q: str, a: str }, uncard: { id }, note: { topic: id, text: str, source: may(str) }, unnote: { id }, clock: { ids: each(str), by: num }
  };
  const RULES = Object.fromEntries(Object.entries(SHAPE).map(([k, s]) => [k, Object.entries(s)])), sound = e => !!e && typeof e === 'object' && id(e.i) && id(e.k) && num(e.t) && e.t > 0 && (RULES[e.k] || []).every(([f, ok]) => ok(e[f]));
  /* An entry as it was written. Where a clock was wrong, `t` has been put right, and `t0` remembers what it was. */
  const raw = e => { if (!('t0' in e)) return e; const { t0, ...r } = e; r.t = t0; return r; }, use = (st, e) => { try { PM.apply(st, e); } catch (x) { console.error(x); } };
  S.load = list => {
    const all = list.filter(sound).map(raw), shift = new Map(); for (const e of all) if (e.k === 'clock') for (const i of e.ids) shift.set(i, (shift.get(i) || 0) + e.by);
    S.events = (shift.size ? all.map(e => shift.has(e.i) ? Object.assign({}, e, { t: e.t + shift.get(e.i), t0: e.t }) : e) : all).sort(byTime); S.ids = new Set(S.events.map(e => e.i)); S.state = S.at();
  };
  /* The state as it stood at the end of a given day, or now. */
  S.at = day => { const st = PM.blankState(); for (const e of S.events) { if (day != null && PM.dayNumber(e.t) > day) break; use(st, e); } return st; };
  const unknown = list => { const seen = new Set(); return list.filter(e => sound(e) && !S.ids.has(e.i) && !seen.has(e.i) && seen.add(e.i)).map(raw); }, latest = () => S.events.length ? S.events[S.events.length - 1].t : 0;
  S.absorb = list => {
    const fresh = unknown(list), from = latest(); if (!fresh.length) return fresh;
    if (fresh.length < 50 && fresh.every(e => e.t >= from && e.k !== 'clock')) for (const e of fresh.sort(byTime)) { S.events.push(e); S.ids.add(e.i); use(S.state, e); } else S.load(S.events.concat(fresh)); return fresh;
  };

  /* ---------- the database ----------
     It finishes a moment after it is asked. Until it does, a copy waits in localStorage, which is written at once,
     so even closing the page in the same instant as an answer loses nothing. */
  const JOURNAL = 'polymath.unsaved.', mine = JOURNAL + Math.random().toString(36).slice(2, 8), wait = { events: new Map(), kv: new Map() }, failed = { events: new Set(), kv: new Set() }, name = { events: r => r.i, kv: r => r.k };
  const journal = () => { try { const kv = [...wait.kv.values()].filter(r => !(r.v && r.v.getFile)); if (wait.events.size + kv.length) localStorage.setItem(mine, JSON.stringify({ events: Object.fromEntries(wait.events), kv: Object.fromEntries(kv.map(r => [r.k, r.v])) })); else localStorage.removeItem(mine); } catch (e) { /* the database alone will do */ } };
  const leftovers = async () => {
    try {
      for (const key of Object.keys(localStorage).filter(k => k.startsWith(JOURNAL) && k !== mine)) {
        const x = JSON.parse(localStorage.getItem(key)), fresh = S.absorb(Object.values(x.events || {})); let ok = !fresh.length || await write('events', fresh);
        for (const [k, v] of Object.entries(x.kv || {})) ok = await S.setKv(k, v === null ? undefined : v) && ok; if (ok) localStorage.removeItem(key);
      }
    } catch (e) { /* nothing was waiting */ }
  };
  const connect = async () => {
    const req = indexedDB.open('polymath', 1); req.onupgradeneeded = () => { const d = req.result; if (!d.objectStoreNames.contains('events')) d.createObjectStore('events', { keyPath: 'i' }); if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv', { keyPath: 'k' }); };
    const d = await ask(req); d.onversionchange = () => d.close(); return d;
  };
  const put = (store, rows) => new Promise((ok, no) => { const tx = db.transaction(store, 'readwrite'), os = tx.objectStore(store); for (const r of rows) os.put(r); tx.oncomplete = () => ok(true); tx.onabort = () => no(tx.error || new Error('the storage may be full')); });
  /* Writes entries or settings. What cannot be written now goes along with the next one. A browser that has closed the database in the background gets it opened again.
     once: the caller deals with a failure, and nothing is tried again. */
  const write = async (store, rows, once) => {
    if (!db) return false; if (!once) { rows.forEach(r => wait[store].set(name[store](r), r)); rows = rows.concat([...failed[store]].filter(k => !rows.some(r => name[store](r) === k)).map(k => wait[store].get(k)).filter(Boolean)); journal(); }
    let why = null; try { await put(store, rows); } catch (e) { why = e; try { const old = db; db = await connect(); old.close(); await put(store, rows); why = null; } catch (x) { why = x || e; } } if (once) return !why;
    if (why) { rows.forEach(r => failed[store].add(name[store](r))); console.warn(why); trouble(/quota|full|space/i.test(why.name + ' ' + why.message) ? 'What you did last could not be saved on this device, probably because its storage is full. Make some room, or save your record to a file before you close the app.' : 'What you did last could not be saved on this device. Save your record to a file, then close the app and open it again.', true); return false; }
    rows.forEach(r => { const k = name[store](r); if (wait[store].get(k) === r) { wait[store].delete(k); failed[store].delete(k); } }); journal(); if (S.rescue && !failed.events.size && !failed.kv.size) trouble(''); return true;
  };
  S.lasting = () => !!db;

  S.open = async () => {
    try {
      db = await connect(); const tx = db.transaction(['events', 'kv']), [ev, kv] = await Promise.all([ask(tx.objectStore('events').getAll()), ask(tx.objectStore('kv').getAll())]);
      for (const r of kv) S.kv[r.k] = r.v; S.load(ev); await leftovers();
    } catch (e) { db = null; trouble('This browser is not letting the app save, so anything you do now will be lost when you close it. Private windows and blocked site data both cause this.'); S.load([]); }
    /* Safari deletes what a page in a tab has stored after seven days of use without a visit to it, but not what an app on the Home Screen has stored (webkit.org/blog/10218). Every browser on an iPhone or iPad is built on it.
       fleeting: this is such a tab, on 'ios' or on a 'mac'. browser: false inside another app, which has no Home Screen to offer. */
    const ua = navigator.userAgent, ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), mac = /Macintosh/.test(ua) && /Version\/[\d.]+ .*Safari/.test(ua) && !/Chrome|Chromium/.test(ua);
    S.fleeting = (ios || mac) && /^https?:$/.test(location.protocol) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches ? (ios ? 'ios' : 'mac') : ''; S.browser = ios ? /Safari\//.test(ua) : true;
    if (self !== top) trouble('This is only a preview, and what you do here stays behind in it. To use the app, download the file and open it in Chrome or Edge.');
    try { chan = new BroadcastChannel('polymath'); chan.onmessage = m => hear(m.data || {}); } catch (e) { /* one window only */ }
    if (!S.kv.device) S.setKv('device', Math.random().toString(36).slice(2, 7)); S.ready = true;
  };

  /* ---------- several windows of the app on one device stay in step ---------- */
  const post = m => { if (chan) try { chan.postMessage(m); } catch (e) { /* not everything can be sent */ } }; let soon = 0, came = 0;
  const later = n => { came += n; clearTimeout(soon); soon = setTimeout(() => { const n = came; came = 0; S.tell(n); }, 150); };
  const hear = async m => {
    if (m.gone) return location.reload(); if (m.kv) { S.kv[m.kv] = m.v == null ? undefined : m.v; if (m.kv === 'packs') S.changed = true; return later(0); }
    const list = m.entry ? [m.entry] : m.many && db ? await ask(db.transaction('events').objectStore('events').getAll()).catch(() => []) : [], n = S.absorb(list).length; if (n) later(n);
  };

  S.log = (k, data) => {
    const t = PM.now(), e = Object.assign({ i: t.toString(36) + '-' + (S.kv.device || 'x') + '-' + (seq++).toString(36).padStart(4, '0') + Math.random().toString(36).slice(2, 5), t, k }, data); if (data && ('i' in data || 't' in data || 'k' in data)) throw new Error('An event may not bring its own i, t or k: ' + k);
    if (t >= latest() && k !== 'clock') { S.events.push(e); S.ids.add(e.i); PM.apply(S.state, e); } else S.load(S.events.concat(e));   // clock moved back: replay in order
    post({ entry: e }); S.saving = write('events', [e]); return e;
  };
  S.setKv = (k, v) => { S.kv[k] = v; const row = { k, v: v === undefined ? null : v && v.getFile ? v : JSON.parse(JSON.stringify(v)) }; post({ kv: k, v: row.v }); return write('kv', [row]); };
  S.setting = (key, fallback) => key in S.state.settings ? S.state.settings[key] : fallback;

  /* Every topic, the built-in ones and those you added yourself. */
  PM.allTopics = st => PM.topics.concat(Object.values(st.custom).filter(c => !PM.topic[c.id] && PM.clusters[c.cluster]).map(c => ({ id: c.id, name: c.name, blurb: c.blurb, cluster: c.cluster, subject: PM.clusters[c.cluster].subject, custom: true })));
  PM.findTopic = id => { if (PM.topic[id]) return PM.topic[id]; const c = PM.store.state.custom[id]; return c && PM.clusters[c.cluster] ? { id, name: c.name, blurb: c.blurb, cluster: c.cluster, subject: PM.clusters[c.cluster].subject, custom: true } : null; };

  /* ---------- a wrong clock ----------
     When things come up again depends on the date. If the date of this device does not fit the record, Today asks which of the two is right.
     behind: there are entries from a later day than today. Otherwise the last entry is very old, which may be a long break or a clock that has run ahead. */
  const DAY = 864e5;
  S.clock = () => { if (!S.events.length) return null; const now = PM.now(), last = latest(); return last - now > 1.5 * DAY ? { now, last, behind: true } : now - Math.max(last, S.kv.clock || 0) > 120 * DAY ? { now, last, behind: false } : null; };
  /* The date of this device is right, and the entries are wrong: those from the future, or else all of them. They move so that the last one was made just now. */
  S.redate = () => { const now = PM.now(), future = latest() > now, by = Math.round(now - latest()) - 1000; S.log('clock', { ids: S.events.filter(e => !future || e.t > now).map(e => e.i), by }); };

  /* ---------- backup and restore ---------- */
  const HALF = /^(skill|drill|assess)\./, half = () => Object.fromEntries(Object.keys(S.kv).filter(k => HALF.test(k) && PM.half && PM.half(k)).sort().map(k => [k, S.kv[k]]));
  S.half = half; S.sound = sound;
  /* The entries as they were written, month by month: [['2026-12', [...]], ...] */
  S.months = () => { const m = new Map(); let from = 0, to = 0, list = null; for (const e of S.events) { const r = raw(e); if (r.t < from || r.t >= to || !list) { const d = new Date(Math.min(r.t, 2e14)), y = d.getUTCFullYear(), k = d.toISOString().slice(0, 7); from = Date.UTC(y, d.getUTCMonth()); to = Date.UTC(y, d.getUTCMonth() + 1); if (!m.has(k)) m.set(k, []); list = m.get(k); } list.push(r); } return [...m].sort((a, b) => a[0] < b[0] ? -1 : 1); };
  S.backup = () => JSON.stringify({ app: 'polymath', format: 1, saved: new Date(PM.now()).toISOString(), events: S.events.map(raw), packs: Object.values(S.kv.packs || {}), half: half() });
  /* What can still be read in a backup that is cut off or damaged: every entry begins in the same way, so the whole ones are easy to find. */
  const salvage = text => text.split(/(?=\{"i":")/).slice(1).map(x => { for (let b = x.indexOf('}'), n = 0; b > 0 && n < 200; b = x.indexOf('}', b + 1), n++) try { return JSON.parse(x.slice(0, b + 1)); } catch (e) { /* not the end of this entry yet */ } return null; }).filter(Boolean);
  /* A file of ours, even when only its first few letters are left, or nothing but zeros. */
  const HEAD = '{"app":"polymath",', ours = t => HEAD.startsWith(t.slice(0, HEAD.length)) || /^\s*\{\s*"app"\s*:\s*"polymath"\s*,/.test(t) || /^[\0\s]*$/.test(t);
  /* `auto` is the backup file that keeps itself up to date. It does not bring back a pack that was removed here, and it counts even when this device has no room for it. */
  S.restore = async (text, auto) => {
    const foreign = 'That file is not a Polymath backup.'; let d, cut = false; try { d = JSON.parse(text); } catch (e) { if (!ours(text)) throw new Error(foreign); cut = true; d = { app: 'polymath', events: salvage(text) }; if (!d.events.length && !auto) throw new Error('That backup is damaged, and nothing in it can be read.'); }
    if (!d || d.app !== 'polymath' || !Array.isArray(d.events)) throw new Error(foreign); if (d.format > 1) throw new Error('That backup was made by a newer version of the app. Update this copy first.');
    const good = d.events.filter(sound), fresh = unknown(good); if (fresh.length) { const kept = await write('events', fresh, true); if (!kept && db && !auto) throw new Error('This device has no room for that record, so nothing has been changed.'); S.absorb(fresh); if (kept) post({ many: 1 }); }
    for (const p of Array.isArray(d.packs) ? d.packs : []) if (p && PM.installPack && !(S.kv.packs || {})[p.id] && !(auto && (S.kv.removed || {})[p.id])) try { await PM.installPack(p, true); } catch (e) { /* a pack that no longer fits is left out; the record itself is complete */ }
    /* tests and math lessons that were left half done on the other device go on here */
    for (const [k, v] of Object.entries(d.half && typeof d.half === 'object' ? d.half : {})) if (HALF.test(k) && v && v.kind === k.split('.')[0] && PM.half) { const own = PM.half(k); if (!own || (v.saved || 0) > (own.saved || 0)) await S.setKv(k, v); }
    return { added: fresh.length, read: good.length, spoiled: d.events.length - good.length, cut };
  };
  /* ---------- a backup file that keeps itself up to date ----------
     Chrome and Edge on a computer can write to one file you choose, for instance in a folder that a cloud service copies for you.
     The file is always read and merged before it is written, so two computers can share it.
     A file that has been cut off is written anew, unless this device has never been in step with it. Then it may be the only copy there is, still on its way from the cloud, so nothing is written until the person chooses it again. */
  const F = S.file = { can: typeof window === 'object' && typeof window.showSaveFilePicker === 'function', state: 'off', why: '', name: '' }; let busy = null, refused = false, seen = '', wrote = ''; const partial = n => `Your backup file is cut off, or still on its way from the cloud folder. ${n === 1 ? 'The one entry that could be read is here now' : n ? `The ${n} entries that could be read are here now` : 'Nothing in it can be read yet'}, and nothing has been written to it. If you still see this tomorrow, choose the file again, and the app will write it anew from what is here.`;
  F.use = async handle => { await busy; seen = ''; if (S.kv.link && S.kv.link.ok) await S.setKv('link', undefined); await S.setKv('file', handle); return F.sync(2); };
  F.forget = () => { F.state = 'off'; F.why = ''; S.setKv('link', undefined); return S.setKv('file', undefined); };
  /* may: 0 never asks for permission, 1 asks unless that was refused since the app was opened, 2 asks because the person pressed the button for it. Gives the number of new entries. */
  F.sync = may => busy || (busy = (async () => {
    const h = S.kv.file, was = F.state; if (!h || !h.getFile) return 0; F.name = h.name; let n = 0;
    try {
      let p = await h.queryPermission({ mode: 'readwrite' }); if (p !== 'granted' && (may === 2 || (may === 1 && !refused))) { p = await h.requestPermission({ mode: 'readwrite' }); refused = p !== 'granted'; }
      if (p !== 'granted') { F.state = 'ask'; F.why = 'The browser needs your permission again before it can write to this file.'; } else {
        const mark = f => f.lastModified + '/' + f.size, rest = x => x.slice(x.indexOf('"events"')), f = await h.getFile(), m = mark(f), same = m === seen, link = S.kv.link || {}; if (link.mark === m && may !== 2) throw new Error(partial(link.read));
        const old = same || !f.size ? '' : (await f.text()).trim(); if (old) { const r = await S.restore(old, true); n = r.added; if (r.cut && !link.ok && link.mark !== m) { S.setKv('link', { mark: m, read: r.read }); throw new Error(partial(r.read)); } }
        const now = S.backup(); if (rest(now) !== (same ? wrote : old && rest(old))) { const w = await h.createWritable(); try { await w.write(now); await w.close(); } catch (e) { if (w.abort) w.abort().catch(() => { /* gone already */ }); throw e; } }   // an unchanged file is left alone, or a cloud folder would copy it every time
        seen = mark(await h.getFile()); wrote = rest(now); F.state = 'on'; F.why = ''; if (!link.ok) S.setKv('link', { ok: 1 }); S.setKv('backup', { n: S.events.length, day: PM.dayNumber(PM.now()) });
      }
    } catch (e) { F.state = 'lost'; F.why = e.name === 'NotFoundError' ? 'The backup file has been moved or deleted.' : e.message; }
    if (n || F.state !== was) S.tell(n); return n;
  })().finally(() => { busy = null; }));

  S.erase = async () => {
    F.state = 'off'; F.why = ''; S.load([]); for (const s of ['events', 'kv']) { wait[s].clear(); failed[s].clear(); } journal(); S.kv = { device: S.kv.device }; if (!db) return;
    const tx = db.transaction(['events', 'kv'], 'readwrite'); tx.objectStore('events').clear(); tx.objectStore('kv').clear(); await new Promise(r => { tx.oncomplete = tx.onabort = r; }); await S.setKv('device', S.kv.device); post({ gone: 1 });
  };
})();
