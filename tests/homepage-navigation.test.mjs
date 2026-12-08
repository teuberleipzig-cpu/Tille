import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeSiteNavigation, moveSitePage } from '../public/site/js/site-navigation-model.js';
import { publicNavigationConfig, configuredHomeTarget } from '../public/site/js/homepage-routing.js';
import { migrateHomepageNavigation, refreshHomepageHtml, editorialHtml, addDatesSitemap } from '../scripts/content/homepage-navigation-refresh.mjs';
import { renderEventHtml } from '../public/site/js/event-seo.js';
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const old = JSON.parse(read('public/site/data/site-navigation.json'));

test('old config keeps its start page while preparing a distinct Homepage selection', () => {
  const normalized = normalizeSiteNavigation(old);
  assert.equal(normalized.homePage, old.homePage);
  assert.equal(normalized.pages.find(p => p.id === 'home').label, 'Homepage (Logo)');
  const publicConfig = publicNavigationConfig(normalized);
  assert.equal(publicConfig.pages.some(p => p.id === 'home'), false);
  assert.equal(publicConfig.pages.find(p => p.id === 'dates').href, 'dates.html');
  assert.equal(configuredHomeTarget(normalized, 'https://local.invalid/'), 'https://local.invalid/dates.html');
  assert.equal(old.pages.find(p => p.id === 'dates').href, 'index.html');
});

test('migration preserves all previous fields, pages, state and non-default start selections', () => {
  const source = { ...old, future: { preserved: ['unknown'] }, pages: old.pages.map(p => ({ ...p, extra: p.id })) };
  const migrated = migrateHomepageNavigation(source);
  assert.equal(migrated.homePage, 'home');
  assert.deepEqual(migrated.future, source.future);
  assert.deepEqual(migrated.pages.slice(0, -1), source.pages.map(p => p.id === 'dates' ? { ...p, href: 'dates.html' } : p));
  assert.deepEqual(migrateHomepageNavigation(migrated), migrated);
  assert.equal(migrateHomepageNavigation({ ...source, homePage: 'news' }).homePage, 'news');
  assert.equal(configuredHomeTarget(normalizeSiteNavigation(migrated), 'https://local.invalid/'), null);
});

test('Admin can select every previous available start page and move/disable the new page', () => {
  const prepared = migrateHomepageNavigation(old);
  for (const page of prepared.pages.filter(p => p.available)) {
    const pages = prepared.pages.map(p => p.id === page.id ? { ...p, enabled: true } : p);
    assert.equal(normalizeSiteNavigation({ ...prepared, pages, homePage: page.id }).homePage, page.id);
  }
  const moved = moveSitePage(prepared, 'home', -1);
  assert.equal(moved.pages.at(-2).id, 'home');
  assert.equal(normalizeSiteNavigation({ ...moved, homePage: 'dates', pages: moved.pages.map(p => p.id === 'home' ? { ...p, enabled: false } : p) }).homePage, 'dates');
});

test('refresh changes only bounded shell spans and is idempotent', () => {
  const before = '<nav class="nav"><a href="index.html">Dates</a></nav><p>href="index.html">Dates</a></p>'
    + '<a class="back-link" href="index.html?month=2026-12">back to dates</a><script src="assets/site-navigation.js?v=site-navigation-10"></script>';
  const next = refreshHomepageHtml(before);
  assert.equal(editorialHtml(before), editorialHtml(next));
  assert.ok(next.includes('<p>href="index.html">Dates</a></p>'));
  assert.ok(next.includes('href="dates.html?month=2026-12"'));
  assert.equal(refreshHomepageHtml(next), next);
  assert.throws(() => refreshHomepageHtml('<p>Missing shell</p>'));
});

test('sitemap insertion retains all existing bytes and event renderer uses Dates directly', () => {
  const original = '<urlset><url><loc>https://www.distillery.de/events/existing/</loc></url></urlset>';
  const next = addDatesSitemap(original);
  assert.equal(addDatesSitemap(next), next);
  assert.ok(next.includes(original.replace('</urlset>', '')));
  const html = renderEventHtml({ id: 'existing', date: '2026-12-11', title: 'Existing', sections: [] });
  assert.ok(html.includes('href="dates.html?month=2026-12"'));
  assert.ok(html.includes('src="assets/site-navigation.js?v=site-navigation-11"'));
});

test('all approved Admin transitive references are current, portal imports remain unchanged', () => {
  assert.ok(read('public/admin/js/features/site-navigation/site-navigation.js').includes('site-navigation-model.js?v=site-navigation-model-2'));
  assert.ok(read('public/admin/index.html').includes('site-navigation.js?v=admin-staging-2'));
  assert.ok(read('public/admin/js/core/event-image-only-save.js').includes('event-seo.js?v=event-seo-3'));
  assert.ok(read('public/admin/js/auto-github-load.js').includes('event-image-only-save.js?v=event-image-only-save-8'));
  assert.ok(read('public/admin/js/events-meta.js').includes('auto-github-load.js?v=admin-public-renderer-3'));
  for (const name of ['events-meta','auto-github-load']) assert.ok(read('public/admin/index.html').includes(name + '.js?v=admin-public-renderer-3'));
});
