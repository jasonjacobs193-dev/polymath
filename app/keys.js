/* Keys for typing math on a touch screen. A phone's own keyboard hides the signs that a formula needs, and covers half of the question.
   Which keys there are depends on the skill and never on the answer, so they give nothing away. */
(function () {
  const el = PM.el, LABEL = { '^': ['a<sup>b</sup>', 'to the power of'], '^2': ['a<sup>2</sup>', 'squared'], '√': ['√', 'square root'], π: ['π', 'pi'], '×': ['×', 'times'], '/': ['/', 'divided by'], '−': ['−', 'minus'], '+': ['+', 'plus'], '(': ['(', 'open parenthesis'], ')': [')', 'close parenthesis'], '.': ['.', 'point'], ',': [',', 'comma'], '‹': ['‹', 'move left'], '›': ['›', 'move right'], back: ['', 'delete'] };
  const layout = (ans, level) => {
    const calculus = ans.kind === 'expr' && (level >= 8 || /sin|cos|ln|e\^/.test(ans.expr)), letters = ans.kind === 'expr' ? (ans.vars || ['x']).slice().sort().concat(!calculus && /pi/.test(ans.expr) ? 'π' : [] /* it is in the question as well then */) : [], deep = !letters.length && level >= 7;
    const top = calculus ? [letters[0] || 'x', 'e', 'ln', 'sin', 'cos', 'C'] : letters.length > 4 ? letters.slice(4, 10) : [];
    const side = ['^', '(', '√', ')'].concat(calculus ? ['π', letters[1] || '^2', '‹', '›'] : deep ? ['π', 'e', 'ln', 'log'] : !letters.length ? ['π', '×', '‹', '›'] : letters.length > 2 ? [letters[0], letters[1], letters[2], letters[3] || '×'] : [letters[0], letters[1] || '^2', '‹', '›']);
    const main = [['7', '8', '9', 'back'], ['4', '5', '6', '/'], ['1', '2', '3', '−'], ['0', '.', ',', '+']]; return [top.concat(Array(top.length ? 6 - top.length : 0).fill(null))].concat(main.map((r, i) => side.slice(2 * i, 2 * i + 2).concat(r))).flat();
  };
  PM.keysFor = layout; PM.mathKeys = (field, ans, level) => {
    const changed = () => field.dispatchEvent(new Event('input', { bubbles: true })), at = () => [field.selectionStart, field.selectionEnd];
    const press = k => {
      if (field.disabled) return; let [a, b] = at(); const v = field.value; if (a == null) a = b = v.length;
      if (k === '‹' || k === '›') { const n = Math.max(0, Math.min(v.length, a + (k === '‹' ? -1 : 1))); return field.setSelectionRange(n, n); }
      /* a name such as sin( goes in one piece, as it came */
      if (k === 'back') { if (a === b) { const m = /(sin|cos|ln|log)\($/.exec(v.slice(0, a)); a = Math.max(0, a - (m ? m[0].length : 1)); } field.setRangeText('', a, b, 'end'); return changed(); }
      field.setRangeText(/^(sin|cos|ln|log)$/.test(k) ? k + '(' : k, a, b, 'end'); changed();
    };
    let hold = 0; const stop = () => { clearTimeout(hold); hold = 0; }, again = () => { press('back'); hold = setTimeout(again, 75); };
    return el('div', { class: 'pad', role: 'group', 'aria-label': 'Math keys' }, layout(ans, level || 0).map(k => k == null ? el('span', {}) : el('button', { type: 'button', class: 'key' + (/^[0-9.,]$/.test(k) ? ' digit' : ''), 'aria-label': (LABEL[k] || [0, k])[1], html: k === 'back' ? '' : `<span>${LABEL[k] ? LABEL[k][0] : /^[a-z]$/i.test(k) ? `<i>${k}</i>` : k}</span>`,
      /* the field keeps the focus, and with it its caret */
      onmousedown: e => e.preventDefault(), onpointerdown: e => { e.preventDefault(); if (k === 'back') { stop(); hold = setTimeout(again, 450); } }, onpointerup: stop, onpointercancel: stop, onpointerleave: stop, onclick: () => press(k) }, k === 'back' && PM.ui.icon('back'))));
  };
})();
