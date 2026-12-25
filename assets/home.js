/* Homepage: the guess, the flight past six lessons, and one small thing to try at each. */
(() => {
  'use strict';
  const moved = { 'gold-desk': '/desk/', 'event-calendar': '/desk/#event-calendar', labF: '/desk/#labF', methodology: '/method/', cycle: '/method/#cycle', automation: '/method/#automation', curriculum: '/learn/#tracks', 'visual-labs': '/learn/#visual-labs', 'tracker-intro': '/tracker/', 'gold-notes': '/gold-notes/' };
  const follow = () => { const to = moved[location.hash.slice(1)]; if (to) location.replace(to); };
  addEventListener('hashchange', follow); follow();

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, stage = $('#stage'), stops = $$('.stop');
  const clock = (zone, opts) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, ...opts }).format(new Date());
  const hourIn = zone => { const [h, m] = clock(zone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).split(':'); return +h + m / 60; };

  let wall = null;
  const words = [null, ...$$('[data-stamp]').map(e => e.dataset.stamp.split('|'))];
  const start = () => {
    try { wall = window.GoldWall($('#gold'), { calm, words, hour: () => hourIn('Europe/London') }); } catch (e) { console.warn("3D chart unavailable:", e.message); return; }
    stage.classList.add('is-live');
    if (!calm && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => wall.aim(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
    where(true);
  };
  $('#gold').addEventListener('webglcontextlost', e => { e.preventDefault(); stage.classList.remove('is-live'); wall = null; });

  /* scroll position -> place on the chart */
  const rail = $$('.rail a');
  function where(jump) {
    let p = 0; const y = scrollY;
    for (let i = 0; i < stops.length; i++) { const a = stops[i].offsetTop, next = stops[i + 1]; if (!next || y < next.offsetTop) { p = next ? i + Math.max(0, (y - a) / (next.offsetTop - a)) : i; break; } }
    if (wall) wall[jump === true ? 'jump' : 'go'](p);
    const at = Math.round(p); rail.forEach((a, i) => a.toggleAttribute('aria-current', i + 1 === at));
  }
  addEventListener('scroll', where, { passive: true }); addEventListener('resize', where);
  where();
  Promise.race([document.fonts ? Promise.all([document.fonts.load('expanded 800 40px Archivo'), document.fonts.load('500 40px Archivo')]) : 0, new Promise(r => setTimeout(r, 1500))]).then(start, start);

  /* where does gold go next? */
  const title = $('#callTitle'), say = $('#callSay'), picks = $$('[data-call]'), again = $('#callAgain'), names = { up: 'Up', down: 'Down', nowhere: 'Nowhere' };
  let tries = 0, hits = 0;
  picks.forEach(b => b.addEventListener('click', () => {
    const real = Object.keys(names)[Math.floor(Math.random() * 3)], mine = b.dataset.call;
    picks.forEach(x => { x.disabled = true; x.setAttribute('aria-pressed', String(x === b)); }); say.textContent = 'Watch.';
    setTimeout(() => {
      tries++; if (real === mine) hits++;
      title.textContent = names[real] + '.'; say.textContent = (real === mine ? 'You called it. ' : 'You said ' + names[mine].toLowerCase() + '. ') + hits + ' for ' + tries + '.' + (tries > 2 ? ' Guessing gets about 1 in 3.' : '');
      $('.call').hidden = true; again.hidden = false; again.focus({ preventScroll: true });
    }, wall ? wall.call(real) : 0);
  }));
  again.addEventListener('click', () => { if (wall) wall.fresh(tries); title.textContent = 'Where does gold go next?'; say.textContent = ''; again.hidden = true; $('.call').hidden = false; picks.forEach(x => { x.disabled = false; x.setAttribute('aria-pressed', 'false'); }); picks[0].focus({ preventScroll: true }); });

  /* 1. lot size */
  const lot = $('#lot'); const money = () => { const v = +lot.value; $('#lotSize').textContent = v.toFixed(2) + ' lots'; $('#lotMoney').textContent = '$' + Math.round(v * 100); };
  lot.addEventListener('input', money); money();
  /* 2. zoom */
  const zoom = $('#zoom'); zoom.addEventListener('click', () => { const on = zoom.getAttribute('aria-pressed') !== 'true'; zoom.setAttribute('aria-pressed', String(on)); zoom.textContent = on ? 'Go back in' : 'Zoom out'; if (wall) wall.zoom(on); });
  addEventListener('scroll', () => { if (zoom.getAttribute('aria-pressed') === 'true' && Math.abs(scrollY - stops[2].offsetTop) > innerHeight * .6) zoom.click(); }, { passive: true });
  /* 3 and 4. one question each */
  $$('.ask').forEach(q => $$('button', q).forEach(b => b.addEventListener('click', () => { $$('button', q).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('.reply', q.parentElement).textContent = q.dataset.reply; })));
  /* 5. two clocks */
  const tell = () => $$('[data-zone]').forEach(c => { const z = c.dataset.zone, h = hourIn(z), busy = !/Sat|Sun/.test(clock(z, { weekday: 'short' })) && h >= 8 && h < 16; $('b', c).textContent = clock(z, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); $('i', c).textContent = busy ? 'usual hours' : 'quiet'; c.classList.toggle('on', busy); });
  tell(); setInterval(tell, 10000);
  /* 6. carry the answer into the plan */
  const KEY = 'rl-plan-draft', wrong = $('#wrong');
  const draft = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  wrong.value = typeof draft().planInvalid === 'string' ? draft().planInvalid : '';
  wrong.addEventListener('input', () => { try { localStorage.setItem(KEY, JSON.stringify({ ...draft(), planInvalid: wrong.value })); } catch (e) { /* not saved */ } });

  const done = () => { let d; try { d = JSON.parse(localStorage.getItem('rl-lessons-done')) || []; } catch (e) { d = []; } $$('[data-lesson]').forEach(a => { const on = d.includes(a.dataset.lesson); a.classList.toggle('is-done', on); const t = $('small', a); if (t) t.textContent = on ? 'Done' : a.dataset.minutes + ' min'; }); };
  addEventListener('pageshow', done); done();
})();
