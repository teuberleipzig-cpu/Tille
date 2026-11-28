// Public shell only: the existing logo header and this module's own scroll button.
export const PAGE_CONTROLS_VERSION = 'page-controls-1';

export function scrollToPageTop(view = window) {
  const reducedMotion = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  view.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
}

export function initialisePageControls(doc = document, view = window) {
  const logo = doc.querySelector('header.logo');
  if (logo && !logo.querySelector('a')) {
    const link = doc.createElement('a');
    link.href = 'index.html';
    link.className = 'site-home-link';
    link.setAttribute('aria-label', 'Zur Startseite');
    // Keep the header node: mobile navigation moves and restores that same node.
    while (logo.firstChild) link.append(logo.firstChild);
    logo.append(link);
  }

  const existing = doc.querySelector('[data-site-back-to-top]');
  if (existing) return existing;
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'site-back-to-top';
  button.dataset.siteBackToTop = PAGE_CONTROLS_VERSION;
  button.setAttribute('aria-label', 'Nach oben');
  button.title = 'Nach oben';
  button.textContent = '↑';
  button.addEventListener('click', () => scrollToPageTop(view));
  doc.body.append(button);
  return button;
}
