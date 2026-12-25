const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.SITE_URL || 'http://127.0.0.1:4173';
const pages = ['/', '/learn/', '/learn/start-here/', '/learn/glossary/', '/tools/', '/desk/', '/method/', '/gold-notes/', '/gold-notes/what-is-xauusd/', '/gold-notes/gold-pips-points/', '/gold-notes/what-moves-gold/', '/learn/tracks/read-structure/', '/learn/tracks/hunt-liquidity/', '/learn/tracks/time-the-killzone/', '/learn/tracks/master-the-mind/', '/learn/tracks/read-structure/h1-bias-before-m15/', '/learn/tracks/hunt-liquidity/what-a-sweep-does-not-prove/', '/learn/tracks/hunt-liquidity/sweep-that-isnt/', '/learn/tracks/time-the-killzone/when-london-matters/', '/learn/tracks/master-the-mind/pre-trade-journal/', '/tracker/', '/app/'];

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 360, height: 780 } });
    await context.route(/tradingview|googleapis|gstatic|frankfurter|jsdelivr|supabase/, r => r.abort());
    const page = await context.newPage();
    page.on('pageerror', e => { if (!page.url().includes('/tracker/')) errors.push(page.url() + ' ' + e.message); });

    const links = new Map();
    for (const route of pages) {
      for (const width of [360, 820, 1280]) {
        await page.setViewportSize({ width, height: 780 });
        const res = await page.goto(base + route);
        assert.equal(res.status(), 200, route);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(wide <= 1, `${route} at ${width}px overflows by ${wide}px`);
      }
      const ids = await page.evaluate(() => [...document.querySelectorAll('[id]')].map(e => e.id));
      assert.equal(ids.length, new Set(ids).size, route + ' has duplicate ids: ' + ids.filter((x, i) => ids.indexOf(x) !== i));
      assert.equal(await page.locator('h1:visible').count(), 1, route + ' needs one h1');
      for (const href of await page.evaluate(() => [...document.querySelectorAll('a[href]')].filter(a => a.origin === location.origin).map(a => a.pathname + a.hash))) links.set(href, route);
    }
    for (const [href, from] of links) {
      const [path, hash] = href.split('#');
      const res = await context.request.get(base + path);
      assert.equal(res.status(), 200, `${from} links to missing ${href}`);
      if (hash) assert.ok((await res.text()).includes(`id="${hash}"`) || /^lesson-section/.test(hash), `${from} links to missing anchor ${href}`);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    for (const [old, now] of [['gold-desk', '/desk/'], ['event-calendar', '/desk/#event-calendar'], ['labF', '/desk/#labF'], ['methodology', '/method/'], ['visual-labs', '/learn/#visual-labs'], ['curriculum', '/learn/#tracks']]) {
      await page.goto('about:blank'); await page.goto(base + '/#' + old); await page.waitForURL(base + now);
    }

    /* homepage: tools at each stop, progress, plan hand-over */
    await page.goto(base + '/');
    assert.equal(await page.locator('h1').textContent(), 'Learn to read gold.');
    assert.equal(await page.locator('a.look').getAttribute('href'), '#start');
    await page.locator('#lot').fill('0.5');
    assert.equal(await page.locator('#lotMoney').textContent(), '$50');
    await page.locator('#stop-4 .ask button').first().click();
    assert.match(await page.locator('#stop-4 .reply').textContent(), /closed past the line/);
    assert.match(await page.locator('[data-zone="Europe/London"] b').textContent(), /^\d\d:\d\d$/);
    await page.locator('#wrong').fill('H1 closes below the last low');
    await page.goto(base + '/tools/');
    assert.equal(await page.locator('#planInvalid').inputValue(), 'H1 closes below the last low');
    await page.evaluate(() => localStorage.removeItem('rl-plan-draft'));

    await page.goto(base + '/learn/start-here/');
    await page.locator('[data-done]').click();
    assert.equal(await page.locator('[data-done]').getAttribute('aria-pressed'), 'true');
    await page.goto(base + '/');
    assert.equal(await page.locator('#start .go small').textContent(), 'Done');
    await page.goto(base + '/learn/');
    assert.equal(await page.locator('[data-count]').textContent(), '1 of 6 lessons done.');
    await page.locator('[data-reset]').click();
    assert.match(await page.locator('[data-count]').textContent(), /first gold bar/);

    /* long lesson text folds away, and links into it open it */
    await page.goto(base + '/learn/tracks/hunt-liquidity/sweep-that-isnt/');
    assert.equal(await page.locator('#dtree-sec').isVisible(), false);
    await page.locator('#full-lesson > summary').click();
    assert.ok(await page.locator('#dtree-sec').isVisible());
    await page.goto('about:blank'); await page.goto(base + '/learn/tracks/hunt-liquidity/sweep-that-isnt/#dtree-sec');
    assert.ok(await page.locator('#dtree-sec').isVisible());

    await page.locator('.tabbar [data-open-search]').click();
    await page.locator('#finderInput').fill('pip');
    await page.locator('#finderResults .hit').first().click();
    assert.equal(await page.locator('#termTitle').textContent(), 'Pip');
    await page.locator('#termSheet button').click();
    await page.keyboard.press('/');
    await page.locator('#finderInput').fill('zzzz');
    await page.getByText('Press Ask for an answer').waitFor();
    await page.locator('#finderInput').fill('whats a sweep?'); await page.keyboard.press('Enter');
    await page.locator('.ask-reply', { hasText: 'Three checks: wick, close, follow-through' }).waitFor();
    await page.locator('.asks button').first().click();
    await page.locator('.ask-reply', { hasText: 'The close.' }).waitFor();
    await page.locator('#finderInput').fill('who won the world cup'); await page.keyboard.press('Enter');
    await page.locator('.pour.is-steel', { hasText: "isn't in the lessons yet" }).waitFor();
    await page.keyboard.press('Escape'); await page.keyboard.press('/');
    assert.ok(await page.locator('#finder').isVisible(), 'the / shortcut reopens the box');
    await page.keyboard.press('Escape');

    await page.goto(base + '/learn/tracks/hunt-liquidity/what-a-sweep-does-not-prove/');
    await page.locator('.term').first().click();
    assert.ok(await page.locator('#termSheet').evaluate(d => d.open));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.answer').count(), 3);
    assert.equal(await page.locator('.answer p').first().isVisible(), false);
    await page.locator('.answer summary').first().click();
    assert.equal(await page.locator('.answer p').first().isVisible(), true);

    await page.goto(base + '/tools/');
    assert.match(await page.locator('#planState').textContent(), /Not ready/);
    for (const box of await page.locator('#planForm textarea').all()) await box.fill('test');
    assert.match(await page.locator('#planState').textContent(), /documented/);
    await page.reload();
    assert.equal(await page.locator('#planInvalid').inputValue(), 'test');
    await page.locator('#planClear').click();
    assert.match(await page.locator('#planState').textContent(), /Not ready/);
    await page.locator('#planClear').click();
    assert.equal(await page.locator('#planInvalid').inputValue(), 'test');

    await page.goto(base + '/learn/glossary/');
    await page.locator('#glossaryFind').fill('sweep');
    assert.ok(await page.locator('#sweep').isVisible());
    assert.equal(await page.locator('#spread').isVisible(), false);

    await page.goto(base + '/method/');
    await page.locator('.pillar').first().click();
    assert.ok(await page.locator('#pillarModal').isVisible());

    const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const still = await plain.newPage();
    await still.goto(base + '/');
    assert.ok(await still.locator('#stop-6 .go').isVisible(), 'lessons work without JavaScript');
    assert.deepEqual(errors, []);
    console.log(`PASS: ${pages.length} pages at 3 widths, ${links.size} internal links, progress, search, terms, quiz, plan, glossary, redirects.`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
