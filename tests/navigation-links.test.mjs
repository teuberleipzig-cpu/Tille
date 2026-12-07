import assert from 'node:assert/strict';
import test from 'node:test';
import { createNavigationLink, groupNavigationPages } from '../public/site/js/navigation-links.js';

const page = (id, changes = {}) => Object.freeze({
  id, label: id.toUpperCase(), href: `${id}.html`, available: true, enabled: true, ...changes
});
const ids = groups => groups.map(group => group.map(item => item.id));

test('contact groups both existing links without changing other configured positions', () => {
  const pages = Object.freeze([page('dates'), page('feedback'), page('news'), page('contact'), page('history')]);
  const before = JSON.stringify(pages);
  const groups = groupNavigationPages(pages);
  assert.deepEqual(ids(groups), [['dates'], ['news'], ['contact', 'feedback'], ['history']]);
  assert.equal(groups[2][0], pages[3]);
  assert.equal(groups[2][1], pages[1]);
  assert.equal(JSON.stringify(pages), before);
});

test('contact and feedback retain configured labels and destinations', () => {
  const contact = page('contact', { label: 'Get in touch', href: 'contact.html?section=club' });
  const feedback = page('feedback', { label: 'Your feedback', href: 'feedback.html#feedback-title' });
  assert.deepEqual(groupNavigationPages([contact, feedback]), [[contact, feedback]]);
});

test('disabled feedback leaves a direct contact link', () => {
  const pages = [page('contact'), page('news'), page('feedback', { enabled: false })];
  assert.deepEqual(ids(groupNavigationPages(pages)), [['contact'], ['news']]);
});

test('disabled contact does not hide an enabled feedback page or move it', () => {
  const pages = [page('news'), page('feedback'), page('contact', { enabled: false }), page('dates')];
  assert.deepEqual(ids(groupNavigationPages(pages)), [['news'], ['feedback'], ['dates']]);
});

test('disabled and unavailable pages never gain links through grouping', () => {
  const pages = [page('dates'), page('contact', { enabled: false }),
    page('feedback', { enabled: false }), page('team', { available: false })];
  assert.deepEqual(ids(groupNavigationPages(pages)), [['dates']]);
  assert.deepEqual(groupNavigationPages(pages.map(item => ({ ...item, enabled: false }))), []);
});

test('missing availability preserves existing enabled-page compatibility', () => {
  const { available, ...contact } = page('contact');
  assert.deepEqual(ids(groupNavigationPages([contact, page('feedback')])), [['contact', 'feedback']]);
});

function linkDocument() {
  return {
    createElement(tagName) {
      const attributes = new Map();
      const classes = new Set();
      return { tagName, classList: { add: name => classes.add(name), contains: name => classes.has(name) },
        setAttribute: (name, value) => attributes.set(name, value),
        getAttribute: name => attributes.get(name) ?? null };
    }
  };
}

test('current feedback link remains a real accessible link with the configured destination', () => {
  const feedback = page('feedback', { href: 'feedback.html#feedback-title', label: 'Feedback' });
  const link = createNavigationLink(feedback, 'feedback', linkDocument());
  assert.equal(link.tagName, 'a');
  assert.equal(link.href, feedback.href);
  assert.equal(link.textContent, feedback.label);
  assert.equal(link.classList.contains('active'), true);
  assert.equal(link.getAttribute('aria-current'), 'page');
});

test('grouping gives exactly one current-page link for contact and feedback', () => {
  const groups = groupNavigationPages([page('dates'), page('contact'), page('feedback')]);
  for (const activeId of ['contact', 'feedback']) {
    const links = groups.flat().map(item => createNavigationLink(item, activeId, linkDocument()));
    const current = links.filter(link => link.getAttribute('aria-current') === 'page');
    assert.equal(current.length, 1);
    assert.equal(current[0].href, `${activeId}.html`);
    assert.equal(links.filter(link => link.classList.contains('active')).length, 1);
  }
});

test('pages outside the menu do not mark an unrelated link as current', () => {
  const link = createNavigationLink(page('contact'), 'impressum', linkDocument());
  assert.equal(link.classList.contains('active'), false);
  assert.equal(link.getAttribute('aria-current'), null);
});
