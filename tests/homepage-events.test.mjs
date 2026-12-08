import test from 'node:test';
import assert from 'node:assert/strict';
import { berlinCalendarDay, selectUpcomingEvents, loadUpcomingEvents } from '../public/site/js/homepage-events.js';

const event = (id, date, rest = {}) => ({ id, date, title: id, ...rest });
function storeFor(months, failures = []) {
  const requests = [];
  return {
    requests,
    manifest: async () => ({ months: Object.entries(months).map(([key, events]) => ({ key, count: events.length })) }),
    loadMonth: async key => { requests.push(key); if (failures.includes(key)) throw Error('HTTP 503'); return months[key]; }
  };
}

test('calendar day uses Berlin across UTC midnight, DST and year boundaries', () => {
  for (const [instant, day] of [
    ['2026-12-31T23:30:00Z', '2027-01-01'], ['2026-07-01T22:30:00Z', '2026-07-02'],
    ['2026-03-29T00:30:00Z', '2026-03-29'], ['2026-10-25T01:30:00Z', '2026-10-25']
  ]) assert.equal(berlinCalendarDay(new Date(instant)), day);
});

test('keeps ongoing multi-day events, deduplicates IDs, excludes archives and sorts four dates', () => {
  const ongoing = event('ongoing', '2026-12-07', { dates: ['2026-12-07', '2026-12-08', '2026-12-09'] });
  const events = [event('four', '2026-12-12'), event('archive', '2026-12-08', { status: 'archived' }),
    event('two', '2026-12-09'), ongoing, event('old', '2026-12-06'), ongoing,
    event('five', '2026-12-13'), event('three', '2026-12-10')];
  const before = JSON.stringify(events);
  assert.deepEqual(selectUpcomingEvents(events, { today: '2026-12-08' }).map(e => e.id), ['ongoing', 'two', 'three', 'four']);
  assert.equal(JSON.stringify(events), before);
});

test('fetches current and future months only, crosses year, and stops once four are known', async () => {
  const crossing = event('crossing', '2026-12-31', { dates: ['2026-12-31', '2027-01-01'] });
  const store = storeFor({
    '2014-11': [event('historic', '2014-11-04')], '2026-12': [crossing],
    '2027-02': [event('unused', '2027-02-01')],
    '2027-01': [crossing, event('jan4', '2027-01-04'), event('jan2', '2027-01-02'), event('jan3', '2027-01-03')]
  });
  assert.deepEqual((await loadUpcomingEvents(store, { today: '2026-12-31' })).map(e => e.id), ['crossing', 'jan2', 'jan3', 'jan4']);
  assert.deepEqual(store.requests, ['2026-12', '2027-01']);
  store.requests.length = 0;
  assert.equal((await loadUpcomingEvents(store, { today: '2027-01-01' }))[0].id, 'crossing');
  assert.deepEqual(store.requests, ['2027-01']);
});

test('returns fewer events or empty only after all relevant months are considered', async () => {
  const store = storeFor({ '2026-12': [event('today', '2026-12-08')], '2027-01': [event('test-title-is-not-a-filter', '2027-01-01')] });
  assert.equal((await loadUpcomingEvents(store, { today: '2026-12-08' })).length, 2);
  assert.deepEqual(await loadUpcomingEvents(store, { today: '2027-02-01' }), []);
});

test('network failures, invalid dates and missing month data fail instead of becoming empty states', async () => {
  const store = storeFor({ '2026-12': [event('one', '2026-12-08')] }, ['2026-12']);
  await assert.rejects(loadUpcomingEvents(store, { today: '2026-12-08' }), /503/);
  await assert.rejects(loadUpcomingEvents({ manifest: async () => ({}) }), /übersicht/);
  await assert.rejects(loadUpcomingEvents({ manifest: store.manifest, loadMonth: async () => [] }, { today: '2026-12-08' }), /Unvollständige/);
  assert.throws(() => selectUpcomingEvents([event('bad', '2026-02-30')]), /Event-dates/);
});
