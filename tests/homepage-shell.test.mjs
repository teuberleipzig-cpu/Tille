import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { updateEventSitemap } from '../scripts/events/event-seo.mjs';
import { updateResidentSitemap } from '../scripts/residents/resident-seo.mjs';
import { updateNewsSitemap } from '../scripts/news/news-seo.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const home = read('index.html'), dates = read('dates.html');
test('homepage and Dates have distinct canonicals, titles and semantic headings', () => {
  assert.match(home, /rel="canonical" href="https:\/\/www\.distillery\.de\/"/);
  assert.match(dates, /rel="canonical" href="https:\/\/www\.distillery\.de\/dates\.html"/);
  assert.match(dates, /property="og:url" content="https:\/\/www\.distillery\.de\/dates\.html"/);
  assert.equal((home.match(/<h1\b/g) || []).length, 1);
  assert.match(home, /<h2 id="upcoming-dates">Upcoming Dates<\/h2>/);
  assert.match(home, /<meta name="description" content="[^"]+"/);
  assert.notEqual(home.match(/<title>(.*?)<\/title>/)[1], dates.match(/<title>(.*?)<\/title>/)[1]);
});
test('hero has responsive local JPEGs, fixed intrinsic dimensions and no new external loads', () => {
  assert.match(home, /width="1080" height="720" fetchpriority="high"/);
  for (const width of [540, 810, 1080]) {
    const file = `assets/images/homepage-wohnzimmer-${width}.jpg`;
    assert.ok(home.includes(file));
    assert.ok(statSync(new URL('../' + file, import.meta.url)).size < 125000);
    const bytes = readFileSync(new URL('../' + file, import.meta.url));
    assert.equal(bytes.subarray(0, 3).toString('hex'), 'ffd8ff');
    assert.equal(bytes.includes(Buffer.from('Exif\0\0')), false);
  }
  assert.doesNotMatch(home, /(?:src|srcset)="(?:https?:|data:|\/\/)|<iframe|rel="(?:preconnect|dns-prefetch)"/);
});
test('Homepage links directly to the complete programme and existing functional News access', () => {
  assert.match(home, /class="homepage-program" href="dates.html"/);
  assert.match(home, /href="news.html">Zu den News/);
  assert.match(home, /href="contact.html">Kontakt und Anfahrt/);
  assert.match(dates, /return`dates.html\?\$\{p\}`/);
  assert.match(dates, /detailEvent=detail\?await eventStore.resolveEvent\(detail\):null/);
});
test('all sitemap family writers preserve both central routes and unrelated URL blocks', () => {
  const blocks = ['https://www.distillery.de/', 'https://www.distillery.de/dates.html',
    'https://www.distillery.de/news/', 'https://www.distillery.de/about.html']
    .map(url => `<url><loc>${url}</loc><lastmod>2026-01-01</lastmod></url>`);
  const xml = `<?xml version="1.0"?><urlset>${blocks.join('')}</urlset>`;
  for (const result of [updateEventSitemap(xml, []), updateResidentSitemap(xml, []), updateNewsSitemap(xml, [])]) {
    for (const block of blocks) assert.ok(result.includes(block), block);
  }
});
