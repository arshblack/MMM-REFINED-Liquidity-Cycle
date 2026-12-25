(function () {
  'use strict';
  const outline = document.getElementById('lessonOutline');
  if (!outline) return;
  const headings = [...document.querySelectorAll('article > h2')];
  if (headings.length < 3) return;
  const list = outline.querySelector('ol');
  headings.forEach((heading, index) => {
    if (!heading.id) heading.id = `lesson-section-${index + 1}`;
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent.replace(/^\d+\.\s*/, '');
    item.append(link);
    list.append(item);
  });
  const firstLab = document.querySelector('article > .foundation-lab, article > .market-lab, article > .learning-lab');
  if (firstLab && !document.querySelector('article > .quick') && firstLab.compareDocumentPosition(headings[0]) & Node.DOCUMENT_POSITION_FOLLOWING) {
    firstLab.after(outline);
  } else {
    const title = document.querySelector('article > h1');
    const quick = document.querySelector('article > .quick');
    if (quick) quick.after(outline);
    else if (title) title.after(outline);
  }
  outline.hidden = false;
  outline.open = false;

  /* Compact lesson: diagram, one thing to try, questions. The full text folds into one drawer. */
  const article = document.querySelector('article[data-compact]');
  const track = document.querySelector('article[data-track]');
  if (track) { /* track pages: opening line and lesson list first, the background in a drawer */
    const end = track.querySelector(':scope > .author-signoff'), all = []; for (let n = outline.nextElementSibling; n && n !== end; n = n.nextElementSibling) all.push(n);
    const at = all.findIndex(n => n.tagName === 'H2' && /^the lessons/i.test(n.textContent.trim()));
    if (end && at > -1) {
      const show = [all.find(n => n.tagName === 'P'), all[at]]; for (let i = at + 1; i < all.length && all[i].tagName !== 'H2'; i++) show.push(all[i]);
      const more = document.createElement('details'); more.className = 'full'; const s = document.createElement('summary'); s.textContent = 'About this track'; more.append(s); outline.remove();
      all.filter(n => !show.includes(n)).forEach(n => more.append(n)); end.before(...show, more);
    }
  }
  if (!article) return;
  const quick = article.querySelector(':scope > .quick'), finish = article.querySelector(':scope > .finish');
  if (!quick || !finish) return;
  const body = [];
  for (let n = quick.nextElementSibling; n && n !== finish; n = n.nextElementSibling) body.push(n);
  const front = [
    ...body.filter(n => n.matches('.lesson-visual')),
    ...(body.some(n => n.matches('.foundation-lab')) ? body.filter(n => n.matches('.foundation-lab')) : body.filter(n => /^lab[A-F]$/.test(n.id)).slice(0, 1))
  ];
  const part = name => { const h = body.findIndex(n => n.tagName === 'H2' && name.test(n.textContent.trim())); if (h < 0) return []; const out = [body[h]]; for (let i = h + 1; i < body.length && body[i].tagName !== 'H2'; i++) if (body[i].tagName !== 'HR') out.push(body[i]); return out; };
  const after = [...part(/^knowledge check/i), ...part(/^risk note/i)];
  const full = document.createElement('details'); full.className = 'full'; full.id = 'full-lesson';
  const bar = document.createElement('summary'), mins = document.createElement('small'); bar.append('Read the full lesson'); mins.textContent = article.dataset.minutes + ' min'; bar.append(mins); full.append(bar);
  body.filter(n => !front.includes(n) && !after.includes(n)).forEach(n => full.append(n));
  finish.before(...front, full, ...after);
  const reveal = () => { const t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t && full.contains(t)) { full.open = true; t.scrollIntoView(); } };
  addEventListener('hashchange', reveal); reveal();
  outline.addEventListener('click', e => { if (e.target.closest('a')) setTimeout(reveal); });
})();
