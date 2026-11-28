const renderers = new WeakMap();
let submenuSequence = 0;

export function groupNavigationPages(pages) {
  const enabled = pages.filter(page => page.enabled && page.available !== false);
  const contact = enabled.find(page => page.id === 'contact');
  const feedback = enabled.find(page => page.id === 'feedback');
  if (!contact || !feedback) return enabled.map(page => [page]);
  return enabled.filter(page => page.id !== 'feedback')
    .map(page => page.id === 'contact' ? [contact, feedback] : [page]);
}

export function createNavigationLink(page, activePageId, ownerDocument = document) {
  const link = ownerDocument.createElement('a');
  link.href = page.href;
  link.textContent = page.label;
  if (page.id === activePageId) {
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
  }
  return link;
}

function createDropdown(pages, activePageId, ownerDocument, signal) {
  const group = ownerDocument.createElement('div');
  group.className = 'site-nav-group';
  const toggle = ownerDocument.createElement('button');
  toggle.className = 'site-nav-toggle';
  toggle.type = 'button';
  toggle.textContent = pages[0].label;
  toggle.classList.toggle('active', pages.some(page => page.id === activePageId));
  const submenu = ownerDocument.createElement('div');
  submenu.className = 'site-nav-submenu';
  submenu.id = `site-contact-submenu-${++submenuSequence}`;
  toggle.setAttribute('aria-controls', submenu.id);
  pages.forEach(page => submenu.append(createNavigationLink(page, activePageId, ownerDocument)));
  const setOpen = open => {
    submenu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  setOpen(false);
  const options = { signal };
  toggle.addEventListener('click', () => setOpen(submenu.hidden), options);
  group.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || submenu.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
    toggle.focus();
  }, options);
  group.addEventListener('focusout', event => {
    if (!group.contains(event.relatedTarget)) setOpen(false);
  }, options);
  ownerDocument.addEventListener('click', event => {
    if (!group.contains(event.target)) setOpen(false);
  }, options);
  group.append(toggle, submenu);
  return { element: group, close: () => setOpen(false) };
}

export function renderNavigationLinks(nav, config, activePageId) {
  renderers.get(nav)?.destroy();
  const ownerDocument = nav.ownerDocument;
  const controller = new AbortController();
  const fragment = ownerDocument.createDocumentFragment();
  const dropdowns = [];
  groupNavigationPages(config.pages).forEach(pages => {
    if (pages.length === 1) {
      fragment.append(createNavigationLink(pages[0], activePageId, ownerDocument));
      return;
    }
    const dropdown = createDropdown(pages, activePageId, ownerDocument, controller.signal);
    dropdowns.push(dropdown);
    fragment.append(dropdown.element);
  });
  const closeAll = () => dropdowns.forEach(dropdown => dropdown.close());
  const media = ownerDocument.defaultView?.matchMedia('(max-width: 820px)');
  let previousMobile = media?.matches;
  let navHadFocus = nav.contains(ownerDocument.activeElement);
  nav.addEventListener('focusin', () => { navHadFocus = true; }, { signal: controller.signal });
  nav.addEventListener('focusout', event => {
    // CSS can hide the focused link before the media-query callback runs.
    if (!nav.contains(event.relatedTarget) && media?.matches === previousMobile) navHadFocus = false;
  }, { signal: controller.signal });
  media?.addEventListener('change', () => {
    const hadFocus = navHadFocus;
    previousMobile = media.matches;
    navHadFocus = false;
    closeAll();
    if (!hadFocus) return;
    // Wait for the mobile shell's own breakpoint handler to finish moving the logo
    // and closing the drawer before focusing the now-visible navigation.
    ownerDocument.defaultView.requestAnimationFrame(() => {
      if (controller.signal.aborted) return;
      const target = media.matches
        ? ownerDocument.querySelector('.site-mobile-toggle')
        : ownerDocument.querySelector('nav.nav .site-nav-toggle.active, nav.nav a.active') || ownerDocument.querySelector('nav.nav a, nav.nav button');
      target?.focus({ preventScroll: true });
    });
  }, { signal: controller.signal });
  const renderer = {
    closeAll,
    destroy() {
      closeAll();
      controller.abort();
      if (renderers.get(nav) === renderer) renderers.delete(nav);
    }
  };
  nav.replaceChildren(fragment);
  renderers.set(nav, renderer);
  return renderer;
}
