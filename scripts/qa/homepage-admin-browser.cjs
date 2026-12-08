const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function adminNavigation(browser, base, output) {
  const source = JSON.parse(await fs.readFile(path.join(__dirname,'../../public/site/data/site-navigation.json'),'utf8'));
  source.future = { preserved: true };
  source.pages[0].future = 'keep';
  const html = await fs.readFile(path.join(__dirname,'../../public/admin/index.html'),'utf8');
  const view = html.match(/<section id="view-site-navigation"[\s\S]*?<\/section>/)[0];
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const errors = [], writes = [];
  await context.addInitScript(config => {
    window.qaNavigation = { config, freshSha:'initial', saved:[], reads:0 };
    window.AdminStaging = { client: () => ({
      getTextFile: async () => { const q=window.qaNavigation;q.reads++;return {text:JSON.stringify(q.config),sha:q.freshSha}; },
      putTextFile: async (file,text,sha) => {const q=window.qaNavigation;q.saved.push({file,text,sha});q.config=JSON.parse(text);q.freshSha='saved';return {content:{sha:'saved'}};},
      finish: async () => ({message:'Mock saved only',status:'success'})
    }) };
  },source);
  await context.route('**/*',route=>{
    const request=route.request(),target=new URL(request.url());
    if(target.origin!==new URL(base).origin || request.method()!=='GET'){writes.push(request.url());return route.abort();}
    if(target.pathname==='/qa-admin.html') return route.fulfill({contentType:'text/html',body:
      '<!doctype html><main>'+view+'</main><script type="module" src="/public/admin/js/features/site-navigation/site-navigation.js?v=admin-staging-2"></script>'});
    return route.continue();
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const row=id=>page.locator(`[data-site-page="${id}"]`);
  try{
    await page.goto(new URL('/qa-admin.html',base).href);
    await page.locator('[data-site-navigation-load]').click();await row('home').waitFor();
    assert.equal(await page.locator('[data-site-page]').count(),12);
    assert.equal(await row('dates').locator('[data-site-home]').isChecked(),true);
    assert.equal(await row('team').locator('[data-site-home]').isDisabled(),true);
    await row('home').locator('[data-site-home]').check();
    await row('home').locator('[data-site-enabled]').uncheck();
    assert.equal(await row('home').locator('[data-site-enabled]').isChecked(),true);
    await row('home').locator('[data-site-up]').click();
    await page.locator('[data-site-navigation-save]').click();
    await page.waitForFunction(()=>window.qaNavigation.saved.length===1);
    const saved=await page.evaluate(()=>window.qaNavigation.saved[0]);
    const next=JSON.parse(saved.text);
    assert.equal(saved.sha,'initial');assert.equal(next.homePage,'home');
    assert.deepEqual(next.future,source.future);assert.equal(next.pages.find(p=>p.id==='dates').future,'keep');
    assert.equal(next.pages.at(-2).id,'home');
    await row('dates').locator('[data-site-home]').check();
    await row('home').locator('[data-site-enabled]').uncheck();
    await page.evaluate(()=>{window.qaNavigation.freshSha='concurrent-edit';});
    await page.locator('[data-site-navigation-save]').click();
    await page.waitForFunction(()=>document.querySelector('[data-site-navigation-status]').textContent.includes('zwischenzeitlich'));
    assert.equal(await page.evaluate(()=>window.qaNavigation.saved.length),1);
    await page.locator('[data-site-navigation-load]').click();
    await page.waitForFunction(()=>document.querySelector('[data-site-navigation-status]').textContent==='Navigation geladen.');
    assert.equal(await row('home').locator('[data-site-home]').isChecked(),true);
    await page.screenshot({path:path.join(output,'1440-admin-navigation-mock.png'),fullPage:true});
    assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  }finally{await context.close();}
};
