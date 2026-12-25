/* Ask: answers questions from this site's own words. Runs in the browser; nothing typed is sent anywhere. */
(function (root) {
  'use strict';
  const STOP = new Set('a an the is are am was were be been being do does did to of in on at for with and or but if it its this that these those i im me my you your we our us they them he she so just really very please tell explain me about can could would should will what whats which who whos how when where why there any some have has had get got use using mean means meaning definition define know want need like than then as from by into out up more much many thing things actually go goes going gone went up down worth ok okay hey hi hello dont understand confused simple simply five still'.split(' '));
  const SAME = { stoploss: 'stop loss', sl: 'stop loss', tp: 'take profit', takeprofit: 'take profit', xau: 'xauusd', nfp: 'payrolls news', cpi: 'cpi news', fomc: 'fomc news', ny: 'new york', killzones: 'killzone', robot: 'ea', robots: 'ea', bot: 'ea', algo: 'ea', metatrader: 'mt5', mt4: 'mt5', newbie: 'beginner', noob: 'beginner', starting: 'start', begin: 'start', begins: 'start', telegram: 'telegram community', fvg: 'fair value gap', ob: 'order block', bos: 'break structure', timeframes: 'timeframe', tf: 'timeframe', psychology: 'psychology emotion', emotions: 'emotion', leveraged: 'leverage', rr: 'risk reward', liq: 'liquidity', positions: 'position', holidays: 'holiday', breakouts: 'breakout', christmas: 'christmas holiday', usd: 'dollar', pay: 'cost', payment: 'cost', fee: 'cost', costs: 'cost' };
  const stem = w => w.length < 4 ? w : w.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1').replace(/(ing|ed)$/, m => w.length > 6 ? '' : m).replace(/(.)\1$/, (m, c) => /[bdgmnprt]/.test(c) ? c : m);
  const clean = s => s.toLowerCase().replace(/[’']/g, '').replace(/kill zone/g, 'killzone').replace(/break ?even/g, 'breakeven').replace(/xau\W?usd/g, 'xauusd').replace(/stop[- ]?hunt\w*/g, 'stophunt').replace(/time frame/g, 'timeframe').replace(/timezones?/g, 'time zone');
  const tokens = s => { const out = []; for (const w of clean(s).match(/[a-z0-9.]+/g) || []) for (const p of (SAME[w.replace(/\.$/, '')] || w.replace(/\.+$/, '')).split(' ')) if (p && !STOP.has(p)) out.push(stem(p)); return [...new Set(out)]; };
  const near = (a, b) => { /* one typo allowed in longer words */
    if (a === b) return true; if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1 || (a.length !== b.length && Math.min(a.length, b.length) < 6)) return false;
    let i = 0, j = 0, miss = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++miss > 1) return false; if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; } else if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return miss + (a.length - i) + (b.length - j) <= 1; };

  const TELEGRAM = 'https://t.me/+C0YWOPmOFu02YmVk', money = v => '$' + (Math.abs(v) >= 100 ? Math.round(v).toLocaleString('en-US') : (Math.round(v * 100) / 100).toFixed(2).replace(/\.00$/, ''));
  function clock(q) {
    if (!/\b(open|closed?|time is it|current time|awake|now)\b/.test(q) || /\bwhen\b|what time (do|does|will)|\bhours\b/.test(q)) return null;
    const zones = [['London', 'Europe/London', /london/], ['New York', 'America/New_York', /new york|\bny\b/]].filter(z => z[2].test(q)); if (!zones.length) return null;
    const say = zones.map(([n, z]) => { const f = o => new Intl.DateTimeFormat('en-GB', { timeZone: z, ...o }).format(new Date()), t = f({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), h = +t.slice(0, 2), on = !/Sat|Sun/.test(f({ weekday: 'short' })) && h >= 8 && h < 16; return `It's ${t} in ${n}, ${on ? 'inside' : 'outside'} its usual busy hours.`; });
    return { a: say.join(' ') + ' Holidays can be quiet too.', u: '/learn/tracks/time-the-killzone/when-london-matters/', l: 'Check the clock', more: ['sessions', 'news'] };
  }
  function sums(q) {
    const lots = q.match(/(\d*\.?\d+)\s*(?:lots?\b)/), cash = [...q.matchAll(/\$\s?(\d[\d,]*\.?\d*)|(\d[\d,]*\.?\d*)\s*(?:dollars?|usd|bucks)\b/g)].map(m => +(m[1] || m[2]).replace(/,/g, ''));
    const other = /gbp|eur|jpy|aud|nzd|cad|chf|pips?\b/.test(q); if (other) return null;
    const src = { u: '/tools/#position-calculator', l: 'Open the calculator', more: ['lotrisk', 'mt5check'] }, note = ' That assumes 100 ounces per lot, before costs. Check your broker.';
    if (lots && +lots[1] > 0 && cash.length === 1 && /\b(moves?|rises?|falls?|drops?|goes|up|down|away|stop)\b/.test(q)) return { a: `At ${+lots[1]} ${+lots[1] === 1 ? 'lot' : 'lots'}, a ${money(cash[0])} move in gold is about ${money(lots[1] * 100 * cash[0])}.` + note, ...src };
    /* "risk 50 with a 10 stop", "$10 stop, $50 risk": give each word the number it sits next to */
    const nums = [...q.matchAll(/\d[\d,]*\.?\d*|\.\d+/g)].map(m => ({ v: +m[0].replace(/,/g, ''), at: m.index, end: m.index + m[0].length })), words = w => [...q.matchAll(w)].map(m => ({ at: m.index, end: m.index + m[0].length }));
    const risk = words(/\brisk\w*/g), stop = words(/\bstop( loss)?|\baway\b/g);
    if (!lots && nums.length === 2 && risk.length === 1 && stop.length && !/%|percent|£|€/.test(q)) {
      const gap = (w, n) => n.at >= w.end ? n.at - w.end : w.at - n.end, far = n => Math.min(...stop.map(s => gap(s, n)));
      const [x, y] = nums, straight = gap(risk[0], x) + far(y) <= gap(risk[0], y) + far(x), r = (straight ? x : y).v, d = (straight ? y : x).v;
      if (r > 0 && d > 0 && d < 500) { const v = Math.floor(r / d + 1e-9) / 100; return { a: v >= .01 ? `Risking ${money(r)} with a stop ${money(d)} away is about ${v.toFixed(2)} lots.` + note : `A stop ${money(d)} away is too far for ${money(r)}. Even 0.01 lots would risk about ${money(d)}.` + note, ...src }; }
    }
    return null;
  }
  const CRISIS = /\b(kill(ing)? my ?self|suicid\w*|end (my|it) (life|all)|want to die|dont want to live|hurt(ing)? my ?self|self harm|kms|unalive|better off dead|no (reason|point) (to|in) (live|living)|dont want to (be (here|alive)|wake up)|(cant|cannot) go on)\b/;
  const CALL = [/\b(should|shall|can|do|must) i (buy|sell|go long|go short|long|short)\b(?! my (?!gold|trade|position))/, /\b(should|shall|must) i (close|hold|keep) (my|this|the|it)\b(?! account)/, /\b(buy|sell|long|short)( gold)?( or (buy|sell|long|short))?( gold)? (now|today|tomorrow|tonight|this week)\b/, /\bbuy or sell\b/, /^(go )?(long or short|short or long)\b/, /\bwhat will (gold|price|the price|xauusd|it) do\b/, /\b(is )?(it |now )(is )?a good time to trade\b/, /^is (gold|xauusd|the price|it) (going|about) /, /\b(predict|prediction|forecast|price target)\w*\b/, /\b(will|is|gonna|going to)\b.*\b(gold|xauusd|price|it|market)\b.*\b(go up|go down|going up|going down|rise|fall|drop|crash|pump|dump|bullish|bearish|hit|reach)\b.*\b(today|tomorrow|tonight|next|this week|now|soon|2027)\b/, /\bwhere (is|will) (gold|price|xauusd)\b.*\b(go|going|headed|heading)\b/, /\bgood time to (buy|sell|enter|invest)\b(?!.*mean)/, /\b(todays?|give me|any) (a )?(signal|setup|trade|entry|tip)s?\b/, /\bwill (gold|xauusd|the price|price|it) (go|rise|fall|drop|crash|hit|reach|keep)\b/];
  const ABOUT = /\b(sweep|bias|wick|bos|choch|stop loss|lot|break of structure|order block|gap)\b/;

  /* the exact moment of a clock time in another city */
  function moment(d, t, z) { const g = Date.parse(d + 'T' + t + ':00Z'), p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(g).map(x => [x.type, +x.value])); return g - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - g); }
  const NEWS = [['jobs', /\b(nfp|payrolls?|jobs report|non ?farm)\b/], ['cpi', /\b(cpi|inflation (data|report|release|number))\b/], ['fed', /\b(fomc|fed|federal reserve|powell|rate decision)\b/], ['pce', /\bpce\b/], ['ppi', /\bppi\b/], ['ecb', /\becb\b/], ['boe', /\b(boe|bank of england)\b/]];
  function dates(q, ev, now) {
    if (!ev || !/\b(when|next|today|tomorrow|date|dates|this week|upcoming|coming)\b/.test(q)) return null;
    const hit = NEWS.find(n => n[1].test(q)); if (!hit && !/\b(news|events?|releases?|calendar)\b/.test(q)) return null;
    const e = ev.dates.map(x => ({ ...x, at: moment(x.d, x.t, x.z) })).find(x => x.at > now && (hit ? x.k === hit[0] : ev.kinds[x.k].big)); if (!e) return null;
    const say = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(e.at).replace(/,? at /, ', ');
    return { a: `${hit ? 'The next' : 'The next big one is the'} ${ev.kinds[e.k].name}${hit ? ' is' : ','} on ${say}, your time. Dates can change, so check the calendar on the day.`, u: '/desk/#event-calendar', l: 'Open the calendar', more: ['news', 'moves'] };
  }

  function create(data) {
    const entries = data.answers, byId = Object.fromEntries(entries.map(e => [e.id, e]));
    const shapes = entries.map(e => ({ e, asks: e.ask.map(tokens), said: e.ask.map(a => new Set(clean(a).match(/[a-z0-9]+/g) || [])), all: new Set(e.ask.flatMap(tokens)) }));
    const df = {}; shapes.forEach(s => s.all.forEach(t => { df[t] = (df[t] || 0) + 1; }));
    const DULL = new Set(['trade', 'gold', 'market', 'chart', 'good', 'best', 'better', 'trader']), weight = t => Math.log(1 + shapes.length / (df[t] || .6)) * (DULL.has(t) ? .3 : 1), sum = l => l.reduce((n, t) => n + weight(t), 0);
    const terms = data.terms.map(t => ({ t, names: [t.t.replace(/\(.*?\)/g, ''), ...t.m].flatMap(n => n.split('/')).map(tokens).filter(n => n.length) }));
    const has = (list, t) => list.some(x => near(x, t));
    const bare = s => new Set(clean(s).match(/[a-z0-9]+/g) || []), alike = (a, b) => { let n = 0; a.forEach(w => { if (b.has(w)) n++; }); return n / (a.size + b.size - n || 1); };
    function curated(q, text) {
      let best = null; const said = bare(text);
      for (const s of shapes) if (s.said.some(w => alike(w, said) > .85)) return { score: 2, cover: 1, e: s.e };
      for (const s of shapes) for (const [i, ask] of s.asks.entries()) {
        const hit = q.filter(t => has(ask, t)); if (!hit.length) continue;
        const cover = sum(hit) / sum(q), back = sum(ask.filter(t => has(q, t))) / sum(ask); if (back < .5 && q.every(t => DULL.has(t))) continue; const wide = sum(q.filter(t => has([...s.all], t))) / sum(q);
        const score = cover * .45 + back * .3 + wide * .25 + alike(s.said[i], said) * .12; if (!best || score > best.score) best = { score, cover: wide, e: s.e };
      }
      return best;
    }
    const pack = e => ({ a: e.a, u: e.u, l: e.l, more: e.more });
    function quick(text, last) {
      const raw = clean(text).trim(); let q = tokens(text);
      if (CRISIS.test(raw)) return { a: "Please stop here and talk to someone right now. Call your local emergency number, or find a crisis line for your country at findahelpline.com. No trade or loss is worth your life.", u: 'https://findahelpline.com', l: 'Find a crisis line', more: [], calm: true };
      if (/^(thanks?|thank you|thx|cheers|cool|nice|great|gg)\b/.test(raw) && q.length < 3) return { a: 'Any time. What else?', more: ['start', 'sweep', 'size'] };
      if (!q.length && /^(hi|hey|hello|yo|good (morning|evening))\b/.test(raw)) return { a: 'Hi. Ask me anything about the lessons.', more: ['start', 'sweep', 'size'] };
      if (!ABOUT.test(raw) && !/^(why|how) (is|did|does|has|do)\b|\b(ea|robot|bot|course|software)\b/.test(raw) && CALL.some(r => r.test(raw))) return { a: "I don't call trades, and I can't see where price goes next. Nobody can. I can help you check the news, or write down what would prove your idea wrong.", u: '/desk/#event-calendar', l: "Check today's news", more: ['plan', 'bias', 'moves'] };
      const made = sums(raw) || dates(raw, data.events, Date.now()) || clock(raw); if (made) return made;
      const exact = curated(q, text); if (exact && exact.score === 2) return pack(exact.e);
      if (!q.length && !last) return null;
      if (last && (q.length === 0 || /^(why|how|how come|and|but|so|example|give me an example|what about it|more|tell me more|explain|what do you mean)\b/.test(raw) && q.length < 2)) return { retry: true, q: [...tokens(last), ...q] };
      if (q.every(t => DULL.has(t)) && raw.split(/\s+/).length < 3) return { a: 'Tell me a bit more and I can help. You could ask one of these.', more: ['start', 'moves', 'sessions'], keep: true };
      const name = terms.find(({ names }) => names.some(n => n.length === q.length && n.every(t => has(q, t)))), best = curated(q, text);
      if (name && best && best.e.id === 'fvgob' && !/lesson|course|when/.test(raw)) best.score = 0;
      if (best && best.score >= .62 && best.cover >= .5) return pack(best.e);
      if (name) return { a: name.t.p + ' It does not mean: ' + name.t.n.charAt(0).toLowerCase() + name.t.n.slice(1), u: name.t.u || '/learn/glossary/#' + name.t.id, l: name.t.u ? 'Learn more' : 'Glossary', more: [], pic: name.t.id };
      return { q, weak: best && best.score >= .5 && best.cover >= .5 ? pack(best.e) : null };
    }
    function passage(q, list) {
      if (!q.length) return null; const n = list.length, freq = {}; list.forEach(p => p.words.forEach(w => { freq[w] = (freq[w] || 0) + 1; }));
      const idf = t => Math.log(1 + n / ((freq[t] || 0) + .5)), total = q.reduce((s, t) => s + idf(t), 0); let best = null;
      for (const p of list) { const hit = q.filter(t => p.words.has(t)); if (!hit.length || (q.length > 1 && hit.length < 2)) continue; const cover = hit.reduce((s, t) => s + idf(t), 0) / total, score = cover + (q.filter(t => p.head.has(t)).length / q.length) * .25 - Math.min(.15, p.text.length / 6000); if (cover >= .68 && (!best || score > best.score)) best = { score, p }; }
      if (!best) return null; const parts = best.p.text.match(/[^.!?]+[.!?]+["”’)]*(?:\s+|$)/g) || [best.p.text], fit = s => { const w = new Set(tokens(s)); return q.reduce((n, t) => n + (w.has(t) ? idf(t) : 0), 0); };
      let from = 0; parts.forEach((s, i) => { if (fit(s) > fit(parts[from]) + .01) from = i; }); while (from && /^["“]?(that|this|it|its|they|those|these|but|and|so|only|which|neither|both|do|treat)\b/i.test(parts[from].trim())) from--;
      let text = ''; for (const s of parts.slice(from)) { if (text && (text + s).length > 300) break; text += s; }
      return { a: text.trim(), u: best.p.url, l: best.p.title, more: [], quote: true };
    }
    const none = { a: "That isn't in the lessons yet, and I won't make something up. Arshly can answer you on Telegram.", u: TELEGRAM, l: 'Ask on Telegram', more: ['start', 'sweep', 'size'], none: true };
    async function answer(text, last, load) {
      let r = quick(text, last); if (!r) return none;
      if (r.retry) { /* "why?" gets the fuller passage from the lesson behind the last answer */
        const before = quick(last, ''), list = (load ? await load().catch(() => []) : []).filter(x => before && before.u && x.url.split('#')[0] === before.u.split('#')[0]);
        const p = before && before.a && passage(tokens(last), list); return p || { a: 'Ask that as a full question and I can look it up.', more: before && before.more ? before.more : ['start', 'sweep', 'size'], keep: true }; }
      if (r.a) return r;
      if (r.weak) return r.weak;
      const p = load ? passage(r.q, await load().catch(() => [])) : null; return p || none;
    }
    return { answer, byId, tokens };
  }
  /* read the full lessons and notes only when a question needs them */
  function reader(data) {
    let job; const pages = data.pages.filter(p => /^(Lesson|Gold Note)/.test(p.k));
    return () => job || (job = Promise.all(pages.map(async pg => {
      const r = await fetch(pg.u); if (!r.ok) return []; const doc = new DOMParser().parseFromString(await r.text(), 'text/html'), art = doc.querySelector('article'); if (!art) return [];
      const out = []; let head = '', id = ''; for (const n of art.children) {
        if (n.tagName === 'H2') { head = n.textContent.trim(); id = n.id; continue; }
        if (/^(exercise|observation checklist|knowledge check|risk note|sources|worked example|recap|using the same)/i.test(head)) continue;
        for (const b of n.matches('p') ? [n] : n.matches('ul,ol') ? n.children : []) { const lead = b.firstElementChild, bold = lead && lead.tagName === 'STRONG' && b.textContent.trim().startsWith(lead.textContent.trim()) ? lead.textContent.trim() : ''; let text = b.textContent.trim(); if (bold && /[.](["”]?)$/.test(bold)) text = bold.replace(/[.](["”]?)$/, '$1:') + text.slice(bold.length); text = text.replace(/\s+/g, ' ').trim(); if (text.length > 60) out.push({ text, words: new Set(tokens(text + ' ' + head)), head: new Set(tokens(head)), url: pg.u + (id ? '#' + id : ''), title: pg.t }); }
      } return out;
    })).then(l => l.flat()).catch(e => { job = null; throw e; }));
  }
  const api = { create, reader }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RLAsk = api;
})(typeof window === 'undefined' ? globalThis : window);
