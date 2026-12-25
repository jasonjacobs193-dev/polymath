/* One record on all your devices. It is off until you connect a device in Settings.
   The record then also lies in a private repository of your own on GitHub: one file for each month, and one for lesson packs and what is half done. Each of them is an ordinary backup.
   What the other devices have written is read and merged before anything is written. Entries are only ever added, so whatever happens there, nothing is lost here. */
(function () {
  const S = PM.store, C = S.cloud = { name: 'polymath-record', state: 'off', why: '' }, API = 'https://api.github.com', MONTH = /^\d{4}-\d\d\.json$/, REST = 'packs-and-half-done.json', OURS = f => MONTH.test(f) || f === REST; let busy = null, last = 0, sent = -1;
  const README = `# The record of a Polymath map\n\nThe Polymath app keeps these files, so that all devices show the same map. Every file is a backup: “Restore a backup” in the app reads it. In them, every line is one thing that was learned or answered, with its time in milliseconds since 1970.\n\nPlease change nothing here by hand.\n`;
  C.links = { place: `https://github.com/new?name=${C.name}&visibility=private&description=${encodeURIComponent('The record of my Polymath map')}`, key: `https://github.com/settings/personal-access-tokens/new?name=Polymath&description=${encodeURIComponent('Lets the Polymath app keep its record in one private repository')}&expires_in=none&contents=write` };

  const call = async (key, path, { method = 'GET', raw, body } = {}) => {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 45000); let r, said = {};
    try {
      r = await fetch(API + path, { method, cache: 'no-store', referrerPolicy: 'no-referrer', signal: stop.signal, headers: Object.assign({ authorization: 'Bearer ' + key, accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }, body ? { 'content-type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
      if (r.ok) return await (raw ? r.text() : r.json()); said = await r.json().catch(() => ({}));
    } catch (e) { throw Object.assign(new Error('no answer'), { status: 0 }); } finally { clearTimeout(t); }
    throw Object.assign(new Error(said.message || 'error ' + r.status), { status: r.status, later: r.status >= 500 || r.status === 429 || !!r.headers.get('retry-after') || r.headers.get('x-ratelimit-remaining') === '0' });
  };
  const base64 = text => { const b = new TextEncoder().encode(text); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); };
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + s.length; }, NONE = hash('[[],{}]');
  /* One entry on each line. A file then grows line by line, and stays readable. */
  const file = list => `{"app":"polymath","format":1,"events":[\n${list.map(e => JSON.stringify(e)).join(',\n')}\n]}\n`;

  /* One round. c.seen remembers for every file which version was read or written last, and how many entries were in it. */
  const round = async (c, first) => {
    const at = `/repos/${c.repo}/contents/`, there = {}; let n = 0, far = null, all = [], total = 0;
    try { all = await call(c.key, at); } catch (e) { if (e.status !== 404 || !await call(c.key, '/repos/' + c.repo)) throw e; /* it is there, and empty */ } for (const f of all) if (f.type === 'file') there[f.name] = f.sha;
    if (first && !Object.keys(there).some(OURS) && all.some(f => !/^(README|LICENSE|\.git)/i.test(f.name))) throw Object.assign(new Error(), { plain: `${c.repo} holds other things already. Use a repository of its own for your record.` });
    const put = async (f, text, note) => { const r = await call(c.key, at + f, { method: 'PUT', body: Object.assign({ message: note, content: base64(text) }, there[f] ? { sha: there[f] } : {}) }); return there[f] = r.content.sha; };
    for (const f in c.seen) if (!there[f]) delete c.seen[f]; if (!there['README.md']) await put('README.md', README, 'What this is');
    /* what the other devices have written */
    const news = Object.keys(there).filter(f => OURS(f) && (!c.seen[f] || c.seen[f][0] !== there[f])).sort(), text = {}, many = { app: 'polymath', format: 1, events: [] }, todo = news.slice(), lane = async () => { for (let f; (f = todo.shift());) text[f] = await call(c.key, at + f, { raw: true }); }; await Promise.all([1, 2, 3, 4, 5, 6].map(lane));
    for (const f of news) {
      let d = null; try { d = JSON.parse(text[f]); } catch (e) { /* damaged */ } const whole = !!d && d.app === 'polymath' && Array.isArray(d.events);
      if (whole && MONTH.test(f)) { for (const e of d.events) many.events.push(e); many.format = Math.max(many.format, d.format || 1); c.seen[f] = [there[f], new Set(d.events.filter(S.sound).map(e => e.i)).size]; } else { n += (await S.restore(text[f], true)).added; c.seen[f] = [there[f], -1]; if (f === REST) far = whole ? d : {}; }
    }
    if (many.events.length) n += (await S.restore(JSON.stringify(many), true)).added;
    /* what they do not have yet */
    for (const [m, list] of S.months()) { const f = m + '.json', known = c.seen[f] ? c.seen[f][1] : 0; total += list.length; if (known !== list.length) c.seen[f] = [await put(f, file(list), `${m}: ${list.length} entries`), list.length]; }
    const packs = () => Object.values(S.kv.packs || {}), mark = () => hash(JSON.stringify([packs().map(p => p.id).sort(), S.half()]));
    if (far || (c.seen[REST] ? c.seen[REST][1] : NONE) !== mark()) {
      if (!far && there[REST]) far = JSON.parse(await call(c.key, at + REST, { raw: true })); const every = Object.fromEntries(packs().concat(far && Array.isArray(far.packs) ? far.packs : []).map(p => [p.id, p]));   // a pack that was removed on this device stays there for the others
      const now = { app: 'polymath', format: 1, events: [], packs: Object.keys(every).sort().map(k => every[k]), half: S.half() }, some = now.packs.length || Object.keys(now.half).length; if (far ? JSON.stringify(far) !== JSON.stringify(now) : some) await put(REST, JSON.stringify(now), 'Lesson packs, and what is half done'); if (there[REST]) c.seen[REST] = [there[REST], mark()];
    }
    sent = total; return n;
  };
  /* Two devices may write at the same moment. GitHub then refuses the second one, which starts again from what the first has written. */
  const rounds = async (c, first) => { let n = 0; for (let k = 0; ; k++) try { return n + await round(c, first); } catch (e) { if ((e.status !== 409 && e.status !== 422) || k > 3) throw e; } };
  const say = (e, repo) => e.plain ? e.plain : e.status === 0 || e.later ? (typeof navigator === 'object' && navigator.onLine === false ? 'There is no connection right now.' : 'GitHub cannot be reached right now.') : e.status === 401 ? 'GitHub does not accept the key. It may have been deleted, or it has expired.' : e.status === 403 || e.status === 404 ? `The key does not open ${repo}, or may not write to it.` : e.message;

  /* key: made on GitHub by the person, for this one repository. where: only if the repository has another name, or belongs to somebody else. */
  C.connect = async (key, where) => {
    key = String(key).trim(); where = String(where || '').trim().replace(/^https:\/\/github\.com\/|\/$/g, ''); const no = m => { throw new Error(m); }, name = where || C.name; let repo = where.includes('/') ? where : '', r = null; if (!/^[!-~]{20,}$/.test(key)) no('That does not look like a key. Copy it on GitHub once more. It begins with “github_pat_.”'); await busy;
    if (!repo) try { repo = `${(await call(key, '/user')).login}/${name}`; } catch (e) {
      if (e.later || (e.status !== 403 && e.status !== 404)) no(e.status === 401 ? 'GitHub does not know this key. Copy it once more, as a whole.' : say(e)); /* it may not say whose it is, but perhaps what it opens */
      const all = await call(key, '/user/repos?per_page=100').catch(() => []); r = all.find(x => x.name.toLowerCase() === name.toLowerCase()); if (!r) no(`GitHub does not say whose key this is. Open “My repository has another name” and type the whole name, with your own GitHub name first, like this: your-name/${name}`); repo = r.full_name;
    }
    try { r = await call(key, '/repos/' + repo); } catch (e) { no(e.status === 404 || e.status === 403 ? `The key does not open ${repo}. Is that the name of your repository? And did you choose it for the key, under “Repository access”?` : say(e, repo)); }
    if (!r.private) no(`${r.full_name} is public, so anyone could read your record there. Make it private on GitHub first.`); const c = { repo: r.full_name, key, seen: {} };
    try { const n = await rounds(c, true); await done(c, n); return n; } catch (e) { return no(e.status === 403 || e.status === 404 ? `The key may read ${c.repo}, but not write to it. On GitHub, give the key “Contents: Read and write.”` : say(e, c.repo)); }
  };
  const done = async c => { C.state = 'on'; C.why = ''; c.at = PM.now(); last = Date.now(); S.setKv('backup', { n: S.events.length, day: PM.dayNumber(PM.now()) }); await S.setKv('cloud', c); };
  C.forget = async () => { await busy; C.state = 'off'; C.why = ''; await S.setKv('cloud', undefined); };
  C.ready = () => busy || Promise.resolve(0); C.behind = () => !!S.kv.cloud && S.events.length !== sent;
  /* Gives the number of entries that came in. Unless it is called for, it does not ask again within a minute when nothing has been done here. */
  C.sync = force => busy || (busy = (async () => {
    const c = S.kv.cloud; if (!c || !c.key) { C.state = 'off'; return 0; } if (!force && C.state === 'on' && !C.behind() && Date.now() - last < 6e4) return 0; const was = C.state + C.why, mine = () => S.kv.cloud && S.kv.cloud.key === c.key; let n = 0;
    try { n = await rounds(c); if (mine()) await done(c); } catch (e) { if (mine()) { C.state = e.status === 0 || e.later || e.status === 409 ? 'wait' : 'lost'; C.why = say(e, c.repo); S.setKv('cloud', c); } }
    if (n || was !== C.state + C.why) S.tell(n); return n;
  })().finally(() => { busy = null; }));
})();
