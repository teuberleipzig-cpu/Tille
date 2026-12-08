// Baked into public HTML; no runtime DOM mutation or third-party requests.
export const CONTACT_MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Distillery%2C%20Eggebrechtstra%C3%9Fe%202%2C%2004103%20Leipzig';
export const FOOTER_SOCIAL_LINKS = Object.freeze([
  Object.freeze({ label: 'Instagram', href: 'https://www.instagram.com/distillery_leipzig/' }),
  Object.freeze({ label: 'Resident Advisor', href: 'https://ra.co/clubs/5913' }),
  Object.freeze({ label: 'SoundCloud', href: 'https://soundcloud.com/distillery-leipzig' })
]);

export function renderFooterAddress() {
  // Inline line-height also protects the old-code/new-content intermediate state.
  return `<a class="footer-address" style="line-height:1.8" href="${CONTACT_MAP_URL.replaceAll('&', '&amp;')}" target="_blank" rel="noopener noreferrer">EGGEBRECHTSTRAẞE 2</a>`;
}

export function renderFooterSocials() {
  const links = FOOTER_SOCIAL_LINKS.map(({ label, href }) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`);
  return `<div class="footer-socials" style="margin-top:12px;line-height:1.8" aria-label="Social Media">${links.join(' · ')}</div>`;
}

export function renderPublicFooter() {
  return `<footer class="footer">DISTILLERY LEIPZIG | ${renderFooterAddress()} | 04103 LEIPZIG | <a href="mailto:club@distillery.de">club@distillery.de</a> | <a href="tel:+4934135597400">0341 35597400</a>${renderFooterSocials()}<small><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a></small></footer>`;
}
