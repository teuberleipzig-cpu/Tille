import { storageArtifacts } from '../../public/site/js/event-storage-model.js';
import { eventSeoArtifacts } from '../../public/site/js/event-seo.js';
import { fixtureEvent, categoryFixture } from './event-categories-fixture.mjs';
import { tagFixture } from './event-tags-fixture.mjs';
import { timetableFixture } from './event-timetable-fixture.mjs';

const event = fixtureEvent;
const crossing = event('home-crossing', ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
const boundaryEvents = [event('home-history', ['2008-01-01']), event('home-extra', ['2027-02-01']),
  event('home-four', ['2027-01-03']), event('home-archive', ['2027-01-01'], { status: 'archived' }),
  event('home-two', ['2027-01-01']), crossing, event('home-three', ['2027-01-02'])];

export function browserFixture(name) {
  let events = boundaryEvents;
  if (name === 'fewer') events = [event('home-only', ['2027-01-02'])];
  if (name === 'empty') events = [event('home-past', ['2026-12-01']), event('home-hidden', ['2027-01-01'], { status: 'archived' })];
  if (name === 'dates') events = [...categoryFixture.events, ...tagFixture.events, ...timetableFixture.events];
  const document = { events };
  const files = new Map([...storageArtifacts(document).files,
    ...eventSeoArtifacts(document, '<urlset><url><loc>https://www.distillery.de/</loc></url></urlset>').files]);
  files.set('public/residents/data/residents.json', JSON.stringify({ residents: [] }));
  if (name === 'boundary') {
    // Intentionally repeat a placement to test defensive ID deduplication.
    const key = 'public/events/data/months/2027-01.json';
    const month = JSON.parse(files.get(key)); month.events.push(crossing);
    files.set(key, JSON.stringify(month));
    const manifest = JSON.parse(files.get('public/events/data/manifest.json'));
    manifest.months.find(m => m.key === '2027-01').count++;
    files.set('public/events/data/manifest.json', JSON.stringify(manifest));
  }
  return files;
}
