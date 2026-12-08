// Real local Chrome. Synthetic data is response-only; no public files or forms are written.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const base = process.argv[2], output = path.resolve(process.argv[3]);
if (!['127.0.0.1', 'localhost'].includes(new URL(base).hostname)) throw Error('Loopback preview required');
const results = [], issues = [], expectedFailures = [], requests = [], writes = [];
let browser, browserFixture;
const url = route => new URL(route, base).href;
const shot = (page, width, name) => page.screenshot({path:path.join(output,`${width}-${name}.png`),fullPage:true});

async function check(width, name, fn) {
  try { await fn(); results.push({width,name,pass:true}); }
  catch(error) { results.push({width,name,pass:false,error:error.message}); }
  console.log(JSON.stringify(results.at(-1)));
}

async function contextFor(width, {fixture, now, failure} = {}) {
  const context = await browser.newContext({viewport:{width,height:width>820?900:844},hasTouch:width<821,isMobile:width<821});
  if(now) await context.addInitScript(epoch => {
    const NativeDate = Date;
    window.Date = class extends NativeDate { constructor(...args){super(...(args.length?args:[epoch]));} static now(){return epoch;} };
  }, Date.parse(now));
  const files = fixture ? browserFixture(fixture) : new Map();
  await context.route('**/*', route => {
    const request = route.request(), target = new URL(request.url()), file = decodeURIComponent(target.pathname).slice(1);
    if(!['GET','HEAD'].includes(request.method())) {writes.push(request.url());return route.abort();}
    if(target.origin!==new URL(base).origin) {issues.push({width,type:'external',url:request.url()});return route.abort();}
    requests.push({width,fixture:fixture||'actual',file});
    if(failure && file==='public/events/data/manifest.json') return route.fulfill({status:503,body:'Intentional local fixture failure'});
    const key = file.endsWith('/') ? file+'index.html' : file;
    if(files.has(key)) return route.fulfill({status:200,contentType:key.endsWith('.html')?'text/html':'application/json',body:files.get(key)});
    return route.continue();
  });
  const page = await context.newPage();
  page.on('pageerror', e => issues.push({width,type:'pageerror',error:e.message}));
  page.on('response', r => {
    if(r.status()<400) return;
    const item={width,type:'http',url:r.url(),status:r.status()};
    (failure&&r.url()===url('/public/events/data/manifest.json')?expectedFailures:issues).push(item);
  });
  page.on('console', m => {
    if(m.type()!=='error')return;
    const item={width,type:'console',error:m.text(),location:m.location()};
    (failure&&m.location().url===url('/public/events/data/manifest.json')?expectedFailures:issues).push(item);
  });
  page.on('requestfailed', r => {if(r.failure()?.errorText!=='net::ERR_ABORTED')issues.push({width,type:'requestfailed',url:r.url(),error:r.failure()?.errorText});});
  return {context,page};
}

async function goto(page, route) {
  await page.goto(url(route));
  await page.locator('[data-site-back-to-top]').waitFor();
  await page.waitForLoadState('networkidle');
}

