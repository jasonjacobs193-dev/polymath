/* Starts the app and connects the map, the panel and the daily session.
   On a wide screen the panel lies on the map. On a phone every page scrolls as one piece, with a window onto the map at its top. The tabs are at the bottom, and the whole map is a page of its own. */
(function () {
  const el = PM.el, $ = id => document.getElementById(id), { icon, button } = PM.ui, app = PM.app = { page: 'today', arg: null, trail: [], plan: null }; let atlas = null, live = null, leaving = null;
  const NAV = [['today', 'Today'], ['program', 'Program'], ['index', 'Index'], ['progress', 'Progress'], ['settings', 'Settings']], TABS = [['today', 'Today'], ['map', 'Map'], ['program', 'Program'], ['progress', 'Progress'], ['settings', 'Settings']];
  const wide = () => innerWidth >= 700, busy = () => document.body.classList.contains('busy'), today = () => PM.dayNumber(PM.now()), sub = (page, arg) => page === 'topic' || page === 'add' || (page === 'program' && !!arg); PM.small = () => !wide(); PM.touch = () => matchMedia('(pointer: coarse)').matches;

  app.theme = () => { const t = PM.store.setting('theme', 'auto'), dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; if (atlas) atlas.theme(dark ? 'dark' : 'light'); if ($('key')) key(); tint(); };
  app.refresh = rise => { if (atlas) atlas.set(PM.store.state, today(), rise ? { rise } : null); };
  app.replay = d => atlas.set(d >= today() ? PM.store.state : PM.store.at(d), d);

  /* ---------- pages ---------- */
  const WINDOW = { today: 0.42, progress: 0.4, topic: 0.34, program: 0.28 };      // how much of a phone's screen the window onto the map takes
  const view = () => { const h = $('land').clientHeight; return Math.round(h * (app.page === 'map' ? 1 : app.page === 'program' && !app.arg ? 0 : (WINDOW[app.page] || 0) * (h < 640 ? 0.84 : 1))); };
  const place = () => wide() ? ($('panel').querySelector('.scroller') || {}).scrollTop || 0 : window.scrollY;
  /* The bar of the phone itself takes the color of what is under it. */
  const tint = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue(!wide() && (busy() || !view()) ? '--paper' : '--sea').trim(); };
  /* from: the step in the history that is shown again */
  const show = (page, arg, at, quiet, from) => {
    const old = app.page; app.page = page; app.arg = arg; const panel = $('panel'); let body; try { body = PM.pages[page](app, arg); } catch (e) { body = broken(e); } panel.dataset.page = document.body.dataset.page = page; panel.hidden = !body; document.body.classList.toggle('carded', page === 'map' && !!body);
    const at2 = k => k === page || (page === 'topic' && k === 'index') || (page === 'add' && k === 'index'), on = k => k === page || (k === 'map' && ['index', 'topic', 'add'].includes(page));
    panel.replaceChildren(el('nav', { class: 'nav', 'aria-label': 'Main' }, NAV.map(([k, l]) => el('button', { type: 'button', 'aria-current': at2(k) ? 'page' : null, onclick: () => app.open(k) }, l))), el('div', { class: 'scroller' }, body));
    for (const b of $('tabs').children) on(b.dataset.page) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    document.body.style.setProperty('--view', view() + 'px'); document.body.classList.toggle('flat', !view()); if (wide()) panel.querySelector('.scroller').scrollTop = at; else window.scrollTo(0, at); tint();
    if (atlas) { if (page !== 'topic' && page !== 'map' && atlas.picked) { atlas.picked = null; atlas.redraw(); } if (!wide()) aim(old, from); } if (!quiet && body) { const h = body.querySelector('h1'); if (h && app.ready) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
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
  app.back = () => { if (!wide() && history.state && history.state.n > 0) return history.back(); const t = app.trail.pop() || ['today', null, 0]; show(t[0], t[1], t[2], true); note('replace', t[0], t[1]); };
  app.pick = id => {
    if (!wide() && app.page === 'map') { if (id) app.open('map', id, !!app.arg); else if (app.arg) app.back(); else if (app.rose) { app.rose = null; app.open('map', null, true); } return; }
    if (!id) { if (app.page === 'topic') app.back(); return; } if (app.page === 'topic') app.open('topic', id, true); else app.open('topic', id); if (wide()) atlas.show(id);
  };
  /* On a phone every step goes into the history of the browser, so that its Back button and the swipe from the edge stay inside the app. A step remembers how far down the page was, and where the map looked. */
  const note = (how, page, arg) => { if (wide()) return; try { const s = history.state || { page: 'today', arg: null, n: 0 }; if (how === 'push' && s.page !== 'session') { history.replaceState(Object.assign({}, s, { y: window.scrollY, cam: atlas ? atlas.where() : null }), ''); history.pushState({ page, arg, n: s.n + 1 }, ''); } else history.replaceState({ page, arg, n: s.n }, ''); } catch (e) { /* the app's own Back does without it */ } };
  addEventListener('popstate', e => { const s = e.state; if (wide() || !s || !app.ready) return; if (busy()) { leaving = s; return live.stop(); } if (s.page === 'session') { app.trail = []; note('replace', 'today', null); return show('today', null, 0); } if (app.page === 'progress' && s.page !== 'progress') app.refresh(); app.trail.pop(); show(s.page, s.arg, s.y || 0, true, s); });

  /* ---------- a session, or something of your own ---------- */
  /* The other devices. A phone cuts the connection when it goes dark. When there was no answer, the app asks again after a few seconds, and then less and less often. */
  let tries = 0, again = 0; const others = () => PM.store.cloud.sync().then(() => { clearTimeout(again); if (PM.store.cloud.state === 'wait' && tries < 6) again = setTimeout(others, 4000 * 3 ** tries++); });
  const sync = may => { PM.store.file.sync(may); tries = 0; others(); }; addEventListener('online', () => { if (app.ready) sync(0); });
  const enter = x => { live = x; $('stage').hidden = false; document.documentElement.classList.add('busy'); document.body.classList.add('busy'); note('push', 'session', null); tint(); awake(); };
  const close = () => { live = null; $('stage').hidden = true; $('stage').replaceChildren(); document.documentElement.classList.remove('busy'); document.body.classList.remove('busy'); tint(); dim(); };
  /* After a session: back to the page that the Back button asked for, or else on to this one. */
  const onward = (page, arg) => { const s = leaving; leaving = null; if (s) show(s.page === 'session' ? 'today' : s.page, s.page === 'session' ? null : s.arg, s.y || 0, true, s); else { app.trail = []; note('replace', page, arg); show(page, arg, 0); } };
  app.study = id => { let part; const end = () => { close(); app.refresh(900); onward('topic', id); sync(1); }; enter({ stop: () => { PM.saveTyping(); end(); } }); $('stage').replaceChildren(el('div', { class: 'session' }, el('main', { class: 'body' }, part = PM.ownStudy(id, end, true)))); };
  app.start = sess => {
    /* a test or a lesson opened on the side leaves alone the session that is waiting half done */
    const waiting = PM.resume(); sess.side = !!waiting && waiting.id !== sess.id; const before = PM.store.at(); app.plan = null; if (!sess.side) PM.store.setKv('session', sess); if (PM.store.file.state === 'ask') PM.store.file.sync(1); enter({ stop: () => { } }); atlas.set(before, today());
    live = PM.Session($('stage'), sess, (how, up) => {
      close(); sync(1); if (how !== 'more' && how !== 'back' && PM.store.changed) return location.reload(); if (how === 'more') return app.start(PM.buildSession(10)); const back = how === 'back' && PM.resume(); if (back) return app.start(back);
      /* On a phone the land rises on the whole map. Then comes the list of what rose. */
      const map = how === 'done' && !wide() && !leaving; if (atlas.picked) atlas.picked = null; onward(map ? 'map' : 'today', null); if (how === 'done') { if (wide()) atlas.reset(); setTimeout(() => app.refresh(2600), map ? 900 : 500); if (map && up && up.length) setTimeout(() => { if (app.page === 'map' && !app.arg && !busy()) { app.rose = up; app.open('map', null, true); } }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 3300); } else app.refresh(1200);
    });
  };
  /* If a page cannot be drawn, say so and keep the rest usable. The record never depends on what is half done, so that can always be dropped. */
  const broken = (e, title) => {
    console.error(e); return el('div', { class: 'page' }, el('h1', {}, title || 'This page could not be shown'), el('p', {}, 'Your record is safe in this browser. Save a copy of it first. Then start again without the lessons and tests that are half done, because one of them may be in the way.'),
      el('div', { class: 'row' }, button('Save a backup', () => app.download(), 'plain'), button('Start again without them', async () => { for (const k of Object.keys(PM.store.kv)) if (/^(session$|(skill|drill|assess)\.)/.test(k)) await PM.store.setKv(k, undefined); location.reload(); }, 'plain')), el('p', { class: 'soft' }, 'What went wrong: ' + e.message));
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
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); app.offer = e; if (app.ready && !busy() && ['today', 'settings'].includes(app.page) && !typing()) app.open(app.page, app.arg, true); });
  app.install = async () => { const e = app.offer; if (!e) return; app.offer = null; await e.prompt(); app.open(app.page, app.arg, true); };
  /* A new version arrives in the background as a whole (sw.js). It takes over just after the app has been opened, before anything is touched, and never in the middle of something. */
  let touched = false, looked = Date.now(), reg = null; for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { touched = true; }, { capture: true, passive: true });
  const swap = () => { if (reg && reg.waiting && navigator.serviceWorker.controller && !touched && !busy()) reg.waiting.postMessage('now'); };
  const renew = async () => {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol) || !document.querySelector('link[rel=manifest]')) return; const sw = navigator.serviceWorker; let had = !!sw.controller;
    sw.addEventListener('controllerchange', () => { if (had) { if (touched || busy()) PM.store.changed = true; else location.reload(); } had = true; });
    try { reg = await sw.register('sw.js'); swap(); reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') swap(); }); }); } catch (e) { /* it works without, as long as there is a connection */ }
  };

  /* ---------- files that leave the app ----------
     On a phone they go through the share sheet, because an app on the Home Screen of an iPhone cannot download (bugs.webkit.org/show_bug.cgi?id=231892). A .json file may not be shared everywhere, and a .txt file may. */
  const day = () => new Date(PM.now()).toISOString().slice(0, 10), save = (name, blob) => { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  app.shares = () => PM.touch() && !!navigator.canShare && !!navigator.share;
  const hand = async (name, blob) => {
    if (app.shares()) for (const [n, t] of [[name, blob.type], [name.replace(/json$/, 'txt'), 'text/plain']]) { const f = new File([blob], n, { type: t }); let can = false; try { can = navigator.canShare({ files: [f] }); } catch (e) { /* no files at all */ } if (can) try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; break; } }
    save(name, blob); return true;
  };
  const record = () => [`polymath-backup-${day()}.json`, new Blob([PM.store.backup()], { type: 'application/json' })], kept = () => PM.store.setKv('backup', { n: PM.store.events.length, day: today() });
  app.download = () => { save(...record()); return kept(); };
  app.backup = async () => { if (await hand(...record())) { kept(); app.open(app.page, app.arg, true); } };

  /* ---------- what floats on the map ---------- */
  const key = () => { const t = document.documentElement.dataset.theme, rows = [[1, 'Teach'], [0.72, 'Apply'], [0.5, 'Explain'], [0.3, 'Recall'], [0.12, 'Recognize'], [-0.16, 'Claimed, not proven'], [-0.5, 'Heard of'], [-0.85, 'Unexplored']], old = $('key').querySelector('details'); $('key').replaceChildren(el('details', { open: old ? old.open : wide() && innerHeight > 560 }, el('summary', {}, 'Key'), el('ul', {}, rows.map(([h, l]) => el('li', {}, el('span', { class: 'chip', style: `background:rgb(${PM.rampColor(h, t).join(',')})` }), l))))); };
  const search = () => {
    const box = $('search'), list = el('ul', { class: 'found', hidden: true }), input = el('input', { type: 'search', placeholder: 'Find a topic', 'aria-label': 'Find a topic on the map', autocomplete: 'off', enterkeyhint: 'search', oninput: () => { const k = PM.normal(input.value), hits = k ? PM.allTopics(PM.store.state).map(t => [PM.normal(t.name).indexOf(k), PM.normal(t.blurb || '').indexOf(k), t]).filter(x => x[0] >= 0 || x[1] >= 0).sort((a, b) => (a[0] < 0 ? 99 : a[0]) - (b[0] < 0 ? 99 : b[0])).slice(0, 7) : []; list.hidden = !hits.length; list.replaceChildren(...hits.map(h => el('li', {}, el('button', { type: 'button', onclick: () => { input.value = ''; list.hidden = true; input.blur(); app.pick(h[2].id); } }, h[2].name, el('span', { class: 'soft' }, ' ' + PM.subject[h[2].subject].name))))); }, onkeydown: e => { if (e.key === 'Enter' && list.querySelector('button')) list.querySelector('button').click(); if (e.key === 'Escape') { input.value = ''; list.hidden = true; } } }); box.append(input, el('button', { type: 'button', class: 'as-list', onclick: () => app.open('index') }, icon('list'), 'List'), list);
  };
  const tools = () => $('tools').append(...[['plus', 'Zoom in', () => atlas.zoom(1.6)], ['minus', 'Zoom out', () => atlas.zoom(1 / 1.6)], ['whole', 'Show the whole map', () => atlas.reset()], [app.shares() ? 'share' : 'save', app.shares() ? 'Share the map as a picture' : 'Save the map as a picture', () => atlas.picture().toBlob(b => hand(`my-knowledge-map-${day()}.png`, b))]].map(([k, l, f]) => el('button', { type: 'button', class: 'tool-' + k, 'aria-label': l, title: l, onclick: f }, icon(k))));
  const tabs = () => $('tabs').append(...TABS.map(([k, l]) => el('button', { type: 'button', 'data-page': k, onclick: () => { if (k !== app.page) return app.open(k); if (k === 'map' && app.arg) return app.back(); if (k === 'map') atlas.reset(600); else window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }, icon(k), el('span', {}, l))));

  const boot = async () => {
    await PM.store.open(); PM.loadPacks(); app.theme(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', app.theme);
    try { await Promise.race([Promise.all(['600 20px Besley', '500 14px Franklin', 'italic 500 14px Franklin', '20px STIX'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* system fonts will do */ }
    /* how much of the map something else covers: [left, bottom, top, right] */
    const inset = () => { const p = $('panel'); if (wide()) { const low = innerHeight < 500; return [p.getBoundingClientRect().right + 8, 0, low ? $('search').getBoundingClientRect().bottom : 0, low ? innerWidth - $('tools').getBoundingClientRect().left : 0]; } const h = $('land').clientHeight; return app.page === 'map' ? [0, !app.arg || p.hidden ? 0 : Math.max(0, h - p.getBoundingClientRect().top), $('search').getBoundingClientRect().bottom + 6, 0] : [0, h - view() + 16, 4, 0]; };
    tabs(); search(); tools(); $('enter').append(icon('whole')); $('enter').onclick = () => app.open('map'); try { history.replaceState({ page: 'today', arg: null, n: 0 }, ''); } catch (e) { /* no history here */ }
    app.open('today'); atlas = app.atlas = new PM.Atlas($('land'), { onpick: app.pick, inset, turn: (w, h, gain) => wide() ? gain > 1.25 : h > w, near: () => wide() ? 2.4 : 1.7, onlost: () => location.reload() }); app.refresh(); app.theme(); key(); app.ready = true; document.body.classList.add('ready');
    let narrow = !wide(); addEventListener('resize', () => { if (narrow === wide()) { narrow = !wide(); show(app.page === 'map' && wide() ? 'today' : app.page, app.page === 'map' && wide() ? null : app.arg, 0, true); atlas.reset(1); } else if (narrow) document.body.style.setProperty('--view', view() + 'px'); });
    /* something has changed that was not done in this window: new entries came in (n of them), or saving has trouble, or lessons were added in another window */
    PM.store.listen(n => { if (n) { app.plan = null; app.theme(); app.refresh(); } const a = document.activeElement, typing = a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.value && $('panel').contains(a); if (busy() || typing) return; if (PM.store.changed) return location.reload(); app.open(app.page, app.arg, true); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !busy() && (app.page === 'topic' || (app.page === 'map' && app.arg))) app.back(); });
    /* coming back to the window: perhaps on another day, and perhaps after a session on another computer */
    let now = today(); const back = () => { if (document.hidden) { if (PM.store.cloud.behind()) others(); return dim(); } awake(); if (Date.now() - looked > 36e5) { looked = Date.now(); touched = false; if (reg) reg.update().catch(() => { /* no connection */ }); swap(); } if (today() !== now) { now = today(); app.refresh(); if (!busy() && app.page === 'today') app.open('today', null, true); } sync(0); };
    document.addEventListener('visibilitychange', back); addEventListener('focus', back); sync(0);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
    renew();
    window.ok = 1;
  };
  boot().catch(e => $('panel').replaceChildren(el('div', { class: 'scroller' }, broken(e, 'The app could not start'))));
})();
