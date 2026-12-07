// Existing Playwright installation + real Chrome, loopback only. No form submission.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const base = process.argv[2], output = path.resolve(process.argv[3]);
const mode = process.argv[4] || 'candidate';
if (!['127.0.0.1', 'localhost'].includes(new URL(base).hostname)) throw Error('Loopback preview required');
const results = [], issues = [], existingResidentRequests = [], externalClicks = [], requests = [];
const routes = ['/contact.html', '/index.html?month=2026-12',
  '/events/2014-11-04-krasscore-pres-rockstah/', '/events/fm-eb746894-6318-4c45-8eb5-b3a4205071fc/',
  '/event.html', '/news.html', '/news/', '/news/distillery-news-test/', '/about.html', '/history.html',
  '/feedback.html', '/feedback-thanks.html', '/impressum.html', '/datenschutz.html', '/404.html',
  '/gallery.html', '/residents.html', '/resident-releases.html', '/residents/submod/'];
const social = ['https://www.instagram.com/distillery_leipzig/', 'https://ra.co/clubs/5913', 'https://soundcloud.com/distillery-leipzig'];
const maps = 'https://www.google.com/maps/search/?api=1&query=Distillery%2C%20Eggebrechtstra%C3%9Fe%202%2C%2004103%20Leipzig';
const generated = route => /^\/(?:events\/|news[/.]|residents\/|about\.|history\.)/.test(route);
const newFooter = route => mode === 'candidate' || (mode === 'old-code-new-content' ? generated(route) : !generated(route));

async function check(width, name, fn) {
  try { await fn(); results.push({ width, name, pass: true }); }
  catch (error) { results.push({ width, name, pass: false, error: error.message }); }
  console.log(JSON.stringify(results.at(-1)));
}
async function goto(page, route) {
  await page.goto(new URL(route, base).href);
  await page.locator('[data-site-back-to-top]').waitFor();
  await page.waitForLoadState('networkidle');
}
function overlap(a, b) { return a.x < b.x+b.width && a.x+a.width > b.x && a.y < b.y+b.height && a.y+a.height > b.y; }
async function footerLayout(page, route, width) {
  await goto(page, route);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow');
  const footer = page.locator('footer.footer');
  assert.equal(await footer.count(), 1);
  assert.equal(await footer.locator('.footer-socials a').count(), newFooter(route) ? 3 : 0);
  if (newFooter(route)) {
    assert.deepEqual(await footer.locator('.footer-socials a').evaluateAll(as => as.map(a => a.href)), social);
    assert.equal(await footer.locator('.footer-address').evaluate(a => a.href), maps);
  }
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(150);
  const links = await footer.locator('a').evaluateAll(as => as.map(a => {
    const r = a.getBoundingClientRect(); return { x:r.x,y:r.y,width:r.width,height:r.height,href:a.href };
  }));
  const top = page.locator('[data-site-back-to-top]');
  const button = await top.isVisible() ? await top.boundingBox() : null;
  for (const [i, a] of links.entries()) {
    assert.ok(a.x >= 0 && a.x+a.width <= width+1, 'footer link outside viewport');
    if (button) assert.ok(!overlap(a,button), 'back-to-top covers footer link '+a.href);
    for (const b of links.slice(i+1)) assert.ok(!overlap(a,b), 'overlapping footer links');
  }
  await page.screenshot({path:path.join(output,`${width}-${route.replace(/[^a-z0-9]/gi,'_')}-footer.png`)});
}

async function contactChecks(page, width, intent) {
  await goto(page,'/contact.html');
  const image = page.locator('.contact-map img');
  assert.equal(await image.evaluate(i => i.complete && i.naturalWidth > 0), true);
  assert.ok((await image.boundingBox()).width <= width);
  assert.ok(await page.locator('.contact-map figcaption').isVisible());
  await image.scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(output,`${width}-contact-map.png`)});
  for (const selector of ['.contact-map-link','.footer-address','.footer-socials a:nth-of-type(1)', '.footer-socials a:nth-of-type(2)', '.footer-socials a:nth-of-type(3)']) {
    const link = page.locator(selector), href = await link.evaluate(a => a.href);
    intent.href = href;
    const popupPromise = page.waitForEvent('popup');
    if (selector === '.footer-address') { await link.focus(); await page.keyboard.press('Enter'); }
    else if (width < 821) await link.tap(); else await link.click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    assert.equal(popup.url(), href);
    await popup.close(); intent.href = null;
  }
  await page.locator('.footer-address').focus();
  for (let i=0;i<5;i++) {
    await page.keyboard.press('Tab');
    const focus = await page.locator(':focus').evaluate(a => ({tag:a.tagName, outline:getComputedStyle(a).outlineStyle, width:getComputedStyle(a).outlineWidth}));
    assert.equal(focus.tag,'A'); assert.equal(focus.outline,'solid'); assert.equal(focus.width,'3px');
  }
  await page.screenshot({path:path.join(output,`${width}-keyboard-focus.png`)});
}

