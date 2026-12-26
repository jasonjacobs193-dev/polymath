/* What is new: changes in the app, and sentences that were put right after somebody had learned them.
   Every entry of the record carries `w`, the number of the newest release that the device knew when it wrote the entry. So the record itself tells in which wording something was learned, on whichever device that was, and nothing has to be settled when an update arrives. */
(function () {
  PM.edition = Math.max(0, ...PM.releases.map(r => r.n));
  /* A corrected sentence belongs to a lesson (L:), a question (q:), a recall card (c:), a surprise (A:), a clue (clue:), a place (p:) or a math skill (S:). */
  const key = q => { const [kind, rest] = [q.slice(0, 1), q.slice(2)]; return kind === 'p' ? 'p:' + rest.split(':')[0] : kind === 's' ? 'S:' + rest : kind === 'w' ? 'clue:' + rest : /^l:(aside|clue)\./.test(q) ? (q[2] === 'a' ? 'A:' : 'clue:') + q.split('.').slice(1).join('.') : q; };
  /* What concerns this record: the releases that came after it began, and the sentences that were learned in their old wording. `seen` holds both once they have been read. */
  PM.news = () => {
    const S = PM.store, read = new Set(), met = new Map(), pages = new Map(); let from = null;
    const meet = (k, w) => { const old = met.get(k); if (old == null || w < old) met.set(k, w); }, page = (l, at, w) => { if (!pages.has(l)) pages.set(l, []); pages.get(l).push([at, w]); };
    for (const e of S.events) {
      if (S.off && S.off.has(e.i)) continue; const w = e.w || 0; if (from == null) from = w;
      if (e.k === 'noted') e.ids.forEach(x => read.add(x)); else if (e.k === 'ans') meet(key(e.q || ''), w); else if (e.k === 'aside') meet('A:' + e.a, w); else if (e.k === 'clue') meet('clue:' + e.a, w); else if (e.k === 'skill') meet('S:' + e.s, w); else if (e.k === 'step') page(e.l, e.at || 0, w); else if (e.k === 'done') page(e.l, 1e9, w);
    }
    /* A page of a lesson has been read when a later page was reached, and what stands after the pages when the lesson was finished. */
    const learned = c => { const lesson = /^L:(.+)$/.exec(c.at); return lesson ? (pages.get(lesson[1]) || []).some(([at, w]) => at > (c.s == null ? 1e8 : c.s) && w < c.n) : met.has(c.at) && met.get(c.at) < c.n; };
    const changes = PM.changes.filter(learned), releases = from == null ? [] : PM.releases.filter(r => r.n > from);
    return { releases: releases.filter(r => !read.has('r' + r.n)), changes: changes.filter(c => !read.has('c' + c.id)), earlier: changes.filter(c => read.has('c' + c.id)) };
  };
  /* Where a sentence stands, in words. */
  PM.whereabouts = at => {
    const [kind, id] = [at.split(':')[0], at.slice(at.indexOf(':') + 1)], first = id.split('.')[0], topic = t => (PM.topic[t] || {}).name;
    return kind === 'L' || kind === 'c' ? (PM.lesson[first] || {}).title : kind === 'q' ? topic(first) : kind === 'A' ? (PM.aside[id] || {}).title : kind === 'clue' ? topic((PM.clue[id] || {}).topic) : kind === 'p' ? (PM.place[id] || {}).name : kind === 'S' ? (PM.skill[id] || {}).name : topic(id);
  };
})();
