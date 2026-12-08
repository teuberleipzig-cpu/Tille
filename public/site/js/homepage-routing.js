const DATES_PARAMETERS = ['month', 'search', 'event'];
const HOME_ANCHORS = new Set(['#upcoming-dates', '#home-news', '#home-contact']);
const HOME_PATHS = Object.freeze({ home: 'index.html', dates: 'dates.html', news: 'news.html',
  residents: 'residents.html', about: 'about.html', contact: 'contact.html', history: 'history.html',
  feedback: 'feedback.html', gallery: 'gallery.html' });

export function legacyDatesTarget(url) {
  const current = new URL(url);
  if (!['/', '/index.html'].includes(current.pathname)) return null;
  const legacyQuery = DATES_PARAMETERS.some(key => current.searchParams.has(key));
  if (!legacyQuery && (!current.hash || HOME_ANCHORS.has(current.hash))) return null;
  const target = new URL('dates.html', current);
  target.search = current.search;
  target.hash = current.hash;
  return target.href;
}

export function configuredHomeTarget(config, url) {
  const current = new URL(url);
  if (!['/', '/index.html'].includes(current.pathname) || current.search || current.hash) return null;
  const page = config.pages.find(page => page.id === config.homePage && page.available && page.enabled);
  const route = page && HOME_PATHS[page.id];
  // Only fixed, local application routes can become automatic redirect targets.
  if (!route || route === 'index.html') return null;
  return new URL(route, current).href;
}

// Home is selected through the logo; old configurations still call Dates index.html.
export function publicNavigationConfig(config) {
  return { ...config, pages: config.pages.filter(page => page.id !== 'home').map(page =>
    page.id === 'dates' && ['index.html', './index.html', '/index.html', '/'].includes(page.href)
      ? { ...page, href: 'dates.html' } : page) };
}