async function actualHomepage(width) {
  const {context,page}=await contextFor(width);
  try {
    for(const route of ['/','/index.html']) {
      await goto(page,route);await page.locator('#upcoming-events[data-state="ready"]').waitFor();
      assert.equal(new URL(page.url()).pathname,route);
      const hero=page.locator('.homepage-hero img');
      assert.ok(await hero.evaluate(i=>i.complete&&i.naturalWidth>0));
      assert.equal(await page.locator('h1').count(),1);
      assert.equal(await page.locator('.homepage-event').count(),4);
      assert.equal(await page.locator('.homepage-program').getAttribute('href'),'dates.html');
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://www.distillery.de/');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const box=await hero.boundingBox();assert.ok(Math.abs(box.width/box.height-1.5)<0.01);
      const hrefs=await page.locator('.homepage-event-link').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
      assert.equal(new Set(hrefs).size,4);assert.ok(hrefs.every(h=>/^events\/[^/]+\/$/.test(h)));
      await shot(page,width,route==='/'?'homepage-root':'homepage-index');
      await page.locator('.homepage-event-link').first().click();await page.waitForLoadState('networkidle');
      assert.match(new URL(page.url()).pathname,/^\/events\//);
      await page.goBack();await page.waitForLoadState('networkidle');assert.equal(new URL(page.url()).pathname,route);
    }
    await page.locator('.homepage-program').click();await page.waitForURL(url('/dates.html'));
    await page.locator('#month-label').waitFor({state:'attached'});
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://www.distillery.de/dates.html');
    await goto(page,'/');await page.locator('[aria-labelledby="home-news"] a').click();await page.waitForLoadState('networkidle');
    assert.equal(new URL(page.url()).pathname,'/news.html');
    const article=await page.locator('.news-card a').first().getAttribute('href');
    const articleResponse=await page.goto(new URL(article,page.url()).href);assert.equal(articleResponse.status(),200);
    await goto(page,'/');await page.locator('[aria-labelledby="home-contact"] a').click();await page.waitForLoadState('networkidle');
    assert.equal(new URL(page.url()).pathname,'/contact.html');assert.equal(await page.locator('.contact-map img').isVisible(),true);
  } finally {await context.close();}
}

async function upcomingCases(width) {
  for(const name of ['boundary','fewer','empty','error']) await check(width,'upcoming '+name,async()=>{
    const {context,page}=await contextFor(width,{fixture:name==='error'?'boundary':name,now:'2026-12-31T23:30:00Z',failure:name==='error'});
    try{
      const start=requests.length;await goto(page,'/');
      const expectedState=name==='empty'?'empty':name==='error'?'error':'ready';
      await page.locator(`#upcoming-events[data-state="${expectedState}"]`).waitFor();
      const ids=await page.locator('.homepage-event-link').evaluateAll(as=>as.map(a=>a.getAttribute('href').split('/')[1]));
      const expected=name==='boundary'?['home-crossing','home-two','home-three','home-four']:name==='fewer'?['home-only']:[];
      assert.deepEqual(ids,expected);
      if(name==='boundary'){
        const months=requests.slice(start).filter(r=>r.file.includes('/months/')).map(r=>r.file);
        assert.deepEqual(months,['public/events/data/months/2027-01.json']);
        assert.match(await page.locator('#upcoming-events').innerText(),/30\.12\.2026–02\.01\.2027/);
      }
      assert.equal(await page.locator('.homepage-program').isVisible(),true);
      assert.equal(await page.locator('.homepage-event-image').count(),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await shot(page,width,'upcoming-'+name);
    }finally{await context.close();}
  });
}

async function legacyRoutes(width) {
  const {context,page}=await contextFor(width,{fixture:'dates'});
  try{
    for(const route of ['/?month=2026-10','/index.html?month=2026-10&custom=keep%2Bme#events',
      '/index.html?search=global-search&custom=keep','/index.html?event=cross-month',
      '/index.html?event=cross-month&month=2026-11','/index.html#calendar-body']){
      await goto(page,route);
      const source=new URL(route,base),target=new URL(page.url());
      assert.equal(target.pathname,'/dates.html');assert.equal(target.search,source.search);assert.equal(target.hash,source.hash);
      if(source.searchParams.has('event')) assert.match(await page.locator('.event-detail').innerText(),/Fixture cross-month/i);
      if(source.searchParams.has('search')) assert.match(await page.locator('#events').innerText(),/global-search/i);
      await page.reload();await page.waitForLoadState('networkidle');assert.equal(page.url(),target.href);
    }
    await goto(page,'/event.html?id=midnight');assert.match(await page.locator('.event-timetable').innerText(),/Timetable Artist/);
    await goto(page,'/');await goto(page,'/index.html?month=2026-10');
    await page.goBack();await page.waitForLoadState('networkidle');assert.equal(new URL(page.url()).pathname,'/');
    await page.goForward();await page.waitForLoadState('networkidle');assert.equal(page.url(),url('/dates.html?month=2026-10'));
    await shot(page,width,'legacy-dates');
  }finally{await context.close();}
}

async function datesControls(width) {
  const {context,page}=await contextFor(width,{fixture:'dates'});
  const open=async()=>{if(width<821&&await page.locator('#dates-filter-toggle').getAttribute('aria-expanded')==='false')await page.locator('#dates-filter-toggle').tap();};
  try{
    await goto(page,'/dates.html?month=2026-10');await open();
    assert.match(await page.locator('#month-label').innerText(),/OKTOBER 2026/);
    await page.locator('#next-month').click();await page.waitForFunction(()=>document.querySelector('#month-label').textContent==='NOVEMBER 2026');
    assert.match(await page.locator('#events').innerText(),/cross-month/i);
    await page.locator('#prev-month').click();await page.waitForFunction(()=>document.querySelector('#month-label').textContent==='OKTOBER 2026');
    await page.locator('#category-filters [data-filter="friday"]').click();
    assert.ok((await page.locator('#events .event-title').evaluateAll(es=>es.map(e=>e.dataset.category))).every(c=>c==='friday'));
    await page.locator('#category-filters [data-filter="friday"]').click();
    await page.locator('#tag-filters [data-tag-key="house"]').click();
    assert.ok(await page.locator('#events .event').count()>0);assert.doesNotMatch(await page.locator('#events').innerText(),/friday-techno/i);
    await page.locator('#event-search-input').fill('global-search');
    await page.waitForFunction(()=>document.querySelector('#events').textContent.includes('Fixture global-search'));
    assert.equal(await page.locator('#events .event').count(),1);
    await page.locator('#event-search-clear').click();
    await page.locator('#month-label').click();await page.locator('#month-picker-month').selectOption('11');
    await page.locator('#month-picker-year').fill('2026');await page.locator('#month-picker-apply').click();
    await page.waitForFunction(()=>document.querySelector('#month-label').textContent==='NOVEMBER 2026');
    await page.locator('#events a[href="events/multi-month-timetable/"]').first().click();await page.waitForLoadState('networkidle');
    assert.match(await page.locator('.event-timetable').innerText(),/Timetable Artist/);
    assert.equal(await page.locator('.back-link').getAttribute('href'),'dates.html?month=2026-10');
    await page.locator('.back-link').click();await page.waitForURL(url('/dates.html?month=2026-10'));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await shot(page,width,'dates-controls');
  }finally{await context.close();}
}

(async()=>{
  await fs.mkdir(output,{recursive:true});
  ({browserFixture}=await import(pathToFileURL(path.resolve(__dirname,'../../tests/helpers/homepage-browser-cases.mjs')).href));
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  await check(1440,'Admin navigation selection and stale save with local mocks',()=>require('./homepage-admin-browser.cjs')(browser,base,output));
  for(const width of [1440,390,320]){
    await check(width,'actual homepage, image, detail and programme links',()=>actualHomepage(width));
    await upcomingCases(width);
    await check(width,'legacy URLs, refresh and browser history',()=>legacyRoutes(width));
    await check(width,'Dates calendar, categories, tags, search and timetable',()=>datesControls(width));
  }
  const report={base,browser:browser.version(),results,issues,expectedFailures,requests,writes};
  await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser.close();
  console.log(JSON.stringify({scenarios:results.length,failed:results.filter(r=>!r.pass).length,issues:issues.length,writes:writes.length}));
  process.exitCode=results.some(r=>!r.pass)||issues.length||writes.length?1:0;
})().catch(error=>{console.error(error);process.exitCode=1;});
