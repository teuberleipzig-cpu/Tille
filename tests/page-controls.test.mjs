import assert from 'node:assert/strict';
import test from 'node:test';
import { initialisePageControls, scrollToPageTop } from '../public/site/js/page-controls.js';

function fixture({ linkedLogo = false } = {}) {
  class Element {
    constructor(tagName) {
      this.tagName = tagName;
      this.children = [];
      this.dataset = {};
      this.attributes = new Map();
      this.listeners = new Map();
    }
    get firstChild() { return this.children[0]; }
    append(child) {
      if (child.parent) child.parent.children.splice(child.parent.children.indexOf(child), 1);
      child.parent = this;
      this.children.push(child);
    }
    querySelector(tagName) { return this.children.find(child => child.tagName === tagName); }
    setAttribute(name, value) { this.attributes.set(name, value); }
    getAttribute(name) { return this.attributes.get(name); }
    addEventListener(name, listener) { this.listeners.set(name, listener); }
  }
  const body = new Element('body');
  const logo = new Element('header');
  const image = new Element('img');
  if (linkedLogo) {
    const link = new Element('a');
    link.href = 'index.html';
    link.append(image);
    logo.append(link);
  } else logo.append(image);
  body.append(logo);
  const scrolls = [];
  let reducedMotion = false;
  const view = {
    location: { href: 'https://www.distillery.de/events/fm-example/?month=2026-11' },
    matchMedia: () => ({ matches: reducedMotion }),
    scrollTo: options => scrolls.push(options)
  };
  const doc = {
    body,
    createElement: tagName => new Element(tagName),
    querySelector: selector => selector === 'header.logo' ? logo :
      body.children.find(child => child.dataset.siteBackToTop)
  };
  return { doc, view, logo, image, scrolls, setReducedMotion: value => { reducedMotion = value; } };
}

test('legacy logo becomes a home link while preserving the nodes moved by mobile navigation', () => {
  const { doc, view, logo, image } = fixture();
  initialisePageControls(doc, view);
  assert.equal(doc.body.children[0], logo);
  assert.equal(logo.children.length, 1);
  assert.equal(logo.firstChild.href, 'index.html');
  assert.equal(logo.firstChild.getAttribute('aria-label'), 'Zur Startseite');
  assert.equal(logo.firstChild.firstChild, image);
});

test('reinitialization keeps a single scroll button and the existing logo link', () => {
  const { doc, view, logo } = fixture({ linkedLogo: true });
  const link = logo.firstChild;
  const button = initialisePageControls(doc, view);
  assert.equal(initialisePageControls(doc, view), button);
  assert.equal(doc.body.children.filter(child => child.tagName === 'button').length, 1);
  assert.equal(logo.firstChild, link);
  assert.equal(button.type, 'button');
  assert.equal(button.getAttribute('aria-label'), 'Nach oben');
});

test('scroll action stays on the current deep event URL and honors changed motion preferences', () => {
  const { doc, view, scrolls, setReducedMotion } = fixture();
  const url = view.location.href;
  const button = initialisePageControls(doc, view);
  button.listeners.get('click')();
  setReducedMotion(true);
  button.listeners.get('click')();
  assert.deepEqual(scrolls, [{ top: 0, behavior: 'smooth' }, { top: 0, behavior: 'instant' }]);
  assert.equal(view.location.href, url);
});

test('reduced motion scrolls immediately even if a page uses smooth scrolling', () => {
  const { view, scrolls, setReducedMotion } = fixture();
  setReducedMotion(true);
  scrollToPageTop(view);
  assert.deepEqual(scrolls, [{ top: 0, behavior: 'instant' }]);
});
