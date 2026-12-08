import test from 'node:test';
import assert from 'node:assert/strict';
import { legacyDatesTarget, configuredHomeTarget } from '../public/site/js/homepage-routing.js';

const origin = 'https://www.distillery.de';
test('old root/index Dates URLs retain the complete query and fragment exactly', () => {
  for (const route of ['/?month=2026-12', '/index.html?search=A%20%26%20B&search=second#events',
    '/index.html?event=fm-example&month=2026-12&unknown=keep%2Bme', '/#calendar-body']) {
    const input = new URL(route, origin), target = new URL(legacyDatesTarget(input));
    assert.equal(target.origin, input.origin); assert.equal(target.pathname, '/dates.html');
    assert.equal(target.search, input.search); assert.equal(target.hash, input.hash);
    assert.equal(legacyDatesTarget(target), null);
  }
});
test('plain homepage, its anchors, unrelated query, Dates and deep routes do not redirect', () => {
  for (const route of ['/', '/index.html', '/?utm_source=local', '/#upcoming-dates',
    '/dates.html?month=2026-12', '/event.html?id=one', '/events/one/']) {
    assert.equal(legacyDatesTarget(new URL(route, origin)), null);
  }
});
test('old query values cannot choose an external target', () => {
  assert.equal(legacyDatesTarget(origin + '/?event=https://evil.invalid&next=//evil.invalid'),
    origin + '/dates.html?event=https://evil.invalid&next=//evil.invalid');
});
test('existing home choices use fixed local routes and cannot loop or follow config URLs', () => {
  const config = { homePage: 'dates', pages: [{ id: 'dates', enabled: true, available: true, href: 'https://evil.invalid' }] };
  assert.equal(configuredHomeTarget(config, origin + '/'), origin + '/dates.html');
  assert.equal(configuredHomeTarget(config, origin + '/dates.html'), null);
  assert.equal(configuredHomeTarget(config, origin + '/?search=one'), null);
  assert.equal(configuredHomeTarget({ ...config, homePage: 'home' }, origin + '/'), null);
});
