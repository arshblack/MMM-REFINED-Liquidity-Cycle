/* Trade plan builder and glossary filter. Text stays in this browser. */
(() => {
  'use strict';
  const form = document.getElementById('planForm');
  if (form) {
    const KEY = 'rl-plan-draft', fields = [...form.querySelectorAll('textarea')], state = document.getElementById('planState'), msg = document.getElementById('planMsg');
    try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; fields.forEach(f => { if (typeof d[f.id] === 'string') f.value = d[f.id]; }); } catch (e) { /* start empty */ }
    const val = id => document.getElementById(id).value.trim();
    const check = () => {
      const left = fields.filter(f => !f.value.trim()).length;
      const ok = left === 0;
      state.classList.toggle('ok', ok);
      state.textContent = !val('planInvalid') ? 'Not ready yet: nothing says what would prove this idea wrong.' : ok ? 'This setup is documented. That is a record, not permission to trade.' : left === 1 ? 'One line left to fill in.' : left + ' lines left to fill in.';
      try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(fields.map(f => [f.id, f.value])))); } catch (e) { /* not saved */ }
    };
    form.addEventListener('input', () => { msg.textContent = ''; check(); });
    form.addEventListener('submit', e => e.preventDefault());
    document.getElementById('planCopy').addEventListener('click', async () => {
      const text = 'Trade plan, ' + new Date().toLocaleDateString() + '\n\n' + fields.map(f => f.dataset.name + ': ' + (f.value.trim() || '(empty)')).join('\n');
      try { await navigator.clipboard.writeText(text); msg.textContent = 'Copied. Paste it into your notes or journal.'; } catch (e) { msg.textContent = 'Your browser blocked copying. Select the text and copy it by hand.'; }
    });
    let old = null; const clear = document.getElementById('planClear');
    clear.addEventListener('click', () => {
      if (old) { fields.forEach((f, i) => { f.value = old[i]; }); old = null; clear.textContent = 'Clear'; msg.textContent = 'Your text is back.'; }
      else { old = fields.map(f => f.value); fields.forEach(f => { f.value = ''; }); clear.textContent = 'Undo clear'; msg.textContent = 'Cleared.'; }
      check();
    });
    form.addEventListener('input', () => { old = null; clear.textContent = 'Clear'; });
    check();
  }
  const find = document.getElementById('glossaryFind');
  if (find) {
    const rows = [...document.querySelectorAll('.gl dl>div')], none = document.getElementById('glossaryNone');
    find.addEventListener('input', () => {
      const q = find.value.trim().toLowerCase();
      rows.forEach(r => { r.hidden = !r.textContent.toLowerCase().includes(q); });
      document.querySelectorAll('.gl section').forEach(s => { s.hidden = !s.querySelector('dl>div:not([hidden])'); });
      none.hidden = rows.some(r => !r.hidden);
    });
  }
})();
