import { normalizeSiteNavigation } from '../public/site/js/site-navigation-model.js?v=site-navigation-model-2';
import { configuredHomeTarget, legacyDatesTarget, publicNavigationConfig } from '../public/site/js/homepage-routing.js?v=homepage-routing-1';
import { initialisePageControls } from '../public/site/js/page-controls.js?v=page-controls-1';
import { initialiseMobileNavigation } from '../public/site/js/mobile-navigation.js?v=mobile-navigation-7';
import { renderNavigationLinks } from '../public/site/js/navigation-links.js?v=navigation-links-2';

const CONFIG_URL = 'public/site/data/site-navigation.json';
const CURRENT_PAGE_IDS = { 'index.html': 'home', 'dates.html': 'dates', 'news.html': 'news', 'residents.html': 'residents', 'resident-releases.html': 'residents', 'about.html': 'about', 'contact.html': 'contact', 'history.html': 'history', 'feedback.html': 'feedback', 'feedback-thanks.html': 'feedback', 'event.html': 'dates', 'gallery.html': 'gallery' };

function currentPageId() {
  if (document.body?.dataset.sitePage) return document.body.dataset.sitePage;
  const file = location.pathname.split('/').pop() || 'index.html';
  return CURRENT_PAGE_IDS[file] || '';
}

function renderNavigation(nav, config) {
  renderNavigationLinks(nav, config, currentPageId());
}

async function initialise() {
  const nav = document.querySelector('nav.nav');
  if (!nav) return;
  try {
    const response = await fetch(CONFIG_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Navigation config unavailable');
    const source = normalizeSiteNavigation(await response.json());
    const target = legacyDatesTarget(location.href) || configuredHomeTarget(source, location.href);
    if (target) { location.replace(target); return; }
    const config = publicNavigationConfig(source);
    renderNavigation(nav, config);
    initialiseMobileNavigation(config, currentPageId(), nav);
  } catch (_) {
    // The static navigation remains the fail-safe fallback.
  }
}

// Logo and scroll controls stay usable when the navigation config is unavailable.
initialisePageControls();
initialise();
