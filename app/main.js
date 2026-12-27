/* Starts the app and connects the map, the panel and the daily session.
   On a wide screen the panel lies on the map. On a phone every page scrolls as one piece, with a window onto the map at its top. The tabs are at the bottom, and the whole map is a page of its own. */
(function () {
  const el = PM.el, $ = id => document.getElementById(id), { icon, button } = PM.ui, app = PM.app = { page: 'today', arg: null, trail: [], plan: null }; let atlas = null, live = null, leaving = null;
  const NAV = [['today', 'Today'], ['program', 'Program'], ['index', 'Index'], ['progress', 'Progress'], ['settings', 'Settings']], TABS = [['today', 'Today'], ['map', 'Map'], ['program', 'Program'], ['progress', 'Progress'], ['settings', 'Settings']];
  const wide = () => innerWidth >= 700, busy = () => document.body.classList.contains('busy'), today = () => PM.dayNumber(PM.now()), sub = (page, arg) => page === 'topic' || page === 'add' || page === 'news' || page === 'levels' || (page === 'program' && !!arg); PM.small = () => !wide(); PM.touch = () => matchMedia('(pointer: coarse)').matches;

  app.theme = () => { const t = PM.store.setting('theme', 'auto'), dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; if (atlas) atlas.theme(dark ? 'dark' : 'light'); if ($('key')) key(); tint(); };
  app.refresh = rise => { if (atlas) atlas.set(PM.store.state, today(), rise ? { rise } : null); };
  app.replay = d => atlas.set(d >= today() ? PM.store.state : PM.store.at(d), d);

  /* ---------- pages ---------- */
  const WINDOW = { today: 0.42, progress: 0.4, topic: 0.34, program: 0.28 };      // how much of a phone's screen the window onto the map takes
  const view = () => { const h = $('land').clientHeight; return Math.round(h * (app.page === 'map' ? 1 : app.page === 'program' && !app.arg ? 0 : (WINDOW[app.page] || 0) * (h < 640 ? 0.84 : 1))); };
  const place = () => wide() ? ($('panel').querySelector('.scroller') || {}).scrollTop || 0 : window.scrollY;
  /* The bar of the phone itself takes the color of what is under it. */
  const tint = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue(!wide() && (busy() || !view()) ? '--paper' : '--sea').trim(); };
  /* When lessons or the app itself have changed, the next change of page starts the app again, and then opens that page. */
  const THEN = 'polymath.then', then = () => { try { const x = JSON.parse(sessionStorage.getItem(THEN)); sessionStorage.removeItem(THEN); if (x && PM.pages[x[0]]) { app.word = x[3]; app.open(x[0], x[1]); if (x[2]) app.near(x[2]); app.word = ''; } } catch (e) { /* Today is fine */ } };
  const fit = () => { document.body.style.setProperty('--view', view() + 'px'); document.body.classList.toggle('flat', !view()); tint(); };
  /* The same on purpose. id: the heading to go to. word: what is said there about what has been done. */
  app.again = (page, id, word) => { try { sessionStorage.setItem(THEN, JSON.stringify([page, null, id, word])); } catch (e) { /* then it opens with Today */ } location.reload(); };
  app.near = id => { const h = document.getElementById(id); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'start' }); } };
  /* Nothing is drawn anew while something that was typed stands on the page, while it asks something, or while something can still be taken back there. */
  const still = () => !$('panel').querySelector('.undo, .flag') && ![...$('panel').querySelectorAll('textarea:not([readonly]), input:not([type=checkbox], [type=radio], [type=range], [type=file])')].some(x => x.value !== x.defaultValue);
  /* A page that is drawn again stays as it was: what was open stays open, and the focus stays where it was, or goes to the heading if that place is gone. */
  const hold = panel => {
    const open = [...panel.querySelectorAll('details[open] > summary')].map(x => x.textContent), a = document.activeElement, sign = x => x.id || (x.type === 'radio' ? x.name + x.value : x.textContent), mark = panel.contains(a) ? sign(a) : null;
    return () => {
      for (const x of panel.querySelectorAll('details > summary')) if (open.includes(x.textContent)) x.parentNode.open = true;
      if (mark == null) return; const to = [...panel.querySelectorAll(a.localName)].find(x => sign(x) === mark) || panel.querySelector('h1'); if (to && to.localName === 'h1') to.tabIndex = -1; if (to) to.focus({ preventScroll: true });
    };
  };
  /* from: the step in the history that is shown again */
  const show = (page, arg, at, quiet, from) => {
    if (PM.store.changed && page !== app.page && !busy()) { try { sessionStorage.setItem(THEN, JSON.stringify([page, arg])); } catch (e) { /* then it opens with Today */ } return location.reload(); } const old = app.page, panel = $('panel'), kept = quiet && page === old && arg === app.arg && app.ready ? hold(panel) : null; app.page = page; app.arg = arg; let body; try { body = PM.pages[page](app, arg); } catch (e) { body = broken(e); } panel.dataset.page = document.body.dataset.page = page; panel.hidden = !body; document.body.classList.toggle('carded', page === 'map' && !!body);
    const at2 = k => k === page || (page === 'topic' && k === 'index') || (page === 'add' && k === 'index'), on = k => k === page || (k === 'map' && ['index', 'topic', 'add', 'levels'].includes(page));
    panel.replaceChildren(el('nav', { class: 'nav', 'aria-label': 'Main' }, NAV.map(([k, l]) => el('button', { type: 'button', 'aria-current': at2(k) ? 'page' : null, onclick: () => app.open(k) }, l))), el('div', { class: 'scroller' }, body)); if (kept) kept();
    for (const b of $('tabs').children) on(b.dataset.page) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    fit(); if (wide()) panel.querySelector('.scroller').scrollTop = at; else window.scrollTo(0, at);
    if (atlas) { if (page !== 'topic' && page !== 'map' && atlas.picked) { atlas.picked = null; atlas.redraw(); } if (!wide()) aim(old, from); } if (body && (!quiet || (!kept && (!document.activeElement || document.activeElement === document.body)))) { const h = body.querySelector('h1'); if (h && app.ready) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  };
  /* Where the map looks, on a phone: at the topic, at the field, or at everything. */
  const aim = (old, from) => {
    const { page, arg } = app; if (page === 'map') { if (from && from.cam && old !== 'map') { atlas.picked = arg; atlas.back(from.cam, 500); } else if (arg) atlas.show(arg, 500); else { if (atlas.picked) { atlas.picked = null; atlas.redraw(); } if (old !== 'map') atlas.reset(700); } }
    else if (page === 'topic') atlas.show(arg, 600); else if (page === 'program' && arg) atlas.field(arg, 600); else if (WINDOW[page] && page !== 'program') atlas.reset(600);
  };
  app.open = (page, arg, keep) => {
    if (arg === true) { keep = true; arg = null; } if (arg == null) arg = null; if (page === 'map' && wide()) page = 'today'; if (app.page === 'progress' && page !== 'progress') app.refresh(); if (page !== 'map' && page !== 'topic') app.rose = null;
    const same = page === app.page && arg === app.arg; if (!keep && !same) { if (sub(page, arg)) app.trail.push([app.page, app.arg, place()]); else app.trail = []; note('push', page, arg); } else if (keep && !same) note('replace', page, arg); show(page, arg, keep && same ? place() : 0, keep);
  };
  app.back = () => { if (history.state && history.state.n > 0) return history.back(); const t = app.trail.pop() || ['today', null, 0]; show(t[0], t[1], t[2], true); note('replace', t[0], t[1]); };
  app.pick = id => {
    if (!wide() && app.page === 'map') { if (id) app.open('map', id, !!app.arg); else if (app.arg) app.back(); else if (app.rose) { app.rose = null; app.open('map', null, true); } return; }
    if (!id) { if (app.page === 'topic') app.back(); return; } if (app.page === 'topic') app.open('topic', id, true); else app.open('topic', id); if (wide()) atlas.show(id);
  };
  /* Every step goes into the history of the browser, so that its Back button and the swipe from the edge stay inside the app. A step remembers how far down the page was, and where the map looked. */
  const note = (how, page, arg) => { try { const s = history.state || { page: 'today', arg: null, n: 0 }; if (how === 'push' && s.page !== 'session') { history.replaceState(Object.assign({}, s, { y: place(), cam: atlas && !wide() ? atlas.where() : null }), ''); history.pushState({ page, arg, n: s.n + 1 }, ''); } else history.replaceState({ page, arg, n: s.n }, ''); } catch (e) { /* the app's own Back does without it */ } };
  /* the whole map is a page of its own only on a phone */
  const shaped = s => s.page === 'map' && wide() ? Object.assign({}, s, { page: s.arg ? 'topic' : 'today', y: 0 }) : s;
  addEventListener('popstate', e => { const s = e.state && shaped(e.state); if (!s || !app.ready) return; if (busy()) { leaving = s; return live.stop(); } if (s.page === 'session') { app.trail = []; note('replace', 'today', null); return show('today', null, 0); } if (app.page === 'progress' && s.page !== 'progress') app.refresh(); app.trail.pop(); show(s.page, s.arg, s.y || 0, true, s); });

  /* ---------- a session, or something of your own ---------- */
  /* The other devices. A phone cuts the connection when it goes dark. When there was no answer, the app asks again after a few seconds, and then less and less often. */
  let tries = 0, again = 0; const others = () => PM.store.cloud.sync().then(() => { clearTimeout(again); if (PM.store.cloud.state === 'wait' && tries < 6) again = setTimeout(others, 4000 * 3 ** tries++); });
  const sync = may => { PM.store.file.sync(may); tries = 0; others(); }; addEventListener('online', () => { if (app.ready) sync(0); });
  const enter = x => { live = x; $('stage').hidden = false; document.documentElement.classList.add('busy'); document.body.classList.add('busy'); note('push', 'session', null); tint(); awake(); };
  const close = () => { live = null; $('stage').hidden = true; $('stage').replaceChildren(); document.documentElement.classList.remove('busy'); document.body.classList.remove('busy'); tint(); dim(); };
  /* After a session: back to the page that the Back button asked for, or else on to this one. */
  const onward = (page, arg) => { const s = leaving; leaving = null; if (s) show(s.page === 'session' ? 'today' : s.page, s.page === 'session' ? null : s.arg, s.y || 0, true, s); else { app.trail = []; note('replace', page, arg); show(page, arg, 0); } };
  app.study = id => { let part; const end = () => { close(); app.refresh(900); id ? onward('topic', id) : onward('today', null); sync(1); }; enter({ stop: () => { PM.saveTyping(); end(); } }); $('stage').replaceChildren(el('div', { class: 'session' }, el('main', { class: 'body' }, part = PM.ownStudy(id, end, true)))); const h = part.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
  /* Where a trip began, for the button that leads back there. */
  const named = () => { const { page, arg } = app, T = (page === 'topic' || page === 'map') && arg && PM.findTopic(arg); return T ? T.name : page === 'map' ? 'the map' : page === 'program' ? arg ? PM.subject[arg].name : 'your program' : ''; };
  const homeward = () => { const s = history.state; if (s && s.page === 'session' && s.n > 0) { app.trail.push(null); history.back(); } else show(app.page, app.arg, 0, true); };
  /* side: a test or a lesson that was opened on the map or in the program. That is a trip. It never takes the place of the session of the day, and it ends on the page where it began. If no other session is waiting, it is kept while it runs, so that it can go on after the phone has closed the app. */
  app.start = (sess, side) => {
    const waiting = PM.resume(), other = !!waiting && waiting.id !== sess.id, before = PM.store.at(); if (side) sess.trip = 1; sess.home = side ? named() : ''; sess.side = !!sess.trip || other; sess.alone = !other; app.plan = null; if (sess.alone) PM.store.setKv('session', sess); if (PM.store.file.state === 'ask') PM.store.file.sync(1); enter({ stop: () => { } }); atlas.set(before, today());
    live = PM.Session($('stage'), sess, (how, up) => {
      close(); sync(1); if (how === 'more') return app.start(PM.buildSession(10)); if (how === 'prove' || how === 'first') return app.start(PM.buildSession(Math.max(10, PM.usual() - Math.round(PM.store.state.minutes[today()] || 0)), how === 'prove' ? 'V:-' : undefined)); const back = how === 'back' && PM.resume(); if (back) return app.start(back);
      /* On a phone the land rises on the whole map. Then comes the list of what rose. */
      const map = how === 'done' && !wide() && !leaving, trip = !!sess.trip && !map; if (trip && sess.alone) { PM.store.setKv('session', undefined); PM.settleDrafts(true); }
      if (PM.store.changed) { if (trip) try { sessionStorage.setItem(THEN, JSON.stringify([app.page, app.arg])); } catch (e) { /* then it opens with Today */ } return location.reload(); }
      if (trip && !leaving) homeward(); else { if (atlas.picked) atlas.picked = null; onward(map ? 'map' : 'today', null); } if (how === 'done') { if (wide()) atlas.reset(); setTimeout(() => app.refresh(2600), map ? 900 : 500); if (map && up && up.length) setTimeout(() => { if (app.page === 'map' && !app.arg && !busy()) { app.rose = up; app.open('map', null, true); } }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 3300); } else app.refresh(1200);
    });
  };
  app.sync = () => sync(0);
  /* If a page cannot be drawn, say so and keep the rest usable. The record never depends on what is half done, so that can always be dropped. */
  const broken = (e, title) => {
    console.error(e); return el('div', { class: 'page' }, el('h1', {}, title || 'This page could not be shown'), el('p', {}, 'Your record is safe in this browser. Save a copy of it first. Then start again without the lessons and tests that are half done, because one of them may be in the way.'),
      el('div', { class: 'row' }, button('Save a backup', () => app.backup(), 'plain'), button('Start again without them', async () => { for (const k of Object.keys(PM.store.kv)) if (/^(session$|(skill|drill|assess)\.)/.test(k)) await PM.store.setKv(k, undefined); location.reload(); }, 'plain')), el('p', { class: 'soft' }, 'What went wrong: ' + e.message));
  };

  /* ---------- the phone itself ----------
     Its keyboard lies over the page and does not make it shorter. While somebody types, a session takes only the part of the screen that can still be seen, so that its buttons stay in reach. */
  const vv = window.visualViewport, typing = () => { const a = document.activeElement; return a && a.inputMode !== 'none' && a.matches('textarea, input:not([type=checkbox], [type=radio], [type=range], [type=file])') ? a : null; }; let field = null;
  const follow = () => {
    const a = typing(), up = !!a && vv.scale < 1.05 && vv.height < $('map').clientHeight - 120, s = $('stage').style; document.documentElement.style.setProperty('--seen', up ? Math.round(vv.height) + 'px' : ''); document.body.classList.toggle('typing', up);
    s.top = up ? vv.offsetTop + 'px' : ''; s.height = up ? vv.height + 'px' : ''; s.bottom = up ? 'auto' : ''; if (up && a !== field && $('stage').contains(a)) a.scrollIntoView({ block: 'nearest' }); field = up ? a : null;
  };
  if (vv) { for (const k of ['resize', 'scroll']) vv.addEventListener(k, follow); addEventListener('focusin', () => { if (typing()) follow(); }); addEventListener('focusout', () => setTimeout(follow, 250)); }   // not at once, or the button that is being tapped would move away from under the finger
  /* Reading takes longer than a phone waits before it goes dark. So its screen stays on during a session, until five minutes after the last touch. */
  let lamp = null, asking = false, rest = 0; const dim = () => { clearTimeout(rest); if (lamp) lamp.release().catch(() => { /* it is out already */ }); lamp = null; };
  const awake = async () => {
    clearTimeout(rest); if (!busy() || document.hidden || !navigator.wakeLock || !PM.touch()) return; rest = setTimeout(dim, 3e5); if (lamp || asking) return; asking = true;
    try { const l = await navigator.wakeLock.request('screen'); if (busy()) { lamp = l; l.addEventListener('release', () => { if (lamp === l) lamp = null; }); } else l.release(); } catch (e) { /* saving power, or not allowed */ } asking = false;
  };
  addEventListener('pointerdown', awake, { passive: true }); document.addEventListener('touchstart', () => { /* without a listener an iPhone never shows a button as pressed */ }, { passive: true });
  /* Chrome and its relatives let the page itself offer to be installed. */
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); app.offer = e; if (app.ready && !busy() && ['today', 'settings'].includes(app.page) && still()) app.open(app.page, app.arg, true); });
  app.install = async () => { const e = app.offer; if (!e) return; app.offer = null; await e.prompt(); app.open(app.page, app.arg, true); };
  /* A new version arrives in the background as a whole (sw.js). It takes over just after the app has been opened, before anything is touched, and never in the middle of something. */
  let touched = false, looked = Date.now(), reg = null; for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { touched = true; }, { capture: true, passive: true });
  const swap = () => { if (reg && reg.waiting && navigator.serviceWorker.controller && !touched && !busy() && still()) reg.waiting.postMessage('now'); };
  const renew = async () => {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol) || !document.querySelector('link[rel=manifest]')) return; const sw = navigator.serviceWorker; let had = !!sw.controller;
    sw.addEventListener('controllerchange', () => { if (had) { if (touched || busy() || !still()) PM.store.changed = true; else location.reload(); } had = true; });
    try { reg = await sw.register('sw.js'); swap(); reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') swap(); }); }); } catch (e) { /* it works without, as long as there is a connection */ }
  };

  /* The record is there, and cannot be opened just now. Nothing is offered then that would begin a new one beside it. */
  const closed = () => el('div', { class: 'page' }, el('h1', {}, 'Your record could not be opened'), el('p', {}, 'It is most likely still here. Close the app and open it again before you do anything else.'), button('Open it again', () => location.reload(), 'primary'),
    el('details', {}, el('summary', {}, 'If this keeps happening'), el('p', {}, 'Restart the device first. If that does not help, open Polymath in another browser or on another device, and get your record back there from GitHub or from a backup. Do not delete the app or its data here before you have seen your map there.')));

  /* ---------- files that leave the app ----------
     On a phone they go through the share sheet, because an app on the Home Screen of an iPhone cannot download (bugs.webkit.org/show_bug.cgi?id=231892). Chrome on Android refuses to share a .json file, and the tap is then used up, so there the record is a .txt file from the start.
     On a computer, Chrome and Edge ask where to put the file and say whether it was saved. Other browsers put it with the downloads and say nothing.
     Gives the way it went: 'shared', 'saved' or 'loaded'. '' if the person changed their mind, and null if it could not go out. */
  const day = () => { const d = new Date(PM.now()), two = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; }, save = (name, blob) => { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  app.shares = () => PM.touch() && !!navigator.canShare && !!navigator.share;
  const hand = async (name, blob) => {
    const plain = name.replace(/json$/, 'txt'), forms = [[plain, 'text/plain']]; if (plain === name) forms[0][1] = blob.type; else if (!/Android/.test(navigator.userAgent)) forms.unshift([name, blob.type]);
    if (app.shares()) for (const [n, t] of forms) { const f = new File([blob], n, { type: t }); let can = false; try { can = navigator.canShare({ files: [f] }); } catch (e) { /* no files at all */ } if (can) try { await navigator.share({ files: [f] }); return 'shared'; } catch (e) { if (/^(AbortError|InvalidStateError)$/.test(e.name)) return ''; /* cancelled, or the sheet of the first tap is still open */ break; } }
    if (navigator.standalone && PM.touch()) return null;   // on the Home Screen of an iPhone there is no other way out. In the Dock of a Mac, a download works
    if (!PM.touch() && window.showSaveFilePicker) try { const h = await window.showSaveFilePicker({ suggestedName: name }), w = await h.createWritable(); await w.write(blob); await w.close(); return 'saved'; } catch (e) { if (e.name === 'AbortError') return ''; /* not allowed here: then like any download */ }
    save(name, blob); return 'loaded';
  };
  /* The backup counts only if it went out, and if it is whole: on a full disk a browser may hand over an empty file. */
  app.backup = async () => {
    const text = PM.store.backup(), blob = new Blob([text], { type: 'application/json' }), how = await hand(`polymath-backup-${day()}-${PM.store.cloud.machine().toLowerCase().replace(/ /g, '-')}-${PM.store.size()}-entries.json`, blob); app.missed = how === null; if (!how) { if (app.missed && app.ready && !busy()) app.open(app.page, app.arg, true); return ''; } let whole = false; try { whole = (await blob.text()).length === text.length; } catch (e) { /* it cannot be read back */ }
    if (whole) { const b = PM.store.kv.backup || {}; app.loaded = how === 'loaded'; await PM.store.copied(Object.assign({ file: 1, came: null }, b.away ? {} : { away: null })); } if (app.ready && !busy()) app.open(app.page, app.arg, true); return whole ? how : '';
  };
  /* Two things to keep that need no app at all: what you know as a page to read, and the app itself. */
  app.readable = () => hand(`polymath-what-i-know-${day()}.html`, new Blob([PM.readable()], { type: 'text/html' }));
  app.onefile = async () => {
    const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error(`${f} is missing.`); return r; }, b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error); r.readAsDataURL(b); });
    const html = await PM.onefile({ text: async f => (await get(f)).text(), data: async (f, type) => `data:${type};base64,${await b64(await (await get(f)).blob())}`, sha: async t => b64(new Blob([await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))])) }); return hand('polymath.html', new Blob([html], { type: 'text/html' }));
  };

  /* ---------- what floats on the map ---------- */
  const key = () => { const t = document.documentElement.dataset.theme, water = h => `rgb(${PM.rampColor(h, t).join(',')})`, land = [5, 4, 3, 2, 1].map(l => [PM.levelColor(l, t), PM.LEVELS[l]]), sea = PM.CLAIMS.map(c => [water(c[3]), c[2]]).reverse(), part = (name, rows) => [el('p', {}, name), el('ul', {}, rows.map(([c, l]) => el('li', {}, el('span', { class: 'chip', style: `background:${c}` }), l)))], old = $('key').querySelector('details'); $('key').replaceChildren(el('details', { open: old ? old.open : wide() && innerHeight > 560 }, el('summary', {}, 'Key'), part('Land: what you have shown', land), part('Water: what you said', sea), el('button', { type: 'button', class: 'link', onclick: () => app.open('levels') }, 'What the levels mean'))); };
  const search = () => {
    const box = $('search'), list = el('ul', { class: 'found', hidden: true }), input = el('input', { type: 'search', placeholder: 'Find a topic', 'aria-label': 'Find a topic on the map', autocomplete: 'off', enterkeyhint: 'search', oninput: () => {
      const k = input.value.trim(), hits = k ? PM.find(k, PM.store.state).slice(0, 7) : [], go = f => () => { input.value = ''; list.hidden = true; input.blur(); f(); }; list.hidden = !k;
      list.replaceChildren(...(!k ? [] : [PM.foundBy(k, hits) && el('li', { class: 'note' }, PM.foundBy(k, hits)), ...hits.map(({ t, by }) => el('li', {}, el('button', { type: 'button', onclick: go(() => app.pick(t.id)) }, t.name, el('span', { class: 'soft' }, ' ' + PM.subject[t.subject].name + (by ? ': ' + by : ''))))), (!hits.length || hits[0].how > 3) && el('li', {}, el('button', { type: 'button', class: 'new', onclick: go(() => app.open('add', k)) }, icon('plus'), `Add “${k}” to your map`))]).filter(Boolean));
    }, onfocus: () => setTimeout(() => PM.find('a', PM.store.state), 60), onkeydown: e => { if (e.key === 'Enter' && list.querySelector('button')) list.querySelector('button').click(); if (e.key === 'Escape') { input.value = ''; list.hidden = true; } } }); box.append(input, el('button', { type: 'button', class: 'as-list', onclick: () => app.open('index') }, icon('list'), 'List'), list);
  };
  const tools = () => $('tools').append(...[['plus', 'Zoom in', () => atlas.zoom(1.6)], ['minus', 'Zoom out', () => atlas.zoom(1 / 1.6)], ['whole', 'Show the whole map', () => atlas.reset()], [app.shares() ? 'share' : 'save', app.shares() ? 'Share the map as a picture' : 'Save the map as a picture', () => atlas.picture().toBlob(b => hand(`my-knowledge-map-${day()}.png`, b))]].map(([k, l, f]) => el('button', { type: 'button', class: 'tool-' + k, 'aria-label': l, title: l, onclick: f }, icon(k))));
  const tabs = () => $('tabs').append(...TABS.map(([k, l]) => el('button', { type: 'button', 'data-page': k, onclick: () => { if (k !== app.page) return app.open(k); if (k === 'map' && app.arg) return app.back(); if (k === 'map') atlas.reset(600); else window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }, icon(k), el('span', {}, l))));

  const boot = async () => {
    await PM.store.open(); if (PM.store.shut) { app.theme(); $('panel').replaceChildren(el('div', { class: 'scroller' }, closed())); return; } PM.loadPacks(); PM.store.anew(); PM.store.cloud.wake(); PM.settleDrafts(); app.theme(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', app.theme);
    try { await Promise.race([Promise.all(['600 20px Besley', '500 14px Franklin', 'italic 500 14px Franklin', '20px STIX'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* system fonts will do */ }
    /* how much of the map something else covers: [left, bottom, top, right] */
    const inset = () => { const p = $('panel'); if (wide()) { const low = innerHeight < 500; return [p.getBoundingClientRect().right + 8, 0, low ? $('search').getBoundingClientRect().bottom : 0, low ? innerWidth - $('tools').getBoundingClientRect().left : 0]; } const h = $('land').clientHeight; return app.page === 'map' ? [0, !app.arg || p.hidden ? 0 : Math.max(0, h - p.getBoundingClientRect().top), $('search').getBoundingClientRect().bottom + 6, 0] : [0, h - view() + 16, 4, 0]; };
    tabs(); search(); tools(); $('enter').append(icon('whole')); $('enter').onclick = () => app.open('map'); try { history.replaceState({ page: 'today', arg: null, n: 0 }, ''); } catch (e) { /* no history here */ }
    app.open('today'); atlas = app.atlas = new PM.Atlas($('land'), { onpick: app.pick, inset, turn: (w, h, gain) => wide() ? gain > 1.25 : h > w, near: () => wide() ? 2.4 : 1.7, onlost: () => location.reload() }); app.refresh(); app.theme(); key(); app.ready = true; document.body.classList.add('ready'); then();
    /* A phone that is turned gets the other layout, at the same place of the same page. A page in which something has been typed is not drawn anew. */
    let narrow = !wide(), spot = null, map = null; const written = () => [...$('panel').querySelectorAll('input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=button]), textarea')].some(f => f.value !== f.defaultValue);
    const top = () => { const page = $('panel').querySelector('.page'), edge = wide() ? $('panel').getBoundingClientRect().top : 0; if (!page || page.getBoundingClientRect().top >= edge) return null; const path = []; for (let n = page; n.children.length && n.offsetHeight > 160;) { const i = [...n.children].findIndex(c => c.offsetHeight && c.getBoundingClientRect().bottom > edge + 2); if (i < 0) break; path.push(i); n = n.children[i]; } return path; };
    document.addEventListener('scroll', () => { if (narrow === !wide() && !busy()) spot = [app.page, app.arg, top()]; }, { capture: true, passive: true });
    addEventListener('resize', () => {
      if (narrow !== wide()) { if (narrow) document.body.style.setProperty('--view', view() + 'px'); return; } narrow = !wide(); const s = spot; spot = null;
      if (!busy() && app.page !== 'map' && (written() || !still())) { fit(); if (!wide()) aim(app.page); else atlas.reset(1); return; }
      if (app.page === 'map') { map = { page: app.arg ? 'topic' : 'today', arg: app.arg }; show(map.page, map.arg, 0, true); note('replace', map.page, map.arg); }
      else if (map && !wide() && map.page === app.page && map.arg === app.arg) { show('map', map.arg, 0, true); note('replace', 'map', map.arg); map = null; }
      else { show(app.page, app.arg, 0, true); let n = s && s[0] === app.page && s[1] === app.arg && s[2] && $('panel').querySelector('.page'); if (n) { for (const i of s[2]) { if (!n.children[i]) break; n = n.children[i]; } n.scrollIntoView({ block: 'start' }); } }
      if (wide() && app.page !== 'topic') atlas.reset(1);
    });
    /* something has changed that was not done in this window: new entries came in (n of them), or saving has trouble, or lessons were added in another window */
    PM.store.listen(n => { if (n) { app.plan = null; app.theme(); app.refresh(); } if (busy() || !still()) return; if (PM.store.changed) return location.reload(); app.open(app.page, app.arg, true); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !busy() && (app.page === 'topic' || (app.page === 'map' && app.arg))) app.back(); });
    /* coming back to the window: perhaps on another day, and perhaps after a session on another computer */
    let now = today(); const back = () => { if (document.hidden) { if (PM.store.cloud.behind()) others(); return dim(); } awake(); if (Date.now() - looked > 36e5) { looked = Date.now(); touched = false; if (reg) reg.update().catch(() => { /* no connection */ }); swap(); } if (live && live.old && live.old()) live.leave(); if (today() !== now) { now = today(); app.refresh(); PM.settleDrafts(); if (!busy() && app.page === 'today') app.open('today', null, true); } sync(0); };
    document.addEventListener('visibilitychange', back); addEventListener('focus', back); sync(0);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(yes => { PM.store.lasts = yes; }).catch(() => { /* it does not say */ });
    renew();
    window.ok = 1;
  };
  boot().catch(e => $('panel').replaceChildren(el('div', { class: 'scroller' }, broken(e, 'The app could not start'))));
})();
