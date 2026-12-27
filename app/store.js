/* Saving. Everything you do is one small event in a list that only ever grows.
   Each event is written the moment it happens, so you can close the app at any point.
   Two copies of the log can always be merged, because events never change and each has its own id. */
(function () {
  const S = PM.store = { events: [], ids: new Set(), other: new Map(), off: new Set(), same: new Set(), state: PM.blankState(), kv: {}, ready: false, trouble: '', rescue: false, changed: false, shut: false, listeners: [] };
  let db = null, chan = null, seq = 0; const pause = ms => new Promise(r => setTimeout(r, ms));
  const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }), byTime = (a, b) => a.t - b.t || (a.i < b.i ? -1 : a.i > b.i ? 1 : 0);
  /* Whoever listens is told how many entries have come in from elsewhere. 0 means that something else has changed. */
  S.listen = f => { S.listeners.push(f); return () => { S.listeners = S.listeners.filter(x => x !== f); }; };
  S.tell = n => S.listeners.forEach(f => f(n || 0));
  const trouble = (why, rescue) => { if (S.trouble === why) return; S.trouble = why; S.rescue = !!rescue; S.tell(); };

  /* ---------- entries ----------
     One entry that a damaged file has spoiled could stop the app every time it starts, so only sound ones count.
     An entry that is whole, but says something that this version does not understand, comes from a newer one. It is kept in S.other and passed on as it is, in every copy, until an update understands it. */
  const num = x => typeof x === 'number' && isFinite(x), str = x => typeof x === 'string', id = x => str(x) && !x.split(/[:.]/).some(y => y in {}), may = f => x => x == null || f(x), each = f => x => Array.isArray(x) && x.every(f), table = x => !!x && typeof x === 'object' && Object.entries(x).every(([k, v]) => id(k) && num(v));
  const SHAPE = {
    ans: { p: may(each(id)), q: may(id), d: may(num), c: may(x => x === 0 || x === 1 || x === 2), b: may(x => x === 0 || x === 1), got: may(each(num)) }, scan: { p: id, r: num }, step: { l: id, at: may(num) }, done: { l: id, s: may(id), by: may(id), pool: may(each(c => !!c && id(c.q) && may(each(id))(c.p))) }, skill: { s: id },
    adone: { a: id, right: num, of: num, score: may(num), skills: may(table), raise: may(table), ideas: may(table), since: may(num) }, aside: { a: id }, clue: { a: id }, time: { min: x => num(x) && x >= 0 }, set: { key: id }, flag: { q: id, note: may(str), where: may(str), text: may(str) }, unflag: { q: id },
    topic: { id, name: str, blurb: may(str), cluster: id, x: num, y: num }, untopic: { id }, card: { id, topic: id, q: str, a: str }, uncard: { id }, note: { topic: id, text: str, source: may(str) }, unnote: { id }, said: { topic: id, q: str, text: str, old: may(id) }, unsaid: { id }, clock: { ids: each(str), by: num, n: may(num) }, undo: { id }, same: { a: id, q: may(id), text: may(str) }, noted: { ids: each(id) }
  };
  const RULES = Object.fromEntries(Object.entries(SHAPE).map(([k, s]) => [k, Object.entries(s)])), whole = e => !!e && typeof e === 'object' && id(e.i) && id(e.k) && num(e.t) && e.t > 0 && e.t < 8.64e15 /* the last date there is */, sense = e => (RULES[e.k] || []).every(([f, ok]) => ok(e[f]));
  /* An entry as it was written. Where a clock was wrong, `t` has been put right, and `t0` remembers what it was. */
  const raw = e => { if (!('t0' in e)) return e; const { t0, ...r } = e; r.t = t0; return r; };
  /* Counts one entry, unless a later one of the kind `undo` has taken it back. An answer that was marked wrong counts as right once a later entry says that the same was meant. */
  S.use = (st, e) => { if (!S.off.has(e.i)) try { PM.apply(st, S.same.has(e.i) && !e.ok ? Object.assign({}, e, { ok: 1 }) : e); } catch (x) { console.error(x); } };
  /* Entries of these kinds change how earlier ones are read, so everything is worked out anew. */
  const TURNS = /^(clock|undo|same)$/, every = () => S.other.size ? S.events.concat([...S.other.values()].sort(byTime)) : S.events; S.size = () => S.events.length + S.other.size;
  /* What has been taken back: every entry with an undo that has not been taken back itself. The dates do not matter for this, because a clock may be wrong. */
  const undone = all => {
    const of = new Map(), known = new Map(); for (const e of all) if (e.k === 'undo') of.set(e.id, (of.get(e.id) || []).concat(e.i));
    const off = i => { if (!known.has(i)) { known.set(i, false); known.set(i, (of.get(i) || []).some(u => !off(u))); } return known.get(i); }; return new Set([...of.keys()].filter(off));
  };
  /* A wrong clock is put right by an entry too. Two devices may both have corrected the same evening, so a correction moves an entry only while that is still needed: back, if the entry lies later than the moment of the correction, and forward, if it does not end up later than that. `n` says in which order they were made, because the times of a wrong clock do not. Two with the same `n` were made on two devices that did not know of each other, so only one of them counts. */
  const shifts = all => {
    const fixes = all.filter(e => e.k === 'clock' && !S.off.has(e.i)).sort((a, b) => (a.n || 0) - (b.n || 0) || byTime(a, b)), by = new Map(), did = new Map(); if (!fixes.length) return by; const at = new Map(all.map(e => [e.i, e.t]));
    for (const c of fixes) for (const i of c.ids) { const t = at.get(i); if (t != null && !(c.n && did.get(i) === c.n) && (c.by < 0 ? t > c.t : t + c.by <= c.t)) { at.set(i, t + c.by); by.set(i, (by.get(i) || 0) + c.by); did.set(i, c.n); } } return by;
  };
  S.load = list => {
    const all = [], other = new Map(); for (const e of list) if (whole(e)) sense(e) ? all.push(raw(e)) : other.set(e.i, e);
    S.off = undone(all); S.same = new Set(all.filter(e => e.k === 'same' && !S.off.has(e.i)).map(e => e.a)); const by = shifts(all);
    S.events = (by.size ? all.map(e => by.get(e.i) ? Object.assign({}, e, { t: e.t + by.get(e.i), t0: e.t }) : e) : all).sort(byTime); S.ids = new Set(S.events.map(e => e.i)); for (const i of S.ids) other.delete(i); S.other = other; S.state = S.at();
  };
  /* Works out the state anew, once the added packs are there: what a lesson of a pack has brought depends on the pack. */
  S.anew = () => { if (Object.keys(S.kv.packs || {}).length) S.load(every()); };
  /* The state as it stood at the end of a given day, or now. */
  S.at = day => { const st = PM.blankState(); for (const e of S.events) { if (day != null && PM.dayNumber(e.t) > day) break; S.use(st, e); } return st; };
  /* What is new in a list: the entries that count, and those that are only passed on. */
  const sift = list => { const good = new Map(), odd = new Map(); for (const e of list) if (whole(e) && !S.ids.has(e.i)) sense(e) ? good.has(e.i) || good.set(e.i, raw(e)) : S.other.has(e.i) || odd.set(e.i, e); for (const i of good.keys()) odd.delete(i); return [[...good.values()], [...odd.values()]]; }, latest = () => S.events.length ? S.events[S.events.length - 1].t : 0;
  S.absorb = list => {
    const [good, odd] = sift(list), from = latest(); for (const e of odd) S.other.set(e.i, e); if (!good.length) return odd;
    if (good.length < 50 && good.every(e => e.t >= from && !TURNS.test(e.k)) && !S.events.some(x => x.k === 'clock' && good.some(e => x.ids.includes(e.i)))) for (const e of good.sort(byTime)) { S.events.push(e); S.ids.add(e.i); S.other.delete(e.i); S.use(S.state, e); } else S.load(every().concat(good)); return good.concat(odd);
  };

  /* ---------- the database ----------
     It finishes a moment after it is asked. Until it does, a copy waits in localStorage, which is written at once,
     so even closing the page in the same instant as an answer loses nothing. */
  const ages = {}, JOURNAL = 'polymath.unsaved.', mine = JOURNAL + Math.random().toString(36).slice(2, 8), wait = { events: new Map(), kv: new Map() }, failed = { events: new Set(), kv: new Set() }, name = { events: r => r.i, kv: r => r.k };
  const journal = () => { try { const kv = [...wait.kv.values()].filter(r => !(r.v && (r.v.getFile || r.k === 'cloud')));      // neither a file handle, nor the key
      if (wait.events.size + kv.length) localStorage.setItem(mine, JSON.stringify({ at: Date.now(), ...(db ? {} : { blind: 1 }), events: Object.fromEntries(wait.events), kv: Object.fromEntries(kv.map(r => [r.k, r.v])), ages: Object.fromEntries(kv.map(r => [r.k, r.at])) })); else localStorage.removeItem(mine); return true; } catch (e) { return false; /* the database alone will do */ } };
  /* What earlier windows could not store, the oldest first, so that the newest stays. blind: it was written while the database could not be opened, and so without knowing what is in it. Such settings only add something, and replace nothing. */
  const leftovers = async () => {
    const found = []; try { for (const key of Object.keys(localStorage)) if (key.startsWith(JOURNAL) && key !== mine) { const text = localStorage.getItem(key); try { found.push([key, text, JSON.parse(text)]); } catch (e) { /* spoiled */ } } } catch (e) { /* nothing was waiting */ }
    const joined = (had, more) => Object.fromEntries(Object.entries(more || {}).map(([n, d]) => [n in had ? n + ' ' + Date.now().toString(36) : n, d]).concat(Object.entries(had)));
    for (const [key, text, x] of found.filter(f => f[2]).sort((a, b) => (a[2].at || 0) - (b[2].at || 0))) try {
      const fresh = S.absorb(Object.values(x.events || {})); let ok = !fresh.length || await write('events', fresh);
      for (const [k, v] of Object.entries(x.kv || {})) { const had = x.blind && S.kv[k], keep = had && /^(drafts|typed)$/.test(k); if ((x.ages || {})[k] < ages[k] || (had && !keep)) continue; ok = await S.setKv(k, v === null ? undefined : keep ? joined(had, v) : v, (x.ages || {})[k]) && ok; }   // with the time at which it was written, or something newer in the next parcel would seem to be older
      /* What could not be stored is in the parcel of this window now. The old one must go, or it would be opened again one day and replace something newer. But it stays if the window that it belongs to has written it anew in the meantime. */
      if ((ok || journal()) && localStorage.getItem(key) === text) localStorage.removeItem(key);
    } catch (e) { /* the next time */ }
  };
  /* Safari can lose its storage while the app sleeps in the background. The page then never gets a connection again (“Refresh the page to try again”), but an empty frame inside it gets one at once. */
  const connect = async () => {
    let born = false, d; const from = async idb => { const req = idb.open('polymath', 1); req.onupgradeneeded = () => { born = true; const n = req.result; if (!n.objectStoreNames.contains('events')) n.createObjectStore('events', { keyPath: 'i' }); if (!n.objectStoreNames.contains('kv')) n.createObjectStore('kv', { keyPath: 'k' }); }; return ask(req); };
    try { d = await from(indexedDB); } catch (e) { if (typeof document !== 'object' || !document.body || !/lost|refresh/i.test(e && e.message)) throw e; const f = document.createElement('iframe'); f.hidden = true; document.body.append(f); try { d = await from(f.contentWindow.indexedDB); } catch (x) { f.remove(); throw x; } }
    d.born = born; d.onversionchange = () => d.close(); return d;
  };
  /* A small mark outside the database says that there is a record here. Without it, a record that cannot be opened for once would look like none at all. */
  const HERE = 'polymath.here', mark = on => { S.marked = on; try { on ? localStorage.setItem(HERE, '1') : localStorage.removeItem(HERE); } catch (e) { /* then there is none */ } };
  /* It has happened that a browser neither stored nor refused. After a quarter of a minute, or longer when there is much to store, that counts as a failure, so that the person hears of it. */
  const patient = (p, n) => Promise.race([p, pause(15000 + (n || 0) * 3).then(() => { throw new Error('the storage does not answer'); })]);
  const put = (store, rows) => patient(new Promise((ok, no) => { const tx = db.transaction(store, 'readwrite'), os = tx.objectStore(store); for (const r of rows) os.put(r); tx.oncomplete = () => ok(true); tx.onabort = () => no(tx.error || new Error('the storage may be full')); }), rows.length);
  /* Writes entries or settings. What cannot be written now goes along with the next one. A browser that has closed the database in the background gets it opened again.
     once: the caller deals with a failure, and nothing is tried again. */
  const noRoom = e => /quota|full|space/i.test(e.name + ' ' + e.message);
  let dead = false;      // the record is being erased in another window: nothing may be written any more
  const write = async (store, rows, once) => {
    if (dead) return false;
    if (!once) rows.forEach(r => wait[store].set(name[store](r), r)); if (!db) { if (!once) journal(); return false; } if (!once) { rows = rows.concat([...failed[store]].filter(k => !rows.some(r => name[store](r) === k)).map(k => wait[store].get(k)).filter(Boolean)); journal(); }
    let why = null; try { await put(store, rows); } catch (e) { why = e; try {
      const old = db; db = await patient(connect()); old.close();
      /* The database is new, so the data of this browser has been cleared while the app was open. Everything is still in memory, and is stored once more. */
      if (db.born && S.size()) { await put('events', every().map(raw)); await put('kv', Object.entries(S.kv).filter(([, v]) => v !== undefined).map(([k, v]) => ({ k, at: ages[k], v }))); mark(true); }
      await put(store, rows); why = null; } catch (x) { why = x || e; } } if (!why && store === 'events' && !S.marked) mark(true); if (once) { S.tight = why ? noRoom(why) : S.tight; return !why; }
    if (why) { rows.forEach(r => failed[store].add(name[store](r))); console.warn(why); trouble(noRoom(why) ? 'What you did last could not be saved on this device, probably because its storage is full. Make some room, or save your record to a file before you close the app.' : 'What you did last could not be saved on this device. Save your record to a file, then close the app and open it again.', true); return false; }
    rows.forEach(r => { const k = name[store](r); if (wait[store].get(k) === r) { wait[store].delete(k); failed[store].delete(k); } }); journal(); if (S.rescue && !failed.events.size && !failed.kv.size) trouble(''); return true;
  };
  S.lasting = () => !!db;

  /* Opening the database fails now and then, and mostly only for a moment. So it is tried three times. If there was a record here, the app then says so (S.shut), and does not offer to begin a new one.
     It has also happened that a browser never answered. After ten seconds that counts as a failure, and an answer that still comes starts the app again. */
  /* One value that cannot be read (Chrome keeps large ones in files of their own, and such a file can get lost) must not lock up all the others. Then they are read in halves, and halves of halves, until only that value is left out. */
  const all = async (d, s) => {
    try { return await ask(d.transaction(s).objectStore(s).getAll()); } catch (e) {
      const out = [], lost = [], part = async keys => { if (!keys.length) return; try { out.push(...await ask(d.transaction(s).objectStore(s).getAll(IDBKeyRange.bound(keys[0], keys[keys.length - 1])))); } catch (x) { if (keys.length === 1) { lost.push(keys[0]); if (lost.length > 20) throw e; return; } const m = keys.length >> 1; await part(keys.slice(0, m)); await part(keys.slice(m)); } };
      await part(await ask(d.transaction(s).objectStore(s).getAllKeys())); console.warn('could not be read', s, lost); S.unread = (S.unread || []).concat(lost); return out;
    }
  };
  let there = false; const read = async () => { const d = await connect(); there = true; S.unread = null; return [d, ...await Promise.all([all(d, 'events'), all(d, 'kv')])]; };
  S.open = async () => {
    try { S.marked = !!localStorage.getItem(HERE); } catch (e) { S.marked = false; } let slow = false, limit = 1e4; try { limit = +sessionStorage.getItem('polymath.slow') || limit; } catch (e) { /* the usual time then */ } const late = ms => pause(ms).then(() => { if (there && ms < 12e4) return late(12e4); slow = true; throw new Error('no answer'); }) /* it did open: then a large record only needs time */; const tries = (async () => { for (let k = 0; ; k++) try { return await read(); } catch (e) { if (k === 2) throw e; await pause(300 + 600 * k); } })();
    try {
      const [d, ev, kv] = await Promise.race([tries, late(limit)]);
      db = d; for (const r of kv) { S.kv[r.k] = r.v; ages[r.k] = r.at || 0; } S.load(ev); await leftovers(); S.lost = S.marked && !S.size(); if (S.size()) mark(true);
      if (S.unread) trouble(S.unread.includes('packs') ? 'The lesson packs on this device can no longer be read. Everything else is here. Add the packs again in Settings.' : `This browser has lost ${S.unread.length === 1 ? 'one part' : S.unread.length + ' parts'} of what was stored here. Everything else is here. Restore your last backup in Settings, to be sure that nothing is missing.`, true);
    } catch (e) {
      db = null; S.load([]); if (slow) tries.then(() => { try { sessionStorage.setItem('polymath.slow', Math.min(12e4, limit * 3)); } catch (x) { /* the usual time then */ } location.reload(); }, () => { /* it did fail */ });   // the next time it waits longer, or a storage that is always slow would never be let in
      /* Whoever used an earlier version has no mark yet. Then the browser may still know that there is a database, although it does not open it. */
      if (!S.marked && e.name !== 'SecurityError' /* no storage is allowed at all */) try { S.marked = indexedDB.databases ? (await Promise.race([indexedDB.databases(), pause(2000).then(() => [])])).some(d => d.name === 'polymath') : !!navigator.serviceWorker.controller /* an older browser only shows that the app has been opened here before */; } catch (x) { /* it does not say */ }
      if (S.marked) { S.shut = true; return; } trouble('This browser is not letting the app save, so anything you do now will be lost when you close it. Private windows and blocked site data both cause this.');
    }
    /* Safari deletes what a page in a tab has stored after seven days of use without a visit to it, but not what an app on the Home Screen has stored (webkit.org/blog/10218). Every browser on an iPhone or iPad is built on it.
       fleeting: this is such a tab, on 'ios' or on a 'mac'. browser: false inside another app, which has no Home Screen to offer. */
    const ua = navigator.userAgent, ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), mac = /Macintosh/.test(ua) && /Version\/[\d.]+ .*Safari/.test(ua) && !/Chrome|Chromium/.test(ua);
    S.fleeting = (ios || mac) && /^https?:$/.test(location.protocol) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches ? (ios ? 'ios' : 'mac') : ''; S.browser = ios ? /Safari\//.test(ua) : true;
    /* A private window stores everything and forgets it when it is closed. Only Firefox can be told: there, this one thing is refused. */
    if (db && /Firefox\//.test(ua) && navigator.storage && navigator.storage.getDirectory) navigator.storage.getDirectory().catch(e => { if (e.name === 'SecurityError') trouble('This is a private window. What you do in it will be gone when you close it. Open Polymath in a normal window instead.'); });
    if (self !== top) trouble('This is only a preview, and what you do here stays behind in it. To use the app, download the file and open it in Chrome or Edge.');
    try { chan = new BroadcastChannel('polymath'); chan.onmessage = m => hear(m.data || {}); } catch (e) { /* one window only */ }
    if (!S.kv.device) S.setKv('device', Math.random().toString(36).slice(2, 7)); S.ready = true;
  };

  /* ---------- several windows of the app on one device stay in step ---------- */
  const post = m => { if (chan) try { chan.postMessage(m); } catch (e) { /* not everything can be sent */ } }; let soon = 0, came = 0;
  const later = n => { came += n; clearTimeout(soon); soon = setTimeout(() => { const n = came; came = 0; S.tell(n); }, 150); };
  const stored = async () => { for (let k = 0; k < 2; k++) try { return await ask(db.transaction('events').objectStore('events').getAll()); } catch (e) { try { db = await connect(); } catch (x) { return []; } } return []; };   // the browser may have closed the database of this window
  const hear = async m => {
    if ('stop' in m) { dead = !!m.stop; return; } if (m.gone) return location.reload(); if (m.kv) { S.kv[m.kv] = m.v == null ? undefined : m.v; ages[m.kv] = Math.max(m.at || 0, ages[m.kv] || 0); if (m.kv === 'packs') S.changed = true; return later(0); }
    const list = m.entry ? [m.entry] : m.many && db ? await stored() : [], n = S.absorb(list).length; if (n) later(n);
  };

  const entry = (k, data) => { if (data && ('i' in data || 't' in data || 'k' in data)) throw new Error('An event may not bring its own i, t or k: ' + k); const t = PM.now(); return Object.assign({ i: t.toString(36) + '-' + (S.kv.device || 'x') + '-' + (seq++).toString(36).padStart(4, '0') + Math.random().toString(36).slice(2, 5), t, k }, data, PM.edition ? { w: PM.edition } : null /* see news.js */); };
  S.log = (k, data) => {
    const e = entry(k, data); if (e.t >= latest() && !TURNS.test(k)) { S.events.push(e); S.ids.add(e.i); PM.apply(S.state, e); } else S.load(every().concat(e));   // clock moved back: replay in order
    if (S.trace) S.trace.push(e.i); post({ entry: e }); S.saving = write('events', [e]); return e;
  };
  /* Takes back one entry, or several at once, whatever they were. They stay in the record, so that all devices come to the same result. */
  S.undo = ids => { const list = [].concat(ids).map(id => entry('undo', { id })); S.load(every().concat(list)); list.forEach(e => post({ entry: e })); S.saving = write('events', list); return list[0]; };
  S.setKv = (k, v, at) => { S.kv[k] = v; const row = { k, at: ages[k] = at || Math.max(Date.now(), (ages[k] || 0) + 1), v: v === undefined ? null : v && v.getFile ? v : JSON.parse(JSON.stringify(v)) }; post({ kv: k, v: row.v, at: row.at }); return write('kv', [row]); };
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
  const wrong = () => { const now = PM.now(), future = latest() > now; return { ids: S.events.filter(e => !future || e.t > now).map(e => e.i), by: Math.round(now - latest()) - 1000 }; }, days = by => Math.round(Math.abs(by) / DAY);
  S.moving = () => { const { ids, by } = wrong(); return { n: ids.length, days: days(by), back: by < 0 }; };
  S.redate = () => S.log('clock', Object.assign(wrong(), { n: 1 + Math.max(0, ...S.events.filter(e => e.k === 'clock').map(e => e.n || 0)) }));
  /* The corrections that count now, the latest first. Each can be taken back with S.undo. */
  S.redated = () => S.events.filter(e => e.k === 'clock' && !S.off.has(e.i)).map(e => ({ i: e.i, t: 't0' in e ? e.t0 : e.t, n: e.ids.length, days: days(e.by), back: e.by < 0 })).reverse();

  /* ---------- backup and restore ---------- */
  const HALF = /^(skill|drill|assess)\./, half = () => Object.fromEntries(Object.keys(S.kv).filter(k => HALF.test(k) && PM.half && PM.half(k) && !S.kv[k].report).sort().map(k => [k, S.kv[k]]));
  S.half = half; S.whole = whole;
  /* A file that several devices share is never written without what it held before. held: that file as it was read. What a newer version has put there, and this one does not understand, is passed on: whole parts, packs that are not here, and what is half done in lessons that are not known here. */
  S.strange = held => { const { app, format, saved, events, packs, half: h, ...parts } = held && typeof held === 'object' ? held : {}, mine = S.kv.packs || {}, gone = S.kv.removed || {}; return { parts, packs: (Array.isArray(packs) ? packs : []).filter(p => p && !mine[p.id] && !(gone[p.id] >= (p.added || 0))), half: Object.fromEntries(Object.entries(h && typeof h === 'object' ? h : {}).filter(([k]) => !HALF.test(k) || !PM.knows(k))) }; };
  S.halves = held => { const all = Object.assign({}, S.strange(held).half, half()); return Object.fromEntries(Object.keys(all).sort().map(k => [k, all[k]])); };
  /* The entries as they were written, month by month: [['2026-12', [...]], ...] */
  S.months = () => { const m = new Map(); let from = 0, to = 0, list = null; for (const e of every()) { const r = raw(e); if (r.t < from || r.t >= to || !list) { const d = new Date(Math.min(r.t, 2e14)), y = d.getUTCFullYear(), k = d.toISOString().slice(0, 7); from = Date.UTC(y, d.getUTCMonth()); to = Date.UTC(y, d.getUTCMonth() + 1); if (!m.has(k)) m.set(k, []); list = m.get(k); } list.push(r); } return [...m].sort((a, b) => a[0] < b[0] ? -1 : 1); };
  S.backup = held => { const x = S.strange(held); return JSON.stringify(Object.assign({ app: 'polymath', format: 1, saved: new Date(PM.now()).toISOString(), events: every().map(raw), packs: Object.values(S.kv.packs || {}).concat(x.packs), half: S.halves(held) }, x.parts)); };
  /* What can still be read in a backup that is cut off or damaged: every entry begins in the same way, so the whole ones are easy to find. */
  const salvage = text => text.split(/(?=\{"i":")/).slice(1).map(x => { for (let b = x.indexOf('}'), n = 0; b > 0 && n < 200; b = x.indexOf('}', b + 1), n++) try { return JSON.parse(x.slice(0, b + 1)); } catch (e) { /* not the end of this entry yet */ } return null; }).filter(Boolean);
  /* A file of ours, even when only its first few letters are left, or nothing but zeros. */
  const HEAD = '{"app":"polymath",', ours = t => HEAD.startsWith(t.slice(0, HEAD.length)) || /^\s*\{\s*"app"\s*:\s*"polymath"\s*,/.test(t) || /^[\0\s]*$/.test(t);
  /* Of one test that is half done, the later state counts. Of two that were begun apart, the one with more answers, so that fewer of them have to be given again. */
  const ahead = (a, b) => a.begun === b.begun ? (a.saved || 0) > (b.saved || 0) : (a.i || 0) === (b.i || 0) ? a.begun > b.begun : (a.i || 0) > (b.i || 0), valid = (k, v) => { const was = S.kv[k]; S.kv[k] = v; const p = PM.half(k); S.kv[k] = was; return !!p; };
  /* text: the backup, or what was read from it already, or a list of the texts of several files, such as all the months from GitHub.
     auto: it comes from another device by itself. Then a pack that was removed here does not come back with it, and it counts even when this device has no room for it, unless `must` says that it has to be stored.
     ask: is called with what the file holds if it has nothing in common with the record that is here. It may be somebody else's. Nothing is taken in unless the answer is true.
     The result: how many entries were new, how many could be read, how many of those only a newer version understands, and how many were damaged; the packs that have come, and those of which a newer edition has come; and how much that was half done can go on here. */
  S.restore = async (text, auto, { must, ask: sure } = {}) => {
    let cut = false; const several = Array.isArray(text) && text.length > 1, one = t => {
      const foreign = several ? 'One of these files is not a Polymath backup, so nothing has been changed.' : 'That file is not a Polymath backup.'; let d = t; if (typeof t === 'string') try { d = JSON.parse(t); } catch (e) { if (!ours(t)) throw new Error(foreign); cut = true; d = { app: 'polymath', events: salvage(t) }; if (!d.events.length && !auto && !several) throw new Error('That backup is damaged, and nothing in it can be read.'); }
      if (!d || d.app !== 'polymath' || !Array.isArray(d.events)) throw new Error(foreign); if (d.format > 1) throw new Error('That backup was made by a newer version of the app. Update this copy first.'); return d;
    };
    let d = one(Array.isArray(text) ? text[0] : text); if (several) { const all = [d, ...text.slice(1).map(one)], parts = {}; for (const x of all) for (const [k, v] of Object.entries(x.half && typeof x.half === 'object' ? x.half : {})) if (v && (!parts[k] || ahead(v, parts[k]))) parts[k] = v; d = { app: 'polymath', saved: all.map(x => x.saved).filter(str).sort().pop(), events: all.flatMap(x => x.events), packs: all.flatMap(x => Array.isArray(x.packs) ? x.packs : []), half: parts }; }
    const good = d.events.filter(whole), [use, odd] = sift(good), fresh = use.concat(odd), alone = S.uncopied();
    if (sure && fresh.length && S.size() && !good.some(e => S.ids.has(e.i) || S.other.has(e.i))) { const t = good.map(e => e.t); if (!await sure({ n: fresh.length, from: t.reduce((a, b) => Math.min(a, b)), to: t.reduce((a, b) => Math.max(a, b)) })) return null; }
    if (fresh.length) { const kept = !db || await write('events', fresh, true); if (!kept && (must || !auto)) throw Object.assign(new Error(S.tight ? 'This device has no room for that record, so nothing has been changed.' : 'This browser did not store that record, so nothing has been changed. Close the app, open it again, and try once more.'), { full: true }); S.absorb(fresh); if (kept) post({ many: 1 }); else fresh.forEach(e => loose.set(e.i, e)); }
    /* What came out of a file, or from GitHub, has a copy already. So only what was here before still needs one. Nobody has said yet where a file that was picked by hand is kept (came). */
    if (fresh.length && (!auto || S.kv.backup)) { const day = Math.min(PM.dayNumber(PM.now()), PM.dayNumber(Date.parse(d.saved)) || 1e9); await S.setKv('backup', Object.assign({ day, first: day, file: 1, came: 1 }, S.kv.backup, { n: S.size() - alone - loose.size })); }
    const newer = [], packs = []; let begun = 0, left = PM.installPack && Array.isArray(d.packs) ? d.packs.filter(p => {
      if (!p) return false; const mine = (S.kv.packs || {})[p.id], gone = (S.kv.removed || {})[p.id] || 0, age = p.added || 0; return !(mine ? age <= (mine.added || 0) : auto && gone && gone >= age);
    }) : [], n = -1;
    /* One pack may need a topic that another one brings. So those that do not fit get another chance, as long as something goes in. What does not fit at all is left out, and the result names it. */
    while (left.length && left.length !== n) { n = left.length; const again = []; for (const p of left) try { if (!await PM.installPack(p, true)) packs.push(p.name); else { newer.push(p.name); if (db && !failed.kv.has('packs')) S.changed = true; } } catch (e) { again.push(p); } left = again; }
    /* tests and math lessons that were left half done on the other device go on here */
    for (const [k, v] of Object.entries(d.half && typeof d.half === 'object' ? d.half : {})) if (HALF.test(k) && v && !v.report && v.kind === k.split('.')[0] && PM.half) {   // a result that waits to be looked at stays on the device where the test was finished
      const own = PM.half(k); if (valid(k, v) && (!own || ahead(v, own))) { await S.setKv(k, v); begun++; } }
    return { added: use.length, read: good.length, later: good.filter(e => S.other.has(e.i)).length, spoiled: d.events.length - good.length, cut, newer, packs, begun, ...(left.length ? { unfit: left.map(p => String(p.name || p.id)) } : {}) };
  };
  /* What has come in from elsewhere and could not be stored here for want of room. True when all of it is stored. */
  const loose = new Map(); S.settle = async () => { if (loose.size && await write('events', [...loose.values()], true)) loose.clear(); return !loose.size; };
  /* ---------- how many copies there are ----------
     The app cannot see where a file went, so it only remembers when the last copy was made and how many entries there were. more: what the person has said about it. */
  S.copied = more => { const day = PM.dayNumber(PM.now()); return S.setKv('backup', Object.assign({ first: day }, S.kv.backup, { n: S.size(), day }, more)); };
  /* how many entries have no copy yet: answers, and everything else that was done or written */
  S.uncopied = () => Math.max(0, S.size() - (S.kv.backup || { n: 0 }).n);
  /* ---------- a backup file that keeps itself up to date ----------
     Chrome and Edge on a computer can write to one file you choose, for instance in a folder that a cloud service copies for you.
     The file is always read and merged before it is written, so two computers can share it.
     A file that has been cut off is written anew, unless this device has never been in step with it. Then it may be the only copy there is, still on its way from the cloud, so nothing is written until the person chooses it again. */
  const F = S.file = { can: typeof window === 'object' && typeof window.showSaveFilePicker === 'function', state: 'off', why: '', name: '' }; let busy = null, refused = false, seen = '', wrote = '', held = null; const partial = n => `Your backup file is cut off, or still on its way from the cloud folder. ${n === 1 ? 'The one entry that could be read is here now' : n ? `The ${n} entries that could be read are here now` : 'Nothing in it can be read yet'}, and nothing has been written to it. If you still see this tomorrow, choose the file again, and the app will write it anew from what is here.`;
  F.use = async handle => { await busy; seen = ''; held = null; if (S.kv.link && S.kv.link.ok) await S.setKv('link', undefined); await S.setKv('file', handle); return F.sync(2); };
  F.forget = () => { F.state = 'off'; F.why = ''; S.setKv('link', undefined); return S.setKv('file', undefined); };
  /* may: 0 never asks for permission, 1 asks unless that was refused since the app was opened, 2 asks because the person pressed the button for it. Gives the number of new entries. */
  F.sync = may => busy || (busy = (async () => {
    const h = S.kv.file, was = F.state; if (!h || !h.getFile) return 0; F.name = h.name; let n = 0;
    try {
      let p = await h.queryPermission({ mode: 'readwrite' }); if (p !== 'granted' && (may === 2 || (may === 1 && !refused))) { p = await h.requestPermission({ mode: 'readwrite' }); refused = p !== 'granted'; }
      if (p !== 'granted') { F.state = 'ask'; F.why = `The browser needs your permission again before it can write to ${F.name}.`; } else {
        const mark = f => f.lastModified + '/' + f.size, rest = x => x.slice(x.indexOf('"events"')), f = await h.getFile(), m = mark(f), same = m === seen, link = S.kv.link || {}; if (link.mark === m && may !== 2) throw new Error(partial(link.read));
        const old = same || !f.size ? '' : (await f.text()).trim(); if (old) { const r = await S.restore(old, true); n = r.added; if (r.cut && !link.ok && link.mark !== m) { S.setKv('link', { mark: m, read: r.read }); throw new Error(partial(r.read)); } }
        if (old) try { held = JSON.parse(old); delete held.events; } catch (e) { held = null; /* cut off */ }
        const now = S.backup(held); if (rest(now) !== (same ? wrote : old && rest(old))) { const w = await h.createWritable(); try { await w.write(now); await w.close(); } catch (e) { if (w.abort) w.abort().catch(() => { /* gone already */ }); throw e; } }   // an unchanged file is left alone, or a cloud folder would copy it every time
        /* The file holds what came in from it just now, but this computer may not. Then it is not called safe. */
        if (!await S.settle()) throw new Error(S.tight ? 'This computer has no room for what is in your backup file. Nothing is missing in the file. Make some room, and choose it again.' : 'This browser did not store what is in your backup file. Nothing is missing in the file. Close the app and open it again.');
        seen = mark(await h.getFile()); wrote = rest(now); F.state = 'on'; F.why = ''; if (!link.ok) S.setKv('link', { ok: 1 }); S.copied({ file: null });
      }
    } catch (e) { F.state = 'lost'; F.why = e.name === 'NotFoundError' ? 'The backup file has been moved or deleted.' : e.name === 'QuotaExceededError' ? 'There is no room left in the folder of the backup file.' : e.name && e.name !== 'Error' ? 'The backup file cannot be written right now. Perhaps another program is using it. The app tries again after the next session.' : e.message; }
    if (n || F.state !== was) S.tell(n); return n;
  })().finally(() => { busy = null; }));

  /* First the database, and only when that is empty everything else. If it cannot be done, this throws, and nothing has changed. Another window must not write anything back in the meantime. */
  S.erase = async () => {
    const clear = () => patient(new Promise((ok, no) => { const tx = db.transaction(['events', 'kv'], 'readwrite'); tx.oncomplete = ok; tx.onabort = () => no(tx.error || new Error('The browser did not allow it.')); tx.objectStore('events').clear(); tx.objectStore('kv').clear(); }));
    post({ stop: 1 }); await pause(300); try { if (!db) db = await connect(); try { await clear(); } catch (e) { db = await connect(); await clear(); } } catch (e) { post({ stop: 0 }); throw e; }
    F.state = 'off'; F.why = ''; S.load([]); mark(false); loose.clear(); for (const s of ['events', 'kv']) { wait[s].clear(); failed[s].clear(); } try { for (const k of Object.keys(localStorage)) if (k.startsWith(JOURNAL)) localStorage.removeItem(k); } catch (e) { /* there is none */ }
    S.kv = { device: S.kv.device }; await S.setKv('device', S.kv.device); post({ gone: 1 });
  };
})();
