import { renderFooterAddress, renderFooterSocials } from '../../public/site/js/public-footer.js';

// Only the existing footer and its stylesheet version are owned here.
// No parsing/re-serialization: every byte outside these spans is preserved.
export function refreshPublicFooter(html) {
  const footers = [...html.matchAll(/<footer class="footer">[\s\S]*?<\/footer>/g)];
  if (footers.length !== 1) throw new Error('Exactly one public footer required.');
  const old = footers[0][0];
  if (old.includes('class="footer-socials"')) {
    if (!old.includes(renderFooterAddress()) || !old.includes(renderFooterSocials())) throw new Error('Unexpected existing footer links.');
    return html;
  }
  if (old.split('EGGEBRECHTSTRAẞE 2').length !== 2 || old.split('<small>').length !== 2) throw new Error('Unexpected footer shell.');
  const next = old.replace('EGGEBRECHTSTRAẞE 2', renderFooterAddress()).replace('<small>', renderFooterSocials() + '<small>');
  return html.replace(old, next).replaceAll('mobile-foundation.css?v=mobile-foundation-4', 'mobile-foundation.css?v=mobile-foundation-5');
}
