/* Shared helpers: search, tap-to-explain terms, lesson progress, hidden quiz answers. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* current page in the menus */
  const here = location.pathname;
  const section = here.startsWith('/learn') ? 'learn' : here.startsWith('/tools') || here.startsWith('/tracker') ? 'tools' : here.startsWith('/desk') ? 'desk' : here === '/' ? 'home' : '';
  $$('.tabbar [data-tab]').forEach(a => { if (a.dataset.tab === section) a.setAttribute('aria-current', 'page'); });
  $$('.sn-links a').forEach(a => { if (a.pathname === here) a.setAttribute('aria-current', 'page'); });

  /* reading progress */
  const bar = $('.read-progress');
  if (bar) {
    const paint = () => { const t = document.documentElement.scrollHeight - innerHeight; bar.style.width = (t > 0 ? Math.min(100, scrollY / t * 100) : 0) + '%'; };
    addEventListener('scroll', paint, { passive: true }); paint();
  }

  /* lesson progress: stored only in this browser */
  const KEY = 'rl-lessons-done';
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  let done = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* private mode: progress lasts for this page only */ } };
  function showProgress() {
    $$('.lesson-dots [data-lesson]').forEach(i => i.classList.toggle('is-done', done.includes(i.dataset.lesson)));
    $$('[data-done]').forEach(b => { const on = done.includes(b.dataset.done); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '✓ Done. Tap to undo' : 'Mark lesson as done'; });
    $$('.start-path').forEach(list => {
      const items = $$('[data-lesson]', list);
      const next = items.find(a => !done.includes(a.dataset.lesson));
      let count = 0;
      items.forEach((a, i) => {
        const on = done.includes(a.dataset.lesson); if (on) count++;
        a.classList.toggle('is-done', on); a.classList.toggle('is-next', count > 0 && a === next);
        $('.n', a).textContent = on ? '✓' : i + 1;
        $('.t', a).textContent = on ? 'Done' : a.dataset.minutes + ' min';
      });
      $$('[data-meter]').forEach(m => {
        m.hidden = false; $$('[data-ingot]', m).forEach(i => i.classList.toggle('is-done', done.includes(i.dataset.ingot)));
        $('[data-count]', m).textContent = count === 0 ? 'Finish a lesson to cast your first gold bar.' : count === items.length ? 'All ' + count + ' bars cast. You finished the path.' : count + ' of ' + items.length + ' lessons done.';
        $('[data-reset]', m).hidden = count === 0;
      });
      $$('[data-continue]').forEach(a => {
        if (!a.dataset.home) { a.dataset.home = a.getAttribute('href'); a.dataset.label = a.textContent; }
        if (count === 0) { a.href = a.dataset.home; a.textContent = a.dataset.label; }
        else if (next) { a.href = next.getAttribute('href'); a.textContent = 'Continue with lesson ' + (items.indexOf(next) + 1); }
        else { a.href = '/tools/#plan'; a.textContent = 'Write a trade plan'; }
      });
    });
  }
  $$('[data-done]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.done; done = done.includes(id) ? done.filter(x => x !== id) : [...done, id]; save(); showProgress(); }));
  $$('[data-reset]').forEach(b => b.addEventListener('click', () => { done = []; save(); showProgress(); }));
  addEventListener('pageshow', () => { done = load().length ? load() : done; showProgress(); });
  showProgress();

  /* knowledge checks: let the reader answer before seeing the answer */
  const check = $$('article > h2, article > .full > h2').find(h => /^knowledge check/i.test(h.textContent.trim()));
  if (check) {
    let box = null;
    for (let n = check.nextElementSibling; n && !/^(H2|HR)$/.test(n.tagName);) {
      const next = n.nextElementSibling;
      const isQuestion = n.tagName === 'P' && n.firstElementChild && n.firstElementChild.tagName === 'STRONG' && /^\d+\./.test(n.textContent.trim());
      if (isQuestion) { box = document.createElement('details'); box.className = 'answer'; const s = document.createElement('summary'); s.textContent = 'Show the answer'; box.append(s); n.after(box); }
      else if (box) box.append(n);
      n = next;
    }
  }

  /* search + terms share one small index */
  const finder = $('#finder'), sheet = $('#termSheet');
  if (!finder || !finder.showModal) return;
  let index;
  const getIndex = () => index || (index = fetch(finder.dataset.index).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { index = null; throw e; }));
  [finder, sheet].forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.value === 'close') { e.preventDefault(); d.close(); } }));

  function openTerm(t) {
    if (finder.open) finder.close();
    $('#termTitle').textContent = t.t; $('#termPlain').textContent = t.p; $('#termNot').textContent = t.n;
    const link = $('#termLink'); link.href = t.u && t.u.split('#')[0] !== here ? t.u : '/learn/glossary/#' + t.id;
    link.textContent = link.pathname === '/learn/glossary/' ? 'See the glossary' : 'Learn more';
    sheet.showModal();
  }
  const input = $('#finderInput'), results = $('#finderResults');
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const row = (title, sub, act) => { const el = make(typeof act === 'string' ? 'a' : 'button'); if (typeof act === 'string') { el.href = act; el.addEventListener('click', () => finder.close()); } else { el.type = 'button'; el.className = 'hit'; el.addEventListener('click', act); } el.append(title, make('small', '', sub)); return el; };
  const label = text => make('p', '', text);
  const oops = () => results.replaceChildren(label('That could not load. Check your connection and try again.'));
  let brain, read, last = '', turn = 0;
  const think = data => { if (!brain && window.RLAsk) { brain = RLAsk.create(data); read = RLAsk.reader(data); } return brain; };
  const chips = ids => { const box = make('div', 'asks'); ids.forEach(id => { const e = brain.byId[id]; if (!e) return; const b = make('button', '', e.ask[0]); b.type = 'button'; b.addEventListener('click', () => ask(e.ask[0])); box.append(b); }); return box; };
  function find(data, q) {
    const words = q.split(/\s+/);
    const rank = (title, text) => { const t = title.toLowerCase(), all = t + ' ' + text.toLowerCase(); return !words.every(w => all.includes(w)) ? 0 : t.startsWith(q) ? 4 : t.includes(q) ? 3 : words.every(w => t.includes(w)) ? 2 : 1; };
    const hits = (list, f) => list.map(x => [f(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    return { terms: hits(data.terms, t => rank(t.t + ' ' + t.m.join(' '), t.p)).slice(0, 5), pages: hits(data.pages, p => rank(p.t, p.x)).slice(0, 8) };
  }

  /* typing: matching words and pages. Enter or Ask: an answer. */
  async function search() {
    const mine = ++turn, q = input.value.trim().toLowerCase();
    let data; try { data = await getIndex(); } catch (e) { if (mine === turn) oops(); return; }
    if (mine !== turn || !think(data)) return;
    if (!q) {
      const local = data.answers.filter(a => a.u.split('#')[0] === here && here !== '/' && here !== '/learn/').slice(0, 4).map(a => a.id);
      results.replaceChildren(label('Ask in your own words. Answers come from the lessons, and what you type stays on your device.'), chips(local.length > 1 ? local : ['start', 'sweep', 'size', 'sessions'])); return;
    }
    const { terms, pages } = find(data, q), out = [];
    if (terms.length) out.push(label('Words'), ...terms.map(t => row(t.t, t.p, () => openTerm(t))));
    if (pages.length) out.push(label('Pages and tools'), ...pages.map(p => row(p.t, p.k, p.u)));
    results.replaceChildren(...(out.length ? out : [label('Press Ask for an answer.')]));
  }
  async function ask(text) {
    text = text.trim(); if (!text) { input.focus(); return; }
    const mine = ++turn; input.value = '';
    if (matchMedia('(pointer:coarse)').matches) input.blur();
    let data, r; const wait = setTimeout(() => { if (mine === turn) results.replaceChildren(label('Looking through the lessons…')); }, 250);
    try { data = await getIndex(); if (!think(data)) throw new Error('ask'); r = await brain.answer(text, last, read); } catch (e) { clearTimeout(wait); if (mine === turn) oops(); return; }
    clearTimeout(wait); if (mine !== turn) return;
    if (!r.none && !r.keep) last = text;
    const box = make('div', 'pour' + (r.none || r.calm ? ' is-steel' : '')), reply = make('p', 'ask-reply');
    if (r.calm) reply.textContent = r.a; else r.a.split(' ').forEach((w, i) => { const s = make('span', '', w); s.style.setProperty('--i', Math.min(i, 60)); reply.append(s, ' '); });
    if (r.quote) reply.classList.add('is-quote');
    box.append(make('p', 'ask-said', text), make('i', 'ask-bar'), reply);
    if (r.u) { const a = make('a', 'ask-src', r.quote ? 'From “' + r.l + '”' : r.l); a.href = r.u; if (/^https/.test(r.u)) { a.target = '_blank'; a.rel = 'noopener'; } else a.addEventListener('click', () => finder.close()); box.append(a); }
    results.replaceChildren(box, chips(r.more)); results.scrollTop = 0;
    if (matchMedia('(pointer:coarse)').matches) { reply.tabIndex = -1; reply.focus({ preventScroll: true }); } else input.focus();
  }
  const openSearch = () => { if (sheet.open) sheet.close(); input.value = ''; last = ''; finder.showModal(); input.focus(); search(); };
  $$('[data-open-search]').forEach(b => b.addEventListener('click', openSearch));
  input.addEventListener('input', search);
  $('#finderForm').addEventListener('submit', e => { if (e.submitter && e.submitter.value === 'close') return; e.preventDefault(); ask(input.value); });
  addEventListener('keydown', e => { if (e.key === '/' && !finder.open && !sheet.open && !(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !finder.contains(document.activeElement))) { e.preventDefault(); openSearch(); } });

  /* first use of each term in a lesson or note becomes tappable */
  const article = $('article');
  if (article && here !== '/learn/') getIndex().then(data => {
    const words = data.terms.flatMap(t => t.m.map(m => [m, t])).sort((a, b) => b[0].length - a[0].length);
    if (!words.length) return;
    const re = new RegExp('(?<![\\w-])(' + words.map(w => w[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\w-])', 'i');
    const used = new Set();
    const skip = 'a,button,summary,h1,h2,h3,table,code,svg,label,figure,.learning-lab,.foundation-lab,.market-lab,.finish,.author-signoff,.article-next,.term';
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) if (!walker.currentNode.parentElement.closest(skip) && walker.currentNode.parentElement.closest('p,li')) nodes.push(walker.currentNode);
    nodes.forEach(first => {
      let node = first, from = 0;
      while (node) {
        const m = re.exec(node.data.slice(from)); if (!m) return;
        const term = words.find(w => w[0].toLowerCase() === m[1].toLowerCase())[1], at = from + m.index;
        if (used.has(term.id)) { from = at + m[1].length; continue; }
        used.add(term.id);
        const hit = node.splitText(at), rest = hit.splitText(m[1].length), b = document.createElement('button');
        b.type = 'button'; b.className = 'term'; b.textContent = hit.data; b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', () => openTerm(term));
        hit.replaceWith(b); node = rest; from = 0;
      }
    });
  }).catch(() => { /* lessons read fine without the helper */ });
})();
