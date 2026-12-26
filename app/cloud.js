/* One record on all your devices. It is off until you connect a device in Settings.
   The record then also lies in a private repository of your own on GitHub: one file for each month, and one for lesson packs and what is half done. Each of them is an ordinary backup.
   What the other devices have written is read and merged before anything is written. Entries are only ever added, so whatever happens there, nothing is lost here.
   And nothing is lost there: a file is replaced only after everything in it is known to be here, and a month counts as read only when its entries have really been stored. */
(function () {
  const S = PM.store, C = S.cloud = { name: 'polymath-record', state: 'off', why: '' }, API = 'https://api.github.com', MONTH = /^\d{4}-\d\d\.json$/, REST = 'packs-and-half-done.json', OURS = f => MONTH.test(f) || f === REST; let busy = null, last = 0, sent = -1, full = false;
  /* Where this copy of the app comes from, if it was opened from the web: its address, and the project that it is served from. */
  PM.origin = () => { if (typeof location !== 'object' || !/^https?:$/.test(location.protocol)) return null; const at = location.origin + location.pathname.replace(/[^/]*$/, ''), m = at.match(/^https:\/\/([\w-]+)\.github\.io\/([\w.-]+)\/$/); return { at, project: m ? `https://github.com/${m[1]}/${m[2]}` : '' }; };
  const TITLE = '# The record of a Polymath map', README = () => {
    const o = PM.origin(); return `${TITLE}\n\nThe Polymath app keeps these files, so that all devices show the same map. Every file is a backup: “Restore a backup” in the app reads it. In them, every line is one thing that was learned or answered, with its time in milliseconds since 1970.\n\nPlease change nothing here by hand.\n` +
      (o ? `\n## The app\n\nThe app is at ${o.at}\n${o.project ? `\nIts project is at ${o.project}. There, “Code” and then “Download ZIP” give you the whole app, about 1 MB. Keep that file on a computer, together with a backup, and renew it about once a year.\n` : ''}\nIf the address is gone one day, unpack the file and open index.html on a computer. That copy reads these files too: open Settings, choose “Restore a backup,” and pick them all at once.\n` : '');
  };
  /* What this device is. It goes into the names of keys and of backups, so that they can be told apart later. */
  const machine = C.machine = () => { const ua = typeof navigator === 'object' && navigator.userAgent || '', touch = typeof navigator === 'object' && navigator.maxTouchPoints > 1; return /iPhone|iPod/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && touch) ? 'iPad' : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Android phone' : 'Android tablet') : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows computer' : /CrOS/.test(ua) ? 'Chromebook' : 'computer'; };
  /* GitHub allows 40 characters for the name of a key, and no two keys of one name. */
  const moment = () => { const d = new Date(PM.now()), two = n => String(n).padStart(2, '0'); return `${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`; };
  C.links = {
    place: `https://github.com/new?name=${C.name}&visibility=private&description=${encodeURIComponent('The record of my Polymath map')}`, keys: 'https://github.com/settings/personal-access-tokens',
    get key() { return `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent(`Polymath, ${machine()}, ${moment()}`)}&description=${encodeURIComponent('Lets the Polymath app keep its record in one private repository')}&expires_in=none&contents=write`; }
  };

  /* GitHub names every file after its content: the SHA-1 of “blob <length>\0” and the bytes. So it can be seen here whether a text is really the one that was listed, or an older one, or cut off. */
  const fits = async (b, sha) => { if (typeof crypto !== 'object' || !crypto.subtle) return true; const h = new TextEncoder().encode(`blob ${b.byteLength}\0`), all = new Uint8Array(h.length + b.byteLength); all.set(h); all.set(new Uint8Array(b), h.length); return [...new Uint8Array(await crypto.subtle.digest('SHA-1', all))].map(x => x.toString(16).padStart(2, '0')).join('') === sha; };
  const call = async (key, path, { method = 'GET', raw, body } = {}) => {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 45000); let r, said = {};
    try {
      r = await fetch(API + path, { method, cache: 'no-store', referrerPolicy: 'no-referrer', signal: stop.signal, headers: Object.assign({ authorization: 'Bearer ' + key, accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }, body ? { 'content-type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
      if (r.ok && !raw) return await r.json(); if (r.ok) { const b = await r.arrayBuffer(); if (await fits(b, raw)) return new TextDecoder().decode(b); r = null; } else said = await r.json().catch(() => ({}));
    } catch (e) { throw Object.assign(new Error('no answer'), { status: 0 }); } finally { clearTimeout(t); }
    if (!r) throw Object.assign(new Error('an older text'), { status: 409 });
    /* rest: GitHub asks for a pause, which has nothing to do with the key. It does not always say for how long. */
    const wait = +r.headers.get('retry-after') || 0, rest = r.status === 429 || wait > 0 || r.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(said.message); throw Object.assign(new Error(said.message || 'error ' + r.status), { status: r.status, later: r.status >= 500 || rest, rest, wait: wait || 60 });
  };
  const base64 = text => { const b = new TextEncoder().encode(text); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); };
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + s.length; }, /* An update may understand a pack that the version before it had to leave, so each version looks once more. */ none = () => hash(JSON.stringify([PM.made(), [], {}]));
  /* One entry on each line. A file then grows line by line, and stays readable. */
  const file = list => `{"app":"polymath","format":1,"events":[\n${list.map(e => JSON.stringify(e)).join(',\n')}\n]}\n`;
  C.pause = ms => new Promise(r => setTimeout(r, ms));

  /* Which version of a file has been read or written, and how many entries were in it: [version, number]. c.seen is kept for the next time. `held` is only for as long as the app is open, and says that all the entries of that version are here now. */
  let held = {}, asked = false;
  /* One round. tell: says how far it is, while a device is being connected (first). */
  const round = async (c, first, tell, came) => {
    const at = `/repos/${c.repo}/contents/`, there = {}; let far = null, all = [], total = 0;
    if (!first && !asked) { if ((await call(c.key, '/repos/' + c.repo)).private === false) throw Object.assign(new Error(), { plain: `${c.repo} is public now, so anyone can read your record there. Make it private on GitHub again. Until then nothing more is written to it.` }); asked = true; }
    try { all = await call(c.key, at); } catch (e) { if (e.status !== 404 || !await call(c.key, '/repos/' + c.repo)) throw e; /* it is there, and empty */ } for (const f of all) if (f.type === 'file') there[f.name] = f.sha;
    if (first && !Object.keys(there).some(OURS) && all.some(f => !/^(README|LICENSE|\.git)/i.test(f.name))) throw Object.assign(new Error(), { plain: `${c.repo} holds other things already. Use a repository of its own for your record.` });
    const patient = async f => { for (let k = 0; ; k++) try { return await f(); } catch (e) { if (!first || !e.rest || k > 4) throw e; tell('GitHub asks for a pause. This takes a few minutes, and goes on by itself.'); await C.pause(e.wait * 1000); } };
    const get = f => patient(() => call(c.key, at + f, { raw: there[f] })), put = async (f, text, note) => { const r = await patient(() => call(c.key, at + f, { method: 'PUT', body: Object.assign({ message: note, content: base64(text) }, there[f] ? { sha: there[f] } : {}) })); return there[f] = r.content.sha; };
    /* gone there, or lost here: a device that could not store the entries of a month, or has lost them since, fetches them again */
    const own = Object.fromEntries(S.months().map(([m, list]) => [m + '.json', list.length])); for (const f in c.seen) if (!there[f] || (MONTH.test(f) && c.seen[f][1] > (own[f] || 0))) delete c.seen[f];
    const known = f => [held[f], c.seen[f]].find(x => x && x[0] === there[f]);
    /* what the other devices have written */
    const take = async names => {
      const text = {}, many = { app: 'polymath', format: 1, events: [] }, counts = {}, odd = {}, broken = [], todo = names.slice(), lane = async () => { for (let f; (f = todo.shift());) text[f] = await get(f); }; await Promise.all([1, 2, 3, 4, 5, 6].map(lane));
      for (const f of names) {
        let d = null; try { d = JSON.parse(text[f]); } catch (e) { /* damaged */ } const good = !!d && d.app === 'polymath' && Array.isArray(d.events);
        if (f === REST) far = good ? d : {}; if (good && MONTH.test(f)) { odd[f] = d.events.filter(e => !S.whole(e)); /* nobody can use these, but they were there, so they stay there */ for (const e of d.events) many.events.push(e); many.format = Math.max(many.format, d.format || 1); counts[f] = new Set(d.events.filter(S.whole).map(e => e.i)).size; } else { broken.push(f); counts[f] = -1; }
      }
      const newer = () => Object.assign(new Error(), { plain: 'Another device has a newer version of Polymath. Close the app here and open it again, so that it is updated, too.' }); if (many.format > 1) throw newer(); if (many.events.length) came((await S.restore(many, true, { must: first })).added); for (const f of broken) try { came((await S.restore(text[f], true, { must: first })).added); } catch (e) { throw e.full ? e : /newer version/.test(e.message) ? newer() : Object.assign(new Error(), { plain: `The file ${f} on GitHub was not written by this app, so nothing is sent or fetched. Open the file in ${c.repo} there and choose “History” to give it its earlier text again, or delete it.` }); } for (const f in counts) held[f] = [there[f], counts[f], odd[f] || []];
    };
    const news = Object.keys(there).filter(f => OURS(f) && !known(f)).sort(); if (news.length) await take(news);
    /* what they do not have yet */
    for (let again = true; again;) {
      again = false; const lists = S.months().map(([m, list]) => [m, list, m + '.json']), todo = lists.filter(([, list, f]) => (known(f) || [])[1] !== list.length); total = lists.reduce((a, x) => a + x[1].length, 0);
      const behind = todo.map(x => x[2]).filter(f => there[f] && !(held[f] && held[f][0] === there[f])); if (behind.length) { await take(behind); again = true; continue; }   // what is there now has not been looked at since the app was opened
      for (const [i, [m, list, f]] of todo.entries()) { if (todo.length > 12) tell(`File ${i + 1} of ${todo.length}`); const odd = (held[f] || [])[2] || []; held[f] = [await put(f, file(list.concat(odd)), `${m}: ${list.length} entries`), list.length, odd]; if (todo.length > 30) await C.pause(1000); /* GitHub accepts about eighty a minute */ }
    }
    full = !await S.settle(); if (!full) for (const f in held) if (MONTH.test(f)) c.seen[f] = held[f].slice(0, 2);
    const age = p => p.added || 0, packs = () => Object.values(S.kv.packs || {}), mark = () => hash(JSON.stringify([PM.made(), packs().map(p => p.id + (age(p) ? '@' + age(p) : '')).sort(), S.half()]));
    if (far || (c.seen[REST] ? c.seen[REST][1] : none()) !== mark()) {
      if (!far && there[REST]) { far = JSON.parse(await get(REST)); await S.restore({ app: 'polymath', events: [], packs: far.packs }, true); } const every = Object.fromEntries(packs().map(p => [p.id, p])); for (const p of far && Array.isArray(far.packs) ? far.packs : []) if (p && !(every[p.id] && age(every[p.id]) > age(p))) every[p.id] = p;   // of two editions the newer one counts. A pack that was removed on this device stays there for the others
      const now = { app: 'polymath', format: 1, events: [], packs: Object.keys(every).sort().map(k => every[k]), half: S.halves(far), ...S.strange(far).parts }, some = now.packs.length || Object.keys(now.half).length; if (far ? JSON.stringify(far) !== JSON.stringify(now) : some) await put(REST, JSON.stringify(now), 'Lesson packs, and what is half done'); if (there[REST]) c.seen[REST] = [there[REST], mark()];
    }
    /* the note beside the record. An older one of ours is brought up to date, and one that somebody else has written is left alone. */
    const note = README(); if (!there['README.md']) await put('README.md', note, 'What this is'); else if (c.note !== hash(note) && PM.origin()) { const old = await get('README.md'); if (old.startsWith(TITLE) && old !== note) await put('README.md', note, 'What this is'); } c.note = hash(note);
    sent = total;   // what was done during this round has no copy yet
  };
  /* Two devices may write at the same moment. GitHub then refuses the second one, which starts again from what the first has written. */
  const clash = e => e.status === 409 || e.status === 422;
  const rounds = async (c, first, tell, came) => { for (let k = 0; ; k++) try { return await round(c, first, tell || (() => { }), came); } catch (e) { if (!clash(e) || k > 3) throw e; await C.pause(500 * 2 ** k); /* the list may be a few seconds old */ } };
  const locked = repo => `${repo} is archived on GitHub, so nothing can be written to it. Open it there, choose “Settings,” and at the end of that page press “Unarchive this repository.”`;
  const say = (e, repo) => e.plain ? e.plain : e.full ? (S.tight ? 'This device has no room for your record. It is all still on GitHub. Make some room, then connect again.' : 'This browser did not store your record. It is all still on GitHub. Close the app, open it again, and connect once more.') : e.rest ? 'GitHub asks for a pause. Nothing is wrong, and in a few minutes it goes on.' : e.status === 0 || e.later ? (typeof navigator === 'object' && navigator.onLine === false ? 'There is no connection right now.' : 'GitHub cannot be reached right now.') : clash(e) ? 'GitHub is busy with another change at the moment.' : /archived/i.test(e.message) ? locked(repo) : e.status === 401 ? 'GitHub no longer accepts the key of this device. It may have been deleted, or it has expired. A new one takes two minutes.' : e.status === 403 || e.status === 404 ? `The key does not open ${repo}, or may not write to it.` : e.message;

  /* key: made on GitHub by the person, for this one repository. where: only if the repository has another name, or belongs to somebody else. tell: is told how far it is. */
  C.connect = async (key, where, tell) => {
    key = String(key).trim(); where = String(where || '').trim().replace(/^https:\/\/github\.com\/|\/$/g, ''); const no = m => { throw new Error(m); }, words = (e, repo) => e.rest ? 'GitHub asks for a pause. Nothing is wrong. Wait a quarter of an hour, and press “Connect” again.' : say(e, repo), name = where || C.name; let repo = where.includes('/') ? where : '', r = null; if (S.ready && !S.lasting()) no('This browser is not letting the app save anything, so this device cannot be connected.'); if (!/^[!-~]{20,}$/.test(key)) no('That does not look like a key. Copy it on GitHub once more. It begins with “github_pat_.”'); if (/github_pat_|\bgh[a-z]_/i.test(where) || where.length > 141) no('You have put the key where the name of the repository belongs. Take it out there, and put it into the field for the key.'); await busy;
    if (!repo) try { repo = `${(await call(key, '/user')).login}/${name}`; } catch (e) {
      if (e.later || (e.status !== 403 && e.status !== 404)) no(e.status === 401 ? 'GitHub does not know this key. Copy it once more, as a whole.' : words(e)); /* it may not say whose it is, but perhaps what it opens */
      const all = await call(key, '/user/repos?per_page=100').catch(() => []); r = all.find(x => x.name.toLowerCase() === name.toLowerCase()); if (!r) no(`GitHub does not say whose key this is. Open “My repository has another name” and type the whole name, with your own GitHub name first, like this: your-name/${name}`); repo = r.full_name;
    }
    try { r = await call(key, '/repos/' + repo); } catch (e) { no(!e.later && (e.status === 404 || e.status === 403) ? `The key does not open ${repo}. Is that the name of your repository? And did you choose it for the key, under “Repository access”?` : words(e, repo)); }
    if (!r.private) no(`${r.full_name} is public, so anyone could read your record there. Make it private on GitHub first.`); if (r.archived) no(locked(r.full_name)); asked = true; const c = { repo: r.full_name, key, seen: {} }; held = {};
    try { let n = 0; await rounds(c, true, tell, x => { n += x; }); await done(c); return n; } catch (e) { return no(!e.later && (e.status === 403 || e.status === 404) ? `The key may read ${c.repo}, but not write to it. On GitHub, give the key “Contents: Read and write.”` : words(e, c.repo)); }
  };
  const done = async c => { C.state = 'on'; C.why = ''; c.at = PM.now(); last = Date.now(); delete c.bad; S.copied({ n: sent, file: null }); await S.setKv('cloud', c); };
  /* What was wrong when the app was closed is probably still wrong. So it is said at once, and Today does not move a second later. */
  C.wake = () => { const c = S.kv.cloud; if (c && c.bad) [C.state, C.why] = c.bad; };
  C.forget = async () => { await busy; held = {}; C.state = 'off'; C.why = ''; await S.setKv('cloud', undefined); };
  C.ready = () => busy || Promise.resolve(0); C.behind = () => !!S.kv.cloud && S.size() !== sent;
  /* How many days GitHub has been silent, if that has gone on for a week and there are entries that exist only here. Otherwise 0. */
  C.silent = () => { const c = S.kv.cloud, days = c && c.at ? Math.floor((PM.now() - c.at) / 864e5) : 0; return c && C.state === 'wait' && days >= 7 && S.uncopied() > 0 ? days : 0; };
  /* Gives the number of entries that came in. Unless it is called for, it does not ask again within a minute when nothing has been done here. */
  C.sync = force => busy || (busy = (async () => {
    const c = S.kv.cloud; if (!c || !c.key) { C.state = 'off'; return 0; } if (!force && C.state === 'on' && !C.behind() && Date.now() - last < 6e4) return 0; const was = C.state + C.why, open = S.uncopied(), mine = () => S.kv.cloud && S.kv.cloud.key === c.key; let n = 0; if (c.at > PM.now()) c.at = PM.now();   // the clock was ahead, and has been put right
    try { await rounds(c, false, null, x => { n += x; }); if (mine()) { if (!full) await done(c); else { C.state = 'full'; C.why = S.tight ? 'This device has no room for what your other devices have written. It is all on GitHub. Make some room here, then bring this device up to date.' : 'This browser did not store what your other devices have written. It is all on GitHub. Close the app, open it again, and bring this device up to date.'; c.bad = [C.state, C.why]; S.setKv('cloud', c); } } } catch (e) { if (mine()) { C.state = e.status === 0 || e.later || clash(e) ? 'wait' : 'lost'; C.why = say(e, c.repo); if (C.state === 'lost') c.bad = [C.state, C.why]; S.setKv('cloud', c); } }
    if (n || open !== S.uncopied() || was !== C.state + C.why || S.changed) S.tell(n); return n;
  })().finally(() => { busy = null; }));
})();
