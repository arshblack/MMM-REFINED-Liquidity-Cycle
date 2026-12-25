/* The big dates, part of the page itself: no window inside a window. */
(() => {
  'use strict';
  const list = document.getElementById('evList'); if (!list) return;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone, next = document.getElementById('nextUp'), more = document.getElementById('evMore');
  /* a clock time in another city -> the exact moment */
  const moment = (d, t, z) => {
    const guess = Date.parse(d + 'T' + t + ':00Z'), p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(guess).map(x => [x.type, +x.value]));
    return guess - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess);
  };
  const say = (at, o) => new Intl.DateTimeFormat('en-GB', o).format(at), clock = at => say(at, { hour: '2-digit', minute: '2-digit' });
  const day = at => { const s = say(at, { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/'); return Date.UTC(+s[2], s[1] - 1, +s[0]); };
  const away = (at, now) => { const n = Math.round((day(at) - day(now)) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'; };
  const rows = [...list.children].map(li => { const at = moment(li.dataset.d, li.dataset.t, li.dataset.z); li.querySelector('time').dateTime = new Date(at).toISOString(); li.querySelector('b').textContent = say(at, { day: 'numeric' }); li.querySelector('time').lastChild.data = say(at, { month: 'short' }); return { li, at }; });
  let area = '', shown = 6;
  function draw() {
    const now = Date.now(), fits = r => !area || (area === 'big' ? 'big' in r.li.dataset : r.li.dataset.area === area), live = rows.filter(r => r.at > now - 36e5 && fits(r));
    rows.forEach(r => { const i = live.indexOf(r); r.li.hidden = i < 0 || i >= shown; if (i >= 0) r.li.querySelector('.ev-when').innerHTML = '<b>' + clock(r.at) + '</b> ' + away(r.at, now); });
    more.hidden = live.length <= shown;
    const n = live[0]; next.hidden = !n; next.replaceChildren();
    if (!n) { document.getElementById('everyEvent').open = true; return; }
    const make = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
    const left = n.at - now, h = Math.floor(left / 36e5), txt = left <= 0 ? 'Out now' : h < 24 ? h + ' h ' + Math.floor(left % 36e5 / 6e4) + ' min' : away(n.at, now).replace('In ', '');
    next.append(make('span', 'Next up', 'nu-kick'), make('strong', n.li.querySelector('strong').textContent), make('span', say(n.at, { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + clock(n.at)), make('b', txt, 'nu-left'));
  }
  more.addEventListener('click', () => { shown += 8; draw(); });
  document.getElementById('evFilter').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; area = b.dataset.area; shown = 6; [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });
  document.getElementById('calendarLocalZone').textContent = 'Times are yours (' + zone.replace(/_/g, ' ') + ').';
  draw(); setInterval(draw, 30000);
  /* the live chart would swallow a thumb that only wants to scroll past: it wakes on a tap */
  const shield = document.querySelector('.tv-shield');
  if (shield) { shield.addEventListener('click', () => shield.classList.add('off')); if ('IntersectionObserver' in window) new IntersectionObserver(es => { if (!es[0].isIntersecting) shield.classList.remove('off'); }).observe(shield.parentNode); }
})();
(() => {
  'use strict';
  const mount = document.getElementById('calendarWidget');
  if (!mount) return;
  const market = document.getElementById('calendarMarket');
  const importance = document.getElementById('calendarImportance');
  const status = document.getElementById('calendarStatus');
  let timer;
  function render() {
    clearTimeout(timer);
    mount.replaceChildren();
    status.textContent = 'Loading scheduled events from TradingView...';
    const container = document.createElement('div');
    container.className = 'tradingview-widget-container';
    const widget = document.createElement('div');
    widget.className = 'tradingview-widget-container__widget';
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-events.js';
    script.async = true;
    script.textContent = JSON.stringify({ width: '100%', height: 760, colorTheme: 'dark', isTransparent: true, locale: 'en', currencyFilter: market.value, importanceFilter: importance.value });
    script.onerror = () => { status.textContent = 'Calendar unavailable here. Open the source calendar below.'; };
    container.append(widget, script);
    mount.append(container);
    timer = setTimeout(() => { status.textContent = 'If events are not visible, open the source calendar below. Check its timezone before using a release time.'; }, 12000);
  }
  const observer = new MutationObserver(() => {
    const frame = mount.querySelector('iframe');
    if (!frame || frame.dataset.labelled) return;
    frame.dataset.labelled = 'true';
    frame.title = 'TradingView economic calendar: scheduled events';
    frame.addEventListener('load', () => {
      clearTimeout(timer);
      status.textContent = 'Source: TradingView. Times follow your device timezone; open the source calendar to check an event in detail.';
    }, { once: true });
  });
  observer.observe(mount, { childList: true, subtree: true });
  market.addEventListener('change', render);
  importance.addEventListener('change', render);
  const drawer = document.getElementById('everyEvent');
  drawer.addEventListener('toggle', () => { if (drawer.open && !mount.firstChild) render(); });
})();
