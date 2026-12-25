/* The site as an app: install details are valid, lessons open with no connection, and nothing old is served while online. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.SITE_URL || 'http://127.0.0.1:4173';
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await context.newPage();
    await page.goto(base + '/app/');
    const m = await (await page.request.get(base + '/manifest.webmanifest')).json();
    assert.equal(m.display, 'standalone');
    for (const i of m.icons) assert.equal((await page.request.get(base + i.src)).status(), 200, i.src);
    await page.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; });
    await page.waitForTimeout(2500);
    await page.goto(base + '/tracker/'); await page.waitForTimeout(300);
    assert.equal(await page.evaluate(async () => { for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (new URL(r.url).pathname.startsWith('/tracker')) return r.url; return ''; }), '', 'the tracker is never stored');
    await context.setOffline(true);
    for (const [path, words] of [['/learn/start-here/', 'Start with the mechanics'], ['/learn/tracks/hunt-liquidity/sweep-that-isnt/', 'Follow-Through'], ['/', 'Learn to read gold'], ['/no-such-page/', 'Nothing printed here']]) {
      await page.goto(base + path); assert.match((await page.locator('h1').first().textContent()).replace(/\s+/g, ' '), new RegExp(words), path + ' without a connection');
      if (path.startsWith('/learn/')) { assert.notEqual(await page.locator('.lesson-top').evaluate(e => getComputedStyle(e).display), 'block', path + ' keeps its styling'); assert.ok(await page.locator('.cover img').evaluate(i => i.naturalWidth > 0), path + ' keeps its picture'); }
    }
    await page.goto(base + '/learn/start-here/'); await page.keyboard.press('/'); await page.locator('#finderInput').fill('what is a sweep'); await page.keyboard.press('Enter');
    await page.locator('.ask-reply', { hasText: 'Three checks' }).waitFor();
    await context.setOffline(false);
    await page.goto(base + '/app/'); assert.equal(await page.locator('#ways').isVisible(), true);
    console.log('PASS: installable, opens offline, tracker never stored.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
