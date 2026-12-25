---
layout: null
permalink: /sw.js
---
/* Lets the site open without signal. Always tries the network first, so nobody is stuck on an old page. */
const VERSION = 'rl-{{ site.time | date: "%s" }}';
const CORE = ['/', '/learn/', '/tools/', '/desk/', '/method/', '/learn/glossary/', '/gold-notes/', '/app/', '/search.json', '/404.html', '/assets/glyphs.svg', '/assets/fonts/archivo.woff2'{% for s in site.data.journey %}, '{{ s.url }}', '/assets/covers/{{ forloop.index }}.jpg'{% endfor %}{% for v in site.data.lesson_visuals %}, '/assets/lesson-visuals/{{ v[0] }}-step-4.svg'{% endfor %}, '/assets/lesson.css', '/assets/learning-labs.css', '/assets/lesson-visuals.css', '/assets/pip-game.css', '/assets/calculators.css', '/assets/site.css', '/assets/page.css', '/assets/home.css', '/assets/editorial.css', '/assets/calculators.js', '/assets/position-calculator.js', '/assets/learning-labs.js', '/assets/lesson-visuals.js', '/assets/lesson-outline.js', '/assets/pip-game.js', '/assets/site-nav.js', '/assets/ask.js', '/assets/site.js', '/assets/tools.js', '/assets/gold/plaster.webp', '/assets/gold/tray-empty.webp', '/assets/gold/tray-hot.webp', '/assets/gold/tray-gold.webp', '/assets/gold/plate-a.webp', '/assets/gold/t-learn.webp', '/assets/gold/t-tools.webp', '/assets/gold/t-desk.webp', '/assets/gold/t-clock.webp', '/assets/gold/t-gloss.webp', '/assets/gold/t-ounce.webp', '/assets/gold/t-days.webp', '/assets/gold/t-press.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled(CORE.map(u => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rl-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/tracker')) return; /* the tracker signs people in: never stored */
  const keep = res => { if (res.ok && res.type === 'basic') { const copy = res.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(r, copy)).catch(() => {})); } return res; };
  const page = r.mode === 'navigate';
  e.respondWith(fetch(r).then(keep).catch(async () => (await caches.match(r, { ignoreSearch: true })) || (page && await caches.match('/404.html')) || Response.error()));
});
