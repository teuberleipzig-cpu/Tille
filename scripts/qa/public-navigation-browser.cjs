// Run against a compose-site.mjs output served on loopback. No production writes.
// PLAYWRIGHT_MODULE may point to an externally installed playwright package.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const base = process.argv[2] || 'http://127.0.0.1:4173';
const output = path.resolve(process.argv[3] || 'browser-results');
if (!['127.0.0.1', 'localhost'].includes(new URL(base).hostname)) throw Error('Loopback preview required');
const results = [], resources = [], posts = [];
let page, width;
const url = value => new URL(value, base).href;
const active = () => page.evaluate(() => document.activeElement.className);
const shot = name => page.screenshot({ path: path.join(output, `${width}-${name}.png`) });
const goto = async route => { await page.goto(url(route)); await page.locator('[data-site-back-to-top]').waitFor(); await page.waitForFunction(() => document.documentElement.classList.contains('mobile-navigation-ready')); await page.waitForLoadState('networkidle'); };
const scroll = async () => {
  // Short real pages need a shorter browser window to exercise actual scrolling.
  if (await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)) await page.setViewportSize({ ...page.viewportSize(), height: 420 });
  await page.mouse.move(100, 300); await page.mouse.wheel(0, 1800); await page.waitForTimeout(250);
  assert.ok(await page.evaluate(() => scrollY > 0), `Page did not scroll: ${page.url()}`);
};
const visibleFocus = () => page.evaluate(() => { const e = document.activeElement; return e !== document.body && !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; });
async function check(name, fn) {
  try { await fn(); results.push({ width, name, pass: true }); }
  catch (e) { results.push({ width, name, pass: false, error: e.message }); await shot(`FAIL-${name}`).catch(() => {}); }
  console.log(JSON.stringify(results.at(-1)));
}
(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: process.env.HEADED !== '1', executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const version = browser.version();
  const event = '/events/fm-1c359311-79ac-4bea-ad63-b5d29e01558f/';
  const news = '/news/distillery-news-test/';
  for (width of [1440, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: width > 820 ? 900 : 844 }, hasTouch: width < 821, isMobile: width < 821 });
    await context.route('**/*', route => {
      if (route.request().method() === 'POST') { posts.push(route.request().url()); return route.abort(); }
      return route.continue();
    });
    page = await context.newPage();
    page.on('pageerror', e => resources.push({ width, type: 'pageerror', error: e.message, page: page.url() }));
    page.on('console', m => { if (m.type() === 'error') resources.push({ width, type: 'console', error: m.text(), page: page.url() }); });
    page.on('response', r => { if (r.status() >= 400) resources.push({ width, type: 'http', status: r.status(), url: r.url() }); });
    page.on('requestfailed', r => resources.push({ width, type: 'requestfailed', url: r.url(), error: r.failure()?.errorText }));
    const menu = () => page.locator(width > 820 ? 'nav.nav' : '.site-mobile-links');
    const openDrawer = async () => { if (width < 821) { await page.locator('.site-mobile-toggle').tap(); await page.locator('.site-mobile-drawer').waitFor({ state: 'visible' }); } };
    await check('page-layout-logo-scroll', async () => {
      for (const route of ['/', '/index.html', '/dates.html?month=2026-11', '/index.html?month=2026-11', '/contact.html', event, news]) {
        await goto(route);
        assert.equal(await page.locator('header.logo').count(), 1);
        assert.equal(await page.locator('.site-home-link').getAttribute('href'), 'index.html');
        assert.equal(await page.locator('.site-home-link').evaluate(a => a.href), url('/index.html'));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow on ${route}`);
        await scroll();
        const box = await page.locator(width > 820 ? 'nav.nav' : '.site-mobile-header').boundingBox();
        assert.ok(box && box.y >= -1 && box.y < 2, `navigation scrolled away on ${route}`);
        const before = page.url(), text = await page.locator('main').innerText();
        await page.getByRole('button', { name: 'Nach oben', exact: true }).click();
        await page.waitForFunction(() => scrollY === 0);
        assert.equal(page.url(), before); assert.equal(await page.locator('main').innerText(), text);
        await page.locator('.site-home-link').click();
        await page.waitForURL(url('/index.html'));
      }
      await goto('/index.html?month=2026-11'); await scroll(); await shot('dates-sticky');
    });
    await check('dropdown-pointer-touch-keyboard', async () => {
      await goto('/contact.html'); await openDrawer();
      const toggle = menu().locator('.site-nav-toggle');
      await (width > 820 ? toggle.click() : toggle.tap());
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
      await shot('contact-dropdown');
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'), 'contact.html');
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'), 'feedback.html');
      await page.keyboard.press('Escape');
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
      assert.equal(await active(), await toggle.getAttribute('class'));
      if (width < 821) assert.equal(await page.locator('.site-mobile-toggle').getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Enter');
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
      await page.waitForURL(url('/contact.html')); await page.waitForTimeout(150);
      await openDrawer(); await menu().locator('.site-nav-toggle').click();
      await menu().locator('a[href="feedback.html"]').click(); await page.waitForURL(url('/feedback.html'));
      await page.waitForTimeout(150); await openDrawer(); await menu().locator('.site-nav-toggle').click();
      await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
      assert.equal(await menu().locator('.site-nav-toggle').getAttribute('aria-expanded'), 'false');
      await menu().locator('.site-nav-toggle').click();
      if (width > 820) await page.locator('h1').click();
      else await page.locator('.site-mobile-overlay').tap({ position: { x: 5, y: 150 } });
      assert.equal(await menu().locator('.site-nav-toggle').getAttribute('aria-expanded'), 'false');
    });
    if (width < 821) await check('drawer-focus-loop', async () => {
      await goto('/contact.html'); await openDrawer();
      assert.equal(await active(), 'site-mobile-close');
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'), 'gallery.html');
      await page.keyboard.press('Tab'); assert.equal(await active(), 'site-mobile-close');
      const sequence = [];
      for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); sequence.push(await page.locator(':focus').getAttribute('href')); }
      assert.ok(!sequence.includes('contact.html') && !sequence.includes('feedback.html'));
      await page.keyboard.press('Escape');
      assert.equal(await active(), 'site-mobile-toggle');
      assert.equal(await page.evaluate(() => document.body.classList.contains('site-mobile-navigation-open')), false);
    });
    await check('resize-focus', async () => {
      await page.setViewportSize({ width: 1440, height: 900 }); await goto('/contact.html');
      await page.locator('nav.nav .site-nav-toggle').click();
      await page.keyboard.press('Tab');
      await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(150);
      assert.equal(await active(), 'site-mobile-toggle', 'desktop focus must transfer to visible mobile toggle');
      await page.locator('.site-mobile-toggle').click(); await page.locator('.site-mobile-links .site-nav-toggle').click();
      await page.keyboard.press('Tab'); await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(150);
      assert.equal(await visibleFocus(), true);
      assert.equal(await page.locator('header.logo').count(), 1); assert.equal(await page.locator('[data-site-back-to-top]').count(), 1);
      assert.equal(await page.locator('nav.nav .site-nav-toggle').getAttribute('aria-expanded'), 'false');
      assert.equal(await page.evaluate(() => document.body.classList.contains('site-mobile-navigation-open')), false);
    });
    await page.setViewportSize({ width, height: width > 820 ? 900 : 844 });
    await check('feedback-values', async () => {
      await goto('/feedback.html');
      await page.locator('#feedback-category').selectOption('Club');
      await page.locator('#feedback-message').fill('Lokale Browserabnahme – nicht absenden.');
      await page.locator('#reply-email').fill('browser-test@example.invalid');
      await openDrawer(); await menu().locator('.site-nav-toggle').click(); await page.keyboard.press('Escape');
      if (width < 821) await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Nach oben', exact: true }).click(); await page.waitForFunction(() => scrollY === 0);
      const fields = await page.locator('#feedback-category, #feedback-message, #reply-email').evaluateAll(es => es.map(e => e.value));
      assert.deepEqual(fields, ['Club', 'Lokale Browserabnahme – nicht absenden.', 'browser-test@example.invalid']);
      await page.setViewportSize({ width: width > 820 ? 390 : 1440, height: 844 });
      await page.setViewportSize({ width, height: width > 820 ? 900 : 844 });
      assert.deepEqual(await page.locator('#feedback-category, #feedback-message, #reply-email').evaluateAll(es => es.map(e => e.value)), fields);
      await page.locator('#feedback-message').scrollIntoViewIfNeeded(); await shot('feedback-preserved');
    });
    await check('reduced-motion', async () => {
      await page.emulateMedia({ reducedMotion: 'reduce' }); await goto(event); await scroll();
      await page.evaluate(() => { const scroll = window.scrollTo.bind(window); window.scrollTo = (...args) => { window.lastScrollOptions = args[0]; return scroll(...args); }; });
      const before = page.url(); await page.getByRole('button', { name: 'Nach oben', exact: true }).focus(); await page.keyboard.press('Enter');
      assert.deepEqual(await page.evaluate(() => ({ y: scrollY, behavior: window.lastScrollOptions.behavior })), { y: 0, behavior: 'instant' });
      assert.equal(page.url(), before); assert.equal(await visibleFocus(), true);
      await shot('deep-event-top-reduced-motion'); await page.emulateMedia({ reducedMotion: 'no-preference' });
    });
    await check('month-modal-layering', async () => {
      await goto('/index.html?month=2026-11');
      if (width < 821) await page.locator('#dates-filter-toggle').click();
      await page.locator('#month-label').click();
      await shot('month-dialog');
      if (width < 821) {
        const b = await page.locator('.site-mobile-toggle').boundingBox();
        assert.equal(await page.evaluate(({x,y}) => !!document.elementFromPoint(x,y)?.closest('#month-picker-overlay'), { x: b.x + b.width/2, y: b.y + b.height/2 }), true, 'month overlay must cover mobile header');
      }
      const b = await page.locator('[data-site-back-to-top]').boundingBox();
      assert.equal(await page.evaluate(({x,y}) => !!document.elementFromPoint(x,y)?.closest('#month-picker-overlay'), { x: b.x + b.width/2, y: b.y + b.height/2 }), true);
      await page.keyboard.press('Shift+Tab'); assert.equal(await page.locator(':focus').getAttribute('id'), 'month-picker-apply');
      await page.keyboard.press('Escape'); assert.equal(await page.locator('#month-picker-overlay').isVisible(), false);
      assert.equal(await page.locator(':focus').getAttribute('id'), 'month-label');
    });
    await check('gallery-empty-state', async () => { await goto('/gallery.html'); await page.locator('.gallery-empty').waitFor(); await shot('gallery-real-empty'); });
    await check('gallery-lightbox-fixture', async () => {
      // Staging has no published albums. This response-only fixture never edits content.
      await page.route('**/public/gallery/data/gallery.json', r => r.fulfill({ json: { schemaVersion: 1, playlists: [{ id: 'browser-qa', title: 'Browserabnahme (lokale Testdaten)', enabled: true, images: [{ id: 'one', url: url('/assets/distillery-logo.svg'), caption: 'Lokale Testansicht' }, { id: 'two', url: url('/assets/distillery-d.svg'), caption: 'Zweites Testbild' }] }] } }));
      await goto('/gallery.html?playlist=browser-qa'); await page.locator('[data-gallery-image="0"]').click();
      await shot('gallery-lightbox-fixture');
      const b = await page.locator('[data-site-back-to-top]').boundingBox();
      assert.equal(await page.evaluate(({x,y}) => !!document.elementFromPoint(x,y)?.closest('#gallery-lightbox'), { x: b.x + b.width/2, y: b.y + b.height/2 }), true);
      await page.keyboard.press('ArrowRight'); assert.match(await page.locator('#gallery-lightbox img').getAttribute('src'), /distillery-d.svg/);
      await page.keyboard.press('ArrowLeft'); assert.match(await page.locator('#gallery-lightbox img').getAttribute('src'), /distillery-logo.svg/);
      for (let i=0;i<4;i++) { await page.keyboard.press('Tab'); assert.equal(await page.locator(':focus').evaluate(e => !!e.closest('#gallery-lightbox')), true, 'focus must remain in image dialog'); }
      await page.keyboard.press('Escape'); assert.equal(await page.locator('#gallery-lightbox').isVisible(), false);
      assert.equal(await page.locator(':focus').getAttribute('data-gallery-image'), '0');
      await page.unroute('**/public/gallery/data/gallery.json');
    });
    await check('config-failure-fallback', async () => {
      await page.route('**/public/site/data/site-navigation.json', r => r.fulfill({ status: 503, body: 'Simulated local acceptance failure' }));
      await page.goto(url(event)); await page.locator('[data-site-back-to-top]').waitFor();
      assert.equal(await page.locator('nav.nav a[href="contact.html"]').isVisible(), true);
      await scroll(); const before=page.url(); await page.getByRole('button',{name:'Nach oben',exact:true}).click(); await page.waitForFunction(()=>scrollY===0); assert.equal(page.url(),before);
      await shot('failed-config-fallback'); await page.locator('.site-home-link').click(); await page.waitForURL(url('/index.html'));
      await page.unroute('**/public/site/data/site-navigation.json');
    });
    await context.close();
  }
  await browser.close();
  const report = { version, base, results, resources, posts, passed: results.filter(r=>r.pass).length, failed: results.filter(r=>!r.pass).length };
  await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ passed: report.passed, failed: report.failed, resources, posts }));
  process.exitCode = report.failed ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode=1; });