async function feedbackChecks(page, width) {
  await goto(page,'/feedback.html');
  await page.locator('#feedback-message').fill('Lokaler Footer-Test – nicht absenden.');
  await page.locator('#reply-email').fill('footer-test@example.invalid');
  if (width < 821) await page.locator('.site-mobile-toggle').tap();
  const menu = page.locator(width < 821 ? '.site-mobile-links' : 'nav.nav');
  await menu.locator('.site-nav-toggle').click();
  await page.keyboard.press('Escape');
  if (width < 821) await page.locator('.site-mobile-toggle').tap();
  await page.evaluate(() => scrollTo(0,document.documentElement.scrollHeight));
  await page.waitForTimeout(150);
  const before = page.url();
  await page.locator('[data-site-back-to-top]').click();
  await page.waitForFunction(() => scrollY < 2);
  assert.equal(page.url(),before);
  assert.equal(await page.locator('#feedback-message').inputValue(),'Lokaler Footer-Test – nicht absenden.');
  assert.equal(await page.locator('#reply-email').inputValue(),'footer-test@example.invalid');
}

async function runWidth(browser, width) {
  const context = await browser.newContext({viewport:{width,height:width>820?900:844},hasTouch:width<821,isMobile:width<821});
  const intent = {href:null};
  await context.route('**/*', route => {
    const req = route.request(), url = req.url();
    if (req.method() !== 'GET' && req.method() !== 'HEAD') { issues.push({width,type:'write-blocked',url}); return route.abort(); }
    if (new URL(url).origin !== new URL(base).origin) {
      if (url === intent.href) { externalClicks.push({width,url,intercepted:true}); return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Intercepted test destination</title>'}); }
      // These pre-existing Resident embeds/favicons are outside this footer task.
      // Record and stub them; they never reach the third-party network in QA.
      const owner = req.frame().page().url();
      if (/\/residents\.html/.test(owner) && /^(?:https:\/\/www\.youtube\.com\/embed\/|https:\/\/w\.soundcloud\.com\/player\/|https:\/\/www\.google\.com\/s2\/favicons\?)/.test(url)) {
        existingResidentRequests.push({width,url,owner,intercepted:true});
        return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Existing Resident resource intercepted</title>'});
      }
      issues.push({width,type:'unsolicited-external',url,owner}); return route.abort();
    }
    requests.push({width,url}); return route.continue();
  });
  const page = await context.newPage();
  page.on('pageerror',error => issues.push({width,type:'pageerror',message:error.message,url:page.url()}));
  page.on('console',message => {if(message.type()==='error') issues.push({width,type:'console',message:message.text(),url:page.url()});});
  page.on('response',response => {if(response.status()>=400) issues.push({width,type:'http',status:response.status(),url:response.url()});});
  page.on('requestfailed',request => {
    const error=request.failure()?.errorText;
    if(error!=='net::ERR_ABORTED') issues.push({width,type:'requestfailed',url:request.url(),error});
  });
  for (const route of routes) await check(width,'footer '+route,()=>footerLayout(page,route,width));
  if(mode==='candidate') await check(width,'contact map, deliberate link activation and keyboard focus',()=>contactChecks(page,width,intent));
  await check(width,'feedback values, dropdown and back-to-top',()=>feedbackChecks(page,width));
  await context.close();
}

(async()=>{
  await fs.mkdir(output,{recursive:true});
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  for(const width of [1440,390,320]) await runWidth(browser,width);
  if(mode==='candidate') await check(320,'map and footer without JavaScript',async()=>{
    const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:844}});
    const page=await context.newPage();
    await page.goto(new URL('/contact.html',base).href);
    assert.equal(await page.locator('.footer-socials a').count(),3);
    assert.equal(await page.locator('.footer-address').getAttribute('href'),maps);
    assert.ok(await page.locator('.contact-map img').isVisible());
    await page.screenshot({path:path.join(output,'320-no-javascript.png')});
    await context.close();
  });
  const report={base,mode,browser:browser.version(),results,issues,existingResidentRequests,externalClicks,requests};
  await fs.writeFile(path.join(output,'results.json'),JSON.stringify(report,null,2));
  await browser.close();
  console.log(JSON.stringify({scenarios:results.length,failed:results.filter(r=>!r.pass).length,issues:issues.length,externalClicks:externalClicks.length}));
  if(results.some(r=>!r.pass)||issues.length)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
