import assert from 'node:assert/strict';
import { DEFAULT_HOME_PAGE, normalizeSiteNavigation } from '../../public/site/js/site-navigation-model.js';

export function migrateHomepageNavigation(source) {
  normalizeSiteNavigation(source);
  const pages = source.pages.map(page => page.id === 'dates' && page.href === 'index.html'
    ? { ...page, href: 'dates.html' } : { ...page });
  if (!pages.some(page => page.id === 'home')) {
    pages.push({ ...DEFAULT_HOME_PAGE, order: Math.max(...pages.map(page => Number(page.order) || 0)) + 1 });
  }
  const next = { ...source, homePage: source.homePage === 'dates' ? 'home' : source.homePage, pages };
  normalizeSiteNavigation(next);
  return next;
}

// Operate only on the navigation shell, never on editorial HTML or embedded data.
export function refreshHomepageHtml(html) {
  const navs = [...html.matchAll(/<nav class="nav"[^>]*>[\s\S]*?<\/nav>/g)];
  assert.equal(navs.length, 1, 'Exactly one public navigation required');
  const nav = navs[0][0];
  const updated = nav.replace(/href="index\.html"(?=[^>]*>Dates<\/a>)/g, 'href="dates.html"');
  let next = html.replace(nav, updated);
  next = next.replace(/(<a class="back-link" href=")index\.html(\?month=\d{4}-\d{2}">back to dates<\/a>)/g, '$1dates.html$2');
  assert.equal((next.match(/src="assets\/site-navigation\.js\?v=site-navigation-(?:10|11)"/g) || []).length, 1);
  return next.replace('src="assets/site-navigation.js?v=site-navigation-10"', 'src="assets/site-navigation.js?v=site-navigation-11"');
}

export function editorialHtml(html) {
  return html.replace(/<nav class="nav"[^>]*>[\s\S]*?<\/nav>/g, '')
    .replace(/<a class="back-link" href="(?:index|dates)\.html\?month=\d{4}-\d{2}">back to dates<\/a>/g, '')
    .replace(/src="assets\/site-navigation\.js\?v=site-navigation-(?:10|11)"/g, '');
}

export const DATES_SITEMAP_ENTRY = '  <url><loc>https://www.distillery.de/dates.html</loc></url>\n';
export function addDatesSitemap(xml) {
  if (xml.includes('<loc>https://www.distillery.de/dates.html</loc>')) return xml;
  assert.equal(xml.split('</urlset>').length, 2);
  return xml.replace('</urlset>', DATES_SITEMAP_ENTRY + '</urlset>');
}
