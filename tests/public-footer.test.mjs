import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { CONTACT_MAP_URL, FOOTER_SOCIAL_LINKS, renderPublicFooter } from '../public/site/js/public-footer.js';
import { refreshPublicFooter } from '../scripts/content/public-footer-refresh.mjs';
import { classifyContentPath } from '../scripts/content/content-scope.mjs';
import { renderEventHtml } from '../scripts/events/event-seo.mjs';
import { renderOverview, renderArticle } from '../scripts/news/news-render.mjs';
import { renderResidentHtml } from '../scripts/residents/resident-seo.mjs';
import { renderContactMap } from '../scripts/maps/render-contact-map.mjs';
import { isPublic } from './helpers/public-webroot.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const footer = html => html.match(/<footer class="footer">[\s\S]*?<\/footer>/)?.[0];
function checkLinks(html) {
  const text = footer(html);
  assert.ok(text);
  assert.ok(text.includes(CONTACT_MAP_URL.replaceAll('&', '&amp;')));
  for (const { href } of FOOTER_SOCIAL_LINKS) assert.equal(text.split(`href="${href}"`).length, 2);
  for (const target of ['mailto:club@distillery.de', 'tel:+4934135597400', 'impressum.html', 'datenschutz.html']) assert.ok(text.includes(`href="${target}"`));
  for (const link of text.matchAll(/<a [^>]+target="_blank"[^>]*>/g)) assert.match(link[0], /rel="noopener noreferrer"/);
  assert.doesNotMatch(text, /<script|onclick|<iframe|<img/);
}

test('all code-owned public shells and WordPress fallbacks bake accessible footer links', () => {
  for (const file of readdirSync(root).filter(p => p.endsWith('.html'))) {
    const rule = classifyContentPath(file);
    if (rule?.classification !== 'CODE' && !rule?.codeFallback) continue;
    if (footer(read(file))) { checkLinks(read(file)); assert.match(read(file), /mobile-foundation-5/); }
  }
});

test('future Event, News overview/article and Resident generation use the common footer', () => {
  const event = renderEventHtml({ id: 'footer-test', date: '2026-12-07', title: 'Footer test', sections: [] });
  const post = { title: 'News', slug: 'footer-test', publishedAt: '2026-12-07', excerpt: 'Text', contentHtml: '<p>Editorial text</p>' };
  for (const html of [event, renderOverview([]), renderArticle(post), renderResidentHtml({ id: 'footer-test', name: 'Resident' })]) {
    checkLinks(html); assert.equal(footer(html), renderPublicFooter()); assert.match(html, /mobile-foundation-5/);
  }
});

test('refresh preserves active legal link, arbitrary editorial bytes and input nodes; idempotent', () => {
  const html = read('impressum.html');
  assert.equal(refreshPublicFooter(html), html);
  const legacy = html.replace(/<a class="footer-address"[^>]+>EGGEBRECHTSTRAẞE 2<\/a>/, 'EGGEBRECHTSTRAẞE 2')
    .replace(/<div class="footer-socials"[^>]*>[\s\S]*?<\/div>/, '').replaceAll('mobile-foundation-5', 'mobile-foundation-4');
  assert.equal(refreshPublicFooter(legacy), html);
  assert.equal(legacy.split('<footer')[0].replaceAll('mobile-foundation-4', 'mobile-foundation-5'), html.split('<footer')[0]);
  assert.match(footer(html), /class="active"[^>]*>Impressum|href="impressum.html" class="active"/);
  assert.throws(() => refreshPublicFooter('<p>No footer</p>'));
  assert.throws(() => refreshPublicFooter(legacy + legacy));
});

test('map marker is inside the OSM address building; SVG is deterministic, attributed and offline', () => {
  const data = JSON.parse(read('assets/maps/contact-map-data.json'));
  const building = data.features.find(f => f.id === data.club.addressBuildingWay);
  assert.equal(building.tags['addr:street'], 'Eggebrechtstraße');
  assert.equal(building.tags['addr:housenumber'], '2');
  const x = data.club.lon, y = data.club.lat, points = building.geometry;
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [yi, xi] = points[i], [yj, xj] = points[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  assert.ok(inside, 'Pin must be in verified address polygon');
  assert.equal(data.club.osmPoiNode, 10742270743);
  const svg = read('assets/maps/contact-map.svg');
  assert.equal(svg, renderContactMap(data));
  assert.match(svg, /© OpenStreetMap contributors/);
  assert.doesNotMatch(svg, /<(?:script|image|foreignObject)|(?:href|src)="https?:/);
  for (const file of ['contact-map.svg', 'contact-map-data.json', 'README.txt']) assert.ok(isPublic('assets/maps/' + file));
});

test('Contact uses the same Maps address URL, visible attribution and a local image', () => {
  const html = read('contact.html');
  assert.equal(html.split(CONTACT_MAP_URL.replaceAll('&', '&amp;')).length, 3);
  assert.match(html, /<img src="assets\/maps\/contact-map.svg"[^>]*alt="[^"]+"/);
  assert.match(html, /<figcaption>Kartendaten ©/);
  assert.match(html, /In Google Maps öffnen/);
  assert.doesNotMatch(html, /<iframe|rel="(?:preconnect|dns-prefetch)"|src="https?:/);
  assert.match(read('assets/tracking.js'), /TRACKING_ENABLED\s*=\s*false/);
});
